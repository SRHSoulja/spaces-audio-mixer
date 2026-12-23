"""Behavior checks with real Web Audio nodes and simulated capture/peer connections."""
import functools
import io
import math
import struct
import wave
import http.server
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(QuietHandler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.evaluate('''async () => {
          const sourceContext = new AudioContext();
          await sourceContext.resume();
          const mic = sourceContext.createMediaStreamDestination();
          const music = sourceContext.createMediaStreamDestination();
          const tone = sourceContext.createOscillator();
          window.musicAmplitude = sourceContext.createGain();
          musicAmplitude.gain.value = 0.01;
          tone.connect(musicAmplitude).connect(music); tone.start();
          window.fakeMusic = music.stream;
          window.fakeMic = mic.stream;
          navigator.mediaDevices.getUserMedia = async () => mic.stream;
          navigator.mediaDevices.enumerateDevices = async () => [];
          navigator.mediaDevices.getDisplayMedia = async () => fakeMusic;
          window.gains = [];
          const create = AudioContext.prototype.createGain;
          AudioContext.prototype.createGain = function() { const gain = create.call(this); gains.push(gain); return gain; };
        }''')
        # Use the actual generated bookmark URL, including embedded notice.
        page.locator('a.bm-btn').click()
        expect(page.locator('#xsm-miclist option')).to_have_count(1)
        page.wait_for_timeout(100)
        assert page.evaluate('gains[9].gain.value') == 1
        expect(page.locator('#xsm-sfx-monitor')).to_have_attribute('aria-pressed','true')
        def gain(index): return page.evaluate('(i) => gains[i].gain.value', index)
        def slider(selector, value):
            page.locator(selector).evaluate('(el, value) => {el.value=value; el.dispatchEvent(new Event("input"));}', value)
        # Muting survives fader changes, bypass, stop/resume, and zero-volume unmute.
        page.locator('#xsm-mmute').click()
        slider('#xsm-mvol', '0.4')
        assert gain(1) == 0
        page.locator('#xsm-power').click()
        assert gain(1) == 0
        page.locator('#xsm-mmute').click()
        assert abs(gain(1) - .4) < .001
        slider('#xsm-mvol', '0')
        page.locator('#xsm-mmute').click(); page.locator('#xsm-mmute').click()
        assert gain(1) == 0
        page.locator('#xsm-mon').click()
        assert gain(7) == 1
        page.locator('#xsm-stop').click()
        assert gain(0) == 0 and gain(7) == 0
        page.locator('#xsm-mon').click(); page.locator('#xsm-mon').click()
        assert gain(7) == 0
        page.locator('#xsm-stop').click()
        assert gain(0) == 1 and gain(7) == 1 and gain(1) == 0
        page.locator('#xsm-power').click()
        # Optional mic shortcut toggles once and ignores key repeat; hardware key is left alone.
        slider('#xsm-mvol', '0.4')
        page.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'MicrophoneVolumeMute'}))")
        assert abs(gain(1)-.4)<.001
        page.keyboard.press('Control+Shift+M')
        assert gain(1)==0
        page.keyboard.press('Control+Shift+M')
        assert abs(gain(1)-.4)<.001
        page.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',ctrlKey:true,shiftKey:true,repeat:true}))")
        assert abs(gain(1)-.4)<.001
        # A muted legacy track stays muted when attached; later site toggles reach the mix.
        page.evaluate('''async () => {
          window.mutePC=new RTCPeerConnection();
          window.legacyTrack=fakeMic.getAudioTracks()[0].clone();legacyTrack.enabled=false;
          window.muteSender=mutePC.addTrack(legacyTrack,new MediaStream([legacyTrack]));
          window.mixTrack=(await navigator.mediaDevices.getUserMedia({audio:true})).getAudioTracks()[0];
        }''')
        assert page.evaluate('mixTrack.enabled') is False
        page.evaluate('legacyTrack.enabled=true');assert page.evaluate('mixTrack.enabled') is True
        page.evaluate('legacyTrack.enabled=false');assert page.evaluate('mixTrack.enabled') is False
        page.locator('#xsm-power').click();page.locator('#xsm-power').click()
        page.locator('#xsm-stop').click();page.locator('#xsm-stop').click()
        assert page.evaluate('mixTrack.enabled') is False
        page.evaluate('legacyTrack.enabled=true;mutePC.close()')
        # Raw source metering must still operate with the music fader muted.
        page.locator('#xsm-pick').click()
        page.locator('#xsm-tmute').click()
        page.locator('#xsm-trim').click()
        page.wait_for_function('Number(document.querySelector("#xsm-trimval").textContent.split(" ")[0]) >= 2', timeout=7000)
        assert gain(2) == 0
        # Silence holds the last trim; a louder signal releases boost.
        page.evaluate('musicAmplitude.gain.value = 0')
        page.wait_for_timeout(3300)  # clear the mixed measurement window
        held = page.locator('#xsm-trimval').inner_text()
        page.wait_for_timeout(3200)
        assert page.locator('#xsm-trimval').inner_text() == held
        page.evaluate('musicAmplitude.gain.value = 0.8')
        expect(page.locator('#xsm-trimval')).to_have_text('+0.0 dB', timeout=7000)
        page.locator('#xsm-trim').click()
        page.wait_for_function('Math.abs(gains[3].gain.value - 1) < .02', timeout=7000)
        # A tracked connection alone must not claim an attached/live mix.
        page.evaluate('''() => {
          window.pc = new RTCPeerConnection(); pc.getSenders();
        }''')
        page.locator('#xsm-resync').click()
        expect(page.locator('#xsm-lock')).to_have_text('○ No outgoing audio')
        page.evaluate('''() => {
          const destination = gains[0].context.createMediaStreamDestination();
          window.sender = {track:destination.stream.getAudioTracks()[0], replaceTrack:async () => {throw new Error('Rejected');}};
          pc.getSenders = () => [sender];
          Object.defineProperty(pc, 'connectionState', {configurable:true, value:'connected'});
        }''')
        page.locator('#xsm-resync').click()
        expect(page.locator('#xsm-lock')).to_contain_text('Sync failed')
        page.evaluate('() => {sender.replaceTrack = async track => {sender.track = track;};}')
        page.locator('#xsm-resync').click()
        expect(page.locator('#xsm-lock')).to_have_text('● Mix attached (1)')
        page.evaluate("Object.defineProperty(pc, 'connectionState', {value:'disconnected'})")
        page.locator('#xsm-resync').click()
        expect(page.locator('#xsm-lock')).to_have_text('○ Attached · connecting')
        # Real pad audio reaches broadcast and its separate default-on local monitor.
        page.locator('#xsm-mon').click()  # music/TTS monitoring off
        assert gain(7)==0 and gain(9)==1
        audio=io.BytesIO()
        with wave.open(audio,'wb') as wav:
            wav.setnchannels(1);wav.setsampwidth(2);wav.setframerate(48000)
            wav.writeframes(b''.join(struct.pack('<h',int(6000*math.sin(2*math.pi*440*i/48000))) for i in range(48000*8)))
        page.locator('#xsm-tab-pads').click()
        page.locator('#xsm-fileinput').set_input_files({'name':'test-tone.wav','mimeType':'audio/wav','buffer':audio.getvalue()})
        expect(page.locator('#xsm-padgrid button[data-pad-index]')).to_have_count(1)
        page.evaluate('''() => {
          window.padMeters=[5,9].map(index=>{const meter=gains[index].context.createAnalyser();meter.fftSize=2048;gains[index].connect(meter);return meter;});
          window.padLevel=index=>{const data=new Float32Array(2048);padMeters[index].getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs));};
        }''')
        page.locator('#xsm-padgrid button[data-pad-index]').click()
        expect(page.locator('#xsm-sfx-status')).to_contain_text('Playing: test-tone')
        page.wait_for_function('padLevel(0)>.05 && padLevel(1)>.05')
        expect(page.locator('#xsm-padgrid button[data-pad-index]')).to_have_attribute('aria-pressed','true')
        page.locator('#xsm-sfx-monitor').click()
        page.wait_for_function('padLevel(0)>.05 && padLevel(1)<.0001')
        assert gain(9)==0
        page.locator('#xsm-tab-mixer').click();page.locator('#xsm-mon').click()
        assert gain(9)==1
        page.locator('#xsm-tab-pads').click();page.locator('#xsm-sfx-monitor').click()
        assert gain(9)==1  # both switches on still use one path
        page.wait_for_function('padLevel(1)>.05 && Math.abs(padLevel(0)-padLevel(1))<.01')
        page.locator('#xsm-stop').click()
        expect(page.locator('#xsm-sfx-status')).to_have_text('Pads idle')
        assert gain(9)==0 and gain(7)==0
        page.wait_for_function('padLevel(0)<.0001 && padLevel(1)<.0001')
        page.locator('#xsm-stop').click()
        # A pending decode cannot restart a pad after Stop.
        page.evaluate('''() => {window.realFetch=fetch;window.fetch=(...args)=>new Promise(resolve=>{window.finishPadFetch=()=>realFetch(...args).then(resolve);});}''')
        page.locator('#xsm-padgrid button[data-pad-index]').click()
        page.wait_for_function('!!window.finishPadFetch')
        page.locator('#xsm-stopall').click();page.evaluate('finishPadFetch()')
        page.wait_for_timeout(500)
        expect(page.locator('#xsm-sfx-status')).to_have_text('Pads idle')
        page.wait_for_function('padLevel(0)<.0001')
        assert not errors, errors
        browser.close()
        print('PASS real bookmark URL, keyboard shortcut/repeat, legacy track mute propagation, mute/fader/bypass, stop/resume/monitor, raw-source auto-trim, silence hold, trim release, failed/disconnected WebRTC senders, default SFX monitoring, independent monitor paths, playing state, pending-load cancellation')
finally:
    server.shutdown(); server.server_close()
