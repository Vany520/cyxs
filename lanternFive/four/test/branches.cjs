const assert=require('node:assert/strict');
const {launch,pageFor,start,portrait,show,shot,save,assertLayout}=require('../../test/browser.cjs');
const {hook}=require('../../test/listen.cjs');
const {caseAt}=require('../story/index.mjs');
const {impression}=require('../story/proofs.mjs');
const {codaText}=require('../core/folio.mjs');
const {execute,wait,route,button,book,finished,witness,switchSeat,reveal}=require('./driver.cjs');
const report={errors:[],checks:[],endings:[]};
const log=text=>{console.log(text);report.checks.push(text)};
const tap=(p,query)=>p.locator(query).tap();
const begin=p=>tap(p,'#arrival [data-act=embark]');
async function enter(page,id){
  await show(page,id);await begin(page);
}
async function restart(p){
  await tap(p,'#menu');await tap(p,button('reset'));await tap(p,button('replay'));
  await wait(p,'#game[data-rev="0"][data-count="0"] #arrival');await begin(p);
}
async function play(page,steps,offset=0){
  for(const [index,step] of steps.entries()){
    report.current={rev:offset+index,step};await execute(page,step,offset+index);
  }
}
async function wrap(p,id,name,expected){
  await finished(p,id);
  const text=await p.locator(`${book} .finished`).innerText();
  assert.ok(text.includes(expected),`${expected}\n${text}`);
  await shot(p,name);await tap(p,'#dismiss');
  log(name+' '+expected);
}
async function choice(p,id){
  await enter(p,id);
  const routePlan=await route(id),actions=[];
  for(const [seat,key,tag] of routePlan){
    if(tag==='agree')actions.push([seat,key,'decline'],[seat,key,'basket'],[seat,key,'wait']);
    const replacement={agree:'basket',launch:'lift',portrait:seat===1?'view':'portrait'}[tag];
    actions.push([seat,key,replacement||tag]);
  }
  await play(p,actions);
  await wrap(p,id,`choice-${id}`,id===38?'月月选了吊篮':'只印下窗景和云');
}
async function endings(p){
  await enter(p,50);
  const motions=(await route(50)).slice(0,-3);
  for(const pair of [[0,0],[0,1],[1,0],[1,1]]){
    if(report.endings.length)await restart(p);
    await play(p,motions);
    const first=pair[0],second=pair[1];
    await execute(p,[0,null,`~sign${first}`],motions.length);
    assert.equal(await p.locator('[data-record="~post"]').count(),0);
    await execute(p,[1,null,`~sign${second}`],motions.length+1);
    const name='end-'+pair.join('');await witness(p,`${name}-signed`);
    await execute(p,[1,null,'~post'],motions.length+2);
    const text=codaText(50,pair);await wrap(p,50,name,text);report.endings.push(text);
  }
  assert.equal(new Set(report.endings).size,4);
}
async function sample(page){
  const {rule,view}=impression(caseAt(29),0);
  await switchSeat(page,0);await reveal(page,'press');
  assert.equal(await page.locator('.paperRule').innerText(),rule);
  const source=await page.locator('.matchTrace [data-sound]').evaluateAll(nodes=>nodes.map(n=>n.dataset.sound).join(''));
  assert.equal(source,view);await page.waitForTimeout(480);await page.evaluate(()=>window.resetMeter());
  await tap(page,'.matchTrace .listen');await wait(page,'.matchTrace .beat');
  await witness(page,'listen-raw');await wait(page,'.matchTrace [aria-pressed=false]');
  const lengths=await page.evaluate(()=>window.readMeter().clips.map(c=>c.duration));
  assert.deepEqual(lengths,[130,130,170]);
  const beat={轻:'~soft',重:'~hard',歇:'~rest'};
  return [...view].map(token=>[0,null,beat[token]]);
}
async function tide(p){
  await enter(p,29);const all=await route(29),first=all.slice(0,8);
  await play(p,first);
  const wrong=[...await sample(p),[0,null,'~press']];
  await play(p,wrong,first.length);assert.match(await p.locator('#deskResult').innerText(),/第 1 拍/);
  await witness(p,'wrong-echo');await tap(p,button('caseHelp'));
  await tap(p,button('moreHint'));await tap(p,button('moreHint'));
  const words='.assistance',answer='重、轻、轻、歇';
  assert.ok(!(await p.locator(words).innerText()).includes(answer));await tap(p,button('moreHint'));
  assert.ok((await p.locator(words).innerText()).includes(answer));await witness(p,'third-hint');
  await play(p,[[0,null,'~clear'],...all.slice(first.length)],first.length+wrong.length);
  await finished(p,29);await tap(p,'#dismiss');log('倒放声纹与旧痕一致，照抄不通，三级求助与重摆可恢复');
}
async function run(browser){
  const p=await pageFor(browser,{offline:true,hasTouch:true,isMobile:true,viewport:portrait},report.errors);
  p.setDefaultTimeout(12000);await p.addInitScript(hook);
  try{
    await start(p);await tide(p);await choice(p,38);await choice(p,44);await endings(p);
    await assertLayout(p);assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(error){
    console.error(report.current,report.errors);report.failure=error.message;await shot(p,'issue');throw error;
  }finally{save('branches.json',report)}
}
launch(run).catch(e=>{console.error(e);process.exitCode=1});
