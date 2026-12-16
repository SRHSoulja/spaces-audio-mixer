"""Test rolling capture with real audio, worklet/fallback, and a decoded WAV download."""
import functools
import http.server
import math
import struct
import tempfile
import threading
import wave
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        for fallback in [False,True]:
            page=browser.new_page(accept_downloads=True)
            errors=[]
            page.on('pageerror',lambda error: errors.append(str(error)))
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.evaluate('''() => {
              window.captureCalls=0;window.capturedStreams=[];
              navigator.mediaDevices.getUserMedia=async()=>{throw new Error('No test microphone');};
              navigator.mediaDevices.getDisplayMedia=async()=>{
                captureCalls++;
                const context=new AudioContext();context.resume();
                const destination=context.createMediaStreamDestination();
                const oscillator=context.createOscillator(),level=context.createGain();
                level.gain.value=.2;oscillator.frequency.value=440;
                oscillator.connect(level).connect(destination);oscillator.start();
                window.testSource=context;capturedStreams.push(destination.stream);
                return destination.stream;
              };
            }''')
            if fallback:
                page.evaluate("window.AudioWorkletNode=undefined")
            page.evaluate((root/'bookmarklet.txt').read_text().removeprefix('javascript:'))
            assert page.evaluate('captureCalls')==0
            expect(page.locator('#xsm-clips-save')).to_be_disabled()
            page.locator('#xsm-clips-arm').click()
            page.wait_for_function('!document.querySelector("#xsm-clips-save").disabled',timeout=10000)
            page.wait_for_timeout(1500)
            if fallback: expect(page.locator('#xsm-clips-status')).to_contain_text('compatibility mode')
            else: assert 'compatibility mode' not in page.locator('#xsm-clips-status').inner_text()
            # Stopping the outgoing mix must not stop the independent clip buffer.
            page.locator('#xsm-stop').click()
            with page.expect_download() as download_info:
                page.locator('#xsm-clips-save').click()
            download=download_info.value
            with tempfile.TemporaryDirectory() as directory:
                path=Path(directory)/download.suggested_filename;download.save_as(path)
                with wave.open(str(path),'rb') as audio:
                    assert audio.getnchannels()==1 and audio.getsampwidth()==2
                    assert audio.getframerate()==48000
                    duration=audio.getnframes()/audio.getframerate()
                    assert .1<duration<=30, duration
                    values=struct.unpack('<'+'h'*audio.getnframes(),audio.readframes(audio.getnframes()))
                    assert math.sqrt(sum(v*v for v in values)/len(values))>1000
            # Saving leaves capture active. Stopping releases permission and clears history.
            assert page.evaluate('capturedStreams[0].active')
            page.locator('#xsm-clips-stop').click()
            assert not page.evaluate('capturedStreams[0].active')
            expect(page.locator('#xsm-clips-save')).to_be_disabled()
            # Revocation/ended event also clears the buffer and releases capture.
            page.locator('#xsm-clips-arm').click()
            page.wait_for_function('!document.querySelector("#xsm-clips-save").disabled')
            page.evaluate("capturedStreams.at(-1).getAudioTracks()[0].dispatchEvent(new Event('ended'))")
            expect(page.locator('#xsm-clips-status')).to_contain_text('Tab audio ended')
            expect(page.locator('#xsm-clips-save')).to_be_disabled()
            # A missing audio selection must never claim it is armed.
            page.evaluate('() => {navigator.mediaDevices.getDisplayMedia=async()=>new MediaStream();}')
            page.locator('#xsm-clips-arm').click()
            expect(page.locator('#xsm-clips-status')).to_contain_text('No tab audio shared')
            expect(page.locator('#xsm-clips-arm')).to_be_enabled()
            # Stop while a picker is pending; its eventual stream must be released.
            page.evaluate('''() => {navigator.mediaDevices.getDisplayMedia=()=>new Promise(resolve=>{window.finishPicker=resolve;});}''')
            page.locator('#xsm-clips-arm').click()
            page.locator('#xsm-clips-stop').click()
            page.evaluate('''() => {const destination=testSource.createMediaStreamDestination();window.late=destination.stream;finishPicker(late);}''')
            page.wait_for_function('!late.active')
            expect(page.locator('#xsm-clips-save')).to_be_disabled()
            assert not errors,errors
            page.close()
            print('PASS', 'compatibility processor' if fallback else 'audio worklet', 'audio WAV, independent capture, no auto-arm, stop, revocation, missing audio, pending picker cancellation')
        browser.close()
finally:
    server.shutdown();server.server_close()
