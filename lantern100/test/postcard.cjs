const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {open,snap,play,home}=require('./browser.cjs');
const {postcard}=require('../core/memory.mjs');

async function turn(page,tile,initial){
  const el=page.locator(`[data-tile="${tile}"]`);
  for(let j=initial;j<4;j++){
    await page.waitForSelector(`[data-tile="${tile}"][data-angle="${j}"]`);
    await el.click();
  }
}
async function solo(p){
  await play(p,1);assert.ok(await p.isVisible('#quest'));
  await p.keyboard.press('KeyF');await p.waitForSelector('[data-tile]');await p.click('[data-do=return]');
  await p.click('#quest');await p.click('[data-do=rest]');await p.click('[data-do=continue]');
  assert.equal(await p.locator('[data-tile]:enabled').count(),4);
  await snap(p,'puzzle-'+p.viewportSize().width);
  for(const [i,n] of postcard('open-window').tiles.entries())await turn(p,i,n);
  await p.waitForSelector('#hud');assert.equal(await p.isVisible('#quest'),false);
  await home(p);await p.reload();await p.click('#album');await p.click('[data-do=collection]');
  await p.waitForSelector('[data-memory="open-window"]');await snap(p,'collection-'+p.viewportSize().width);
  p.check();
}
async function run(){
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    for(const [width,height] of [[844,390],[390,844]]){
      const p=await open(b,{viewport:{width,height},isMobile:true,hasTouch:true});await solo(p);await p.close();
    }
    console.log('Solo side trip: invite, return, pause, solve, reload and retrieve');
  }finally{await b.close()}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
module.exports={turn};
