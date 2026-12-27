const assert=require('node:assert/strict');
const {statSync}=require('node:fs');
const {join}=require('node:path');
const os=require('node:os');
const {root,service,launch,desktop,pageFor,click,shot,save,args}=require('./browser.cjs');
const {cast,approach}=require('./pointer.cjs');
const {chapters,perChapter}=require('../core/voyage.mjs');

const profiles=[{mbps:4,encoding:'br',runs:5},{mbps:4,encoding:'gzip',runs:5},{mbps:2,encoding:'br',runs:3}];
const latency=80,bytesPerMbps=125000;
const report={started:new Date().toISOString(),passed:false,runs:[],summaries:[],environment:{
  node:process.version,cpu:os.cpus()[0].model,platform:os.platform(),viewport:desktop,deviceScaleFactor:1,
  fileBytes:statSync(join(root,'index.html')).size,latencyMs:latency,network:'CDP HTTP loopback; decimal Mbps, symmetric',
  cache:'new context, HTTP cache disabled, service workers blocked',
  ready:'navigation start to first colored canvas with journal exposed, then separately approach a physical object',
}};
async function throttle(page,{mbps,encoding}){
  const cdp=await page.context().newCDPSession(page),speed=mbps*bytesPerMbps;
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  if(encoding==='gzip')await page.setExtraHTTPHeaders({'Accept-Encoding':'gzip'});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency,downloadThroughput:speed,uploadThroughput:speed});
}
// 在页内取第一个有画面的可交互帧，不把自动行走和截图耗时计入首屏。
function observe(){
  const again=()=>requestAnimationFrame(sample);
  function sample(){
    const world=document.querySelector('#world'),book=document.querySelector('#journal');
    if(!world||!book||book.disabled||!document.querySelector('#boot')?.hidden)return again();
    if(document.elementFromPoint(innerWidth/2,innerHeight/2)!==world)return again();
    const box=book.getBoundingClientRect();
    if(!book.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)))return again();
    const copy=document.createElement('canvas');copy.width=128;copy.height=80;
    const ctx=copy.getContext('2d');ctx.drawImage(world,0,0,128,80);
    const colors=new Set(new Uint32Array(ctx.getImageData(0,0,128,80).data.buffer)).size;
    if(colors<100)return again();
    performance.mark('scene-ready',{detail:{colors}});
  }
  document.addEventListener('DOMContentLoaded',again,{once:true});
}
function timing(){
  const [nav]=performance.getEntriesByType('navigation'),[mark]=performance.getEntriesByName('scene-ready');
  const round=ms=>Math.round(ms*10)/10,gl=document.querySelector('#world').getContext('webgl2');
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  return {readyMs:round(mark.startTime),responseEndMs:round(nav.responseEnd),responseStartMs:round(nav.responseStart),
    afterDownloadMs:round(mark.startTime-nav.responseEnd),colors:mark.detail.colors,encodedBytes:nav.encodedBodySize,
    bodyBytes:nav.decodedBodySize,transferBytes:nav.transferSize,renderer:gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)};
}
async function verifyLateArt(page,requests){
  await click(page,'#shut');await click(page,'#album');
  const loaded=()=>page.waitForFunction(()=>[...document.querySelectorAll('.prints img')].filter(i=>i.complete&&i.naturalWidth).length===10);
  for(const index of chapters.keys()){
    if(index)await click(page,`[data-act=chapter][data-id="${index}"]`);
    await loaded();
    const expected=Array.from({length:perChapter*(index+1)},(_,i)=>`/art/${i+1}`);
    assert.deepEqual(requests.slice(1).sort(),expected.sort());
  }
  const album=requests.slice(1).sort();
  await click(page,'[data-act=chapter][data-id="1"]');await loaded();
  const sea=page.waitForResponse(r=>r.url().endsWith('/art/sea'));
  await click(page,'[data-act=visit][data-id="20"]');
  const response=await sea;assert.equal(response.status(),200);await response.finished();
  report.lazy={album,sea:requests.at(-1),seaBytes:Number(await response.headerValue('content-length'))};
}
async function trial(browser,url,row){
  const page=await pageFor(browser,{},row.errors),requests=[];
  page.on('request',req=>{if(req.url().startsWith('http'))requests.push(new URL(req.url()).pathname)});
  try{
    await throttle(page,row);await page.addInitScript(observe);
    const response=await page.goto(url,{waitUntil:'domcontentloaded'});
    assert.equal(response.status(),200);assert.equal(await response.headerValue('content-encoding'),row.encoding);
    await page.waitForFunction(()=>performance.getEntriesByName('scene-ready').length>0);
    Object.assign(row,await page.evaluate(timing));
    assert.equal(row.encodedBytes,Number(await response.headerValue('content-length')));
    assert.ok(row.bodyBytes<report.environment.fileBytes&&row.transferBytes>0);
    await page.locator('#journal').click({trial:true});
    if(row.index===1)await shot(page,`${row.mbps}-${row.encoding}`);
    await approach(page,cast(1)[0],{key:'steps'});
    await page.waitForSelector('#puzzle [data-option=receive]');
    row.opened=true;row.firstRequests=[...requests];assert.deepEqual(row.firstRequests,['/']);
    if(!report.lazy)await verifyLateArt(page,requests);
    assert.deepEqual(row.errors,[]);
    console.log(row.mbps,row.encoding,row.index,row.readyMs,row.encodedBytes);
  }catch(e){row.errors.push(e.message);await shot(page,'issue').catch(()=>{});throw e}
  finally{await page.close()}
}
async function profile(browser,url,{mbps,encoding,runs}){
  const rows=[];
  const count=args[2]==='smoke'?1:runs;
  for(let index=1;index<=count;index++){
    const row={mbps,encoding,index,errors:[]};report.runs.push(row);rows.push(row);await trial(browser,url,row);
  }
  const median=key=>rows.map(row=>row[key]).sort((a,b)=>a-b)[Math.floor(count/2)];
  const summary={mbps,encoding,count,encodedBytes:median('encodedBytes'),medianReadyMs:median('readyMs'),
    medianResponseEndMs:median('responseEndMs'),medianAfterDownloadMs:median('afterDownloadMs')};
  report.summaries.push(summary);console.log(summary);
}
async function main(url){
  try{
    await launch(async browser=>{
      report.environment.chrome=browser.version();
      for(const p of profiles)await profile(browser,url,p);
    });
    report.passed=true;
  }finally{save('bandwidth.json',report)}
}
service(main).catch(error=>{console.error(error);process.exitCode=1});
