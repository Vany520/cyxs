const assert=require('node:assert/strict');
const {launch,service,pageFor,start,click,shot,save,assertLayout,pixels,portrait}=require('./browser.cjs');
const {cast,position,tap}=require('./pointer.cjs');
const {make,leave}=require('./duet.cjs');
const {gestures}=require('../core/bond.mjs');
const report={errors:[],views:[],poses:[]};
const wait=(p,key)=>p.locator(key).first().waitFor({timeout:8000});
const closed=(p,key)=>p.locator(key).waitFor({state:'hidden',timeout:6500});
const action=name=>`.orbit [data-action=${name}]`;
const active=name=>`#together[data-phase=active][data-action=${name}]`;

async function hold(p){
  const b=await p.locator('#face').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
  const session=await p.context().newCDPSession(p);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await p.waitForTimeout(650);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await session.detach();await wait(p,'.orbit [data-mood=shy]');await assertLayout(p);
  await p.tap('.orbit [data-mood=shy]');await wait(p,'#speech0[data-kind=emote]');
  assert.equal(await p.locator('#game').getAttribute('data-seat'),'0');
}
async function preview(p,name,log){
  await click(p,action(name));await wait(p,active(name));await p.waitForTimeout(980);
  await assertLayout(p);await shot(p,`${log}-${name}`);
  if(log==='desktop')report.poses.push(name);
  await click(p,'#release');await closed(p,'#together');
}
async function single(browser,viewport){
  const touch=!!viewport,opts=touch?{viewport,isMobile:true,hasTouch:true}:{};
  const p=await pageFor(browser,{...opts,offline:true},report.errors);
  try{
    await start(p);assert.equal(await p.locator('#bond').count(),1);
    const width=p.viewportSize().width;
    if(touch)await hold(p);
    await tap(p,await position(p,cast(1)[0],[1.12,1.12,1.2]),touch);
    await wait(p,action('hand'));await assertLayout(p);await shot(p,`wheel-${width}`);
    if(touch)await preview(p,'hug',width);
    else{
      for(const name of Object.keys(gestures)){
        if(!await p.isVisible(action(name)))await click(p,'#bond');
        await preview(p,name,'desktop');
      }
    }
    report.views.push({width,...await pixels(p)});
  }catch(e){await shot(p,'failed-single');throw e}finally{await p.close()}
}
async function partnered(browser,url){
  const pages=await Promise.all([0,1].map(()=>pageFor(browser,{},report.errors))),[a,b]=pages;
  try{
    await make(pages,url);await click(a,'#bond');await click(a,action('hug'));
    await wait(b,'#yesPair');await shot(b,'invite');assert.equal(await a.locator('#yesPair').count(),0);
    await click(b,'#noPair');await closed(a,'#together');await click(a,'#bond');await click(a,action('hand'));
    await wait(b,'#yesPair');await click(b,'#yesPair');await wait(a,active('hand'));await wait(b,active('hand'));
    await a.keyboard.down('w');await a.waitForTimeout(510);await a.keyboard.up('w');await shot(b,'walking');
    await click(b,'#release');await closed(a,'#together');await click(b,'#bond');await click(b,action('back'));
    await click(a,'#yesPair');await wait(a,active('back'));await b.evaluate(()=>window.interrupt());
    await b.waitForFunction(()=>window.statuses.includes('reconnecting')&&window.statuses.at(-1)==='playing');
    await closed(a,'#together');await closed(b,'#together');await leave(pages);report.partnered=true;
  }catch(e){await shot(a,'failed-a');await shot(b,'failed-b');throw e}
  finally{await Promise.all(pages.map(p=>p.close()))}
}
launch(async browser=>{
  try{
    for(const view of [undefined,portrait,{width:320,height:568},{width:844,height:390}])await single(browser,view);
    await service(url=>partnered(browser,url));assert.deepEqual(report.errors,[]);console.log('十种动作、长按表情、双向同意、移动与断开通过');
  }finally{save('companions.json',report)}
}).catch(e=>{console.error(e);process.exitCode=1});
