const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {service,pageFor,click,shot,save,assertLayout,portrait}=require('./browser.cjs');
const {make}=require('./duet.cjs');
const report={errors:[]},act=name=>`[data-act=${name}]`;
const wait=(p,key)=>p.locator(key).first().waitFor({timeout:16000});
const closed=p=>p.locator('#onAir').waitFor({state:'hidden',timeout:7500});
function monitor(){
  window.acquired=[];window.peers=[];
  const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia=async options=>{
    if(options.video||!options.audio)throw Error('unexpected camera');
    if(window.deny)throw new DOMException('Denied','NotAllowedError');
    const stream=await get(options);window.acquired.push(stream.getAudioTracks()[0]);return stream;
  };
  const PC=window.RTCPeerConnection;
  window.RTCPeerConnection=class extends PC{constructor(...args){super(...args);window.peers.push(this)}};
}
async function dial(a,b){
  await click(a,'#talk');await click(a,'#voice');await click(a,act('dial'));
  await wait(b,'#answerPhone');
}
async function media(p){
  return p.evaluate(async()=>{
    const stats=await window.peers.at(-1).getStats();
    const r=[...stats.values()].find(s=>s.type==='inbound-rtp'&&s.kind==='audio');
    return {received:r?.bytesReceived,video:window.peers.at(-1).getReceivers().some(t=>t.track.kind==='video')};
  });
}
async function multitask(a,b){
  const wide={width:568,height:320};
  await b.setViewportSize(wide);await click(b,'#talk');await wait(b,'#chat #onAir');
  await click(a,'#bond');await click(a,'[data-action=hand]');await wait(b,'#chat #yesPair');
  await b.tap('#express');await assertLayout(b);await shot(b,'chat-invite');
  for(const id of ['#ptt','#hang','#yesPair','#words','#say']){
    const hit=await b.locator(id).evaluate(n=>{
      const r=n.getBoundingClientRect();
      return n.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    });
    assert.ok(hit,`${id} 被遮挡`);
  }
  await b.tap('#yesPair');await wait(b,'#photo');await wait(b,'#game > #onAir');
  await assertLayout(b);await shot(b,'holding');await b.tap('#release');
  await b.setViewportSize(portrait);report.multitask=true;
}
async function scenarios(a,b){
  assert.equal(await a.locator('#voice').count(),1);
  await dial(a,b);await shot(b,'incoming');await click(b,'#hang');await closed(a);
  for(const p of [a,b])assert.equal(await p.evaluate(()=>window.acquired.length),0);
  report.noPermissionOnDecline=true;
  await dial(a,b);await click(b,'#answerPhone');
  for(const p of [a,b])await wait(p,'#onAir[data-state=live]');
  await assertLayout(a);await assertLayout(b);await shot(b,'live');
  assert.equal(await a.evaluate(()=>window.acquired[0].enabled),false);
  await a.bringToFront();const rect=await a.locator('#ptt').boundingBox();await a.mouse.move(rect.x+8,rect.y+8);
  await a.mouse.down();await a.waitForTimeout(850);assert.equal(await a.evaluate(()=>window.acquired[0].enabled),true);
  await a.mouse.up();assert.equal(await a.evaluate(()=>window.acquired[0].enabled),false);
  await click(b,'#micToggle');await b.waitForTimeout(1000);assert.equal(await b.evaluate(()=>window.acquired[0].enabled),true);
  report.streams=await Promise.all([media(a),media(b)]);
  for(const r of report.streams)assert.ok(r.received>0&&!r.video,JSON.stringify(report.streams));
  await click(b,'#micToggle');assert.equal(await b.evaluate(()=>window.acquired[0].enabled),false);
  await multitask(a,b);
  await click(a,'#hang');await closed(a);await closed(b);
  for(const p of [a,b])assert.equal(await p.evaluate(()=>window.acquired[0].readyState),'ended');
  await b.evaluate(()=>window.deny=true);await dial(a,b);await click(b,'#answerPhone');await closed(a);await closed(b);
  assert.ok(await a.evaluate(()=>window.acquired.every(t=>t.readyState==='ended')));report.cleaned=true;
}
async function run(url){
  const browser=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',
    '--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});
  const a=await pageFor(browser,{},report.errors),b=await pageFor(browser,{viewport:portrait,hasTouch:true,isMobile:true},report.errors);
  try{
    for(const p of [a,b])await p.addInitScript(monitor);
    await make([a,b],url);await scenarios(a,b);assert.deepEqual(report.errors,[]);console.log(report);
  }catch(e){await shot(a,'error-a');await shot(b,'error-b');throw e}
  finally{save('voice.json',report);await browser.close()}
}
service(run).catch(e=>{console.error(e);process.exitCode=1});
