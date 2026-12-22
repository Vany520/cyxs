const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {open,snap,play,pixels}=require('./browser.cjs');
const fs=require('node:fs');

async function waitFor(page,selector,expected){
  await page.waitForFunction(([id,v])=>document.querySelector(id)?.textContent===v,[selector,expected]);
}
async function walkUp(p){
  await p.keyboard.press('KeyE');await waitFor(p,'#hint','已到位');await p.keyboard.press('KeyE');
}
async function first(p){
  await play(p,1);const before=await pixels(p);
  await p.keyboard.down('KeyW');await p.waitForTimeout(92);await p.keyboard.up('KeyW');
  assert.notEqual(before.hash,(await pixels(p)).hash);
  await p.keyboard.press('KeyR');await p.waitForTimeout(310);
  await walkUp(p);await waitFor(p,'#hint','换月月来接应');await p.keyboard.press('KeyQ');
  await waitFor(p,'#job','沿台阶上行');await p.keyboard.press('KeyE');
  await waitFor(p,'#job','转动台灯');await p.waitForTimeout(390);
  if(await p.textContent('#action')==='靠近')await p.keyboard.press('KeyE');
  await waitFor(p,'#hint','已到位');await p.keyboard.press('KeyE');
  await waitFor(p,'#job','走到窗边');await snap(p,'window-open');
  await p.keyboard.press('KeyE');await waitFor(p,'#job','等怡怡汇合');
  await p.keyboard.press('KeyQ');await p.keyboard.press('KeyE');
  await waitFor(p,'#job','走到窗边');await p.keyboard.press('KeyE');
  await p.waitForSelector('.final');await snap(p,'first-win');
  assert.ok((await p.textContent('.final')).includes('窗台初见'));
  assert.ok(await p.isVisible('[data-do=photo]'));
  await p.click('[data-do=note]');await p.fill('#caption','<em>这里等你</em>');await p.click('#letter button');
  await p.waitForSelector('#notes p');assert.equal(await p.locator('#notes em').count(),0);
  assert.ok((await p.innerText('#notes')).includes('<em>这里等你</em>'));
  const wait=p.waitForEvent('download');await p.click('[data-do=photo]');const photo=await wait;
  assert.match(photo.suggestedFilename(),/001.*\.png$/);assert.ok(fs.statSync(await photo.path()).size>70000);
  assert.equal(await p.locator('[data-do=leaders]').count(),0);
  await p.click('[data-do=leave]');await p.reload();await p.waitForSelector('#single');
  assert.equal(await p.evaluate(()=>localStorage.getItem('lantern-port-3d-v1')),null);p.check();
}
async function touch(p){
  await play(p,24);await p.tap('#call');await waitFor(p,'#carried','沙铲');
  await p.tap('#call');await p.waitForSelector('#choices:not([hidden])');await snap(p,'dig-mobile');
  await p.tap('[data-act=three]');await p.waitForSelector('.readout.miss');
  for(const k of ['one','two','three','call'])await p.tap(`[data-act=${k}]`);
  await waitFor(p,'#hint','换月月来接应');await p.tap('#swap');await p.tap('#call');
  await waitFor(p,'#job','拿起贝壳');await p.waitForTimeout(450);await snap(p,'shore-mobile');
  await p.tap('#call');await waitFor(p,'#action','拾取');await p.tap('#call');await waitFor(p,'#carried','贝壳');
  await p.tap('#call');await p.waitForSelector('[data-act=one]');await p.tap('[data-act=one]');await p.tap('[data-act=call]');
  await waitFor(p,'#job','一起看海');await p.tap('#call');await waitFor(p,'#job','等怡怡汇合');
  await p.tap('#swap');await p.tap('#call');await waitFor(p,'#job','一起看海');await p.tap('#call');
  await p.waitForSelector('.final');await snap(p,'sea-win');p.check();
}
async function run(){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  let p;
  try{
    p=await open(browser,{viewport:{width:1280,height:720}});await first(p);await p.close();
    p=await open(browser,{viewport:{width:844,height:390},isMobile:true,hasTouch:true});await touch(p);
    console.log('Keyboard 001 + mobile touch 024 complete, input error recovery and old storage isolation');
  }catch(e){
    if(p&&!p.isClosed()){
      console.log(await p.locator('#hud').innerText());await snap(p,'journey-failure');
    }
    throw e;
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
