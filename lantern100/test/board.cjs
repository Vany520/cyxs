const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {build,open,snap}=require('./browser.cjs');
const {level}=require('../core/book.mjs');

const fake=Array.from({length:10},(_,n)=>({ms:100000+n,names:n===1?['<div>怡</div>','月月']:
  ['夜航邮差与灯港的最后一封','没有门牌的信寄给明天的你']}));
async function board(p){
  assert.equal(await p.isVisible('#ranks'),true);await p.click('#ranks');await p.waitForSelector('#ranking li');
  await snap(p,'board-'+p.viewportSize().width);
  const info=await p.evaluate(()=>{
    const list=Array.from(document.querySelectorAll('#ranking li'));
    const sizes=list.map(el=>parseFloat(getComputedStyle(el).fontSize));
    return {sizes,lines:list.map(el=>el.textContent),
      separated:list.every(el=>el.querySelector('span').getBoundingClientRect().right<el.querySelector('time').getBoundingClientRect().left),
      width:document.querySelector('#ranking').scrollWidth-document.querySelector('#ranking').clientWidth};
  });
  assert.equal(info.lines.length,10);assert.ok(info.lines[1].includes('<div>怡</div>'));
  assert.ok(info.lines[0].includes('1:40.000'));assert.ok(info.separated&&info.width<=1);
  assert.deepEqual(info.sizes.slice(0,3),Array(3).fill(info.sizes[3]*1.25));
  await p.keyboard.press('Escape');await p.click('#atlas');await snap(p,'atlas-'+p.viewportSize().width);
  await p.click('[data-rank="2"]');await p.getByText('还没有双人通关记录').waitFor();
  await p.click('#ranking [data-rank-close]');await p.waitForSelector('dialog.map[open]');p.check();
}
async function failure(p){
  await p.route('**/board?**',route=>route.abort('failed'),{times:1});
  await p.click('#ranks');await p.getByText('榜单暂不可用，点击重试').click();
  await p.waitForSelector('#ranking li');await p.click('[data-rank-close]');await p.waitForSelector('#single');
}
async function main(){
  const {start}=await import('../server/http.mjs');
  const service=await start({dir:build,store:{board:id=>id===level(1).id?fake:[]}});
  const b=await chromium.launch({channel:'chrome'});
  try{
    for(const [width,height] of [[1280,720],[844,390],[390,844],[320,568]]){
      const p=await open(b,{viewport:{width,height},hasTouch:true,isMobile:true},service.url);await board(p);await p.close();
    }
    const p=await open(b,{},service.url);await failure(p);console.log('Leaderboard, 4 sizes, empty, escaped names, podium, retry');
  }finally{await b.close();await service.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
