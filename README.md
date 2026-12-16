# Spaces Audio Mixer

A desktop browser bookmarklet for mixing your microphone, music, a separate text-to-speech tab, and sound effects into X Spaces. Includes a draggable title bar and a minimize/restore button that keeps audio running.

**[Open the installer](https://srhsoulja.github.io/spaces-audio-mixer/)** · [Download the HTML installer](https://github.com/SRHSoulja/spaces-audio-mixer/raw/refs/heads/main/spaces-audio-mixer-installer-v22.html)

## Install and use

1. Open the installer in desktop Chrome or Edge and show your bookmarks bar (`Ctrl+Shift+B` on Windows).
2. Drag **Spaces Audio Mixer v22** from the installer onto your bookmarks bar. Replace an older mixer bookmark if you have one.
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
- Optional pre-fader auto-trim (off by default): slowly raises quiet music, reduces excess boost faster, holds during silence, and caps boost at +12 dB. It samples while the page renders; it may pause in background tabs. Quiet-intro lift remains separate.
- Mic-only bypass preserves microphone mute and fader level. Moving a fader keeps its channel muted until you click Unmute.
- Stop audio mutes this mixer’s output and local monitor; Resume audio preserves channel mute settings. This does not leave the Space or release microphone/tab capture permissions.
- Draggable panel, minimize/restore, and viewport bounds handling.

## Clip the last 30 seconds

1. If you are a speaker, select **Include my mic** before arming to add your own voice. It uses the mixer microphone, mute and level. The mic is off in clips by default. **X’s mute button does not control this recording path**; use the mixer mic mute. Leave this option off if the shared tab already plays your voice, to avoid doubling it. Stop and rearm to change the option.
2. While listening to a Space in desktop Chrome or Edge, click **Arm clips**.
3. In the browser sharing dialog choose **the X tab playing the Space** and enable tab audio. Choose a browser tab rather than a screen/window.
4. The recording meter and status show whether sound is arriving and how much audio is buffered. Choose **Last 10s**, **Last 20s**, or **Last 30s**, then **Save WAV**. While filling, the download contains only the available audio and its filename shows the actual duration.
5. **Stop clips** releases this capture and clears its buffer. Saving does not stop capture, so you can save overlapping clips.

This is audio-only retrospective clipping, not X's native clip feature. You must arm it before the moment happens: it cannot recover earlier audio, fetch a replay, or rewind the live player. It records whatever the selected tab plays; your own microphone is added only when **Include my mic** is enabled, or if it is already audible in that tab. Speaking into your mic on a silent page will otherwise record silence. A silent export shows a warning. Muting the tab or changing playback can change the recording. Choose X carefully: the browser picker can also select another tab.

Clips use a separate capture path that never feeds into the outgoing mixer. **Stop audio** mutes the mixer and the optional mic contribution to clips; tab recording continues. **Stop clips** stops recording and disconnects its mic tap without stopping the mixer microphone. Hiding or minimizing the panel keeps an armed clip buffer running. Refreshing the page ends capture and clears it. Only the latest 30 seconds of mono PCM is retained in the ring buffer (about 5.8 MB at 48 kHz), and WAVs download locally (about 2.9 MB for 30 seconds). No clip audio is uploaded or saved in local storage. To test your voice on the installer page, enable **Include my mic**, arm clips, share the installer tab with audio, speak while watching the recording meter, and save. This verifies microphone clipping; it does not verify X tab audio.

Audio worklets are preferred. If the site's policy or browser blocks them, compatibility mode requires the tab to stay active. A detected long processing delay resets that buffer instead of joining old and new audio across a gap. Browser suspension, sleep, or capture ending may interrupt recording; capture loss clears the buffer. There is no iPad clipping guarantee. Live X capture has not yet been verified on a physical desktop browser.

## Compatibility and limits

Designed for **desktop Chrome / Edge and the X website**. Spotify and YouTube must play in shared browser tabs; this is not a system-wide mixer for their desktop apps. Chrome on Android and the native X mobile app are not supported. Safari on iPad has an experimental Shortcuts launch route described below; audio mixing and broadcasting on iPad are not verified.

## Experimental iPad setup

**[Open the iPad Shortcuts setup](https://srhsoulja.github.io/spaces-audio-mixer/ipad.html)** for copy buttons, a Safari page-access test, and full setup instructions. Create an Apple shortcut accepting Safari Web Pages from the Share Sheet, with a Run JavaScript on Webpage action using Shortcut Input. Paste the test first, then replace it with the mixer script. These are plain JavaScript scripts, without a `javascript:` prefix.

Run it from **Safari → Share → Spaces Audio Mixer**, then tap **Start mixer** on the webpage. The script completes the Shortcuts action before audio initialization, checks required APIs, and disables tab capture controls if `getDisplayMedia` is absent. API presence does not prove tab audio sharing or X broadcasting works. The mixer script contains the canonical bookmarklet source inline; it does not load executable code remotely.

This is a manual setup package, not a signed `.shortcut` file or iCloud installation link. No physical iPad or live X Space validation has been performed. It cannot capture native Spotify/YouTube apps. Refresh the page to unload all mixer changes.

This is an experimental v22 bookmarklet. X and browser updates can change compatibility. The source requests 48 kHz stereo and adjusts available Opus parameters; actual broadcast quality and channel count depend on the browser and X. “Mix attached” means a live mixer track is attached to a connected WebRTC sender; it does not verify that the sender belongs to your Space or that listeners receive audio: verify with a listener before relying on it live.

## Data and permissions

The bookmarklet has no backend, analytics, or API keys. It requests microphone/tab-sharing permissions through the browser and routes the mix into the page's outgoing audio stream. It modifies the current page's media and WebRTC methods until that page is refreshed.

Sound-effect pads are saved in the current site's browser local storage, including imported audio as data URLs. Large files can exceed browser storage limits. Direct audio URLs may be blocked by CORS. The linked TTS sites are independent third-party services with their own data policies.

## Source and build

- `src/bookmarklet.js`: the v22 bookmarklet, including drag/minimize controls.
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

Clip checks: `node tests/clips-buffer.cjs` verifies the 30-second ring, wraparound, sample boundaries and WAV format. `python3 tests/browser-clips.py` captures synthetic audio through both processor paths, downloads and reads a WAV, and checks silent-tab detection, speaker mic opt-in, mic mute/stop/resume, cleanup, permission loss and canceled setup.

Mixer behavior checks: `python3 tests/browser-mixer.py` verifies mute/bypass and stop/resume with real Web Audio nodes, simulated capture, auto-trim behavior and simulated WebRTC sender failures.

Optional browser checks require Python Playwright and its browsers: `python3 tests/browser-shortcuts.py` (Chromium), or add `--engine webkit` where WebKit system libraries are available. Pass the published site URL to run the same checks against GitHub Pages. The test supplies a Shortcuts `completion` stub and denies microphone requests; it does not emulate Apple's Shortcuts runtime.

## Validation

v22 checks cover mute preservation across bypass and fader changes, zero-volume unmute, stop/resume with monitoring, raw-source auto-trim while the music channel is muted, silence hold, reduction on louder input, and WebRTC sender replacement failures/disconnection. Audio capture and connections are simulated in Chromium; this does not verify X delivery.

Drag, minimize/restore, keyboard activation, screen bounds, viewport resize, and reopening a hidden panel were checked in headless Chromium. Live X Spaces broadcasting and Spotify/YouTube capture were not verified as part of this publication.

The iPad setup's copied scripts, clipboard-denial fallback, page-access test, single completion callback, deferred audio initialization, launcher replacement, mixer reopening, and missing-API handling were checked in Chromium at iPad viewport dimensions. WebKit could not launch in the development environment because host libraries were missing. A physical iPad, actual Shortcuts event-handler lifetime, microphone permissions, and live X audio remain unverified.

Independent project; not affiliated with X, Spotify, YouTube, or the linked TTS services.

Auto-trim incorporates MIT-licensed code from staybased/spaces-mixer. See [third-party notices](THIRD_PARTY_NOTICES.md). The previous v19 installer remains available as a legacy download.
