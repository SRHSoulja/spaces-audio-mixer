"""Behavior checks with real Web Audio nodes and simulated capture/peer connections."""
import functools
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
          navigator.mediaDevices.getUserMedia = async () => mic.stream;
          navigator.mediaDevices.getDisplayMedia = async () => fakeMusic;
          window.gains = [];
          const create = AudioContext.prototype.createGain;
          AudioContext.prototype.createGain = function() { const gain = create.call(this); gains.push(gain); return gain; };
        }''')
        # Use the actual generated bookmark URL, including embedded notice.
        bookmark = page.locator('a.bm-btn').get_attribute('href')
        page.evaluate(bookmark.removeprefix('javascript:'))
        expect(page.locator('#xsm-miclist option')).to_have_count(1)
        page.wait_for_timeout(100)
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
        assert not errors, errors
        browser.close()
        print('PASS mute/fader/bypass, stop/resume/monitor, raw-source auto-trim, silence hold, trim release, failed and disconnected WebRTC senders')
finally:
    server.shutdown(); server.server_close()
