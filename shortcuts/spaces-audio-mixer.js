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
        (()=>{if(window.__xSpacesMixer){window.__xSpacesMixer.style.display=window.__xSpacesMixer.style.display==='none'?'flex':'none';return;}const ctx=new(window.AudioContext||window.webkitAudioContext)({sampleRate:48000});const dest=ctx.createMediaStreamDestination();const masterGain=ctx.createGain();const micGain=ctx.createGain();const tabGain=ctx.createGain();const musicTrimGain=ctx.createGain();const musicInputAnalyser=ctx.createAnalyser();musicInputAnalyser.fftSize=2048;musicTrimGain.connect(tabGain);let autoTrimOn=false,trimDb=0;const ttsGain=ctx.createGain();const sfxGain=ctx.createGain();const duckGain=ctx.createGain();const monGain=ctx.createGain();const musicLiftGain=ctx.createGain();const sfxMonitorGain=ctx.createGain();sfxMonitorGain.gain.value=1;masterGain.gain.value=1.0;micGain.gain.value=1.0;tabGain.gain.value=0.35;ttsGain.gain.value=1.0;sfxGain.gain.value=0.85;duckGain.gain.value=1.0;monGain.gain.value=0.0;musicLiftGain.gain.value=1.22;const leveler=ctx.createDynamicsCompressor();leveler.threshold.value=-24;leveler.knee.value=24;leveler.ratio.value=2.2;leveler.attack.value=0.045;leveler.release.value=0.45;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-1.5;limiter.knee.value=2;limiter.ratio.value=12;limiter.attack.value=0.003;limiter.release.value=0.12;const vadOsc=ctx.createOscillator();const vadGain=ctx.createGain();vadOsc.type='sine';vadOsc.frequency.value=19500;vadGain.gain.value=0.0015;vadOsc.connect(vadGain);vadGain.connect(masterGain);vadOsc.start();const micAnalyser=ctx.createAnalyser();micAnalyser.fftSize=256;const tabAnalyser=ctx.createAnalyser();tabAnalyser.fftSize=256;const ttsAnalyser=ctx.createAnalyser();ttsAnalyser.fftSize=256;const outAnalyser=ctx.createAnalyser();outAnalyser.fftSize=256;micGain.connect(micAnalyser);micGain.connect(masterGain);let levelerOn=true;function wireMusicChain(){try{tabGain.disconnect();}catch(e){}try{leveler.disconnect();}catch(e){}try{musicLiftGain.disconnect();}catch(e){}tabGain.connect(tabAnalyser);if(levelerOn){tabGain.connect(leveler);leveler.connect(musicLiftGain);musicLiftGain.connect(duckGain);}else{tabGain.connect(duckGain);}}wireMusicChain();duckGain.connect(masterGain);duckGain.connect(monGain);ttsGain.connect(ttsAnalyser);ttsGain.connect(masterGain);ttsGain.connect(monGain);sfxGain.connect(masterGain);sfxGain.connect(sfxMonitorGain);sfxMonitorGain.connect(ctx.destination);monGain.connect(ctx.destination);masterGain.connect(limiter);limiter.connect(outAnalyser);limiter.connect(dest);const rawOutTrack=dest.stream.getAudioTracks()[0];if(rawOutTrack){try{rawOutTrack.contentHint='music';}catch(e){}const origStop=rawOutTrack.stop.bind(rawOutTrack);rawOutTrack.stop=()=>{};rawOutTrack.applyConstraints=async()=>{};rawOutTrack.__realStop=origStop;}let tabStream=null,ttsStream=null,micStream=null,micSrc=null;let audioStopped=false,clipMicGain=null;let mixerOn=true,musicMuted=false,ttsMuted=false,micMuted=false,duckOn=true,monOn=false,sfxMonitorOn=true,vadOn=true;let selectedMicId='';let activeAudioNodes=[],sfxGeneration=0;let duckHoldUntil=0;let isDucked=false;const STORE_KEY='xsm_custom_pads_v19';let pads=[];try{pads=JSON.parse(localStorage.getItem(STORE_KEY)||'[]');}catch(e){pads=[];}function savePads(){try{localStorage.setItem(STORE_KEY,JSON.stringify(pads));}catch(e){}}async function initMic(deviceId){if(ctx.state==='suspended')await ctx.resume();const audioConstraints={echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:2,sampleRate:48000};if(deviceId)audioConstraints.deviceId={exact:deviceId};const newStream=await origGUM({audio:audioConstraints,video:false});if(micSrc){try{micSrc.disconnect();}catch(e){}}if(micStream){micStream.getTracks().forEach(t=>t.stop());}micStream=newStream;micSrc=ctx.createMediaStreamSource(micStream);micSrc.connect(micGain);return micStream;}const trackedPCs=new Set();
/* X may keep the original capture track and mute it after its sender is replaced. */
const muteBridges=new WeakSet();
function preserveTrackMute(track){
  if(!track||track===rawOutTrack||muteBridges.has(track))return;
  if(track.enabled===false)rawOutTrack.enabled=false;
  const descriptor=Object.getOwnPropertyDescriptor(MediaStreamTrack.prototype,'enabled');
  if(!descriptor?.get||!descriptor?.set)return;
  try{Object.defineProperty(track,'enabled',{configurable:true,get(){return descriptor.get.call(this);},set(value){descriptor.set.call(this,value);rawOutTrack.enabled=descriptor.get.call(this);}});muteBridges.add(track);}catch(e){}
}
function upgradeOpusSDP(sdp){if(!sdp)return sdp;return sdp.split('\r\n').map(line=>{if(line.startsWith('a=fmtp:')&&line.includes('minptime=')){let l=line;if(!l.includes('stereo='))l+=';stereo=1';else l=l.replace(/stereo=\d/,'stereo=1');if(!l.includes('sprop-stereo='))l+=';sprop-stereo=1';else l=l.replace(/sprop-stereo=\d/,'sprop-stereo=1');if(!l.includes('maxaveragebitrate='))l+=';maxaveragebitrate=128000';else l=l.replace(/maxaveragebitrate=\d+/,'maxaveragebitrate=128000');if(!l.includes('usedtx='))l+=';usedtx=0';else l=l.replace(/usedtx=\d/,'usedtx=0');return l;}return line;}).join('\r\n');}async function lockPC(pc){if(!pc||pc.connectionState==='closed'||!rawOutTrack)return 0;trackedPCs.add(pc);let attached=0;for(const sender of pc.getSenders()){if(sender.track&&sender.track.kind==='audio'){if(sender.track!==rawOutTrack){preserveTrackMute(sender.track);await sender.replaceTrack(rawOutTrack);}if(sender.track===rawOutTrack&&sender.track.readyState==='live')attached++;}}return attached;}const origAddTrack=RTCPeerConnection.prototype.addTrack;RTCPeerConnection.prototype.addTrack=function(track,...streams){trackedPCs.add(this);if(track&&track.kind==='audio'&&rawOutTrack&&track!==rawOutTrack){preserveTrackMute(track);return origAddTrack.call(this,rawOutTrack,dest.stream);}return origAddTrack.apply(this,[track,...streams]);};const origAddTransceiver=RTCPeerConnection.prototype.addTransceiver;RTCPeerConnection.prototype.addTransceiver=function(trackOrKind,init){trackedPCs.add(this);if(trackOrKind&&typeof trackOrKind==='object'&&trackOrKind.kind==='audio'&&rawOutTrack){preserveTrackMute(trackOrKind);return origAddTransceiver.call(this,rawOutTrack,init);}return origAddTransceiver.apply(this,[trackOrKind,init]);};const origSetLocal=RTCPeerConnection.prototype.setLocalDescription;RTCPeerConnection.prototype.setLocalDescription=function(desc){trackedPCs.add(this);if(desc&&desc.sdp){desc=new RTCSessionDescription({type:desc.type,sdp:upgradeOpusSDP(desc.sdp)});}return origSetLocal.call(this,desc);};['getStats','getSenders','createOffer','createAnswer','setRemoteDescription'].forEach(fn=>{const orig=RTCPeerConnection.prototype[fn];if(typeof orig==='function'){RTCPeerConnection.prototype[fn]=function(...args){trackedPCs.add(this);return orig.apply(this,args);};}});const origReplaceTrack=RTCRtpSender.prototype.replaceTrack;RTCRtpSender.prototype.replaceTrack=function(track){if(track&&track.kind==='audio'&&rawOutTrack&&track!==rawOutTrack){preserveTrackMute(track);return origReplaceTrack.call(this,rawOutTrack);}return origReplaceTrack.call(this,track);};const origGUM=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async function(constraints){if(constraints&&constraints.audio){if(ctx.state==='suspended')await ctx.resume();if(!micStream||!micStream.active){await initMic(selectedMicId);}const outStream=new MediaStream();dest.stream.getAudioTracks().forEach(t=>outStream.addTrack(t));if(constraints.video){const vidStream=await origGUM({video:constraints.video,audio:false});vidStream.getVideoTracks().forEach(t=>outStream.addTrack(t));}return outStream;}return origGUM(constraints);};const ui=document.createElement('div');window.__xSpacesMixer=ui;Object.assign(ui.style,{position:'fixed',bottom:'16px',right:'16px',zIndex:'999999',background:'#15202b',color:'#fff',border:'1px solid #38444d',borderRadius:'14px',padding:'12px',width:'315px',maxHeight:'90vh',overflowY:'auto',fontFamily:'system-ui,-apple-system,sans-serif',fontSize:'12px',boxShadow:'0 12px 32px rgba(0,0,0,0.75)'});ui.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><div><span style="font-weight:700;color:#1d9bf0;font-size:13px;">Spaces Mixer v25</span><span id="xsm-lock" style="margin-left:5px;font-size:10px;color:#8899a6;">○ Standby</span></div><div style="display:flex;align-items:center;gap:4px;"><button id="xsm-resync" title="Force Re-Sync WebRTC" style="padding:2px 6px;border:1px solid #38444d;border-radius:8px;background:#22303c;color:#1d9bf0;font-size:10px;font-weight:600;cursor:pointer;">↻ Sync</button><button id="xsm-power" style="padding:2px 8px;border:none;border-radius:10px;background:#00ba7c;color:#fff;font-weight:700;font-size:10px;cursor:pointer;">Full mix</button><button id="xsm-stop" style="padding:2px 6px;border:1px solid #f4212e;border-radius:8px;background:#22303c;color:#fff;cursor:pointer;font-size:10px;">Stop audio</button><button id="xsm-close" style="background:none;border:none;color:#8899a6;cursor:pointer;font-size:14px;padding:0 2px;">✕</button></div></div><div style="display:flex;gap:6px;margin-bottom:6px;"><button id="xsm-pick" style="flex:1;padding:7px 6px;border:none;border-radius:8px;background:#1d9bf0;color:#fff;font-weight:600;cursor:pointer;font-size:11px;">+ Music Tab</button><button id="xsm-pick-tts" style="flex:1;padding:7px 6px;border:none;border-radius:8px;background:#7856ff;color:#fff;font-weight:600;cursor:pointer;font-size:11px;">+ TTS Tab</button></div><div style="margin-bottom:6px;"><button id="xsm-trim" aria-pressed="false" style="background:#22303c;color:#fff;border:1px solid #38444d;border-radius:6px;padding:4px 6px;cursor:pointer;">Auto-trim: OFF</button><span id="xsm-trimval" style="margin-left:6px;font-size:10px;color:#8899a6;">+0.0 dB</span></div><div id="xsm-status" style="font-size:10px;color:#8899a6;margin-bottom:8px;line-height:1.3;">Pick Music or TTS tab · verify sound with a listener</div><div style="background:#192734;padding:7px;border-radius:8px;margin-bottom:7px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;"><span style="font-weight:600;">Music <span id="xsm-tval" style="color:#8899a6;font-weight:400;">35%</span></span><button id="xsm-tmute" style="padding:1px 7px;border:1px solid #38444d;border-radius:5px;background:#22303c;color:#fff;font-size:10px;cursor:pointer;">Mute</button></div><input id="xsm-tvol" type="range" min="0" max="1.5" step="0.01" value="0.35" style="width:100%;cursor:pointer;margin:0;"><div style="height:3px;background:#0f1419;border-radius:2px;overflow:hidden;margin-top:3px;"><div id="xsm-tbar" style="height:100%;width:0%;background:#00ba7c;"></div></div></div><div style="background:#192734;padding:7px;border-radius:8px;margin-bottom:7px;border:1px solid #2c2440;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;"><span style="font-weight:600;color:#b8a5ff;">TTS Tab <span id="xsm-ttsval" style="color:#8899a6;font-weight:400;">100%</span></span><div style="display:flex;gap:3px;align-items:center;"><a href="https://ttsmp3.com" target="_blank" rel="noopener" style="padding:1px 5px;border-radius:4px;background:#22303c;color:#1d9bf0;text-decoration:none;font-size:9px;font-weight:600;">TTSMP3</a><a href="https://www.naturalreaders.com/online/" target="_blank" rel="noopener" style="padding:1px 5px;border-radius:4px;background:#22303c;color:#1d9bf0;text-decoration:none;font-size:9px;font-weight:600;">NatRead</a><a href="https://elevenlabs.io" target="_blank" rel="noopener" style="padding:1px 5px;border-radius:4px;background:#22303c;color:#1d9bf0;text-decoration:none;font-size:9px;font-weight:600;">11Labs</a><button id="xsm-ttsmute" style="padding:1px 6px;border:1px solid #38444d;border-radius:5px;background:#22303c;color:#fff;font-size:10px;cursor:pointer;">Mute</button></div></div><input id="xsm-ttsvol" type="range" min="0" max="1.5" step="0.01" value="1.0" style="width:100%;cursor:pointer;margin:0;"><div style="height:3px;background:#0f1419;border-radius:2px;overflow:hidden;margin-top:3px;"><div id="xsm-ttsbar" style="height:100%;width:0%;background:#7856ff;"></div></div></div><div style="background:#192734;padding:7px;border-radius:8px;margin-bottom:7px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;"><span style="font-weight:600;">Mic / VM <span id="xsm-mval" style="color:#8899a6;font-weight:400;">100%</span></span><button id="xsm-mmute" style="padding:1px 7px;border:1px solid #38444d;border-radius:5px;background:#22303c;color:#fff;font-size:10px;cursor:pointer;">Mute</button></div><select id="xsm-miclist" style="width:100%;padding:4px;margin-bottom:4px;border-radius:5px;background:#0f1419;color:#fff;border:1px solid #38444d;font-size:11px;"><option value="">Default Microphone</option></select><input id="xsm-mvol" type="range" min="0" max="1.5" step="0.01" value="1" style="width:100%;cursor:pointer;margin:0;"><div style="height:3px;background:#0f1419;border-radius:2px;overflow:hidden;margin-top:3px;"><div id="xsm-mbar" style="height:100%;width:0%;background:#1d9bf0;"></div></div></div><div id="xsm-dropzone" style="background:#192734;padding:7px;border-radius:8px;margin-bottom:7px;border:1px dashed #38444d;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><span style="font-weight:600;">SFX Pads <span style="color:#8899a6;font-weight:400;font-size:10px;">(Drop files/URLs)</span></span><div style="display:flex;gap:4px;"><button id="xsm-addfile" style="padding:2px 6px;border:1px solid #38444d;border-radius:5px;background:#22303c;color:#1d9bf0;font-size:10px;cursor:pointer;">+ File</button><button id="xsm-addurl" style="padding:2px 6px;border:1px solid #38444d;border-radius:5px;background:#22303c;color:#1d9bf0;font-size:10px;cursor:pointer;">+ URL</button><button id="xsm-stopall" style="padding:2px 6px;border:1px solid #38444d;border-radius:5px;background:#22303c;color:#f4212e;font-size:10px;cursor:pointer;">Stop</button></div></div><button id="xsm-sfx-monitor" aria-pressed="true" style="width:100%;padding:4px;margin:0 0 5px;border:1px solid #1d9bf0;border-radius:6px;background:rgba(29,155,240,0.15);color:#1d9bf0;font-size:11px;cursor:pointer;">SFX monitor: ON</button><div id="xsm-sfx-status" role="status" style="font-size:10px;color:#aab8c2;margin-bottom:5px;">Pads idle</div><input id="xsm-fileinput" type="file" accept="audio/*" multiple style="display:none;"><div id="xsm-padgrid" style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:5px;"></div><div style="display:flex;align-items:center;gap:6px;"><span style="font-size:10px;color:#8899a6;">SFX Vol</span><input id="xsm-sfxvol" type="range" min="0" max="1.5" step="0.01" value="0.85" style="flex:1;cursor:pointer;margin:0;"><span id="xsm-sfxval" style="font-size:10px;color:#8899a6;width:30px;text-align:right;">85%</span></div></div><div style="background:#192734;padding:6px 8px;border-radius:8px;margin-bottom:7px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;"><span style="font-size:10px;color:#8899a6;">Quiet-Intro Lift <span id="xsm-liftval" style="color:#fff;">+1.7dB</span></span><span style="font-size:10px;color:#8899a6;">Out to X</span></div><input id="xsm-lift" type="range" min="1.0" max="1.8" step="0.02" value="1.22" style="width:100%;cursor:pointer;margin:0 0 4px 0;"><div style="height:4px;background:#0f1419;border-radius:2px;overflow:hidden;"><div id="xsm-obar" style="height:100%;width:0%;background:#ffd400;"></div></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;"><button id="xsm-duck" style="padding:5px;border:1px solid #00ba7c;border-radius:7px;background:rgba(0,186,124,0.15);color:#00ba7c;font-size:10px;font-weight:600;cursor:pointer;">Auto-Duck: ON</button><button id="xsm-mon" style="padding:5px;border:1px solid #38444d;border-radius:7px;background:#192734;color:#8899a6;font-size:10px;font-weight:600;cursor:pointer;">Monitor all: OFF</button><button id="xsm-lvl" style="padding:5px;border:1px solid #00ba7c;border-radius:7px;background:rgba(0,186,124,0.15);color:#00ba7c;font-size:10px;font-weight:600;cursor:pointer;">Leveler: ON</button><button id="xsm-vad" style="padding:5px;border:1px solid #00ba7c;border-radius:7px;background:rgba(0,186,124,0.15);color:#00ba7c;font-size:10px;font-weight:600;cursor:pointer;">VAD Keep: ON</button></div>`;document.body.appendChild(ui);const header=ui.firstElementChild;header.id='xsm-header';header.title='Drag to move the mixer';Object.assign(header.style,{cursor:'grab',touchAction:'none',userSelect:'none',gap:'6px',flexShrink:'0'});Object.assign(header.firstElementChild.style,{flex:'1',minWidth:'0'});const lockLabel=ui.querySelector('#xsm-lock');lockLabel.style.display='block';lockLabel.style.marginLeft='0';const panelBody=document.createElement('div');panelBody.id='xsm-body';while(header.nextSibling)panelBody.appendChild(header.nextSibling);ui.appendChild(panelBody);Object.assign(ui.style,{display:'flex',flexDirection:'column',overflowY:'hidden',maxWidth:'calc(100vw - 42px)'});Object.assign(panelBody.style,{overflowY:'auto',minHeight:'0'});const minimizeBtn=document.createElement('button');minimizeBtn.id='xsm-minimize';minimizeBtn.type='button';minimizeBtn.textContent='−';minimizeBtn.title='Minimize mixer (audio keeps running)';minimizeBtn.setAttribute('aria-label','Minimize mixer');minimizeBtn.setAttribute('aria-expanded','true');minimizeBtn.setAttribute('aria-controls','xsm-body');minimizeBtn.style.cssText='padding:2px 6px;border:1px solid #38444d;border-radius:6px;background:#22303c;color:#fff;cursor:pointer;font-size:14px;';header.lastElementChild.insertBefore(minimizeBtn,ui.querySelector('#xsm-close'));let minimized=false;function placePanel(left,top){const rect=ui.getBoundingClientRect();ui.style.left=Math.max(0,Math.min(left,window.innerWidth-rect.width))+'px';ui.style.top=Math.max(0,Math.min(top,window.innerHeight-rect.height))+'px';ui.style.right='auto';ui.style.bottom='auto';}function keepPanelVisible(){const rect=ui.getBoundingClientRect();placePanel(rect.left,rect.top);}minimizeBtn.onclick=()=>{const rect=ui.getBoundingClientRect();minimized=!minimized;panelBody.style.display=minimized?'none':'';header.style.marginBottom=minimized?'0':'8px';ui.scrollTop=0;minimizeBtn.textContent=minimized?'□':'−';minimizeBtn.title=minimized?'Restore mixer':'Minimize mixer (audio keeps running)';minimizeBtn.setAttribute('aria-label',minimized?'Restore mixer':'Minimize mixer');minimizeBtn.setAttribute('aria-expanded',String(!minimized));placePanel(rect.left,rect.top);};let drag=null;header.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||e.target.closest('button,a,input,select,textarea'))return;const rect=ui.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-rect.left,y:e.clientY-rect.top};header.setPointerCapture(e.pointerId);header.style.cursor='grabbing';e.preventDefault();});header.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;placePanel(e.clientX-drag.x,e.clientY-drag.y);});function endDrag(e){if(!drag||e.pointerId!==drag.id)return;drag=null;header.style.cursor='grab';if(header.hasPointerCapture(e.pointerId))header.releasePointerCapture(e.pointerId);}header.addEventListener('pointerup',endDrag);header.addEventListener('pointercancel',endDrag);header.addEventListener('lostpointercapture',endDrag);window.addEventListener('resize',keepPanelVisible);const statusEl=ui.querySelector('#xsm-status'),lockEl=ui.querySelector('#xsm-lock'),powerBtn=ui.querySelector('#xsm-power'),tvolEl=ui.querySelector('#xsm-tvol'),tvalEl=ui.querySelector('#xsm-tval'),tmuteBtn=ui.querySelector('#xsm-tmute'),ttsvolEl=ui.querySelector('#xsm-ttsvol'),ttsvalEl=ui.querySelector('#xsm-ttsval'),ttsmuteBtn=ui.querySelector('#xsm-ttsmute'),mvolEl=ui.querySelector('#xsm-mvol'),mvalEl=ui.querySelector('#xsm-mval'),mmuteBtn=ui.querySelector('#xsm-mmute'),micListEl=ui.querySelector('#xsm-miclist'),duckBtn=ui.querySelector('#xsm-duck'),monBtn=ui.querySelector('#xsm-mon'),lvlBtn=ui.querySelector('#xsm-lvl'),vadBtn=ui.querySelector('#xsm-vad'),liftEl=ui.querySelector('#xsm-lift'),liftValEl=ui.querySelector('#xsm-liftval'),tbar=ui.querySelector('#xsm-tbar'),ttsbar=ui.querySelector('#xsm-ttsbar'),mbar=ui.querySelector('#xsm-mbar'),obar=ui.querySelector('#xsm-obar'),padGrid=ui.querySelector('#xsm-padgrid'),dropZone=ui.querySelector('#xsm-dropzone'),fileInput=ui.querySelector('#xsm-fileinput'),sfxVolEl=ui.querySelector('#xsm-sfxvol'),sfxValEl=ui.querySelector('#xsm-sfxval');async function refreshMicList(){try{const devs=await navigator.mediaDevices.enumerateDevices();const inputs=devs.filter(d=>d.kind==='audioinput');const cur=micListEl.value;micListEl.innerHTML='<option value="">Default Microphone</option>';inputs.forEach((d,i)=>{const opt=document.createElement('option');opt.value=d.deviceId;opt.textContent=d.label||`Microphone ${i+1}`;micListEl.appendChild(opt);});if(cur)micListEl.value=cur;}catch(e){}}initMic('').then(()=>refreshMicList()).catch(()=>{});micListEl.onchange=async()=>{selectedMicId=micListEl.value;try{await initMic(selectedMicId);statusEl.textContent='Switched input: '+(micListEl.options[micListEl.selectedIndex]?.text||'Mic');statusEl.style.color='#00ba7c';}catch(e){statusEl.textContent='Mic switch error';statusEl.style.color='#f4212e';}};ui.querySelector('#xsm-close').onclick=()=>ui.style.display='none';/* Central gain state preserves mute and exact fader values across bypass and stop. */
function applyMixerGains(){tabGain.gain.value=mixerOn&&!musicMuted?Number(tvolEl.value):0;ttsGain.gain.value=mixerOn&&!ttsMuted?Number(ttsvolEl.value):0;micGain.gain.value=micMuted?0:Number(mvolEl.value);sfxGain.gain.value=mixerOn?Number(sfxVolEl.value):0;masterGain.gain.value=audioStopped?0:1;monGain.gain.value=monOn&&!audioStopped?1:0;sfxMonitorGain.gain.value=(monOn||sfxMonitorOn)&&!audioStopped?1:0;if(clipMicGain)clipMicGain.gain.value=audioStopped?0:1;}
powerBtn.title='Switch between the full mix and microphone only. Microphone mute and volume are preserved.';
powerBtn.onclick=()=>{mixerOn=!mixerOn;powerBtn.textContent=mixerOn?'Full mix':'Mic only';powerBtn.style.background=mixerOn?'#00ba7c':'#22303c';applyMixerGains();statusEl.textContent=mixerOn?'Full mix selected':'Mic-only bypass · mic mute and volume preserved';};
/* A dedicated browser shortcut remains available when an OS consumes hardware keys. */
mmuteBtn.title='Mute microphone · Ctrl+Shift+M (⌘+Shift+M on Mac). Hardware mic keys depend on the browser.';
const micHelp=document.createElement('p');micHelp.style.cssText='font-size:10px;color:#aab8c2;margin:5px 0;';micHelp.textContent='Mic shortcut: Ctrl/⌘+Shift+M · Stop audio silences the whole mix. Keyboard speaker mute controls local listening.';mmuteBtn.closest('div').parentElement.appendChild(micHelp);
window.addEventListener('keydown',event=>{
  const shortcut=(event.ctrlKey||event.metaKey)&&event.shiftKey&&!event.altKey&&event.code==='KeyM';
  if(event.repeat||!shortcut)return;
  event.preventDefault();mmuteBtn.click();
},true);
const stopBtn=ui.querySelector('#xsm-stop');stopBtn.onclick=()=>{audioStopped=!audioStopped;if(audioStopped)stopAllSfx();applyMixerGains();stopBtn.textContent=audioStopped?'Resume audio':'Stop audio';stopBtn.setAttribute('aria-pressed',String(audioStopped));statusEl.textContent=audioStopped?'Mixer output and local monitor muted':'Mixer output resumed · channel mutes preserved';};
for(const [slider,label] of [[tvolEl,tvalEl],[ttsvolEl,ttsvalEl],[mvolEl,mvalEl],[sfxVolEl,sfxValEl]]){slider.oninput=()=>{label.textContent=Math.round(Number(slider.value)*100)+'%';applyMixerGains();};}
for(const [button,getMuted,setMuted] of [[tmuteBtn,()=>musicMuted,v=>musicMuted=v],[ttsmuteBtn,()=>ttsMuted,v=>ttsMuted=v],[mmuteBtn,()=>micMuted,v=>micMuted=v]]){button.onclick=()=>{setMuted(!getMuted());button.textContent=getMuted()?'Unmute':'Mute';button.setAttribute('aria-pressed',String(getMuted()));button.style.background=getMuted()?'#f4212e':'#22303c';applyMixerGains();};}
liftEl.oninput=e=>{const v=Number(e.target.value);musicLiftGain.gain.value=v;liftValEl.textContent=`+${(20*Math.log10(v)).toFixed(1)}dB`;};
/* Auto-trim adapted from staybased/spaces-mixer src/trim.ts.
MIT License

Copyright (c) 2026 staybased and Spaces Mixer contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
function nextMusicTrim(current,peakDb){if(!Number.isFinite(peakDb)||peakDb<=-60)return current;const ideal=Math.max(0,Math.min(12,-10-peakDb));if(Math.abs(ideal-current)<=1.5)return current;return Math.round((ideal<current?ideal:Math.min(current+2,ideal))*2)/2;}
let trimPeak=0,trimSampled=false;const trimSamples=new Float32Array(musicInputAnalyser.fftSize);const trimBtn=ui.querySelector('#xsm-trim'),trimVal=ui.querySelector('#xsm-trimval');
function resetTrim(){trimDb=0;trimPeak=0;trimSampled=false;musicTrimGain.gain.setTargetAtTime(1,ctx.currentTime,0.15);trimVal.textContent='+0.0 dB';}
trimBtn.title='Optional pre-fader leveling: slow boost, faster reduction, hold during silence; maximum +12 dB. Quiet-Intro Lift remains separate.';
trimBtn.onclick=()=>{autoTrimOn=!autoTrimOn;resetTrim();trimBtn.textContent=autoTrimOn?'Auto-trim: ON':'Auto-trim: OFF';trimBtn.setAttribute('aria-pressed',String(autoTrimOn));};
setInterval(()=>{if(autoTrimOn&&mixerOn&&!audioStopped&&tabStream?.active&&ctx.state==='running'&&trimSampled){trimDb=nextMusicTrim(trimDb,20*Math.log10(trimPeak));musicTrimGain.gain.setTargetAtTime(10**(trimDb/20),ctx.currentTime,0.15);trimVal.textContent=`+${trimDb.toFixed(1)} dB`;}trimPeak=0;trimSampled=false;},3000);
function setToggleStyle(btn,on,color='#00ba7c',bg='rgba(0,186,124,0.15)'){btn.style.borderColor=on?color:'#38444d';btn.style.color=on?color:'#8899a6';btn.style.background=on?bg:'#192734';}duckBtn.onclick=()=>{duckOn=!duckOn;duckBtn.textContent=duckOn?'Auto-Duck: ON':'Auto-Duck: OFF';setToggleStyle(duckBtn,duckOn);if(!duckOn){isDucked=false;duckGain.gain.setTargetAtTime(1.0,ctx.currentTime,0.15);}};monBtn.onclick=()=>{monOn=!monOn;applyMixerGains();monBtn.textContent=monOn?'Monitor all: ON':'Monitor all: OFF';monBtn.setAttribute('aria-pressed',String(monOn));setToggleStyle(monBtn,monOn,'#1d9bf0','rgba(29,155,240,0.15)');};lvlBtn.onclick=()=>{levelerOn=!levelerOn;lvlBtn.textContent=levelerOn?'Leveler: ON':'Leveler: OFF';setToggleStyle(lvlBtn,levelerOn);wireMusicChain();};vadBtn.onclick=()=>{vadOn=!vadOn;vadGain.gain.value=vadOn?0.0015:0.0;vadBtn.textContent=vadOn?'VAD Keep: ON':'VAD Keep: OFF';setToggleStyle(vadBtn,vadOn);};async function captureTab(targetGain,labelPrefix,onDone){try{if(ctx.state==='suspended')await ctx.resume();const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:2,sampleRate:48000}});const audioTracks=stream.getAudioTracks();if(!audioTracks.length){statusEl.textContent='Error: Check "Also share tab audio"!';statusEl.style.color='#f4212e';stream.getTracks().forEach(t=>t.stop());return null;}stream.getVideoTracks().forEach(t=>t.stop());const src=ctx.createMediaStreamSource(new MediaStream([audioTracks[0]]));src.connect(targetGain);if(targetGain===musicTrimGain)src.connect(musicInputAnalyser);statusEl.textContent=`${labelPrefix}: `+(audioTracks[0].label||'Tab Audio');statusEl.style.color='#00ba7c';audioTracks[0].onended=()=>{statusEl.textContent=`${labelPrefix} disconnected`;statusEl.style.color='#8899a6';if(onDone)onDone();};return stream;}catch(e){statusEl.textContent='Tab selection cancelled';statusEl.style.color='#8899a6';return null;}}ui.querySelector('#xsm-pick').onclick=async()=>{if(tabStream)tabStream.getTracks().forEach(t=>t.stop());resetTrim();tabStream=await captureTab(musicTrimGain,'Music',()=>{tabStream=null;resetTrim();});};ui.querySelector('#xsm-pick-tts').onclick=async()=>{if(ttsStream)ttsStream.getTracks().forEach(t=>t.stop());ttsStream=await captureTab(ttsGain,'TTS Tab',()=>{ttsStream=null;});};function triggerDuck(ms=1200){if(!duckOn||!mixerOn)return;duckHoldUntil=Math.max(duckHoldUntil,performance.now()+ms);}const sfxMonitorBtn=ui.querySelector('#xsm-sfx-monitor'),sfxStatus=ui.querySelector('#xsm-sfx-status');
monBtn.title='Hear music, TTS and pads locally. Does not monitor your microphone.';
sfxMonitorBtn.title='Hear pads and drops locally. Does not change broadcast volume. Monitor all also includes pads.';
sfxMonitorBtn.onclick=async()=>{sfxMonitorOn=!sfxMonitorOn;applyMixerGains();sfxMonitorBtn.textContent=sfxMonitorOn?'SFX monitor: ON':'SFX monitor: OFF';sfxMonitorBtn.setAttribute('aria-pressed',String(sfxMonitorOn));setToggleStyle(sfxMonitorBtn,sfxMonitorOn,'#1d9bf0','rgba(29,155,240,0.15)');if(sfxMonitorOn&&ctx.state==='suspended')await ctx.resume().catch(()=>{});};
function updateSfxPlayback(){sfxStatus.textContent=activeAudioNodes.length?'Playing: '+activeAudioNodes.map(node=>node.pad.name).join(' + '):'Pads idle';for(const button of padGrid.querySelectorAll('button[data-pad-index]')){const playing=activeAudioNodes.some(node=>node.pad===pads[Number(button.dataset.padIndex)]);button.setAttribute('aria-pressed',String(playing));button.style.color=playing?'#00ba7c':'#fff';}}
function stopAllSfx(){sfxGeneration++;const previous=activeAudioNodes;activeAudioNodes=[];previous.forEach(node=>{try{node.stop();node.disconnect();}catch(e){}});updateSfxPlayback();}
ui.querySelector('#xsm-stopall').onclick=stopAllSfx;
async function playPad(pad){
  if(audioStopped)return;
  const token=sfxGeneration;
  try{
    if(ctx.state==='suspended')await ctx.resume();
    if(audioStopped||token!==sfxGeneration)return;
    sfxStatus.textContent='Loading: '+pad.name;
    const resp=await fetch(pad.src);if(!resp.ok)throw new Error('Audio download failed');
    const arr=await resp.arrayBuffer();const buf=await ctx.decodeAudioData(arr);
    if(audioStopped||token!==sfxGeneration)return;
    const src=ctx.createBufferSource();src.buffer=buf;src.pad=pad;src.connect(sfxGain);activeAudioNodes.push(src);
    triggerDuck(Math.min(buf.duration*1000+250,15000));
    src.onended=()=>{activeAudioNodes=activeAudioNodes.filter(node=>node!==src);src.disconnect();updateSfxPlayback();};
    src.start(0);updateSfxPlayback();statusEl.textContent='SFX: '+pad.name;statusEl.style.color='#1d9bf0';
  }catch(e){if(token!==sfxGeneration)return;updateSfxPlayback();statusEl.textContent='Could not load audio — try saving the file and dropping it here';statusEl.style.color='#f4212e';}
}
function renderPads(){padGrid.innerHTML='';if(!pads.length){padGrid.innerHTML='<div style="grid-column:1/-1;text-align:center;color:#8899a6;font-size:10px;padding:6px 0;">Drop MP3/WAV files or audio links here</div>';return;}pads.forEach((p,idx)=>{const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;background:#22303c;border-radius:6px;overflow:hidden;border:1px solid #38444d;';const btn=document.createElement('button');btn.textContent=p.name;btn.title=p.name;btn.dataset.padIndex=idx;btn.setAttribute('aria-pressed',String(activeAudioNodes.some(node=>node.pad===p)));btn.style.cssText='flex:1;padding:5px 6px;border:none;background:none;color:#fff;font-size:11px;font-weight:600;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;';btn.onclick=()=>playPad(p);const del=document.createElement('button');del.textContent='×';del.style.cssText='padding:4px 6px;border:none;background:none;color:#8899a6;font-size:12px;cursor:pointer;';del.onclick=()=>{pads.splice(idx,1);savePads();renderPads();};row.appendChild(btn);row.appendChild(del);padGrid.appendChild(row);});}renderPads();function addFileList(files){[...files].forEach(f=>{if(!f.type.startsWith('audio/')&&!f.name.match(/\.(mp3|wav|ogg|m4a|flac)$/i))return;const reader=new FileReader();reader.onload=ev=>{pads.push({name:f.name.replace(/\.[^.]+$/,''),src:ev.target.result});savePads();renderPads();};reader.readAsDataURL(f);});}ui.querySelector('#xsm-addfile').onclick=()=>fileInput.click();fileInput.onchange=e=>{addFileList(e.target.files);fileInput.value='';};ui.querySelector('#xsm-addurl').onclick=()=>{const url=prompt('Paste direct audio URL (.mp3 / .wav / .ogg):');if(!url)return;const name=prompt('Button label:',url.split('/').pop().split('?')[0]||'SFX')||'SFX';pads.push({name,src:url.trim()});savePads();renderPads();};dropZone.ondragover=e=>{e.preventDefault();dropZone.style.borderColor='#1d9bf0';};dropZone.ondragleave=()=>{dropZone.style.borderColor='#38444d';};dropZone.ondrop=e=>{e.preventDefault();dropZone.style.borderColor='#38444d';if(e.dataTransfer.files&&e.dataTransfer.files.length){addFileList(e.dataTransfer.files);return;}const uri=e.dataTransfer.getData('text/uri-list')||e.dataTransfer.getData('text/plain');if(uri&&uri.startsWith('http')){const name=uri.split('/').pop().split('?')[0]||'Web SFX';pads.push({name,src:uri.trim()});savePads();renderPads();}};let syncBusy=false;
async function syncConnections(){if(syncBusy)return;syncBusy=true;let attached=0,connected=0,failed=0;try{for(const pc of trackedPCs){if(pc.connectionState==='closed'){trackedPCs.delete(pc);continue;}try{const count=await lockPC(pc);attached+=count;if(count&&pc.connectionState==='connected')connected+=count;}catch(e){failed++;}}lockEl.textContent=failed?`⚠ Sync failed (${failed})`:connected?`● Mix attached (${connected})`:attached?'○ Attached · connecting':'○ No outgoing audio';lockEl.style.color=failed?'#f4212e':connected?'#00ba7c':'#8899a6';lockEl.title='Shows live mixer tracks attached to connected WebRTC senders. Listener reception is not verified.';}finally{syncBusy=false;}}
ui.querySelector('#xsm-resync').onclick=async()=>{try{if(ctx.state==='suspended')await ctx.resume();await syncConnections();statusEl.textContent='Sync checked · verify sound with a listener';}catch(e){statusEl.textContent='Audio resume failed · retry Sync';statusEl.style.color='#f4212e';}};
setInterval(syncConnections,1000);
const micData=new Uint8Array(micAnalyser.frequencyBinCount);const tabData=new Uint8Array(tabAnalyser.frequencyBinCount);const ttsData=new Uint8Array(ttsAnalyser.frequencyBinCount);const outData=new Uint8Array(outAnalyser.frequencyBinCount);function rms(arr){let s=0;for(let i=0;i<arr.length;i++){const v=(arr[i]-128)/128;s+=v*v;}return Math.sqrt(s/arr.length);}function loop(){if(autoTrimOn&&mixerOn&&!audioStopped&&tabStream?.active&&ctx.state==='running'){musicInputAnalyser.getFloatTimeDomainData(trimSamples);for(const sample of trimSamples)trimPeak=Math.max(trimPeak,Math.abs(sample));trimSampled=true;}micAnalyser.getByteTimeDomainData(micData);tabAnalyser.getByteTimeDomainData(tabData);ttsAnalyser.getByteTimeDomainData(ttsData);outAnalyser.getByteTimeDomainData(outData);const mRms=rms(micData),tRms=rms(tabData),ttsRms=rms(ttsData),oRms=rms(outData);mbar.style.width=Math.min(100,mRms*350)+'%';tbar.style.width=Math.min(100,tRms*350)+'%';ttsbar.style.width=Math.min(100,ttsRms*350)+'%';obar.style.width=Math.min(100,oRms*350)+'%';const now=performance.now();const speaking=(!micMuted&&mRms>(isDucked?0.022:0.038))||(!ttsMuted&&ttsRms>0.015);if(speaking)duckHoldUntil=now+850;if(duckOn&&mixerOn){const shouldDuck=now<duckHoldUntil;if(shouldDuck!==isDucked){isDucked=shouldDuck;duckGain.gain.setTargetAtTime(shouldDuck?0.24:1.0,ctx.currentTime,shouldDuck?0.06:0.35);}}requestAnimationFrame(loop);}/* Rolling tab-audio clips: PCM avoids retaining unplayable fragments of a compressed container. */
class ClipRingBuffer {
  constructor(sampleRate, seconds=30) { this.sampleRate=sampleRate; this.data=new Float32Array(Math.ceil(sampleRate*seconds)); this.write=0; this.length=0; }
  push(samples) { for(const sample of samples){this.data[this.write]=sample;this.write=(this.write+1)%this.data.length;}this.length=Math.min(this.data.length,this.length+samples.length); }
  wav(seconds) {
    const frames=Math.min(this.length,Math.floor(seconds*this.sampleRate));
    if(!frames)throw new Error('The clip buffer is empty.');
    const buffer=new ArrayBuffer(44+frames*2),view=new DataView(buffer);
    const text=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i));};
    text(0,'RIFF');view.setUint32(4,36+frames*2,true);text(8,'WAVE');text(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,this.sampleRate,true);view.setUint32(28,this.sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);text(36,'data');view.setUint32(40,frames*2,true);
    const start=(this.write-frames+this.data.length)%this.data.length;
    let peak=0;
    for(let i=0;i<frames;i++){const value=Math.max(-1,Math.min(1,this.data[(start+i)%this.data.length]));peak=Math.max(peak,Math.abs(value));view.setInt16(44+i*2,Math.round(value*(value<0?32768:32767)),true);}
    return {blob:new Blob([buffer],{type:'audio/wav'}),seconds:frames/this.sampleRate,peak};
  }
}
/* End ClipRingBuffer. */
function installClipper(panel) {
  const section=document.createElement('section');section.id='xsm-clips';section.style.cssText='margin-top:8px;padding:8px;background:#192734;border-radius:8px;';
  section.innerHTML='<strong>Space clips · last 30 seconds</strong><p style="font-size:10px;color:#aab8c2;margin:4px 0;">Share the X tab with audio to record the Space. Speakers: include your mic below to record your own voice too. A silent page alone records silence.</p><label style="display:block;font-size:11px;margin:6px 0;"><input id="xsm-clips-mic" type="checkbox"> Include my mic (uses mixer mute and level)</label><p style="font-size:10px;color:#aab8c2;margin:4px 0;">X’s mute button does not control mic recording. Use the mixer mic mute. Leave mic off if your voice already plays in the shared tab.</p><div style="display:flex;gap:4px;"><button id="xsm-clips-arm">Arm clips</button><button id="xsm-clips-stop" disabled>Stop clips</button><select id="xsm-clips-length" aria-label="Clip length"><option value="10">Last 10s</option><option value="20">Last 20s</option><option value="30" selected>Last 30s</option></select><button id="xsm-clips-save" disabled>Save WAV</button></div><meter id="xsm-clips-meter" aria-label="Clip recording level" min="0" max="1" value="0" style="width:100%;height:8px;margin-top:5px;"></meter><p id="xsm-clips-status" role="status" style="font-size:10px;margin:5px 0 0;">Not armed · no past audio available.</p>';
  for(const el of section.querySelectorAll('button,select'))el.style.cssText='background:#22303c;color:white;border:1px solid #526577;border-radius:5px;padding:4px;font-size:10px;';
  panel.appendChild(section);
  const arm=section.querySelector('#xsm-clips-arm'),stop=section.querySelector('#xsm-clips-stop'),save=section.querySelector('#xsm-clips-save'),length=section.querySelector('#xsm-clips-length'),status=section.querySelector('#xsm-clips-status');
  const includeMic=section.querySelector('#xsm-clips-mic'),meter=section.querySelector('#xsm-clips-meter');
  let session=null,generation=0;
  const supported=!!navigator.mediaDevices?.getDisplayMedia;
  arm.disabled=!supported;if(!supported)status.textContent='Tab audio capture is unavailable in this browser.';
  function dispose(s){if(!s)return;clearInterval(s.timer);if(s.node?.port){s.node.port.onmessage=null;s.node.port.close();}if(s.node?.onaudioprocess)s.node.onaudioprocess=null;if(s.micGate){try{micGain.disconnect(s.micGate);}catch(e){}if(clipMicGain===s.micGate)clipMicGain=null;}for(const node of [s.source,s.micSource,s.micGate,s.node,s.sink]){try{node?.disconnect();}catch(e){}}s.stream?.getTracks().forEach(track=>track.stop());s.micDestination?.stream.getTracks().forEach(track=>track.stop());if(s.context)s.context.close().catch(()=>{});s.ring=null;}
  function halt(message){generation++;const old=session;session=null;dispose(old);arm.disabled=!supported;includeMic.disabled=false;meter.value=0;stop.disabled=true;save.disabled=true;status.textContent=message;}
  function receive(s,samples){if(session!==s||!s.ring)return;s.ring.push(samples);for(const sample of samples)s.peak=Math.max(s.peak,Math.abs(sample));if(s.peak>0.001)s.lastSound=performance.now();}
  function update(s){if(session!==s||!s.ring)return;const available=s.ring.length/s.ring.sampleRate;save.disabled=available<0.1;meter.value=s.peak;s.peak=0;const signal=performance.now()-s.lastSound<1500?'Sound detected':'No sound detected';status.textContent=`Armed · ${available.toFixed(1)}s / 30s buffered · ${s.withMic?'tab + mixer mic':'tab only'} · ${signal} · ${s.label}${s.fallback?' · compatibility mode: keep this tab active':''}${s.lastSave?' · '+s.lastSave:''}`;}
  stop.onclick=()=>halt('Clips stopped · capture released and buffer cleared.');
  arm.onclick=async()=>{
    const token=++generation;arm.disabled=true;includeMic.disabled=true;stop.disabled=false;save.disabled=true;status.textContent='Choose this X tab and enable tab audio in the sharing dialog.';
    const s={stream:null,context:null,ring:null,withMic:includeMic.checked,peak:0,lastSound:-Infinity};session=s;
    try{
      s.stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{suppressLocalAudioPlayback:false},preferCurrentTab:true,selfBrowserSurface:'include'});
      if(token!==generation){dispose(s);return;}
      const audio=s.stream.getAudioTracks().filter(track=>track.readyState==='live');
      if(!audio.length)throw new Error('No tab audio shared. Choose the X tab and enable tab audio.');
      const surface=s.stream.getVideoTracks()[0]?.getSettings().displaySurface;
      if(surface&&surface!=='browser')throw new Error('Choose a browser tab rather than a screen or window.');
      s.label=audio[0].label||'selected tab';
      s.context=new(window.AudioContext||window.webkitAudioContext)({sampleRate:48000});await s.context.resume();
      if(token!==generation){dispose(s);return;}
      s.ring=new ClipRingBuffer(s.context.sampleRate);
      s.source=s.context.createMediaStreamSource(new MediaStream(audio));
      if(s.withMic){
        if(!micStream?.active)await initMic(selectedMicId);
        if(token!==generation){dispose(s);return;}
        if(ctx.state!=='running')await ctx.resume();
        if(token!==generation){dispose(s);return;}
        s.micGate=ctx.createGain();s.micGate.gain.value=audioStopped?0:1;clipMicGain=s.micGate;
        s.micDestination=ctx.createMediaStreamDestination();micGain.connect(s.micGate);s.micGate.connect(s.micDestination);
        s.micSource=s.context.createMediaStreamSource(s.micDestination.stream);
      }
      s.sink=s.context.createGain();s.sink.gain.value=0;s.sink.connect(s.context.destination);
      if(s.context.audioWorklet&&window.AudioWorkletNode){
        const moduleURL=URL.createObjectURL(new Blob([`class SpacesClipPCM extends AudioWorkletProcessor {
          constructor(){super();this.buffer=new Float32Array(2048);this.offset=0;}
          process(inputs){const channels=inputs[0];if(channels&&channels.length){for(let i=0;i<channels[0].length;i++){let value=0;for(const channel of channels)value+=channel[i]||0;this.buffer[this.offset++]=value/channels.length;if(this.offset===this.buffer.length){this.port.postMessage(this.buffer,[this.buffer.buffer]);this.buffer=new Float32Array(2048);this.offset=0;}}}return true;}
        }registerProcessor('spaces-clip-pcm',SpacesClipPCM);`],{type:'text/javascript'}));
        try{await s.context.audioWorklet.addModule(moduleURL);if(token!==generation){dispose(s);return;}s.node=new AudioWorkletNode(s.context,'spaces-clip-pcm');s.node.port.onmessage=event=>receive(s,event.data);}catch(error){if(token!==generation){dispose(s);return;}s.fallback=true;}finally{URL.revokeObjectURL(moduleURL);}
      }else s.fallback=true;
      if(s.fallback){
        s.node=s.context.createScriptProcessor(4096,2,1);
        let previous=0;
        s.node.onaudioprocess=event=>{
          if(session!==s)return;
          const now=performance.now();
          if(previous&&now-previous>1000){s.ring=new ClipRingBuffer(s.context.sampleRate);s.lastSave='Buffer restarted after capture delay';}
          previous=now;
          const input=event.inputBuffer,mono=new Float32Array(input.length);
          for(let channel=0;channel<input.numberOfChannels;channel++){const values=input.getChannelData(channel);for(let i=0;i<mono.length;i++)mono[i]+=values[i]/input.numberOfChannels;}
          receive(s,mono);
        };
      }
      if(token!==generation){dispose(s);return;}
      s.source.connect(s.node);s.micSource?.connect(s.node);s.node.connect(s.sink);
      for(const track of audio)track.addEventListener('ended',()=>{if(session===s)halt('Tab audio ended · buffer cleared. Arm clips again to restart.');},{once:true});
      s.context.addEventListener('statechange',()=>{if(session===s&&s.context.state==='suspended')halt('Audio capture paused · buffer cleared. Arm clips again to restart.');});
      s.timer=setInterval(()=>update(s),500);update(s);
    }catch(error){if(token===generation)halt('Clips not armed: '+String(error.message||error));else dispose(s);}
  };
  save.onclick=()=>{
    if(!session?.ring)return;
    try{
      const clip=session.ring.wav(Number(length.value));
      const url=URL.createObjectURL(clip.blob),anchor=document.createElement('a');anchor.href=url;anchor.download=`space-clip-${new Date().toISOString().replace(/[:.]/g,'-')}-${clip.seconds.toFixed(1)}s.wav`;anchor.style.display='none';document.body.appendChild(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
      session.lastSave=`Saved ${clip.seconds.toFixed(1)}s${clip.peak<0.0001?' · WARNING: clip is silent; check the selected tab and mic option':''}`;update(session);
    }catch(error){status.textContent='Could not save clip: '+String(error.message||error);}
  };
}
/* Native X captions and observed reactions. No account credentials are read. */
class LiveSpaceData {
  constructor(space,startedAt=Date.now()){
    this.space=space;this.startedAt=startedAt;this.events=new Map();this.captions=new Map();this.cursor='';this.interruptions=0;this.capacity=false;this.round=null;this.names=new Map();
    this.segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  }
  setName(user,name,source='manual'){
    if(typeof user!=='string'||!/^\d{1,25}$/.test(user)||typeof name!=='string'||name.length>100||!['manual','event'].includes(source))return false;
    name=name.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g,'').trim();
    if(!name){if(source==='manual')return this.names.delete(user);return false;}
    const previous=this.names.get(user);
    if((source==='event'&&previous?.source==='manual')||(previous?.name===name&&previous.source===source)||(!previous&&this.names.size>=20000))return false;
    this.names.set(user,{name,source});return true;
  }
  account(user){return this.names.get(user)?.name||'Account '+user;}
  accept(event,history=false){
    if(!event||typeof event!=='object')return false;
    const ts=typeof event.ts==='string'&&/^\d{13,24}$/.test(event.ts)?event.ts:'';
    if(!ts)return false;
    if(!history&&(!this.cursor||BigInt(ts)>BigInt(this.cursor)))this.cursor=ts;
    const at=Number(ts.slice(0,-6));
    const user=typeof event.userId==='string'&&/^\d{1,25}$/.test(event.userId)?event.userId:null;
    const message=typeof event.message==='string'?event.message.trim():'';
    if(!user||!message||!Number.isFinite(at)||at<0)return false;
    const key=event.chatType===2?ts+':'+user+':'+message.normalize('NFC').replace(/\uFE0F/g,''):typeof event.legacyUuid==='string'&&event.legacyUuid.length<=160&&event.legacyUuid?event.legacyUuid:ts+':'+user+':'+message;
    if(event.chatType===45){
      if(message.length>4000)return false;
      const previous=this.captions.get(key);
      if(previous?.final&&event.final===false)return false;
      this.setName(user,event.displayName||event.userName,'event');
      this.captions.set(key,{key,user,message,at,final:event.final!==false});
      if(this.captions.size>200){let oldest=null;for(const line of this.captions.values())if(!oldest||line.at<oldest.at)oldest=line;this.captions.delete(oldest.key);}
      return true;
    }
    if(event.chatType!==2||message.length>64||!this.segmenter||[...this.segmenter.segment(message)].length!==1)return false;
    if(!/\p{Extended_Pictographic}/u.test(message)&&!/^\p{Regional_Indicator}{2}$/u.test(message)&&! /^[0-9#*]\uFE0F?\u20E3$/u.test(message))return false;
    const renamed=this.setName(user,event.displayName||event.userName,'event');
    if(this.events.has(key))return renamed;
    if(this.events.size>=20000){this.capacity=true;return false;}
    this.events.set(key,{key,ts,user,emoji:message.normalize('NFC').replace(/\uFE0F/g,''),at,history:history||event.isBackfill===true||at<this.startedAt});
    if(this.round&&this.round.endedAt===null&&!history&&!event.isBackfill&&at>=this.round.startedAt&&at<=Date.now()+60000)this.round.keys.add(key);
    return true;
  }
  resetRound(now=Date.now(),target=''){this.round={startedAt:now,endedAt:null,target,keys:new Set()};}
  finishRound(now=Date.now()){if(this.round&&this.round.endedAt===null)this.round.endedAt=now;}
  counts({user='',emoji='',target='',round=false,recent=false,now=Date.now()}={}){
    const emojis=new Map(),users=new Map();let total=0,earlier=0,earliest=null,latest=null;
    for(const event of this.events.values()){
      if(round&&(!this.round||!this.round.keys.has(event.key)))continue;
      if(target&&event.emoji.replace(/\p{Emoji_Modifier}/gu,'')!==target)continue;
      if((user&&event.user!==user)||(emoji&&event.emoji!==emoji)||(recent&&(event.at<now-300000||event.at>now+60000)))continue;
      total++;if(event.history)earlier++;earliest=earliest===null?event.at:Math.min(earliest,event.at);latest=latest===null?event.at:Math.max(latest,event.at);
      emojis.set(event.emoji,(emojis.get(event.emoji)||0)+1);users.set(event.user,(users.get(event.user)||0)+1);
    }
    const sorted=map=>[...map].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    return {total,earlier,earliest,latest,emojis:sorted(emojis),users:sorted(users)};
  }
  snapshot(){return {version:1,names:[...this.names],space:this.space,startedAt:this.startedAt,cursor:this.cursor,interruptions:this.interruptions,round:this.round?{startedAt:this.round.startedAt,endedAt:this.round.endedAt,target:this.round.target,keys:[...this.round.keys]}:null,reactions:[...this.events.values()],captions:[...this.captions.values()]};}
  static restore(saved){
    if(saved?.version!==1||!/^[A-Za-z0-9]{10,16}$/.test(saved.space)||!Number.isFinite(saved.startedAt)||!Array.isArray(saved.reactions)||saved.reactions.length>20000||!Array.isArray(saved.captions)||saved.captions.length>200)return null;
    const model=new LiveSpaceData(saved.space,saved.startedAt);
    for(const e of saved.reactions){if(e&&typeof e.key==='string'&&Number.isSafeInteger(e.at)&&e.at>=0)model.accept({chatType:2,userId:e.user,message:e.emoji,ts:typeof e.ts==='string'?e.ts:String(e.at)+'000000',legacyUuid:e.key},e.history===true);}
    for(const e of saved.captions){if(e&&typeof e.key==='string'&&Number.isSafeInteger(e.at)&&e.at>=0)model.accept({chatType:45,userId:e.user,message:e.message,ts:String(e.at)+'000000',legacyUuid:e.key,final:e.final},true);}
    if(Array.isArray(saved.names)&&saved.names.length<=20000)for(const entry of saved.names){if(Array.isArray(entry)&&entry.length===2&&entry[1])model.setName(entry[0],entry[1].name,entry[1].source);}
    model.cursor=typeof saved.cursor==='string'&&/^\d{13,24}$/.test(saved.cursor)?saved.cursor:'';
    model.interruptions=Number.isInteger(saved.interruptions)&&saved.interruptions>=0?Math.min(saved.interruptions,1000000):0;
    if(saved.round&&Number.isSafeInteger(saved.round.startedAt)&&saved.round.startedAt>=0&&(saved.round.endedAt===null||(Number.isSafeInteger(saved.round.endedAt)&&saved.round.endedAt>=saved.round.startedAt))&&Array.isArray(saved.round.keys)&&saved.round.keys.length<=20000){
      model.round={startedAt:saved.round.startedAt,endedAt:saved.round.endedAt,target:['','❤','👏','🔥','😂','👍'].includes(saved.round.target)?saved.round.target:'',keys:new Set(saved.round.keys.filter(key=>model.events.has(key)&&model.events.get(key).at>=saved.round.startedAt))};
    }
    return model;
  }
}
/* End LiveSpaceData. */
function installLivePanel(panel,onSpace=()=>{}){
  const section=document.createElement('section');section.id='xsm-live';
  section.innerHTML=`<p style="margin:0 0 8px;color:#aab8c2;font-size:11px;">Whole-Space captions and observed reactions · experimental X feed</p>
    <label style="display:block;font-size:12px;margin-bottom:6px;"><input id="xsm-live-this-tab" type="checkbox" checked> Use the Space open in this tab</label>
    <p id="xsm-live-detected" role="status" style="font-size:11px;margin:5px 0 8px;overflow-wrap:anywhere;"></p>
    <label id="xsm-live-manual" hidden style="font-size:11px;">Space link or ID<input id="xsm-live-space" type="text" autocomplete="off" spellcheck="false" placeholder="https://x.com/i/spaces/…" style="box-sizing:border-box;width:100%;margin:4px 0 6px;padding:7px;border:1px solid #526577;border-radius:6px;background:#0f1419;color:#fff;"></label>
    <div style="display:flex;gap:5px;flex-wrap:wrap;"><button id="xsm-live-connect">Connect</button><button id="xsm-live-stop" disabled>Stop feed</button><button id="xsm-live-history">Load replay history</button><button id="xsm-live-history-stop" hidden>Cancel replay</button></div>
    <p id="xsm-live-status" role="status" style="font-size:11px;margin:8px 0 4px;">Not connected. No reactions collected.</p>
    <p id="xsm-live-history-status" role="status" style="color:#aab8c2;font-size:10px;margin:4px 0;">Replay history is optional and may be unavailable while live.</p>
    <p id="xsm-live-coverage" style="font-size:10px;color:#aab8c2;margin:6px 0;"></p>
    <label style="display:block;font-size:10px;color:#aab8c2;margin:6px 0;"><input id="xsm-live-remember" type="checkbox"> Remember this Space on this site (captions + stats)</label>
    <div role="group" aria-label="Live view" style="display:flex;gap:5px;margin:8px 0;"><button id="xsm-live-view-captions" aria-pressed="true">Captions</button><button id="xsm-live-view-reactions" aria-pressed="false">Reactions</button><button id="xsm-live-export">Export JSON</button><button id="xsm-live-clear">Clear</button></div>
    <div id="xsm-live-captions-view"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>Live captions</strong><label style="font-size:10px;"><input id="xsm-live-follow" type="checkbox" checked> Follow</label></div><div id="xsm-live-captions" role="log" aria-label="Space captions" style="height:210px;overflow:auto;margin-top:6px;padding:8px;background:#0f1419;border-radius:8px;"></div></div>
    <div id="xsm-live-reactions-view" hidden>
      <div style="padding:8px;background:#164361;border-radius:7px;margin-bottom:8px;">
        <strong>Reaction competition</strong><label style="display:block;margin:6px 0;font-size:11px;">Count <select id="xsm-live-target" aria-label="Competition reaction"><option value="">All reactions</option><option value="❤">❤ Hearts</option><option value="👏">👏 Claps</option><option value="🔥">🔥 Fire</option><option value="😂">😂 Laughs</option><option value="👍">👍 Thumbs up</option></select></label>
        <button id="xsm-live-round-reset">Start round / reset counter</button> <button id="xsm-live-round-end" disabled>Finish round</button>
        <p id="xsm-live-round-status" role="status" style="font-size:11px;margin:6px 0 0;">Start a round to count new live reactions from zero.</p>
      </div><div style="display:flex;align-items:center;justify-content:space-between;gap:5px;"><strong id="xsm-live-total">No observed reactions</strong><select id="xsm-live-window" aria-label="Reaction time range"><option value="all">All collected</option><option value="recent">Last 5 minutes</option><option value="round">Competition round</option></select></div>
      <input id="xsm-live-user-search" aria-label="Filter reactions by account ID" inputmode="numeric" maxlength="25" placeholder="Filter by full account ID…" style="box-sizing:border-box;width:100%;margin-top:6px;padding:6px;background:#0f1419;color:#fff;border:1px solid #526577;border-radius:6px;"><p id="xsm-live-filter" style="font-size:11px;margin:6px 0;"></p><button id="xsm-live-reset-filter" hidden>Clear account / emoji row filter</button>
      <div id="xsm-live-name-editor" hidden style="margin:7px 0;"><label style="font-size:11px;">Name for selected account<input id="xsm-live-name" maxlength="100" placeholder="Display name or @handle" style="box-sizing:border-box;width:100%;padding:6px;margin:4px 0;background:#0f1419;color:#fff;border:1px solid #526577;border-radius:6px;"></label><button id="xsm-live-save-name">Save name</button><span id="xsm-live-name-status" role="status" style="display:block;font-size:10px;margin-top:4px;"></span></div>
      <div style="display:grid;grid-template-columns:0.8fr 1.2fr;gap:8px;margin-top:8px;"><div><strong style="font-size:11px;">By emoji</strong><div id="xsm-live-emojis" style="max-height:190px;overflow:auto;margin-top:5px;"></div></div><div><strong style="font-size:11px;">Top observed reactors</strong><div id="xsm-live-users" style="max-height:190px;overflow:auto;margin-top:5px;"></div></div></div>
      <p style="font-size:10px;color:#aab8c2;margin-bottom:0;">Click an emoji or account to filter. Profile ↗ opens X. Counts are individual emoji events, not attendance or speaking time. Competition targets include skin-tone variants. A reset keeps captions and collection history; replay events never enter a round. Ties share a rank. Names appear when supplied with events. Select an account to add a name locally; Profile ↗ helps identify it. Names are labels, not verified identities.</p></div>`;
  panel.appendChild(section);
  const get=id=>section.querySelector('#xsm-live-'+id),input=get('space'),connect=get('connect'),stop=get('stop'),history=get('history'),status=get('status'),historyStatus=get('history-status'),coverage=get('coverage'),remember=get('remember'),captions=get('captions');
  for(const el of section.querySelectorAll('button,select'))el.style.cssText='padding:5px 7px;border:1px solid #526577;border-radius:6px;background:#22303c;color:#fff;font-size:11px;cursor:pointer;';
  let model=null,running=false,controller=null,historyController=null,runId=0,retryTimer=null,saveTimer=null,renderTimer=null,recentTimer=null,historyCursor='',historyDone=false,storageError='',filterUser='',filterEmoji='',view='captions';
  const storageKey='xsm_live_v1',sessionId=crypto.getRandomValues(new Uint32Array(1))[0],allowedOrigin=['x.com','www.x.com'].includes(location.hostname);
  const spaceOf=value=>{const text=value.trim();if(/^[A-Za-z0-9]{10,16}$/.test(text))return text;try{const url=new URL(text);if(url.protocol!=='https:'||!['x.com','www.x.com','twitter.com','www.twitter.com'].includes(url.hostname))return null;return /^\/i\/spaces\/([A-Za-z0-9]{10,16})(?:\/|$)/.exec(url.pathname)?.[1]||null;}catch(e){return null;}};
  const followTab=get('this-tab');
  function currentSpace(){
    if(!allowedOrigin)return null;
    const fromURL=spaceOf(location.href);if(fromURL)return fromURL;
    const candidates=new Set();
    for(const link of document.querySelectorAll('[role="dialog"] a[href*="/i/spaces/"]')){
      if(ui.contains(link)||!link.getClientRects().length||link.closest('[hidden],[aria-hidden="true"]')||getComputedStyle(link).visibility==='hidden')continue;
      const id=spaceOf(link.href);if(id)candidates.add(id);
    }
    return candidates.size===1?[...candidates][0]:null;
  }
  function syncCurrentSpace(){
    if(!followTab.checked)return;
    const id=currentSpace(),previous=input.value;
    input.value=id||'';
    get('detected').replaceChildren();
    if(id){const link=document.createElement('a');link.href='https://x.com/i/spaces/'+id;link.textContent='Space '+id;link.target='_blank';link.rel='noopener noreferrer';link.style.color='#71c5ff';get('detected').append('This tab: ',link);}
    else get('detected').textContent=allowedOrigin?'Open the Space in this tab. If it is minimized or cannot be detected, uncheck the option to paste its link.':'Open the mixer on the X tab containing your Space.';
    if(id&&previous!==id&&model&&model.space!==id){
      stopFeed('Different Space detected. Connect this Space to start its collection; previous results remain available to export.');
      historyController?.abort();
    }
    connect.disabled=!allowedOrigin||running||!id;
    history.disabled=!allowedOrigin||!!historyController||!id;
  }
  followTab.onchange=()=>{
    get('manual').hidden=followTab.checked;get('detected').hidden=!followTab.checked;
    connect.textContent=followTab.checked?'Connect this Space':'Connect';
    if(followTab.checked){input.value='';syncCurrentSpace();}
    else{input.value=model?.space||input.value;connect.disabled=!allowedOrigin||running;history.disabled=!allowedOrigin||!!historyController;}
  };
  const time=value=>new Date(value).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  function persist(){
    if(saveTimer||!remember.checked||!model)return;
    saveTimer=setTimeout(()=>{saveTimer=null;try{localStorage.setItem(storageKey,JSON.stringify(model.snapshot()));storageError='';}catch(e){storageError='Local save failed; export JSON to keep your data.';}render();},1000);
  }
  function scheduleRender(){if(renderTimer)return;renderTimer=setTimeout(()=>{renderTimer=null;render();persist();},200);}
  function plain(tag,text){const el=document.createElement(tag);el.textContent=text;return el;}
  function render(){
    const all=model?.counts();
    coverage.textContent=model?`Space ${model.space} · collection started ${time(model.startedAt)} · ${all.total} reactions · ${all.earlier} recovered/backfilled · ${model.interruptions} connection interruptions. ${all.earliest!==null?'Earliest reaction '+time(all.earliest)+'. ':''}Full-Space totals unverified.${model.capacity?' Reaction limit reached (20,000); collection stopped.':''}${storageError?' '+storageError:''}`:'Counts cover received events only. Silent and anonymous listeners are not a participant roster.';
    get('export').disabled=!model;get('clear').disabled=!model;
    get('round-reset').disabled=!model;get('round-end').disabled=!model?.round||model.round.endedAt!==null;
    const round=model?.round;
    get('round-status').textContent=round?`${round.endedAt===null?'Round live':'Round finished'} · started ${time(round.startedAt)}${round.endedAt===null?'':' · finished '+time(round.endedAt)} · ${model.counts({round:true,target:get('target').value}).total} target reactions · ${model.counts({round:true,target:get('target').value}).users.length} observed participants`:'Start a round to count new live reactions from zero.';
    const stats=model?.counts({user:filterUser,emoji:filterEmoji,target:get('target').value,round:get('window').value==='round',recent:get('window').value==='recent'});
    get('total').textContent=stats?`${stats.total} reactions · ${stats.users.length} reactors`:'No observed reactions';
    get('filter').textContent=(filterUser?(model?.account(filterUser)||'Account '+filterUser)+' · ':'')+(filterEmoji?'Emoji '+filterEmoji:get('target').value?'Target '+get('target').selectedOptions[0].textContent:'All emoji types');
    get('reset-filter').hidden=!filterUser&&!filterEmoji;
    get('name-editor').hidden=!filterUser||!model;
    for(const [id,entries] of [['emojis',stats?.emojis||[]],['users',stats?.users||[]]]){
      const list=get(id);list.replaceChildren();
      if(!entries.length)list.appendChild(plain('p',model?'No matching reactions received.':'Connect to collect reactions.'));
      let rank=0,previousCount=null,position=0;
      for(const [key,count] of entries.slice(0,100)){
        position++;if(count!==previousCount)rank=position;previousCount=count;
        const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:4px;margin-bottom:4px;';
        const button=plain('button',(id==='emojis'?key:'#'+rank+' '+model.account(key))+' · '+count);button.type='button';if(id==='users')button.title='Account '+key+' · '+(model.names.get(key)?.source==='manual'?'Locally assigned name':'Received identity, unverified');button.style.cssText='min-width:0;flex:1;text-align:left;overflow-wrap:anywhere;padding:6px;background:#192734;border:1px solid #38444d;border-radius:5px;color:#fff;font-size:11px;cursor:pointer;';
        button.onclick=()=>{if(id==='emojis')filterEmoji=key;else{filterUser=key;get('user-search').value=key;get('name').value=model.names.get(key)?.name||'';get('name-status').textContent='Account '+key;}render();};row.appendChild(button);
        if(id==='users'){const link=plain('a','↗');link.href='https://x.com/i/user/'+key;link.target='_blank';link.rel='noopener noreferrer';link.title='Open '+model.account(key)+' (account '+key+') on X';link.style.color='#71c5ff';row.appendChild(link);}
        list.appendChild(row);
      }
    }
    if(view==='captions'){
      const scroll=captions.scrollTop;captions.replaceChildren();
      const lines=model?[...model.captions.values()].sort((a,b)=>a.at-b.at):[];
      if(!lines.length)captions.appendChild(plain('p','Captions will appear here when X supplies them. Captions may be unavailable for this Space.'));
      for(const line of lines){const row=plain('p',`${time(line.at)} · ${model.account(line.user)}${line.final?'':' · interim'}\n${line.message}`);row.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 10px;line-height:1.5;';captions.appendChild(row);}
      captions.scrollTop=get('follow').checked?captions.scrollHeight:scroll;
    }
  }
  function stopFeed(message='Feed stopped. Collected data kept in this panel.'){
    const wasRunning=running;running=false;runId++;controller?.abort();controller=null;clearTimeout(retryTimer);retryTimer=null;connect.disabled=false;stop.disabled=true;
    if(model&&wasRunning)model.interruptions++;status.textContent=message;render();persist();
  }
  function selectSpace(){
    if(!allowedOrigin)return null;
    if(followTab.checked)syncCurrentSpace();
    const id=spaceOf(input.value);if(!id){status.textContent='Enter an X Space link or its 10–16 character ID.';return null;}
    if(!model||model.space!==id){stopFeed();historyController?.abort();historyController=null;history.disabled=false;model=new LiveSpaceData(id);historyCursor='';historyDone=false;filterUser='';filterEmoji='';get('user-search').value='';get('history-stop').hidden=true;history.textContent='Load replay history';historyStatus.textContent='Replay history is optional and may be unavailable while live.';render();persist();}
    onSpace(id);return id;
  }
  async function readEvents(response,ctl,take){
    const signal=ctl.signal;
    if(!response.ok)throw new Error('HTTP '+response.status);
    if(!response.body)throw new Error('Streaming responses unavailable');
    const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',last=Date.now();
    const watchdog=setInterval(()=>{if(Date.now()-last>90000)ctl.abort();},15000);
    const line=text=>{if(text.trim())try{take(JSON.parse(text));}catch(e){if(e?.message==='Collection limit reached')throw e;}};
    try{
      while(!signal.aborted){const {value,done}=await reader.read();if(done){buffer+=decoder.decode();if(buffer.trim())line(buffer);break;}last=Date.now();buffer+=decoder.decode(value,{stream:true});if(buffer.length>262144)throw new Error('Feed line exceeded size limit');let end;while((end=buffer.indexOf('\n'))>=0){line(buffer.slice(0,end));buffer=buffer.slice(end+1);}}
    }finally{clearInterval(watchdog);try{await reader.cancel();}catch(e){}reader.releaseLock();}
  }
  function feedURL(id,replay=false,cursor=''){
    const url=new URL('https://api.x.com/live-chat');url.searchParams.set('broadcastId',id);url.searchParams.set('sessionId',String(sessionId));if(replay)url.searchParams.set('replay','1');if(cursor)url.searchParams.set('cursor',cursor);return url.href;
  }
  async function openFeed(token,id,attempt=0){
    if(!running||token!==runId)return;
    const target=model,ctl=new AbortController();controller=ctl;let delay=1000;
    try{
      status.textContent='Connecting to X…';
      const response=await fetch(feedURL(id,false,target.cursor),{credentials:'omit',headers:{Accept:'application/x-ndjson'},signal:ctl.signal});
      if(token!==runId)return;
      if(!response.ok){const code=response.status;if([400,401,403,404].includes(code)){stopFeed(`X feed unavailable (HTTP ${code}). Check the Space is live; try replay history if it ended.`);return;}throw new Error('HTTP '+code);}
      status.textContent='Connected · collecting received captions and reactions';attempt=0;
      await readEvents(response,ctl,event=>{if(token!==runId||model!==target)return;if(target.accept(event))scheduleRender();if(target.capacity)throw new Error('Collection limit reached');});
    }catch(error){
      if(token!==runId||!running)return;
      if(target.capacity){stopFeed('Reaction limit reached (20,000). Export or clear to start another collection.');return;}
      delay=Math.min(60000,2000*2**Math.min(attempt,5));status.textContent=`Feed interrupted (${error.name==='AbortError'?'no events for 90s':String(error.message||error)}). Retrying; coverage may have gaps.`;
    }finally{if(controller===ctl)controller=null;}
    if(running&&token===runId){target.interruptions++;render();persist();if(delay===1000)status.textContent='Feed disconnected · reconnecting; coverage may have gaps.';retryTimer=setTimeout(()=>openFeed(token,id,attempt+1),delay);}
  }
  connect.onclick=()=>{const id=selectSpace();if(!id)return;if(model.capacity){status.textContent='Reaction limit reached. Export or clear before connecting again.';return;}running=true;connect.disabled=true;stop.disabled=false;const token=++runId;persist();openFeed(token,id);};
  stop.onclick=()=>stopFeed();
  history.onclick=async()=>{
    const id=selectSpace();if(!id)return;if(historyDone){historyStatus.textContent='Replay pagination finished. Full-history completeness is unverified.';return;}
    const target=model,ctl=new AbortController();historyController=ctl;history.disabled=true;get('history-stop').hidden=false;let pages=0;
    try{
      for(;pages<20;pages++){
        if(ctl.signal.aborted||target!==model)return;
        historyStatus.textContent=`Loading replay page ${pages+1} · counts remain partial…`;
        let last='',received=0;const previous=historyCursor;
        const timeout=setTimeout(()=>ctl.abort(),20000);
        try{
          const response=await fetch(feedURL(id,true,historyCursor),{credentials:'omit',headers:{Accept:'application/x-ndjson'},signal:ctl.signal});
          await readEvents(response,ctl,event=>{if(target!==model||ctl.signal.aborted)return;received++;if(typeof event.ts==='string'&&/^\d{13,24}$/.test(event.ts)&&(!last||BigInt(event.ts)>BigInt(last)))last=event.ts;if(target.accept(event,true))scheduleRender();if(target.capacity)throw new Error('Collection limit reached');});
        }finally{clearTimeout(timeout);}
        if(!received||!last||last===previous){historyDone=true;break;}
        historyCursor=last;
      }
      historyStatus.textContent=historyDone?'Replay pagination finished · full-history completeness unverified.':'Loaded 20 replay pages · history is partial. Click Load more replay to continue.';
      history.textContent=historyDone?'Replay loaded':'Load more replay';
    }catch(error){if(target===model)historyStatus.textContent=ctl.signal.aborted?'Replay request stopped or timed out · recovered events kept.':`Replay unavailable (${String(error.message||error)}). It may be unavailable while live or not retained. Recovered events kept.`;}
    finally{if(historyController===ctl){historyController=null;history.disabled=false;get('history-stop').hidden=true;}if(target===model){render();persist();}}
  };
  get('history-stop').onclick=()=>{historyController?.abort();historyStatus.textContent='Replay canceled · recovered events kept.';};
  remember.onchange=()=>{if(remember.checked)persist();else{clearTimeout(saveTimer);saveTimer=null;try{localStorage.removeItem(storageKey);}catch(e){}storageError='';render();}};
  function switchView(next){view=next;get('captions-view').hidden=next!=='captions';get('reactions-view').hidden=next!=='reactions';get('view-captions').setAttribute('aria-pressed',String(next==='captions'));get('view-reactions').setAttribute('aria-pressed',String(next==='reactions'));clearInterval(recentTimer);if(next==='reactions')recentTimer=setInterval(render,10000);render();}
  get('view-captions').onclick=()=>switchView('captions');get('view-reactions').onclick=()=>switchView('reactions');get('window').onchange=render;
  get('target').onchange=()=>{filterEmoji='';filterUser='';get('user-search').value='';if(model?.round)model.round.target=get('target').value;render();persist();};
  get('round-reset').onclick=()=>{if(!model)return;model.resetRound(Date.now(),get('target').value);filterUser='';filterEmoji='';get('user-search').value='';get('window').value='round';render();persist();};
  get('round-end').onclick=()=>{if(!model)return;model.finishRound();render();persist();};
  get('user-search').oninput=()=>{filterUser=get('user-search').value.replace(/\D/g,'');get('user-search').value=filterUser;get('name').value=model?.names.get(filterUser)?.name||'';get('name-status').textContent=filterUser?'Account '+filterUser:'';render();};
  get('save-name').onclick=()=>{if(!model||!filterUser)return;model.setName(filterUser,get('name').value);get('name-status').textContent='Account '+filterUser+' · name saved in this collection';render();persist();};
  get('reset-filter').onclick=()=>{filterUser='';filterEmoji='';get('user-search').value='';render();};
  get('clear').onclick=()=>{stopFeed('Collection cleared. Connect to start a new observation window.');historyController?.abort();historyController=null;history.disabled=false;const id=model?.space;model=id?new LiveSpaceData(id):null;get('window').value='all';historyCursor='';historyDone=false;history.textContent='Load replay history';historyStatus.textContent='History not loaded.';filterUser='';filterEmoji='';get('user-search').value='';get('history-stop').hidden=true;render();persist();};
  get('export').onclick=()=>{if(!model)return;const report={...model.snapshot(),exportedAt:new Date().toISOString(),coverage:'Observed events only; full-Space completeness unverified',counts:model.counts(),competition:model.round?{target:get('target').value,counts:model.counts({round:true,target:get('target').value})}:null,replayPaginationFinished:historyDone};const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const anchor=document.createElement('a');anchor.href=url;anchor.download='space-'+model.space+'-observed.json';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),60000);};
  input.value=currentSpace()||'';
  try{const raw=localStorage.getItem(storageKey);if(raw&&raw.length<=6000000){const restored=LiveSpaceData.restore(JSON.parse(raw));if(restored&&(!input.value||input.value===restored.space)){model=restored;model.interruptions++;input.value=restored.space;remember.checked=true;status.textContent='Saved collection restored · feed is stopped. Time while closed was not collected.';}}}catch(e){storageError='Saved collection could not be restored.';}
  if(model){onSpace(model.space);if(model.round){get('target').value=model.round.target;get('window').value='round';}}
  window.addEventListener('pagehide',()=>{if(remember.checked&&model){clearTimeout(saveTimer);try{localStorage.setItem(storageKey,JSON.stringify(model.snapshot()));}catch(e){}}});
  if(!allowedOrigin){connect.disabled=true;history.disabled=true;status.textContent='Open this bookmarklet on x.com to connect. This page can preview the panel; X restricts feed access to its own site.';}
  connect.textContent='Connect this Space';
  syncCurrentSpace();
  window.addEventListener('popstate',syncCurrentSpace);window.addEventListener('hashchange',syncCurrentSpace);
  const tabWatch=setInterval(()=>{if(!section.isConnected){clearInterval(tabWatch);window.removeEventListener('popstate',syncCurrentSpace);window.removeEventListener('hashchange',syncCurrentSpace);return;}syncCurrentSpace();},1500);
  render();
}
function installNotesPanel(panel){
  const section=document.createElement('section');section.id='xsm-notes';
  section.innerHTML=`<strong>Notes & talking points</strong><p style="font-size:11px;color:#aab8c2;margin:5px 0 10px;">Private to this browser and site. Nothing is posted to X. Notes save automatically; export to keep a copy.</p>
    <label style="display:block;font-size:11px;">Notebook<select id="xsm-notes-book" aria-label="Notes notebook" style="box-sizing:border-box;width:100%;margin:5px 0 8px;"></select></label>
    <div id="xsm-notes-next" style="padding:9px;background:#164361;border-radius:7px;overflow-wrap:anywhere;margin-bottom:8px;"></div>
    <form id="xsm-notes-form" style="display:flex;gap:5px;margin-bottom:7px;"><input id="xsm-notes-point" aria-label="New talking point" placeholder="Add a talking point…" maxlength="280" style="min-width:0;flex:1;background:#0f1419;color:#fff;border:1px solid #526577;border-radius:6px;padding:7px;"><button type="submit">Add</button></form>
    <div id="xsm-notes-points" aria-label="Talking points" style="max-height:150px;overflow:auto;margin-bottom:10px;"></div>
    <label style="display:block;font-size:11px;">Scratchpad<textarea id="xsm-notes-text" maxlength="20000" placeholder="Names, questions, reminders, follow-ups…" style="box-sizing:border-box;display:block;width:100%;height:130px;resize:vertical;max-height:240px;margin:5px 0 7px;padding:8px;background:#0f1419;color:#fff;border:1px solid #526577;border-radius:6px;font:12px/1.5 system-ui;"></textarea></label>
    <div style="display:flex;gap:5px;"><button id="xsm-notes-time">Insert time</button><button id="xsm-notes-export">Export notes</button></div><p id="xsm-notes-status" role="status" style="font-size:10px;color:#aab8c2;margin:7px 0 0;"></p>`;
  panel.appendChild(section);
  const get=id=>section.querySelector('#xsm-notes-'+id),book=get('book'),text=get('text'),point=get('point'),list=get('points'),status=get('status');
  for(const el of section.querySelectorAll('button,select'))el.style.cssText='padding:5px 7px;border:1px solid #526577;border-radius:6px;background:#22303c;color:#fff;font-size:11px;cursor:pointer;';
  const key='xsm_notes_v1';let records=[],current='general',storageFailed=false,timer=null;
  try{const raw=localStorage.getItem(key);if(raw&&raw.length<=1000000){const saved=JSON.parse(raw);if(Array.isArray(saved))records=saved.slice(0,10).filter(r=>r&&typeof r.id==='string'&&(r.id==='general'||/^[A-Za-z0-9]{10,16}$/.test(r.id))&&typeof r.text==='string'&&r.text.length<=20000&&Array.isArray(r.points)&&r.points.length<=50).map(r=>({id:r.id,text:r.text,updated:Number(r.updated)||0,points:r.points.filter(p=>p&&typeof p.text==='string'&&p.text.length<=280).map(p=>({text:p.text,done:p.done===true}))}));}}catch(e){storageFailed=true;}
  function record(){return records.find(r=>r.id===current);}
  function save(){clearTimeout(timer);timer=null;const r=record();r.updated=Date.now();try{localStorage.setItem(key,JSON.stringify(records));storageFailed=false;}catch(e){storageFailed=true;}status.textContent=storageFailed?'Local save failed · notes remain in this panel. Export a copy.':'Saved in this browser · '+new Date(r.updated).toLocaleTimeString();}
  function render(){
    book.replaceChildren();for(const r of records){const option=document.createElement('option');option.value=r.id;option.textContent=r.id==='general'?'General / preparation':'Space '+r.id;book.appendChild(option);}book.value=current;
    const r=record();text.value=r.text;list.replaceChildren();
    get('next').textContent=r.points.find(p=>!p.done)?'Up next: '+r.points.find(p=>!p.done).text:r.points.length?'All talking points checked.':'Add your agenda, questions, or speaker reminders.';
    r.points.forEach((p,index)=>{
      const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:4px;padding:5px 0;border-bottom:1px solid #38444d;';
      const label=document.createElement('label');label.style.cssText='flex:1;min-width:0;overflow-wrap:anywhere;font-size:12px;';
      const check=document.createElement('input');check.type='checkbox';check.checked=p.done;check.onchange=()=>{p.done=check.checked;save();render();};label.append(check,document.createTextNode(p.text));if(p.done)label.style.color='#8899a6';row.appendChild(label);
      for(const [symbol,name,action,disabled] of [['↑','Move talking point up',()=>{[r.points[index-1],r.points[index]]=[p,r.points[index-1]];},index===0],['↓','Move talking point down',()=>{[r.points[index+1],r.points[index]]=[p,r.points[index+1]];},index===r.points.length-1],['×','Remove talking point',()=>r.points.splice(index,1),false]]){const button=document.createElement('button');button.textContent=symbol;button.setAttribute('aria-label',name+': '+p.text);button.disabled=disabled;button.style.cssText='background:#22303c;color:#aab8c2;border:1px solid #38444d;border-radius:4px;padding:3px 5px;cursor:pointer;';button.onclick=()=>{action();save();render();};row.appendChild(button);}
      list.appendChild(row);
    });
    if(!r.points.length){const empty=document.createElement('p');empty.textContent='No talking points yet.';empty.style.cssText='color:#aab8c2;font-size:11px;';list.appendChild(empty);}
    get('form').querySelector('button').disabled=r.points.length>=50;
    status.textContent=storageFailed?'Local save unavailable · export a copy.':r.updated?'Saved in this browser · '+new Date(r.updated).toLocaleTimeString():'Autosaves locally · up to 10 notebooks. Export before removing site data.';
  }
  function select(id){
    if(timer)save();
    if(!records.some(r=>r.id===id)){
      if(records.length>=10){status.textContent='Notebook limit reached (10). Choose an existing notebook; export to keep a copy.';return;}
      records.push({id,text:'',points:[],updated:0});
    }
    current=id;render();
  }
  book.onchange=()=>select(book.value);
  get('form').onsubmit=event=>{event.preventDefault();const value=point.value.trim();if(!value||record().points.length>=50)return;record().points.push({text:value,done:false});point.value='';save();render();point.focus();};
  text.oninput=()=>{record().text=text.value;clearTimeout(timer);timer=setTimeout(save,300);status.textContent='Saving locally…';};
  get('time').onclick=()=>{const stamp='['+new Date().toLocaleTimeString()+'] ';if(text.value.length+stamp.length>20000)return;text.setRangeText(stamp,text.selectionStart,text.selectionEnd,'end');record().text=text.value;save();text.focus();};
  get('export').onclick=()=>{if(timer)save();const r=record(),body=(r.id==='general'?'Preparation notes':'Space '+r.id)+'\n\nTalking points\n'+r.points.map(p=>(p.done?'[x] ':'[ ] ')+p.text).join('\n')+'\n\nNotes\n'+r.text+'\n';const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'})),anchor=document.createElement('a');anchor.href=url;anchor.download='space-notes-'+r.id+'.txt';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),60000);};
  window.addEventListener('pagehide',()=>{if(timer)save();});
  select(/^\/i\/spaces\/([A-Za-z0-9]{10,16})(?:\/|$)/.exec(location.pathname)?.[1]||'general');
  return select;
}

function installCompactPanels(){
  const mixer=document.createElement('section');mixer.id='xsm-panel-mixer';
  while(panelBody.firstChild)mixer.appendChild(panelBody.firstChild);
  const padsPanel=document.createElement('section');padsPanel.id='xsm-panel-pads';padsPanel.appendChild(dropZone);
  const clipsPanel=document.createElement('section');clipsPanel.id='xsm-panel-clips';installClipper(clipsPanel);
  const notesPanel=document.createElement('section');notesPanel.id='xsm-panel-notes';const selectNotebook=installNotesPanel(notesPanel);
  const livePanel=document.createElement('section');livePanel.id='xsm-panel-live';installLivePanel(livePanel,selectNotebook);
  const tabs=document.createElement('div');tabs.id='xsm-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Spaces mixer sections');tabs.style.cssText='display:flex;gap:4px;margin-bottom:10px;flex-shrink:0;';
  const sections=[['mixer','Mixer',mixer],['pads','Pads',padsPanel],['clips','Clips',clipsPanel],['live','Live',livePanel],['notes','Notes',notesPanel]];
  for(const [id,label,section] of sections){
    const button=document.createElement('button');button.id='xsm-tab-'+id;button.type='button';button.textContent=label;button.setAttribute('role','tab');button.setAttribute('aria-controls',section.id);button.style.cssText='flex:1;padding:8px 4px;border:1px solid #38444d;border-radius:7px;background:#192734;color:#fff;cursor:pointer;font-size:12px;';
    section.setAttribute('role','tabpanel');section.setAttribute('aria-labelledby',button.id);section.hidden=id!=='mixer';section.style.minHeight='0';
    button.setAttribute('aria-selected',String(!section.hidden));button.tabIndex=section.hidden?-1:0;
    button.onclick=()=>{for(const [other,,element] of sections){const active=other===id;element.hidden=!active;const tab=tabs.querySelector('#xsm-tab-'+other);tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;tab.style.background=active?'#164361':'#192734';}panelBody.scrollTop=0;keepPanelVisible();};
    button.onkeydown=event=>{const index=sections.findIndex(([key])=>key===id);let next;if(event.key==='ArrowRight')next=(index+1)%sections.length;else if(event.key==='ArrowLeft')next=(index+sections.length-1)%sections.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=sections.length-1;else return;event.preventDefault();const target=tabs.querySelector('#xsm-tab-'+sections[next][0]);target.click();target.focus();};
    tabs.appendChild(button);panelBody.appendChild(section);
  }
  panelBody.prepend(tabs);tabs.firstElementChild.style.background='#164361';
  ui.style.width='370px';panelBody.style.maxHeight='min(530px, calc(90vh - 95px))';
  const state=document.createElement('div');state.id='xsm-activity';state.style.cssText='font-size:10px;color:#aab8c2;margin:0 0 6px;';header.after(state);
  const update=()=>{const clipped=ui.querySelector('#xsm-clips-stop');state.textContent=(activeAudioNodes.length?'▶ '+activeAudioNodes.length+' pad(s) playing':'Pads idle')+(clipped&&!clipped.disabled?' · Clips armed':'');tabs.querySelector('#xsm-tab-pads').textContent=activeAudioNodes.length?'Pads ▶':'Pads';tabs.querySelector('#xsm-tab-clips').textContent=clipped&&!clipped.disabled?'Clips ●':'Clips';};
  new MutationObserver(update).observe(panelBody,{attributes:true,subtree:true,attributeFilter:['disabled','aria-pressed']});update();
}
installCompactPanels();


loop();})();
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
