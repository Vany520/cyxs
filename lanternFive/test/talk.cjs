const assert=require('node:assert/strict');
const {launch,service,pageFor,start,click,shot,save,assertLayout,pixels,portrait}=require('./browser.cjs');
const {make,ask,leave}=require('./duet.cjs');
const {cast,approach,position}=require('./pointer.cjs');
const {wideA}=require('./points-a.mjs');
const report={errors:[],views:[]};
const wait=(p,s)=>p.locator(s).first().waitFor({timeout:8000});
const text='<img src=x onerror=alert(1)> 你好，等我一下';
const views=[{width:320,height:568},portrait,{width:844,height:390}];

async function input(p){
  assert.equal(await p.locator('#talk').count(),1,'首屏需要能见到说话入口');
  await p.keyboard.press('Enter');await wait(p,'#words:focus');
  await p.keyboard.type('wasd q1 mefcg');
  const words=p.locator('#words');assert.equal(await words.inputValue(),'wasd q1 mefcg');
  await words.dispatchEvent('keydown',{key:'Enter',code:'Enter',isComposing:true,bubbles:true});
  assert.equal(await p.locator('#thread li').count(),0);
  await words.fill(text);await p.keyboard.press('Enter');await wait(p,'#thread li');
  assert.equal(await p.locator('#thread li p').innerText(),text);
  assert.equal(await p.locator('#thread img[src=x]').count(),0);
  assert.equal(await p.locator('#game[data-seat="0"][data-rev="0"]').count(),1);
  await p.keyboard.press('Escape');await wait(p,'#speech0:not([hidden])');
  await shot(p,'speak');await p.keyboard.press('q');await wait(p,'#game[data-seat="1"]');
  await click(p,'#talk');await click(p,'[data-phrase=help]');await wait(p,'#thread li[data-seat="1"]');
  await click(p,'#express');await click(p,'[data-mood=laugh]');await wait(p,'#thread li[data-kind=emote]');
  await shot(p,'moods');await assertLayout(p);await click(p,'#foldTalk');
}
async function mobile(browser,viewport){
  const p=await pageFor(browser,{viewport,isMobile:true,hasTouch:true,offline:true},report.errors);
  try{
    await start(p);await assertLayout(p);await p.tap('#talk');await p.tap('#words');
    await p.locator('#words').fill('等等我');await p.tap('#say');await wait(p,'#thread li');
    await assertLayout(p);await p.tap('#express');await p.tap('[data-mood=love]');
    await wait(p,'#thread li[data-kind=emote]');await assertLayout(p);await shot(p,`talk-${viewport.width}`);
    await p.tap('#foldTalk');await wait(p,'#speech0');await assertLayout(p);
    report.views.push({viewport,...await pixels(p)});
  }finally{await p.close()}
}
async function online(browser,url){
  const pages=await Promise.all([0,1].map(()=>pageFor(browser,{},report.errors))),[a,b]=pages;
  try{
    await make(pages,url);await click(a,'#talk');await a.locator('#words').fill(text);await click(a,'#say');
    await wait(b,'#talk[data-unread="1"]');await wait(b,'#speech0');await click(b,'#talk');
    assert.equal(await b.locator('#thread li p').innerText(),text);await click(b,'[data-phrase=ok]');
    await wait(a,'#thread li[data-seat="1"]');await click(a,'#foldTalk');await click(b,'#foldTalk');
    const ctx=cast(1)[0],spot=await position(a,ctx,wideA[1].steps);
    await a.mouse.dblclick(spot.x,spot.y);await wait(b,'#beacon');await shot(b,'mark');
    await click(b,'#beacon');await wait(a,'#speech1[data-kind=seen]');
    await approach(a,ctx,{key:'steps'});await click(a,'#peek');await wait(a,'#shareClue');
    const clue=await a.locator('.action-text').innerText();await click(a,'#shareClue');
    await wait(b,'#beacon');await click(b,'#talk');await wait(b,'#thread li[data-kind=share]');
    assert.equal(await b.locator('#thread li[data-kind=share] p').innerText(),clue);
    await shot(b,'received');await click(b,'#foldTalk');await ask(pages,4);
    assert.equal(await b.isVisible('#beacon'),false);await leave(pages);
    await click(a,'#talk');assert.equal(await a.locator('#thread li').count(),0);
    report.duo=true;
  }catch(e){await shot(a,'talk-a-failed');await shot(b,'talk-b-failed');throw e}
  finally{await Promise.all(pages.map(p=>p.close()))}
}
async function run(browser){
  const page=await pageFor(browser,{offline:true},report.errors);
  try{
    await start(page);await input(page);await page.close();
    for(const viewport of views)await mobile(browser,viewport);
    await service(url=>online(browser,url));assert.deepEqual(report.errors,[]);
    console.log('文字、输入法、表情、三种触摸布局、双席标记及线索验证通过');
  }finally{save('talk.json',report)}
}
launch(run).catch(e=>{console.error(e);process.exitCode=1});
