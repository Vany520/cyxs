const assert=require('node:assert/strict');
const {launch,pageFor,start,show,assertLayout,save,shot,portrait,desktop,args}=require('../../test/browser.cjs');
const {cast,seatFor,approach,tap,locate}=require('../../test/pointer.cjs');
const {locations}=require('../../test/letter-points.mjs');
const {levels,byId,game,number}=require('../core/session.mjs');
const {fieldFocus}=require('../view/field-view.mjs');
const {placeSample}=require('../view/samples.mjs');

const touch=args[3]==='touch';
const report={touch,errors:[],failures:[],items:[],sites:[],physical:[]};
const press=(p,sel)=>touch?p.locator(sel).tap():p.locator(sel).click();
const ids=args[2]?args[2].split(',').map(Number):levels.map(l=>l.id);
const saveReport=()=>save('on-site.json',report);
// 拱门中间落下的沙粒每帧都在移动，取静止的门柱作落点。
const fixed={'25:archway':[1.426,1.25,-3.08]};

function castForRoom(id){
  const world=game.create(),level=byId(id);
  if(id!==1)game.input(world,0,{type:'visit',id,epoch:world.epoch});
  const actors=cast(id,touch),s=world.states[id];
  const view=actors[0].view??require(`../../levels/s${number(id)}.mjs`).build({level});
  const sync=placeSample(view.root,level);
  let direct;
  view.root.traverse(n=>{if(/^take\d$/.test(n.userData.action))direct=n.userData.action});
  return actors.map(actor=>({...actor,level,world,s,view,direct,sync}));
}
function standAt({world,p},key){
  // 允许共同靠近的物件，两席的落脚点与物件的中心不同。按引擎行走结果推算下一帧相机。
  const actor=world.players[p.seat];
  game.input(world,p.seat,{type:'go',key,epoch:world.epoch});
  for(let n=0;n<120&&actor.path.length;n++)game.tick(world,.05);
  assert.equal(actor.item,key);
  Object.assign(p,{item:key,x:actor.x,z:actor.z});
  game.input(world,p.seat,{type:'close',epoch:world.epoch});
}

async function pickUp(p,ctx,goal){
  await p.waitForTimeout(370);
  const hit=await locate(p,ctx,goal);
  await shot(p,`${ctx.level.id}-object`);await tap(p,hit,touch);
  report.physical.push({id:ctx.level.id,...goal,hit});
}
async function take(p,ctx,index){
  const {level:l,s}=ctx,{key,fact,name}=l.story.finds[index];
  const action=`take${index}`,seat=ctx.p.seat;
  if(action===ctx.direct)await pickUp(p,ctx,{key,action});
  else await press(p,`#puzzle [data-option=${action}]`);
  const receipt=p.locator('#puzzle .newClue');
  await receipt.locator('b').filter({hasText:name}).waitFor();
  assert.equal(await p.locator('#puzzle .action-text').innerText(),fact);
  assert.equal(l.apply(s,{seat,key,action}),`${name} · ${fact}`);
  ctx.sync?.(ctx);
  assert.equal(await p.locator(`#puzzle [data-option=${action}]`).count(),0);
  await assertLayout(p);report.items.push({id:l.id,seat,key,name});
}
async function inspect(p,ctx,key){
  const {level:l}=ctx;
  await seatFor(p,ctx.p.seat);
  const site=l.sites.find(t=>t.key===key);
  const {width,height}=p.viewportSize();
  ctx.p.item='';
  const frame=fieldFocus(ctx,width/height);
  await approach(p,frame,{key,xyz:site.extra?locations[key]:fixed[`${l.id}:${key}`]});
  standAt(ctx,key);
  report.sites.push({id:l.id,seat:ctx.p.seat,key});
  for(const [index,f] of l.story.finds.entries())if(f.key===key)await take(p,ctx,index);
  await press(p,'#shut');
  await p.locator('#puzzle').waitFor({state:'hidden'});
}
async function enter(p,id){
  if(await p.locator('#game').getAttribute('data-room')!==String(id))await show(p,id);
  await press(p,'#arrival [data-act=embark]');
  const level=byId(id),team=castForRoom(id);
  const sites=[...new Set(level.story.finds.map(f=>f.key))];
  for(const key of sites){
    const site=level.sites.find(t=>t.key===key),seat=site.operator??site.seat??0;
    report.current={id,key,seat};
    try{await inspect(p,team[seat],key)}
    catch(e){
      report.failures.push({...report.current,error:e.message});
      console.error('未触达',id,key,e.message);await shot(p,`${id}-${key}-issue`);
      if(await p.isVisible('#puzzle'))await press(p,'#shut');
      await p.locator('#puzzle').waitFor({state:'hidden'});
    }
  }
  if(!report.failures.some(f=>f.id===id))assert.equal(await p.locator('#game').getAttribute('data-count'),'4');
  saveReport();
}
launch(async browser=>{
  const p=await pageFor(browser,{viewport:touch?portrait:desktop,isMobile:touch,hasTouch:touch,offline:true},report.errors);
  p.setDefaultTimeout(5500);
  try{
    await start(p);
    for(const id of ids)await enter(p,id);
    assert.deepEqual(report.failures,[]);assert.deepEqual(report.errors,[]);
    assert.equal(report.physical.length,ids.filter(id=>![1,4,12].includes(id)).length);
    assert.equal(report.items.length,ids.length*4);report.passed=true;
    console.log(`${report.sites.length} 处实物，${report.items.length} 项证物`);
  }finally{saveReport()}
}).catch(e=>{console.error(e);process.exitCode=1});
