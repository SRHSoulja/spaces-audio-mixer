/* Ring wraparound and standalone WAV validity without waiting 30 real seconds. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('src/bookmarklet.js', 'utf8');
const start = source.indexOf('class ClipRingBuffer {');
const end = source.indexOf('/* End ClipRingBuffer. */', start);
const scope = {Blob};
vm.runInNewContext(source.slice(start,end)+';this.Ring=ClipRingBuffer;',scope);
(async()=>{
 const ring = new scope.Ring(10);
 assert.throws(()=>ring.wav(30),/empty/);
 ring.push(Float32Array.from({length:350},(_,i)=>i/350));
 assert.equal(ring.length,300);
 const clip=ring.wav(30), view=new DataView(await clip.blob.arrayBuffer());
 assert.equal(clip.seconds,30);
 assert.equal(view.byteLength,644);
 assert.equal(view.getUint32(24,true),10);
 assert.equal(view.getUint32(40,true),600);
 assert.equal(view.getInt16(44,true),Math.round(50/350*32767));
 assert.equal(view.getInt16(642,true),Math.round(349/350*32767));
 const tail=new DataView(await ring.wav(10).blob.arrayBuffer());
 assert.equal(tail.getInt16(44,true),Math.round(250/350*32767));
 assert.equal(ring.length,300); // export does not reset rolling history
 const short=new scope.Ring(10);short.push(new Float32Array([-2,2]));
 const shortClip=short.wav(30), pcm=new DataView(await shortClip.blob.arrayBuffer());
 assert.equal(shortClip.seconds,.2);
 assert.equal(pcm.getInt16(44,true),-32768);assert.equal(pcm.getInt16(46,true),32767);
 console.log('PASS 30s cap, wraparound, newest-window selection, partial buffer, PCM saturation and WAV header');
})().catch(error=>{console.error(error);process.exitCode=1;});
