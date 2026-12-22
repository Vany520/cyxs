const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {build,offline,pixels,home}=require('./browser.cjs');
const key='lantern-voyage-100-v2';
async function failure(p,service){
  const requested=[];p.on('request',r=>requested.push(r.url()));
  await p.route('**/media/01-*.webp',r=>r.abort(),{times:1});
  await p.goto(service.url);await p.click('#retryCover');await p.waitForSelector('#retryCover',{state:'hidden'});
  assert.equal(requested.filter(url=>url.includes('media/scene')).length,0);
  await p.route('**/media/scene001-*.webp',r=>r.abort(),{times:1});
  await p.click('#atlas');await p.click('#panel .retryPic');
  await p.waitForFunction(()=>document.querySelector('[data-level="1"] img').naturalWidth===384);
  assert.ok(requested.filter(url=>url.includes('/media/scene')).length<=11);await p.click('[data-do=close]');
  await p.route('**/media/02-*.webp',r=>r.abort(),{times:1});
  await p.click('#album');await p.click('[data-do=book1]');await p.click('.retryPic');
  await p.waitForFunction(()=>document.querySelector('.memory img').naturalWidth>0);await p.click('[data-do=close]');
  await p.route('**/media/bay-*.webp',r=>r.abort(),{times:1});
  await p.click('#single');await p.waitForSelector('#hud');await p.waitForSelector('#retrySky');
  await pixels(p);await p.click('#retrySky');await p.waitForSelector('#retrySky',{state:'hidden'});
  await pixels(p);await home(p);
}
async function isolated(p){
  await p.context().setOffline(true);await p.goto(offline);
  await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({selected:46,won:{
    'open-window':{ms:7,stars:'<span id="unexpected">',total:2}
  }})),key);
  await p.reload();assert.ok((await p.textContent('#selection')).includes('001'));
  await p.click('#atlas');assert.equal(await p.locator('#unexpected').count(),0);
  await p.click('[data-level="1"]');await p.click('#single');await p.waitForSelector('#hud');
  await pixels(p);await p.click('#quest');await p.waitForSelector('.mosaic');
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('.pieces span')).backgroundImage.startsWith('url('));
}
async function main(){
  const {start}=await import('../server/http.mjs');
  const service=await start({dir:build,store:{}}),b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    for(const test of [isolated,failure]){
      const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.setDefaultTimeout(4500);
      const errors=[];p.on('pageerror',e=>errors.push(e.message));await test(p,service);assert.deepEqual(errors,[]);await p.close();
    }
    console.log('Offline play, storage isolation, cover, chapter, album and sky retries');
  }finally{await b.close();await service.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
