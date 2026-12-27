const assert=require('node:assert/strict');
const {launch,pageFor,start,show,click,shot,save,assertLayout,pixels}=require('./browser.cjs');
const {cast,approach}=require('./pointer.cjs');
const report={errors:[],views:[]};
const sizes=[[320,568],[568,320],[844,390],[768,1024],[960,560],[1024,768]];
const wait=(p,key)=>p.locator(key).first().waitFor({timeout:9500});
async function check(p,name){
  await assertLayout(p);
  const clipped=await p.evaluate(()=>{
    const root=document.querySelector('#popup[open]')||document.querySelector('main');
    return [...root.querySelectorAll('button,input,textarea')].filter(n=>{
      if(!n.checkVisibility({visibilityProperty:true}))return false;
      const r=n.getBoundingClientRect(),y=r.top+r.height/2;
      const hit=document.elementFromPoint(r.left+r.width/2,y);
      return !n.contains(hit)||r.top<-1||r.bottom>innerHeight+1;
    }).map(n=>n.id||n.innerText);
  });
  assert.deepEqual(clipped,[],`${name} 遮挡：${clipped}`);
}
async function echo(p,width){
  await show(p,7);await click(p,'#playNow');await wait(p,'#recess [data-slot]');
  for(const n of [1,0,2])await click(p,`#recess [data-slot="${n}"]`);
  await wait(p,'#recess [data-slot="3"]');await check(p,'四个按键');await shot(p,`${width}-echo`);
  await click(p,'#talk');await check(p,'活动中聊天');await click(p,'#foldTalk');
  await click(p,'#recess [data-slot="3"]');await wait(p,'#recess[data-step="4"]');
  for(const n of [1,0,2])await click(p,`#recess [data-slot="${n}"]`);
  await wait(p,'.won');await check(p,'结算');await click(p,'#release');
}
async function narrow(browser,[width,height]){
  const touch=width<900;
  const p=await pageFor(browser,{viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true},report.errors);
  p.setDefaultTimeout(10000);
  try{
    await start(p);await check(p,'初见');await shot(p,`${width}-start`);
    await click(p,'#talk');await p.locator('#words').fill('一二三四五六七八九十'.repeat(12));
    await click(p,'#say');await wait(p,'#thread li');await click(p,'#express');
    await check(p,'长消息与表情');await shot(p,`${width}-message`);await click(p,'#foldTalk');
    await approach(p,cast(1,touch)[0],{key:'steps'});await click(p,'#peek');await click(p,'#talk');
    await check(p,'物证边聊天');await click(p,'#foldTalk');await click(p,'#shut');
    await echo(p,width);await show(p,4);await click(p,'#bond');await click(p,'.medallion');
    await wait(p,'#recess [data-slot]');await check(p,'书堆');await shot(p,`${width}-books`);
    report.views.push({width,height,...await pixels(p)});console.log(width,height,'通过');
  }catch(e){report.views.push({width,height,problem:e.message});console.error(width,e.message);await shot(p,`${width}-issue`)}
  finally{save('compact.json',report);await p.close()}
}
launch(async browser=>{
  for(const size of sizes)await narrow(browser,size);
  assert.ok(report.views.every(v=>!v.problem));assert.deepEqual(report.errors,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
