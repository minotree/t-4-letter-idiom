// Production mobile preview4180 + dedicated CDP9223. No real ad requests.
import assert from 'node:assert/strict';
import { audioFixture } from './audio-browser-fixture.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
const fixture = `(() => {
  window.androidBridge = {};
  window.adCalls=[];window.adEvents={};window.adDenied=false;
  const info=()=>({status:'OBTAINED',canRequestAds:!window.adDenied,privacyOptionsRequirementStatus:window.adPrivacyStatus??new URL(location.href).searchParams.get('privacy')??'REQUIRED'});
  window.Capacitor={
    PluginHeaders:[
      {name:'AdsConfiguration',methods:[{name:'getConfig',rtype:'promise'}]},
      {name:'AdMob',methods:['requestConsentInfo','showConsentForm','showPrivacyOptionsForm','initialize','prepareInterstitial','showInterstitial','showBanner','removeBanner'].map(name=>({name,rtype:'promise'})).concat([{name:'addListener',rtype:'callback'},{name:'removeListener',rtype:'promise'}])}
    ],
    nativeCallback(plugin,method,options,callback){window.adEvents[options.eventName]=callback;return Promise.resolve(options.eventName);},
    async nativePromise(plugin,method,options){
      window.adCalls.push({plugin,method,options});
      if(method==='getConfig')return {testing:true,banner:'ca-app-pub-3940256099942544/6300978111',interstitial:'ca-app-pub-3940256099942544/1033173712',testDevices:[]};
      if(method==='requestConsentInfo'||method==='showConsentForm')return info();
      if(method==='showBanner')window.adEvents.bannerAdSizeChanged({height:60,width:320});
      if(method==='showInterstitial')window.adEvents.interstitialAdShowed();
      return {};
    }
  };
})();`;
const target = await (await fetch('http://127.0.0.1:9223/json/new?about:blank', { method:'PUT' })).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => { socket.onopen=resolve; });
let id=0;const pending=new Map();
socket.onmessage=event=>{const m=JSON.parse(event.data);const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}};
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>reject(Error(method)),15000);pending.set(n,{resolve:v=>{clearTimeout(timer);resolve(v);},reject});socket.send(JSON.stringify({id:n,method,params}));});
const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});assert.ok(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
const until=async expression=>{for(let i=0;i<100;i++){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,50));}assert.fail(expression);};
const count=method=>evaluate(`adCalls.filter(c=>c.method==='${method}').length`);
try {
  await cdp('Page.enable');await cdp('Page.bringToFront');
  await cdp('Network.enable');
  await cdp('Network.setBypassServiceWorker',{bypass:true});
  await cdp('Network.setCacheDisabled',{cacheDisabled:true});
  const injected = await cdp('Page.addScriptToEvaluateOnNewDocument',{source:audioFixture+'\n'+fixture+'\nMath.random=()=>0;'});
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await cdp('Page.navigate',{url:'http://127.0.0.1:4180/'});
  await until(`adCalls.some(c=>c.method==='showBanner')`);
  assert.equal(await count('requestConsentInfo'),1);
  assert.equal(await count('initialize'),1);
  await until(`!!document.querySelector('.app-info .android-ad-privacy button')`);
  assert.equal(await evaluate(`document.querySelectorAll('.android-ad-privacy button').length`),1);
  assert.equal(await evaluate(`document.querySelector('.android-ad-options button')===null`),true);
  await evaluate(`document.querySelector('.app-info > details > summary').click()`);
  assert.equal(await evaluate(`document.querySelector('.android-ad-privacy h2').textContent`),'광고 개인정보 설정');
  assert.equal(await evaluate(`document.querySelector('.android-ad-privacy p').textContent`),'광고 개인정보 보호 선택을 확인하거나 변경할 수 있습니다.');
  assert.equal(await evaluate(`document.querySelector('.android-ad-privacy button').textContent`),'개인정보 선택 변경');
  assert.ok(await evaluate(`document.querySelector('.android-ad-privacy button').getBoundingClientRect().height>=44`));
  await evaluate(`document.querySelector('.android-ad-privacy').scrollIntoView({block:'center'})`);
  await mkdir('tmp/privacy-options-ui',{recursive:true});
  const privacyScreenshot=await cdp('Page.captureScreenshot',{format:'png'});
  await writeFile('tmp/privacy-options-ui/required.png',Buffer.from(privacyScreenshot.data,'base64'));
  assert.equal(await evaluate(`getComputedStyle(document.documentElement).getPropertyValue('--android-banner-height').trim()`),'60px');
  assert.equal(await evaluate(`adCalls.find(c=>c.method==='showBanner').options.position`),'BOTTOM_CENTER');
  assert.ok(await evaluate(`adCalls.find(c=>c.method==='showBanner').options.margin >= document.querySelector('.bottom-nav').getBoundingClientRect().height`));
  await evaluate(`location.hash='main'`);
  await until(`adCalls.some(c=>c.method==='prepareInterstitial')`);
  assert.equal(await evaluate(`getComputedStyle(document.documentElement).getPropertyValue('--android-banner-height').trim()`),'0px');
  assert.equal(await count('showInterstitial'),0,'quiz entry only preloads');
  await evaluate(`document.querySelector('.session-actions .text-button').click()`);
  assert.equal(await count('showInterstitial'),0,'opening confirmation does not show');
  await evaluate(`document.querySelector('.restart-confirm button:last-child').click()`);
  await until(`!document.querySelector('.restart-confirm')`);
  assert.equal(await count('showInterstitial'),0,'cancel does not show');
  await evaluate(`document.querySelector('.session-actions .text-button').click()`);
  await until(`!!document.querySelector('.restart-confirm')`);
  await evaluate(`document.querySelector('.restart-confirm button').click()`);
  await until(`adCalls.some(c=>c.method==='showInterstitial')`);
  assert.equal(await evaluate(`document.querySelector('.restart-confirm button').disabled`),true);
  await evaluate(`adEvents.interstitialAdDismissed()`);
  await until(`!document.querySelector('.restart-confirm')`);
  await evaluate(`location.hash='idioms'`);
  await until(`adCalls.filter(c=>c.method==='showBanner').length===2`);
  await evaluate(`location.hash='english'`);
  await until(`!!document.querySelector('.word-speech')`);
  const before=await count('showInterstitial');
  await evaluate(`document.querySelector('.word-speech').click()`);
  await until(`window.__speechCalls.length>0`);
  assert.equal(await evaluate(`window.__speechCalls.at(-1).rate`),1);
  await evaluate(`document.querySelector('button[aria-label="단어와 예문 느리게 듣기"]').click()`);
  await until(`window.__speechCalls.at(-1).rate===0.75`);
  await evaluate(`Array.from(document.querySelectorAll('.english-learning .learning-tabs button')).find(b=>b.textContent==='나의 단어장').click()`);
  await until(`adCalls.filter(c=>c.method==='showBanner').length===3`);
  assert.equal(await count('showInterstitial'),before,'book/menu moves never show interstitial');
  await evaluate(`adEvents.bannerAdFailedToLoad({})`);
  await until(`getComputedStyle(document.documentElement).getPropertyValue('--android-banner-height').trim()==='0px'`);
  await evaluate(`location.hash='home'`);
  await until(`!!document.querySelector('.app-info .android-ad-privacy button')`);
  await evaluate(`document.querySelector('.app-info > details > summary').click()`);
  await evaluate(`window.adDenied=true;window.adPrivacyStatus='NOT_REQUIRED';document.querySelector('.android-ad-privacy button').click()`);
  await until(`adCalls.some(c=>c.method==='showPrivacyOptionsForm')`);
  await until(`!document.querySelector('.android-ad-privacy')`);
  assert.equal(await count('initialize'),1);
  assert.ok(await evaluate(`adCalls.filter(c=>['showBanner','prepareInterstitial'].includes(c.method)).every(c=>c.options.isTesting && c.options.adId.includes('3940256099942544'))`));
  assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true);
  await mkdir('tmp/admob-browser',{recursive:true});
  const screenshot=await cdp('Page.captureScreenshot',{format:'png'});
  await writeFile('tmp/admob-browser/mobile.png',Buffer.from(screenshot.data,'base64'));
  for (const status of ['NOT_REQUIRED','UNKNOWN']) {
    await cdp('Page.navigate',{url:`http://127.0.0.1:4180/?privacy=${status}`});
    await until(`adCalls.some(c=>c.method==='showBanner')`);
    assert.equal(await evaluate(`document.querySelector('.android-ad-privacy')===null`),true,status);
  }
  await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
  for (const [platform,port] of [['mobile-web',4180],['PWA',4173],['Toss',5175]]) {
    await cdp('Page.navigate',{url:`http://127.0.0.1:${port}/`});
    await until(`document.readyState==='complete' && !!document.querySelector('.app-info')`);
    assert.equal(await evaluate(`document.querySelector('.android-ad-privacy')===null`),true,platform);
  }
  console.log('PASS app-info privacy UI: REQUIRED only, text/touch target, form/requery/hide, NOT_REQUIRED/UNKNOWN hidden, mobile-web/PWA/Toss absent');
  console.log('PASS Android bridge mock: UMP single startup, home/both-book banner, quiz preload only, confirm/cancel/dismiss restart, banner failure collapse, word/slow audio, privacy options, test IDs, 390px');
} finally {await cdp('Page.close');socket.close();}

