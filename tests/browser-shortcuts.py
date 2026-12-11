"""Optional launcher regression: python3 tests/browser-shortcuts.py [published base URL] [--engine webkit].

Requires Playwright and its Chromium/WebKit browsers. This supplies a completion
stub; it does not emulate Apple's Shortcuts app or establish iPad audio support.
"""
import argparse
import functools
import http.server
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('url', nargs='?')
parser.add_argument('--engine', choices=['chromium', 'webkit'], default='chromium')
args = parser.parse_args()
server = None
if args.url:
    base = args.url.rstrip('/') + '/'
else:
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = http.server.ThreadingHTTPServer(
        ('127.0.0.1', 0), functools.partial(QuietHandler, directory=str(root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:' + str(server.server_port) + '/'

try:
    with sync_playwright() as pw:
        for engine in [args.engine]:
            browser = getattr(pw, engine).launch(headless=True)
            context = browser.new_context(viewport={'width': 768, 'height': 1024}, has_touch=True)
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(base + 'ipad.html')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            # Copied code must match downloads exactly, including the full mixer.
            for name, selector in [('safari-test.js', '#test-code'), ('spaces-audio-mixer.js', '#mixer-code')]:
                downloaded = context.request.get(base + 'shortcuts/' + name)
                assert downloaded.ok
                assert page.locator(selector).input_value() == downloaded.text()
            mixer = page.locator('#mixer-code').input_value()
            test = page.locator('#test-code').input_value()
            assert (root / 'src/bookmarklet.js').read_text().strip() in mixer
            # Exercise clipboard success without using the OS clipboard.
            page.evaluate("Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{writeText: async text => {window.__copied = text;}}})")
            page.get_by_role('button', name='Copy mixer script', exact=True).click()
            expect(page.locator('#mixer-code-status')).to_contain_text('Copied.')
            assert page.evaluate('window.__copied') == mixer
            # Permission-denied fallback reveals and selects the complete text.
            page.evaluate("() => { navigator.clipboard.writeText = async () => {throw new Error('Denied')}; }")
            page.get_by_role('button', name='Copy test script', exact=True).click()
            expect(page.locator('#test-code-status')).to_contain_text('selection menu')
            assert page.locator('#test-code').evaluate('(el) => el.selectionEnd - el.selectionStart') == len(test)
            # The test only adds a dismissible panel, and calls completion once.
            page.evaluate('() => { window.__results = []; window.completion = result => window.__results.push(result); }')
            page.evaluate(test)
            assert page.evaluate('window.__results') == [{'pageAccess': True}]
            page.locator('#xsm-shortcut-test').get_by_role('button', name='Dismiss').click()
            assert page.locator('#xsm-shortcut-test').count() == 0
            # Supply no microphone, prevent real capture, and remove tab capture.
            page.evaluate("""() => {
              window.__gum = async () => { throw new Error('Test: no microphone'); };
              Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {configurable:true, writable:true, value:window.__gum});
              Object.defineProperty(navigator.mediaDevices, 'getDisplayMedia', {configurable:true, value:undefined});
              window.__addTrack = RTCPeerConnection.prototype.addTrack;
              window.__results = [];
            }""")
            page.evaluate(mixer)
            assert page.evaluate('window.__results') == [{'launcherReady': True, 'canStart': True, 'tabCaptureAPI': False, 'missing': []}]
            assert page.evaluate('!window.__xSpacesMixer && navigator.mediaDevices.getUserMedia === window.__gum && RTCPeerConnection.prototype.addTrack === window.__addTrack')
            # Running the shortcut twice must replace the launcher, not initialize audio.
            page.evaluate(mixer)
            assert page.locator('#xsm-shortcut-launcher').count() == 1
            page.get_by_role('button', name='Start mixer', exact=True).click()
            assert page.locator('#xsm-shortcut-launcher').count() == 0
            assert page.locator('#xsm-pick').is_disabled()
            assert page.locator('#xsm-pick-tts').is_disabled()
            assert page.evaluate('navigator.mediaDevices.getUserMedia !== window.__gum')
            # Show an already-open mixer instead of leaving it toggled hidden.
            page.evaluate(mixer)
            page.get_by_role('button', name='Start mixer', exact=True).click()
            assert page.evaluate('window.__xSpacesMixer.style.display') == 'flex'
            page.locator('#xsm-minimize').click()
            page.locator('#xsm-minimize').click()
            # Missing required APIs block startup and leave page methods untouched.
            page.reload()
            page.evaluate("""() => {
              window.__results = []; window.completion = result => window.__results.push(result);
              Object.defineProperty(navigator, 'mediaDevices', {configurable:true, value:undefined});
              window.__addTrack = RTCPeerConnection.prototype.addTrack;
            }""")
            page.evaluate(mixer)
            assert page.get_by_role('button', name='Start mixer', exact=True).is_disabled()
            assert page.evaluate('window.__results.length === 1 && !window.__results[0].canStart && !window.__xSpacesMixer && RTCPeerConnection.prototype.addTrack === window.__addTrack')
            expect(page.locator('#xsm-shortcut-launcher')).to_contain_text('microphone API')
            page.locator('#xsm-shortcut-launcher').get_by_role('button', name='Dismiss').click()
            assert not errors, errors
            browser.close()
            print('PASS', engine, 'copy controls, page test, completion, deferred startup, reopening, missing-API gating, and unavailable capture controls')
finally:
    if server:
        server.shutdown()
        server.server_close()
