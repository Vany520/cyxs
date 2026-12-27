const assert=require('node:assert/strict');
const {service,launch,pageFor,click,shot,save,assertLayout}=require('./browser.cjs');
const {make,leave}=require('./duet.cjs');
const report={errors:[],views:[]};
const draft='我在书柜旁等你';
const wait=(p,key)=>p.locator(key).first().waitFor({timeout:5200});
const closed=(p,key)=>p.locator(key).waitFor({state:'hidden',timeout:4500});
async function invite(a,key){
  if(key==='play')return click(a,'#playNow');
  await click(a,'#bond');await click(a,`.orbit [data-action=${key}]`);
}
async function chat([a,b],view){
  const {width}=view;
  await b.setViewportSize(view);await click(b,'#talk');await b.locator('#words').fill(draft);
  await invite(a,'hand');await wait(b,'#chat #yesPair');await assertLayout(b);await shot(b,`invite-${width}`);
  await b.tap('#yesPair');await wait(a,'#together[data-phase=active]');await closed(b,'#chat');
  await click(b,'#bond');await wait(b,'.orbit [data-mood=love]');await click(b,'.orbit [data-mood=love]');
  await wait(a,'#speech1[data-kind=emote]');await wait(b,'#release');await click(a,'#release');
  await closed(b,'#together');await click(b,'#talk');
  assert.equal(await b.locator('#words').inputValue(),draft);
  await b.tap('#say');await click(b,'#foldTalk');await wait(a,'#talk[data-unread]');
  report.views.push(view);
}
async function letter([a,b]){
  await click(b,'#talk');await click(b,'#letters');await click(b,'[data-act=write]');
  await b.locator('#stationery').fill(draft);await invite(a,'play');await wait(b,'#popup #noPair');
  await shot(b,'writing');await b.tap('#noPair');await closed(a,'#together');
  assert.equal(await b.locator('#stationery').inputValue(),draft);
  await invite(a,'hug');await wait(b,'#popup #yesPair');await b.tap('#yesPair');
  await wait(b,'#release');await click(b,'#release');await closed(a,'#together');
  await click(b,'#talk');await click(b,'#letters');await click(b,'[data-act=write]');
  assert.equal(await b.locator('#stationery').inputValue(),draft);await click(b,'#dismiss');
  report.draftKept=true;
}
async function run(browser,url){
  const small={width:320,height:568};
  const a=await pageFor(browser,{},report.errors);
  const b=await pageFor(browser,{viewport:small,isMobile:true,hasTouch:true},report.errors);
  try{
    const pages=[a,b];await make(pages,url);
    for(const view of [{width:568,height:320},small])await chat(pages,view);
    await letter(pages);await leave(pages);assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){await shot(b,'issue');report.failure=String(e);throw e}
  finally{save('invitations.json',report)}
}
service(url=>launch(browser=>run(browser,url))).catch(e=>{console.error(e);process.exitCode=1});
