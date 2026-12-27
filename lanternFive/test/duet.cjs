const assert=require('node:assert/strict');
const {launch,service,pageFor,start,show,visit,click,shot,save,assertLayout,verifyCollection}=require('./browser.cjs');
const {levels}=require('../core/session.mjs');
const {controls}=require('../core/souvenirs.mjs');
const {cast,complete,approach}=require('./pointer.cjs');
const report={errors:[],steps:[],sites:[],checks:[]};
const popup=key=>`#popup[open] [data-act="${key}"]`;
const mode=(page,key,seat)=>page.waitForSelector(`#game[data-mode="${key}"][data-seat="${seat}"]`);
const at=(page,id)=>page.waitForSelector(`#game[data-room="${id}"]`);
const dialog=(page,key)=>page.waitForSelector(`#popup[open][data-kind="${key}"]`);
const closed=page=>page.waitForSelector('#popup',{state:'hidden'});
const log=step=>{report.checks.push(step);console.log(step)};

async function make([a,b],url){
  await b.addInitScript(()=>{
    const Native=window.WebSocket;
    window.WebSocket=class extends Native{
      constructor(...args){super(...args);window.interrupt=()=>this.close(4001,'transport interruption')}
    };
    window.statuses=[];
    window.addEventListener('DOMContentLoaded',()=>{
      const game=document.querySelector('#game');
      new MutationObserver(()=>window.statuses.push(game.dataset.mode)).observe(game,{attributes:true,attributeFilter:['data-mode']});
    });
  });
  await Promise.all([start(a,url),start(b,url)]);
  await show(a,16);await click(a,'#swap');await mode(a,'solo',1);
  await click(a,'#team');await click(a,popup('createRoom'));await mode(a,'waiting',0);
  const code=await a.locator('#roomCode').innerText();assert.match(code,/^\d{6}$/);
  await a.keyboard.press('Escape');await dialog(a,'team');
  await click(b,'#team');await b.locator('#joinCode').fill(code);await click(b,popup('joinRoom'));
  await Promise.all([mode(a,'playing',0),mode(b,'playing',1)]);
  await Promise.all([closed(a),closed(b),at(a,1),at(b,1)]);log('双窗口创建、加入、分席');
}
async function invite([a,b],id){
  await click(a,'#album');await visit(a,id);
  await dialog(a,'consent');await b.bringToFront();await dialog(b,'consent');
  assert.equal(await a.locator(popup('accept')).count(),0);
  await assertLayout(b);
}
async function ask(pages,id){
  const [a,b]=pages;
  await invite(pages,id);await click(b,popup('accept'));
  await Promise.all([at(a,id),at(b,id),closed(a),closed(b)]);
  log(`双方选择 ${id}`);
}
async function reconnect(pages){
  const [a,b]=pages;
  await approach(a,cast(1)[0],{key:'steps'});await click(a,'#peek');
  await click(b,'#journal');await b.locator('.jot').filter({hasText:'鞋灰'}).waitFor();
  await shot(b,'shared-note');await click(b,'#dismiss');log('另一席看到实际记录的物证');
  await invite(pages,4);await shot(b,'consent');await click(b,popup('decline'));
  await Promise.all([closed(a),closed(b),at(a,1),at(b,1)]);log('有一席拒绝就留在原幕');
  await invite(pages,16);await b.evaluate(()=>window.interrupt());
  await b.waitForFunction(()=>window.statuses.includes('reconnecting')&&window.statuses.at(-1)==='playing');
  await Promise.all([mode(a,'playing',0),mode(b,'playing',1),closed(a),closed(b),at(a,1),at(b,1)]);
  await click(b,'#journal');assert.equal(await b.locator('.jot').count(),1);await click(b,'#dismiss');
  log('中断本机关联 WebSocket 后回原席，提议失效，笔记保留');
  await a.bringToFront();await a.waitForSelector('#puzzle[data-site=steps]');
}
async function voteReplay([a,b]){
  await click(b,'#menu');await click(b,popup('reset'));await click(b,popup('replay'));
  await dialog(b,'consent');await dialog(a,'consent');
  await click(a,popup('accept'));await Promise.all([closed(a),closed(b)]);
  for(const page of [a,b]){
    const done=levels.slice(0,-1).map(l=>l.id).join(',');
    await page.bringToFront();await page.waitForSelector(`#game[data-rev="0"][data-done="${done}"]`);
    await click(page,'#journal');await verifyCollection(page);await click(page,'#dismiss');
  }
  log('同意重玩只重置当前幕，全部礼物保留');
}
async function playGift(pages,id){
  const [a,b]=pages,actions={1:['paper','rock'],4:['ring','paper'],12:['open','left'],16:['press','lift'],20:['pull','release']};
  actions[id]??=[0,1].map(seat=>controls(id,seat)[0]);
  for(const page of pages){await click(page,'#puzzle .gift');await dialog(page,'toy')}
  await click(a,`.toy [data-option="${actions[id][0]}"]`);
  await b.waitForSelector('.toy[data-count="1,0"]');
  await click(b,`.toy [data-option="${actions[id][1]}"]`);
  for(const page of pages){
    await page.bringToFront();await page.waitForSelector('.toy[data-count="1,1"]');
    await assertLayout(page);await click(page,'#dismiss');
  }
  log(`${id} 纪念物两人互相回应`);
}
async function leave([a,b]){
  await click(a,'#team');await click(a,popup('leave'));await click(a,popup('confirmLeave'));
  await Promise.all([mode(a,'solo',1),at(a,16),mode(b,'solo',0),at(b,1)]);
  log('各自返回原单人场景和角色');
}
async function duel(browser,url){
  const pages=await Promise.all([0,1].map(()=>pageFor(browser,{},report.errors)));
  try{
    await make(pages,url);await reconnect(pages);
    for(const {id} of levels){
      if(id!==1)await ask(pages,id);
      await complete(pages,id,{report,touch:false,physical:false,prefix:'duet'});
      await playGift(pages,id);
    }
    await voteReplay(pages);await leave(pages);assert.deepEqual(report.errors,[]);
    report.passed=true;
  }catch(e){
    report.error=e.message;
    for(const [i,p] of pages.entries()){
      await p.bringToFront();await shot(p,`duet-failed-${i}`);
      console.error(await p.locator('#game').innerText());
    }
    throw e;
  }finally{save('duet.json',report)}
}
module.exports={make,ask,leave};
if(require.main===module)service(url=>launch(browser=>duel(browser,url))).catch(e=>{console.error(e);process.exitCode=1});
