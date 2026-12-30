const assert=require('node:assert/strict');
const {join}=require('node:path');
const {out,launch,pageFor,start,show,shot,save,assertLayout,desktop,portrait,args}=require('../../test/browser.cjs');
const {wait,execute,route,button}=require('./driver.cjs');
const {reverseNote}=require('../story/tools.mjs');

function texture(model){
  const canvas=document.createElement('canvas');canvas.width=160;canvas.height=72;
  const {width:w,height:h}=canvas,context=canvas.getContext('2d');
  context.drawImage(model,0,0,w,h);
  const pixels=context.getImageData(0,0,w,h).data;
  let filled=0,border=0;
  for(let i=3;i<pixels.length;i+=4){
    if(pixels[i]<64)continue;
    const n=i>>2;filled++;
    if(n%w===0||n%w===w-1||n<w||n>=w*(h-1))border++;
  }
  return {filled,border,values:Array.from(new Uint32Array(pixels.buffer))};
}
async function sample(canvas,id,side){
  const {filled,border,values}=await canvas.evaluate(texture);
  assert.ok(filled>170,`${id} ${side} 器具空白：${filled}`);
  assert.equal(border,0,`${id} ${side} 器具裁切：${border}`);
  await canvas.screenshot({path:join(out,`${id}-kit-${side}.png`)});
  return {filled,values};
}
async function drag(page,canvas){
  const {x,y,width,height}=await canvas.boundingBox();
  const cy=y+height/2;
  await page.mouse.move(x+width*.25,cy);await page.mouse.down();
  await page.mouse.move(x+width*.75,cy,{steps:6});await page.mouse.up();
}
async function turn(page,id,method){
  const canvas=page.locator('.lens canvas'),rev=await page.locator('#game').getAttribute('data-rev');
  await wait(page,'.instrument[data-side=front] canvas');await assertLayout(page);
  const front=await sample(canvas,id,'front');
  if(method==='drag')await drag(page,canvas);
  else if(method==='tap')await canvas.tap();
  else await page.locator(button('flipKit')).click();
  await wait(page,'.instrument[data-side=back]');await page.waitForTimeout(365);
  assert.equal(await page.locator('.reverseLabel').innerText(),reverseNote(id));
  const back=await sample(canvas,id,'back'),changed=front.values.filter((v,i)=>v!==back.values[i]).length;
  assert.ok(changed>100,`${id} 反面未变化`);await assertLayout(page);
  assert.equal(await page.locator('#game').getAttribute('data-rev'),rev);
  return {id,front:front.filled,back:back.filled,changed,method};
}
async function explore(browser,phone,report){
  const p=await pageFor(browser,{offline:true,isMobile:phone,hasTouch:phone,viewport:phone?portrait:desktop},report.errors);
  p.setDefaultTimeout(9000);
  try{
    await start(p);
    for(const id of (args[2]||'1,4,10,12,17,29,30,36,44,50').split(',').map(Number)){
      if(id!==1)await show(p,id);
      await p.locator('#arrival [data-act=embark]').click();
      const steps=(await route(id)).slice(0,5);
      for(const [i,move] of steps.entries())await execute(p,move,i);
      await shot(p,`${id}-tool-${phone}`);
      const result=await turn(p,id,phone?'tap':'drag');console.log(result);
      report.steps.push({...result,phone});await shot(p,`${id}-back-${phone}`);
      await p.locator('[data-find="0"]').click();await p.locator(button('viewKit')).click();
      await wait(p,'.instrument[data-side=back] canvas');await p.locator('#dismiss').click();
    }
  }catch(e){await shot(p,'issue');throw e}
  finally{await p.close();save('lens.json',report)}
}
if(require.main===module)launch(async browser=>{
  const report={errors:[],steps:[]};
  for(const phone of [false,true])await explore(browser,phone,report);
  assert.deepEqual(report.errors,[]);report.passed=true;save('lens.json',report);
}).catch(e=>{console.error(e);process.exitCode=1});
module.exports={turn};
