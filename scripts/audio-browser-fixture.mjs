// Test-only media transport. Actual MP3 decoding/playback is checked separately.
import catalog from '../packages/shared/src/english-audio.json' with { type: 'json' };
export const audioFixture = `(() => {
  const entries = ${JSON.stringify(Object.values(catalog.entries))};
  const originalFetch = window.fetch.bind(window);
  window.__speechCalls=[]; window.__speechCancels=0;
  window.fetch = async (input, options) => {
    const url = String(input);
    if (!url.startsWith(${JSON.stringify(catalog.baseUrl)})) return originalFetch(input, options);
    const index=entries.findIndex(e=>url.endsWith(e.file));
    if(index<0) throw Error('Unknown test audio');
    const bytes=new ArrayBuffer(entries[index].bytes);new DataView(bytes).setUint32(0,index);
    return new Response(bytes,{headers:{'Content-Type':'audio/mpeg'}});
  };
  const digest=crypto.subtle.digest.bind(crypto.subtle);
  crypto.subtle.digest=async (algorithm,bytes)=>{
    const e=entries[new DataView(bytes).getUint32(0)];
    return e ? Uint8Array.from(e.sha256.match(/../g),x=>parseInt(x,16)).buffer : digest(algorithm,bytes);
  };
  window.AudioContext=class {
    async resume(){}
    async decodeAudioData(bytes){
      const e=entries[new DataView(bytes).getUint32(0)];
      const pcm=new Float32Array(24000*15).fill(.2);
      pcm.fill(0,e.pauseStartSample,e.pauseStartSample+12000);
      return {sampleRate:24000,numberOfChannels:1,getChannelData:()=>pcm};
    }
  };
  window.Audio=class {
    playbackRate=1;
    async play(){
      if(!this.onplaying)return;
      window.__audio=this;
      window.__speechCalls.push({rate:this.playbackRate});
      window.testUtterance={rate:this.playbackRate,text:'MP3',onerror:()=>this.onerror?.()};
      this.onplaying();
    }
    pause(){window.__speechCancels++;}
    removeAttribute(){} load(){}
  };
})();`;
