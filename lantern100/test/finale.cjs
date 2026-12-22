const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {open,snap,play,pixels,out}=require('./browser.cjs');
const path=require('node:path');
const job=(p,name)=>p.waitForFunction(n=>document.getElementById('job').textContent===n,name);
async function tap(p,name){
  await job(p,name);
  if(await p.textContent('#action')==='靠近'){
    await p.tap('#goal');await p.waitForFunction(()=>document.querySelector('#action').textContent!=='靠近');
  }
  await p.tap('#call');
}
async function tune(p,name,direction){
  await job(p,name);if(!await p.isVisible('#choices'))await p.tap('#goal');
  await p.tap(`[data-act=${direction}]`);await p.tap('[data-act=call]:enabled');
}
async function walk(p,name){await job(p,name);await p.tap('#goal')}
async function gather(p,target){
  const prompt='回到同一扇窗';
  await p.waitForFunction(names=>names.includes(document.getElementById('job').textContent),[prompt,target]);
  if(await p.textContent('#job')===prompt)await p.tap('#goal');await job(p,target);
}
async function duet(p){
  await play(p,38);await tap(p,'两人站进星环');await job(p,'握紧对方的手');await p.tap('#swap');
  await tap(p,'拿起绳钩');await tap(p,'两人站进星环');
  await p.getByText('牵紧，转一圈').waitFor();await snap(p,'touch-spin');
  await p.getByText('向星形软垫落下').waitFor();await snap(p,'touch-toss');
  assert.equal(await p.isVisible('#jump'),false);assert.ok((await p.locator('#goal').boundingBox()).y>280);
  await tune(p,'向转盘抛钩','one');await walk(p,'并肩谢幕');await job(p,'等怡怡汇合');
  await p.tap('#swap');await walk(p,'并肩谢幕');await p.waitForSelector('.final');
  assert.ok((await p.innerText('.final')).includes('空中接力棒'));await snap(p,'touch-relay');
}
async function reunion(p){
  await play(p,100);await tap(p,'拿起半张星图');await tune(p,'旋正半张星图','two');
  await p.tap('#swap');await walk(p,'沿光带走');await tap(p,'拿起半张星图');await tune(p,'嵌入另一半','one');
  await p.tap('#swap');await walk(p,'沿光带走');await tap(p,'拿起小猪玩偶');await tap(p,'放好小猪，敲第一音');
  await p.tap('#swap');await walk(p,'循琴键前进');await tap(p,'拿起鲨鱼玩偶');await tap(p,'放好鲨鱼，敲第二音');
  await gather(p,'等怡怡汇合');await p.tap('#swap');await walk(p,'循琴键前进');
  await gather(p,'这次，碰到了');await pixels(p);await snap(p,'touch-reunion');
  await p.waitForSelector('.final');await snap(p,'touch-home');
  assert.equal(await p.locator('[data-do=next]').count(),0);assert.ok((await p.textContent('.final')).includes('到家了'));
  assert.ok(await p.evaluate(()=>{
    const image=document.getElementById('souvenir');
    return image.toDataURL().length>60000&&image.width<image.height&&getComputedStyle(image).objectFit==='cover';
  }));
  await p.tap('[data-do=leave]');await p.reload();assert.match(await p.textContent('#selection'),/100.*碰到了/);
}
async function run(){
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    for(const [test,width,height] of [[duet,844,390],[reunion,390,844]]){
      const p=await open(b,{viewport:{width,height},isMobile:true,hasTouch:true});p.setDefaultTimeout(6000);
      try{await test(p);p.check()}catch(e){
        await p.screenshot({path:path.join(out,'failed-'+test.name+'.png')});console.error(await p.innerText('body'));throw e;
      }
      await p.close();console.log(test.name,width,'touch controls to results');
    }
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
