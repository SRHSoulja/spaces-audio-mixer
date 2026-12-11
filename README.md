# Spaces Audio Mixer

A desktop browser bookmarklet for mixing your microphone, music, a separate text-to-speech tab, and sound effects into X Spaces. Includes a draggable title bar and a minimize/restore button that keeps audio running.

**[Open the installer](https://srhsoulja.github.io/spaces-audio-mixer/)** · [Download the HTML installer](https://github.com/SRHSoulja/spaces-audio-mixer/raw/refs/heads/main/spaces-audio-mixer-installer-v19.html)

## Install and use

1. Open the installer in desktop Chrome or Edge and show your bookmarks bar (`Ctrl+Shift+B` on Windows).
2. Drag **Spaces Audio Mixer v19** from the installer onto your bookmarks bar. Replace an older mixer bookmark if you have one.
3. Open X in a browser tab. Click the bookmark **before joining a Space as a speaker**, then allow microphone access.
4. Open Spotify Web Player or YouTube in another browser tab. Click **+ Music Tab** in the mixer, choose that tab, and enable **Also share tab audio** (the wording can vary by browser).
5. Optionally use **+ TTS Tab** to capture a separate browser tab playing speech. Adjust each channel independently.
6. Join the Space as a speaker. Use **↻ Sync** if needed; starting the mixer before the Space is the most reliable path because existing connections may not be discoverable.

Drag the title bar to reposition the panel. Click **−** to minimize and **□** to restore. The **✕** button hides the panel; click the bookmark again to show it. Audio continues while minimized or hidden. Refresh the X tab to fully unload the mixer and restore the page's original audio APIs.

When updating, replace the bookmark and refresh your X tab before launching the new version.

## Features

- Independent music, TTS, microphone, and sound-effect volume controls.
- Automatic music ducking when the microphone or TTS channel is active.
- Microphone/device selector and optional local monitoring (use headphones).
- Sound-effect pads from audio files or direct audio URLs.
- Music leveler, quiet-intro lift, output limiter, and WebRTC resync controls.
- Draggable panel, minimize/restore, and viewport bounds handling.

## Compatibility and limits

Designed for **desktop Chrome / Edge and the X website**. Spotify and YouTube must play in shared browser tabs; this is not a system-wide mixer for their desktop apps. Chrome on Android and the native X mobile app are not supported. Safari on iPad has an experimental Shortcuts launch route described below; audio mixing and broadcasting on iPad are not verified.

## Experimental iPad setup

**[Open the iPad Shortcuts setup](https://srhsoulja.github.io/spaces-audio-mixer/ipad.html)** for copy buttons, a Safari page-access test, and full setup instructions. Create an Apple shortcut accepting Safari Web Pages from the Share Sheet, with a Run JavaScript on Webpage action using Shortcut Input. Paste the test first, then replace it with the mixer script. These are plain JavaScript scripts, without a `javascript:` prefix.

Run it from **Safari → Share → Spaces Audio Mixer**, then tap **Start mixer** on the webpage. The script completes the Shortcuts action before audio initialization, checks required APIs, and disables tab capture controls if `getDisplayMedia` is absent. API presence does not prove tab audio sharing or X broadcasting works. The mixer script contains the canonical bookmarklet source inline; it does not load executable code remotely.

This is a manual setup package, not a signed `.shortcut` file or iCloud installation link. No physical iPad or live X Space validation has been performed. It cannot capture native Spotify/YouTube apps. Refresh the page to unload all mixer changes.

This is an experimental v19 bookmarklet. X and browser updates can change compatibility. The source requests 48 kHz stereo and adjusts available Opus parameters; actual broadcast quality and channel count depend on the browser and X. A successful Sync indication is not a guarantee of what listeners receive: verify with a listener before relying on it live.

## Data and permissions

The bookmarklet has no backend, analytics, or API keys. It requests microphone/tab-sharing permissions through the browser and routes the mix into the page's outgoing audio stream. It modifies the current page's media and WebRTC methods until that page is refreshed.

Sound-effect pads are saved in the current site's browser local storage, including imported audio as data URLs. Large files can exceed browser storage limits. Direct audio URLs may be blocked by CORS. The linked TTS sites are independent third-party services with their own data policies.

## Source and build

- `src/bookmarklet.js`: the v19 bookmarklet, including drag/minimize controls.
- `src/installer.template.html`: installation page template.
- `scripts/build.py`: generates the install page, downloadable installer, and bookmark URL.
- `src/shortcut.template.js`: iPad launcher wrapping the canonical mixer, generated as `shortcuts/spaces-audio-mixer.js`.
- `src/shortcut-test.js`: minimal page-access test, copied to `shortcuts/safari-test.js`.
- `src/ipad.template.html`: copy-and-paste Shortcuts instructions, generated as `ipad.html`.

No dependencies or server are required:

```sh
python3 scripts/build.py
node --check src/bookmarklet.js
node --check shortcuts/spaces-audio-mixer.js
node --check shortcuts/safari-test.js
```

Commit the generated files after changing the source. GitHub Pages serves `index.html` from the repository root.

Optional browser checks require Python Playwright and its browsers: `python3 tests/browser-shortcuts.py` (Chromium), or add `--engine webkit` where WebKit system libraries are available. Pass the published site URL to run the same checks against GitHub Pages. The test supplies a Shortcuts `completion` stub and denies microphone requests; it does not emulate Apple's Shortcuts runtime.

## Validation

Drag, minimize/restore, keyboard activation, screen bounds, viewport resize, and reopening a hidden panel were checked in headless Chromium. Live X Spaces broadcasting and Spotify/YouTube capture were not verified as part of this publication.

The iPad setup's copied scripts, clipboard-denial fallback, page-access test, single completion callback, deferred audio initialization, launcher replacement, mixer reopening, and missing-API handling were checked in Chromium at iPad viewport dimensions. WebKit could not launch in the development environment because host libraries were missing. A physical iPad, actual Shortcuts event-handler lifetime, microphone permissions, and live X audio remain unverified.

Independent project; not affiliated with X, Spotify, YouTube, or the linked TTS services.
