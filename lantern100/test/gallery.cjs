const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {open,snap,play,pixels,home,offline}=require('./browser.cjs');

async function inspect(p,width){
  const stored=()=>p.evaluate(()=>localStorage.getItem('lantern-voyage-100-v2'));
  const before=await stored();assert.ok(await p.isVisible('#gallery'));await p.click('#gallery');
  await p.waitForSelector('#atelier');const pair=await pixels(p);await snap(p,'studio-'+width);
  await p.click('#rear');await snap(p,'studio-back-'+width);assert.notEqual((await pixels(p)).hash,pair.hash);
  await p.click('[data-show="1"]');await p.selectOption('#motions','Run');
  await p.click('#wire');await snap(p,'studio-wire-'+width);await p.click('#wire');
  await p.click('[data-show="prop"]');assert.equal(await p.locator('#inventory option').count(),31);
  await p.selectOption('#inventory','shark');await snap(p,'studio-shark-'+width);
  await p.click('[data-show="map"]');assert.equal(await p.locator('#landscapes option').count(),100);
  for(const n of [1,28,38,100]){
    await p.selectOption('#landscapes',String(n));const start=await pixels(p);
    await snap(p,`studio-${width}-${n}`);await p.click('#rotate');await p.waitForTimeout(360);
    assert.notEqual(start.hash,(await pixels(p)).hash);await p.click('#rotate');
  }
  await p.click('#animation');await p.click('#modelExit');assert.equal(await stored(),before);
  await play(p,1);await pixels(p);await home(p);p.check();
}
async function run(){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    for(const [width,height] of [[1280,720],[844,390],[390,844],[320,568]]){
      const p=await open(browser,{viewport:{width,height},isMobile:width<1000,hasTouch:width<1000});
      await inspect(p,width);await p.close();console.log('3D workshop',width,height);
    }
    const link=await open(browser,{},offline+'#studio/84');await link.waitForSelector('#atelier');
    assert.equal(await link.inputValue('#landscapes'),'84');await pixels(link);await link.keyboard.press('Escape');
    assert.ok(await link.isVisible('#home'));assert.match(await link.textContent('#selection'),/001/);link.check();
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
