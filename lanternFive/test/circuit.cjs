const assert=require('node:assert/strict');
const {launch,pageFor,start,show,pixels,shot,save}=require('./browser.cjs');
const {levels}=require('../core/session.mjs');
const report={errors:[],rounds:[],passed:false};
const ids=levels.map(level=>level.id);
const rounds=2;

// 仅在测试浏览器记录 WebGL 申请和显式释放，不把对象本身留在记录中。
function observe(){
  const gl=WebGL2RenderingContext.prototype,tally={},live=new WeakSet();
  const objects=['Buffer','VertexArray','Texture','Framebuffer','Program','Renderbuffer'];
  for(const name of objects){
    const create=gl[`create${name}`],dispose=gl[`delete${name}`];
    const count=tally[name]={made:0,freed:0};
    gl[`create${name}`]=function(...args){
      const object=create.apply(this,args);
      if(object){count.made++;live.add(object)}
      return object;
    };
    gl[`delete${name}`]=function(object){
      if(live.delete(object))count.freed++;
      return dispose.call(this,object);
    };
  }
  window.gpuRecord=()=>Object.fromEntries(Object.entries(tally).map(([k,c])=>[k,{...c,live:c.made-c.freed}]));
  window.losses=0;
  document.addEventListener('webglcontextlost',()=>window.losses++,true);
}
async function checkpoint(page,id){
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const {lost,stats,label}=await page.evaluate(()=>({lost:window.losses,stats:window.gpuRecord(),
    label:document.querySelector('#world').getAttribute('aria-label')}));
  assert.equal(lost,0);assert.match(label,new RegExp(levels[id-1].title));
  const result={id,stats};
  if(id%10===0)result.pixels=await pixels(page);
  return result;
}
async function loop(page,session,number){
  const current={rooms:[]};report.rounds.push(current);
  for(const id of ids){
    if(number||id!==1)await show(page,id);
    current.rooms.push(await checkpoint(page,id));
  }
  await session.send('HeapProfiler.collectGarbage');
  current.heap=await session.send('Runtime.getHeapUsage');
  const {stats}=current.rooms.at(-1);
  current.end=Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,v.live]));
  assert.ok(stats.Buffer.freed>0&&stats.VertexArray.freed>0);
  await shot(page,`loop-${number+1}`);
  console.log('轮次',number+1,current.end,current.heap);
}
async function main(browser){
  const page=await pageFor(browser,{offline:true,viewport:{width:844,height:390},hasTouch:true,isMobile:true},report.errors);
  const session=await page.context().newCDPSession(page);
  try{
    await page.addInitScript(observe);await start(page);
    for(let i=0;i<rounds;i++)await loop(page,session,i);
    const [a,b]=report.rounds;
    for(const [key,live] of Object.entries(a.end))assert.ok(b.end[key]<=live+2,`${key}: ${live} -> ${b.end[key]}`);
    assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){report.failure=String(e);await shot(page,'failure');throw e}
  finally{save('circuit.json',report);await page.close()}
}
launch(main).catch(e=>{console.error(e);process.exitCode=1});
