const assert=require('node:assert/strict');
const {args,launch,service,pageFor,start,portrait,click,shot,save,assertLayout}=require('../../../test/browser.cjs');
const {wait,button,book,reveal,execute}=require('../../test/driver.cjs');
const {appPage}=require('../../test/app-page.cjs');
const {walkthrough}=require('./runbook.mjs');
const {openings}=require('../domain.mjs');
const report={errors:[],stages:[],checks:[]};
const log=message=>{report.checks.push(message);console.log(message)};
const pair=(pages,fn)=>Promise.all(pages.map(fn));
const both=(pages,selector)=>pair(pages,p=>wait(p,selector));
const shut=p=>p.locator('#popup').waitFor({state:'hidden'});
const seated=(p,i)=>wait(p,`#game[data-mode=playing][data-seat="${i}"]`);
const savedSlot='cyxs.4.1.duet';
async function embark(pages){
  await pair(pages,shut);
  await pair(pages,(p,i)=>i?p.tap('#arrival [data-act=embark]'):click(p,'#arrival [data-act=embark]'));
}
async function join(pages,url,android){
  const [a,b]=pages;
  await Promise.all([start(a,url),start(b,android||url)]);
  await click(a,'#arrival [data-act=team]');await click(a,button('createRoom'));
  await wait(a,'#game[data-mode=waiting]');
  const code=await a.locator('#roomCode').innerText();assert.match(code,/^\d{6}$/);
  await b.tap('#team');
  if(android)await b.locator('#roomServer').fill(url);
  await b.locator('#joinCode').fill(code);await b.tap(button('joinRoom'));
  await pair(pages,seated);await embark(pages);
  log(android?'网页和 APK 内页分席':'桌面窗口与触屏窗口分席');
}
async function talk([a,b],c){
  await click(a,'#puzzle [data-act=giveClue]');
  await wait(b,'#talk[data-unread]');await b.tap('#talk');
  assert.ok((await b.locator('#thread').innerText()).includes(c.finds[0].fact));
  await b.tap('[data-phrase=ok]');await wait(a,'#speech1');await b.tap('#foldTalk');
  await Promise.all([reveal(a,'bag'),reveal(b,'story')]);
  await click(a,button('draftQuestion'));
  const line='窗边那格有两道刻痕 <收件人>。';
  await b.locator('.deskTalk input').fill(line);await b.keyboard.press('Enter');
  await a.locator('.deskTalk p').filter({hasText:line}).waitFor();
  assert.equal(await a.locator('.deskTalk input').inputValue(),c.question);
  await a.locator('.deskTalk input').press('Enter');
  await b.locator('.deskTalk p').filter({hasText:c.question}).waitFor();
  await b.tap(button('history'));await wait(b,'.deskTalk li');
  assert.ok((await b.locator('.deskTalk ol').innerText()).includes(line));
  await shot(b,'shared');await assertLayout(b);
  await pair([a,b],p=>click(p,'#dismiss'));log('出示证物、快捷回应、对话草稿和历史');
}
async function reconnect(pages){
  const [,b]=pages;
  if(await b.isVisible('#popup'))await click(b,'#dismiss');
  await click(b,'#menu');await click(b,button('storage'));await click(b,button('saveHere'));
  await wait(b,'#savedSlot');assert.match(await b.locator('#savedSlot').innerText(),/已保存/);
  const keys=await b.evaluate(()=>Object.keys(localStorage));assert.ok(keys.includes(savedSlot));
  assert.ok(!keys.some(k=>k.startsWith('cyxs.4.0.')));
  await click(b,'#dismiss');await b.reload();await pair(pages,seated);
  await both(pages,'#game[data-rev="7"][data-count="4"]');
  await reveal(b,'press');await wait(b,`${book} [data-record="~send3"]`);
  await shot(b,'resume');log('触屏端刷新后保留原席位、四证及已交的第一件物证');
}
async function depart([a,b],id){
  const pages=[a,b];
  await click(a,`${book} [data-act=depart][data-id="${id}"]`);
  await both(pages,'#popup[open][data-kind=consent]');
  await b.tap(button('accept'));await both(pages,`#game[data-room="${id}"]`);
  await embark(pages);
}
async function trial(pages,level){
  const {id,story}=level,steps=walkthrough(level,false);
  for(const [rev,step] of steps.entries()){
    report.current={id,rev,step};
    await execute(pages[step[0]],step,rev);
    await both(pages,`#game[data-rev="${rev+1}"]`);
    if(id===1&&rev===0)await talk(pages,story);
    if(id===1&&rev===6)await reconnect(pages);
    if(rev===7)await shot(pages[1],`${id}-shared`);
  }
  await both(pages,`${book} .finished`);
  for(const [i,p] of pages.entries()){
    const text=await p.locator(`${book} .finished`).innerText();assert.ok(text.includes(story.truth));
    await shot(p,`${id}-finished-${i}`);await assertLayout(p);
  }
  report.stages.push({id,steps:steps.length});log(`两人共同完成 ${id} ${level.title}`);
  await depart(pages,id+1);
}
async function leave(pages){
  const [a]=pages;
  await click(a,'#team');await click(a,button('leave'));await click(a,button('confirmLeave'));
  await both(pages,'#game[data-mode=solo][data-room="1"][data-count="0"]');
  log('两人退房保留各自单人进度');
}
async function play(browser,url,android){
  const a=await pageFor(browser,{},report.errors);
  const b=await pageFor(browser,{isMobile:true,hasTouch:true,viewport:portrait},report.errors);
  const pages=[a,b];for(const page of pages)page.setDefaultTimeout(14900);
  try{
    await join(pages,url,android);
    for(const level of openings.slice(0,Number(args[2]||5)))await trial(pages,level);
    await leave(pages);assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){
    console.error(report.current,report.errors.slice(0,3));
    for(const [i,p] of pages.entries()){
      console.error(await p.locator('#game').evaluate(n=>({...n.dataset})),(await p.locator('#popup').innerText()).slice(0,180));
      await shot(p,`issue-${i}`);
    }
    throw e;
  }finally{save('duet.json',report)}
}
function run(web){return appPage(args[3],android=>launch(b=>play(b,web,android)))}
(args[4]?run(args[4]):service(run)).catch(e=>{console.error(e);process.exitCode=1});
