// Paste this entire script into Shortcuts: Run JavaScript on Webpage.
// Input: Shortcut Input (Safari Web Page). No javascript: URL prefix needed.
(() => {
  try {
    if (!document.body) throw new Error('Open a fully loaded webpage in Safari first.');
    const old = document.getElementById('xsm-shortcut-launcher');
    if (old) old.remove();
    const panel = document.createElement('section');
    panel.id = 'xsm-shortcut-launcher';
    panel.setAttribute('aria-label', 'Spaces Audio Mixer launcher');
    panel.style.cssText = 'position:fixed;top:16px;left:16px;z-index:2147483647;box-sizing:border-box;width:340px;max-width:calc(100vw - 32px);max-height:85vh;overflow:auto;padding:18px;border:1px solid #526577;border-radius:14px;background:#15202b;color:white;font:15px/1.5 system-ui;box-shadow:0 8px 32px #0008;text-align:left';
    const title = document.createElement('strong');
    title.textContent = 'Spaces Audio Mixer · iPad trial';
    const status = document.createElement('p');
    const missing = [];
    if (!(window.AudioContext || window.webkitAudioContext)) missing.push('Web Audio');
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') missing.push('microphone API (HTTPS required)');
    if (!window.MediaStream || !window.RTCPeerConnection || !window.RTCSessionDescription || !window.RTCRtpSender || typeof window.RTCRtpSender.prototype.replaceTrack !== 'function') missing.push('WebRTC audio APIs');
    const hasCapture = !!navigator.mediaDevices && typeof navigator.mediaDevices.getDisplayMedia === 'function';
    status.textContent = missing.length
      ? 'Cannot start here. Missing: ' + missing.join(', ') + '. No audio methods have been changed.'
      : 'Tap Start mixer, then allow the microphone. This is an experimental iPad launch method; X broadcasting has not been verified.';
    const note = document.createElement('p');
    note.textContent = hasCapture
      ? 'Screen-capture API detected. This does not confirm that Safari can share audio from another tab. Native Spotify/YouTube apps cannot be captured by this launcher.'
      : 'Tab capture is unavailable here. Music Tab and TTS Tab will be disabled. This launcher cannot capture native Spotify/YouTube apps.';
    const start = document.createElement('button');
    start.type = 'button';
    start.textContent = 'Start mixer';
    start.disabled = missing.length > 0;
    start.style.cssText = 'padding:12px 16px;margin-right:10px;font:inherit;border-radius:8px;cursor:pointer';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Dismiss';
    close.style.cssText = 'padding:12px;font:inherit;border-radius:8px;cursor:pointer';
    close.onclick = () => panel.remove();
    start.onclick = () => {
      try {
        // Keep audio initialization inside a real tap, after Shortcuts returns.
        {{MIXER_CODE}}
        if (!window.__xSpacesMixer) throw new Error('The mixer panel was not created.');
        window.__xSpacesMixer.style.display = 'flex';
        if (!hasCapture) {
          for (const id of ['xsm-pick', 'xsm-pick-tts']) {
            const button = window.__xSpacesMixer.querySelector('#' + id);
            if (button) {
              button.disabled = true;
              button.textContent = 'Tab capture unavailable';
              button.title = 'This browser does not expose getDisplayMedia.';
            }
          }
        }
        panel.remove();
      } catch (error) {
        start.disabled = true;
        status.textContent = 'Mixer could not start: ' + String(error.message || error) + '. Refresh this webpage before retrying; initialization may have partly changed its audio methods.';
      }
    };
    panel.append(title, status, note, start, close);
    document.body.appendChild(panel);
    completion({ launcherReady: true, canStart: missing.length === 0, tabCaptureAPI: hasCapture, missing: missing });
  } catch (error) {
    completion({ launcherReady: false, error: String(error.message || error) });
  }
})();
