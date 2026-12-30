const assert=require('node:assert/strict');
const {launch,pageFor,desktop,portrait,args,start,show,shot,save,pixels,assertLayout}=require('../../test/browser.cjs');
const {caseAt}=require('../story/index.mjs');
const {execute,route,finished,witness}=require('./driver.cjs');
const {turn}=require('./lens.cjs');

const ids=(args[2]||'1').split(',').map(Number);
const mobile=args[3]==='touch',sample=new Set([1,2,3,4,5,7,10,12,20,30,40,50]);
const result={errors:[],rooms:[],tools:[],mobile};
const log=()=>save('cases.json',result);
async function record(page,action,seat){
  const {id}=result.current;
  if(action==='~press'){
    const summary=page.locator('.matchedProof');
    assert.equal(await summary.count(),seat);
    if(seat===1){
      const {kind,rows}=caseAt(id).jig;
      assert.equal(await summary.getAttribute('data-method'),kind);
      const names=await summary.locator('.matchedSide>b').allInnerTexts();
      assert.ok(rows.every((r,i)=>names[i].includes(r.name)));
      await assertLayout(page);
    }
  }
  if(!sample.has(id)||args[4]==='quiet')return;
  const point=action.startsWith('~send')?`stamp${seat}`:{'~make01':'tool',useKit:'use','~sign0':'reply',brace:'window'}[action];
  if(point)await witness(page,`${id}-${point}`);
  if(action==='~press'&&seat===1)await witness(page,`${id}-agreed`);
}
async function play(page,id){
  const t=Date.now(),c=caseAt(id);
  result.current={id};
  if(id!==1)await show(page,id);
  const startText=await page.locator('#arrival').innerText();
  assert.ok(startText.includes(c.title)&&startText.includes(c.question),`${id} 开场缺失`);
  const pixelsSeen=await pixels(page);
  if(sample.has(id))await witness(page,`${id}-open`);
  await page.locator('#arrival [data-act=embark]').click();
  const steps=await route(id);
  for(const [rev,step] of steps.entries()){
    Object.assign(result.current,{rev,step});
    if(step[2].startsWith('~send')&&sample.has(id)){
      const {reveal,switchSeat}=require('./driver.cjs');
      await switchSeat(page,step[0]);await reveal(page,'press');await witness(page,`${id}-exchange${step[0]}`);
    }
    await execute(page,step,rev);
    await record(page,step[2],step[0]);
    if(step[2]==='~make01')result.tools.push(await turn(page,id,mobile?'tap':'button'));
    if(rev===3)await assertLayout(page);
  }
  await finished(page,id);await shot(page,`${id}-truth`);
  await page.locator('#dismiss').click();await assertLayout(page);
  const entry={id,title:c.title,actions:steps.length,ms:Date.now()-t,...pixelsSeen};
  result.rooms.push(entry);log();console.log(JSON.stringify(entry));
}
async function run(browser){
  const page=await pageFor(browser,{offline:true,viewport:mobile?portrait:desktop,isMobile:mobile,hasTouch:mobile},result.errors);
  page.setDefaultTimeout(15000);
  try{
    await start(page);
    for(const id of ids)await play(page,id);
    assert.deepEqual(result.errors,[]);result.passed=true;
  }catch(error){
    result.failure=error.message;
    console.error(result.current,result.errors,await page.locator('#game').innerText());
    await shot(page,'fail');throw error;
  }finally{log()}
}
launch(run).catch(error=>{console.error(error);process.exitCode=1});
