// Real remote MP3 + browser decoding/media events. Does NOT certify speaker output.
import http from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import assert from 'node:assert/strict';

const root = new URL('../packages/shared/src/', import.meta.url);
const server = http.createServer(async (req, res) => {
  try {
    const name = req.url.slice(1);
    if (['audio.ts', 'audio-player.ts', 'english-audio.json'].includes(name)) {
      const source = await readFile(new URL(name, root), 'utf8');
      res.setHeader('Content-Type', name.endsWith('.json') ? 'application/json' : 'text/javascript');
      res.end(name.endsWith('.json') ? source : stripTypeScriptTypes(source)); return;
    }
    res.setHeader('Content-Type', 'text/html');
    res.end(`<!doctype html><button id="start">Start</button><script type="module">
      import { createMp3Speech } from './audio-player.ts';
      import { audioCatalog } from './audio.ts';
      window.catalog=audioCatalog;window.events=[];window.requests=[];window.media=[];
      window.engine=createMp3Speech({
        createAudio(){
          const a=new Audio();window.media.push(a);
          const ctx=new AudioContext({sampleRate:24000});
          const source=ctx.createMediaElementSource(a), probe=ctx.createScriptProcessor(1024,1,1);
          window.capture=[];probe.onaudioprocess=e=>{window.capture.push(...e.inputBuffer.getChannelData(0));};
          source.connect(probe);probe.connect(ctx.destination);void ctx.resume();
          return a;
        },
        createDecoder:()=>new AudioContext(),crypto,
        fetch:(url,options)=>{window.requests.push(url);return fetch(url,options);},
        objectUrl:b=>URL.createObjectURL(b),revokeUrl:u=>URL.revokeObjectURL(u),
        observeHidden:stop=>window.interrupt=stop,
      });
      window.run=(id,part,rate)=>new Promise(resolve=>{
        const h=engine.create(catalog.entries[id][part],rate,{id,part});window.current=h;
        const start=performance.now();
        h.onstart=()=>events.push({type:'start',id,part,rate,at:performance.now()-start});
        h.onerror=()=>resolve({error:true,id,part,rate,events});
        h.onend=()=>resolve({id,part,rate,elapsed:performance.now()-start});h.start();
      });
    </script>`);
  } catch (error) { res.statusCode = 500; res.end(String(error)); }
});
await new Promise(resolve => server.listen(4188, '127.0.0.1', resolve));
const target = await (await fetch('http://127.0.0.1:9223/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let seq = 0; const pending = new Map();
ws.onmessage = ({ data }) => { const m = JSON.parse(data), task = pending.get(m.id); if (task) { pending.delete(m.id); m.error ? task.reject(m.error) : task.resolve(m.result); } };
function cdp(method, params = {}) { return new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); }); }
async function ev(expression) { const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails)); return r.result.value; }
const results = [];
try {
  await cdp('Page.enable'); await cdp('Network.enable'); await cdp('Page.navigate', { url: 'http://127.0.0.1:4188/' });
  for (let i = 0; i < 100 && !await ev('!!window.engine'); i++) await new Promise(r => setTimeout(r, 100));
  // Four categories, long/short words, and both sides of a shared-example collision.
  for (const [id, part, rate] of [
    ['english:you', 'word', 1], ['english:you', 'example', 1],
    ['english:let', 'word', .75], ['english:let', 'example', .75],
    ['english:mine', 'word', 1], ['english:abstraction', 'example', .75],
    ['english:tell', 'example', 1], ['english:truth', 'example', 1],
  ]) {
    const result = await ev(`run(${JSON.stringify(id)},${JSON.stringify(part)},${rate})`);
    assert.equal(result.error, undefined, JSON.stringify(result)); results.push(result);
  }
  assert.equal(await ev('media.length'), 1, 'single reusable media element');
  assert.equal(await ev('media[0].preservesPitch'), true);
  assert.equal(await ev('requests.length'), 6, 'word+example shares a download');
  const chain = await ev(`(async()=>{
    await run('english:you','word',1);
    const ended=performance.now();await new Promise(r=>setTimeout(r,400));
    const started=performance.now();await run('english:you','example',1);
    return {scheduledGap:started-ended};
  })()`);
  assert.ok(chain.scheduledGap >= 390 && chain.scheduledGap < 650, JSON.stringify(chain));
  const pitchComparison = await ev(`(async()=>{
    function pitch(samples,rate){
      const values=[];
      for(let at=0;at+1024<samples.length;at+=512){
        const frame=samples.slice(at,at+1024);
        if(Math.sqrt(frame.reduce((s,x)=>s+x*x,0)/1024)<.015)continue;
        let best=0,lagBest=0;
        for(let lag=Math.round(rate/400);lag<=Math.round(rate/80);lag++){
          let dot=0,a=0,b=0;
          for(let i=0;i<1024-lag;i++){dot+=frame[i]*frame[i+lag];a+=frame[i]**2;b+=frame[i+lag]**2;}
          const corr=dot/Math.sqrt(a*b||1);
          if(corr>best){best=corr;lagBest=lag;}
        }
        if(best>.7)values.push(rate/lagBest);
      }
      return values.sort((a,b)=>a-b)[Math.floor(values.length/2)]??null;
    }
    capture=[];await run('english:you','word',1);await new Promise(r=>setTimeout(r,80));
    const normal=pitch(capture,24000);
    capture=[];await run('english:you','word',.75);await new Promise(r=>setTimeout(r,80));
    const htmlSlow=pitch(capture,24000);
    const bytes=await (await fetch(catalog.baseUrl+catalog.entries['english:you'].file)).arrayBuffer();
    const context=new AudioContext({sampleRate:24000}),audio=await context.decodeAudioData(bytes);
    const offline=new OfflineAudioContext(1,Math.ceil(audio.length/.75),24000),node=offline.createBufferSource();
    node.buffer=audio;node.playbackRate.value=.75;node.connect(offline.destination);node.start();
    const rendered=await offline.startRendering();
    const webAudioSlow=pitch(Array.from(rendered.getChannelData(0).slice(0,Math.round(catalog.entries['english:you'].pauseStartSample/.75))),24000);
    await context.close();
    return {normalHz:normal,htmlSlowHz:htmlSlow,webAudioSlowHz:webAudioSlow,subjectiveQuality:'not listened'};
  })()`);
  results.push({ chain, pitchComparison });
  await ev(`void run('english:you','example',1);`); await new Promise(r => setTimeout(r, 150));
  await ev('current.stop()'); assert.equal(await ev('media[0].paused'), true);
  await ev(`void run('english:you','example',1);`); await new Promise(r => setTimeout(r, 150));
  await ev('interrupt()'); assert.equal(await ev('media[0].paused'), true);
  await cdp('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  const offline = await ev(`run('english:epistemology','word',1)`); assert.equal(offline.error, true);
  await cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await mkdir('tmp/audio-checks', { recursive: true });
  await writeFile('tmp/audio-checks/browser-real-mp3.json', JSON.stringify({ results, events: await ev('events'), speakerOutput: 'not verified', offlineErrorHandled: true }, null, 2));
  console.log('PASS real Cloudflare MP3: segments, shared examples, 400ms chain, pitch comparison, one element, cancel, hidden, offline failure. Speaker/listening quality unverified.');
  console.log(JSON.stringify({ chain, pitchComparison }));
} finally { await cdp('Page.close').catch(() => {}); ws.close(); server.close(); }
