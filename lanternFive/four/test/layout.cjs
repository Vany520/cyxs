const assert=require('node:assert/strict');
const {launch,pageFor,start,assertLayout,shot,save,pixels}=require('../../test/browser.cjs');
const {wait,button}=require('./driver.cjs');
const report={errors:[],ok:[],problems:[]};
const sizes=[[320,568],[360,740],[568,320],[667,375],[844,390],[768,1024],[1024,600],[1366,768],[1920,1080]];
const checks=['#arrival','#fieldBook','#puzzle','#puzzle .newClue','.bagLayout','.assistance','.spread'];
async function examine(p,label,query){
  await wait(p,query);await p.waitForTimeout(165);await shot(p,label);await assertLayout(p);
  const clipped=await p.locator(query).evaluate(node=>[node,...node.querySelectorAll('b,h1,h2,h3,p,button,section,nav')]
    .filter(el=>el.checkVisibility()&&el.scrollWidth>el.clientWidth+4&&el.clientWidth)
    .map(el=>[el.id||el.className||el.textContent,el.scrollWidth-el.clientWidth]));
  assert.deepEqual(clipped,[]);
}
async function tour(browser,[width,height]){
  const touch=width<900;
  const p=await pageFor(browser,{offline:true,viewport:{width,height},hasTouch:touch,isMobile:touch},report.errors);
  const press=s=>touch?p.locator(s).tap():p.locator(s).click();
  const groups=[[],['#arrival [data-act=embark]'],['#fieldBook','button[data-tab=room]','[data-walk=lamp]'],
    ['[data-option=take0]'],['#puzzle [data-act=bag]'],[button('caseHelp'),button('moreHint'),button('moreHint'),button('moreHint')],
    ['button[data-tab=story]',button('oldBook')]];
  p.setDefaultTimeout(6500);let stage='';
  try{
    await start(p);const sample=await pixels(p);
    for(const [i,commands] of groups.entries()){
      stage=checks[i];for(const s of commands)await press(s);
      await examine(p,`${width}-${i}`,stage);
    }
    assert.match(await p.locator('.recto').innerText(),/短粉笔/);
    report.ok.push({width,height,...sample});console.log(width,'通过');
  }catch(e){
    report.problems.push({width,height,stage,message:e.message});console.error(width,stage,e.message);
    await shot(p,`${width}-issue`);
  }finally{save('layout.json',report);await p.close()}
}
launch(async browser=>{
  for(const size of sizes)await tour(browser,size);
  assert.deepEqual(report.problems,[]);assert.deepEqual(report.errors,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
