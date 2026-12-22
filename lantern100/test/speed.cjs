const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const {build,out}=require('./browser.cjs');
const sampleCount=5;

async function trial(page,url,legacy){
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#selection b')&&!document.querySelector('#single').disabled);
  const metrics=await page.evaluate(()=>{
    const marks=performance.getEntriesByType('resource');
    return {lobby:Math.round(performance.now()),total:performance.getEntriesByType('navigation')[0].transferSize+marks.reduce((s,r)=>s+r.transferSize,0),
      images:marks.filter(x=>x.name.endsWith('.webp')).length,inline:document.querySelectorAll('img[src^="data:image/webp"]').length};
  });
  if(!legacy){assert.equal(metrics.inline,0);assert.ok(metrics.images<=1)}
  const elapsed=await page.evaluate(async legacy=>{
    const start=performance.now();document.getElementById('single').click();
    await new Promise((done,fail)=>{
      const check=()=>{
        const cv=document.getElementById('world');
        if(!document.getElementById('hud').hidden&&(legacy?cv.width>0:cv.dataset.frame))return requestAnimationFrame(done);
        if(performance.now()-start>16000)return fail(Error('游戏首帧超时'));
        requestAnimationFrame(check);
      };requestAnimationFrame(check);
    });
    return Math.round(performance.now()-start);
  },legacy);
  await page.keyboard.down('Space');await page.waitForSelector('#jump.air',{timeout:2500});await page.keyboard.up('Space');
  return {...metrics,play:elapsed};
}
function summarize(list){
  return Object.fromEntries(['lobby','play','total'].map(k=>{
    const sorted=list.map(v=>v[k]).sort((a,b)=>a-b);return [k,{median:sorted[Math.floor(sorted.length/2)],max:sorted.at(-1)}];
  }));
}
async function series(browser,url,legacy){
  const cold=[],warm=[];
  for(let n=0;n<sampleCount;n++){
    const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:1250000,uploadThroughput:625000});
    cold.push(await trial(page,url,legacy));warm.push(await trial(page,url,legacy));await page.close();
  }
  const result={cold:summarize(cold),warm:summarize(warm)};
  console.log(legacy?'旧版':'百关版',JSON.stringify(result));return {...result,raw:{cold,warm}};
}
async function main(){
  const {start}=await import('../server/http.mjs'),current=await start({dir:build,store:{}});
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const report={browser:browser.version(),mode:'desktop mobile emulation: 10Mbps / 80ms RTT, 844x390'};
  try{
    report.current=await series(browser,current.url,false);
    if(process.env.LANTERN_BASELINE){
      const old=await import(pathToFileURL(path.resolve(process.env.LANTERN_BASELINE,'server.mjs')).href);
      try{report.previous=await series(browser,await old.start(),true)}finally{old.stop()}
    }
    fs.writeFileSync(path.join(out,'speed.json'),JSON.stringify(report,null,2));
  }finally{await browser.close();await current.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
