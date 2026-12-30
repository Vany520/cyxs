const assert=require('node:assert/strict');
const {launch,service,desktop,portrait,pageFor,args,save,shot}=require('../../../test/browser.cjs');
const {titles}=require('./runbook.mjs');
const profiles=[['br',desktop],['gzip',desktop],['br',portrait]];
const latency=80,speed=500000,count=Number(args[3]||3);
const results={runs:[],medians:[],errors:[],latency,speed};
async function bandwidth(page,encoding){
  const session=await page.context().newCDPSession(page);
  await session.send('Network.enable');await session.send('Network.setCacheDisabled',{cacheDisabled:true});
  if(encoding==='gzip')await page.setExtraHTTPHeaders({'Accept-Encoding':'gzip'});
  await session.send('Network.emulateNetworkConditions',{offline:false,latency,downloadThroughput:speed,uploadThroughput:speed});
}
function firstFrame(){
  const world=document.getElementById('world'),button=document.querySelector('#arrival [data-act=embark]');
  if(!world?.width||!button?.checkVisibility()||!document.getElementById('boot').hidden)return false;
  const small=document.createElement('canvas');small.width=80;small.height=60;
  const ctx=small.getContext('2d');ctx.drawImage(world,0,0,80,60);
  const colors=new Set(new Uint32Array(ctx.getImageData(0,0,80,60).data.buffer)).size;
  if(colors<120)return false;
  const box=button.getBoundingClientRect();
  if(!button.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)))return false;
  return {colors,ms:Math.round(performance.now())};
}
async function album(p){
  await p.click('#album');await p.waitForSelector('#popup[open] .print img');
  await p.locator('.prints img').evaluateAll(images=>Promise.all(images.map(im=>im.decode())));
  const images=await p.locator('.prints img').evaluateAll(imgs=>imgs.map(n=>[n.src,n.naturalWidth,n.naturalHeight]));
  assert.equal(images.length,10);
  for(const [i,title] of titles.entries()){
    assert.ok((await p.locator(`.print[data-id="${i+1}"]`).innerText()).includes(title));
    assert.ok(images[i][0].endsWith(`/art/${i+1}`));assert.deepEqual(images[i].slice(1),[564,300]);
  }
  await shot(p,'album');results.lazy=images.length;
}
async function test(browser,url,[encoding,viewport]){
  const touch=viewport===portrait;
  const p=await pageFor(browser,{viewport,isMobile:touch,hasTouch:touch},results.errors);
  const paths=[];p.on('request',req=>{if(req.url().startsWith('http'))paths.push(new URL(req.url()).pathname)});
  try{
    await bandwidth(p,encoding);
    const response=await p.goto(url+'#eyes',{waitUntil:'commit'});
    assert.equal(response.headers()['content-encoding'],encoding);
    const data=await (await p.waitForFunction(firstFrame)).jsonValue();
    await p.waitForLoadState('load');await response.finished();
    const nav=await p.evaluate(()=>performance.getEntriesByType('navigation')[0].toJSON());
    data.downloadMs=Math.round(nav.responseEnd);data.bytes=Number(response.headers()['content-length']);
    assert.equal((await response.request().sizes()).responseBodySize,data.bytes);
    assert.equal(await p.locator('#episode').innerText(),titles[0]);
    assert.ok(data.bytes>0);assert.deepEqual(paths,['/']);
    if(!results.lazy)await album(p);
    const row={encoding,width:viewport.width,...data};results.runs.push(row);return row;
  }finally{await p.close()}
}
async function run(browser,url){
  for(const profile of profiles){
    const rows=[];
    for(let n=0;n<count;n++)rows.push(await test(browser,url,profile));
    const median=rows.sort((a,b)=>a.ms-b.ms)[Math.floor(rows.length/2)];
    results.medians.push(median);console.log(median);
  }
  assert.deepEqual(results.errors,[]);results.passed=true;
}
async function check(url){
  try{await launch(browser=>run(browser,url))}finally{save('cold.json',results)}
}
(args[2]?check(args[2]):service(check)).catch(e=>{console.error(e);process.exitCode=1});
