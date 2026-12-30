const assert=require('node:assert/strict');
require('./legacy.cjs');
const {chromium}=require('playwright-core');
const {service,pageFor,click,shot,save,assertLayout,portrait}=require('../../test/browser.cjs');
const {make}=require('../../test/duet.cjs');
const {execute}=require('./driver.cjs');
const {hand,free}=require('./palm.cjs');
const {byId}=require('../core/session.mjs');
const {solveRow}=require('./walk.mjs');
const {applyPlate}=require('../core/plates.mjs');
const {inPlace}=require('./hand-points.mjs');

const report={errors:[],passed:[],issues:[]};
const sizes=[[320,568],[390,844],[568,320],[667,375],[844,390],[768,1024],[1024,600]];
const wait=(p,q)=>p.waitForSelector(q,{timeout:8500});
const flags=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--enable-unsafe-swiftshader',
  '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'];
async function inspect(p,stage,buttons){
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});await p.waitForTimeout(138);
    const name=`${stage}-${width}`;await shot(p,name);
    try{
      await assertLayout(p);
      if(stage==='seal')await visibleParts(p);
      for(const id of buttons){
        const hit=await p.locator('#'+id).evaluate(n=>{
          const {x,y,width:w,height:h}=n.getBoundingClientRect();
          return !!w&&!!h&&n.contains(document.elementFromPoint(x+w/2,y+h/2));
        });
        assert.ok(hit,`${id} 在屏幕外或被覆盖`);
      }
      report.passed.push(name);
    }catch(e){report.issues.push([name,e.message]);console.error(name,e.message)}
  }
  await p.setViewportSize(portrait);save('voice-view.json',report);
}
async function visibleParts(p){
  const overlap=await p.evaluate(()=>{
    const names=['#handSpace','#inkSlip','#palmRail','#palmNow','#feedback','#onAir','header.hud nav'];
    const visible=[...document.querySelectorAll(names.join(','))].filter(e=>e.checkVisibility({visibilityProperty:true}));
    const issues=[];
    for(const [i,node] of visible.entries()){
      const a=node.getBoundingClientRect();
      if(a.y<0||a.bottom>innerHeight+1)issues.push(node.id+' 超出高度');
      for(const other of visible.slice(i+1)){
        const b=other.getBoundingClientRect();
        if(Math.min(a.bottom,b.bottom)>Math.max(a.y,b.y)+1&&Math.min(a.right,b.right)>Math.max(a.x,b.x)+1)
          issues.push(node.id+' 遮住 '+other.id);
      }
    }
    return issues;
  });
  assert.deepEqual(overlap,[]);
}
async function call(a,b){
  await b.tap('#perspective');await wait(b,'#game.firstPerson');
  await execute(b,[1,'steps','take1'],0);await b.tap('#clearLens');await wait(b,'#game.clearLens');
  await click(a,'#talk');await click(a,'#voice');await click(a,'[data-act=dial]');
  await wait(b,'#answerPhone');await b.tap('#answerPhone');
  for(const p of [a,b])await wait(p,'#onAir[data-state=live]');
  await inspect(b,'field',['ptt','hang','clearLens','backToField','liftTrace']);
  await b.keyboard.press('i');await wait(b,'#traceTray');
  await inspect(b,'paper',['ptt','hang','handheld','passTrace','lowerTrace']);
  await b.tap('#lowerTrace');await b.keyboard.press('Escape');await wait(b,'#fieldBook');
}
async function pose(a,b){
  await click(a,'#bond');await click(a,'[data-action=hand]');await wait(b,'#yesPair');
  await inspect(b,'offer',['ptt','yesPair','noPair']);await b.tap('#yesPair');await wait(b,'#photo');
  await inspect(b,'pair',['ptt','release','photo']);
  assert.equal(await b.isVisible('#sightLine'),false);assert.equal(await b.isVisible('#perspective'),false);
  await b.keyboard.press('x');
  await b.tap('#release');await wait(b,'#game.firstPerson:not(.paired) #sightLine');
  assert.equal(await a.isVisible('#game.firstPerson'),false);
  await b.tap('#hang');await a.waitForSelector('#onAir',{state:'hidden'});
}
async function material(a,b,c){
  if(await a.isVisible('#foldTalk'))await click(a,'#foldTalk');
  await click(a,'#perspective');await wait(a,'#game.firstPerson');
  await execute(a,[0,'quilt','take2'],1);await execute(a,[0,'lamp','take0'],2);
  await execute(b,[1,'paper','take3'],3);await execute(a,[0,null,'~make01'],4);
  await click(a,'#dismiss');await execute(b,[1,'steps','useKit'],5);
  await free(a);await free(b);
  await hand(a,{c,seat:0},7);await hand(b,{c,seat:1},8);
  for(const p of [a,b]){
    await wait(p,'#joinTrace[data-mode=press]');await click(p,'#joinTrace');await wait(p,'#handSpace');
  }
}
async function printPair(a,b){
  const {story:c,initial}=byId(1),{file}=initial();await material(a,b,c);
  Object.assign(file,{found:[0,1,0,1],maker:0,used:1,shared:[true,true]});
  await b.tap('#palmRail [data-record="~press"]');await wait(b,'#game[data-rev="9"]');
  await inspect(b,'seal',['ptt','hang','handSpace']);await shot(a,'together-seal');
  let rev=9;
  for(const [seat,p] of [a,b].entries()){
    for(const action of solveRow(c.jig,seat)){
      const area=await p.locator('#handSpace').boundingBox(),viewport=p.viewportSize();
      const {x,y}=inPlace({c,seat,file},action,{area,viewport});
      if(seat)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
      await wait(p,`#game[data-rev="${++rev}"]`);applyPlate(c,file,{seat,action});
    }
    if(!seat)await wait(b,'#game.onPress #handSpace');
  }
  for(const p of [a,b]){
    await wait(p,'#game[data-proof=true]:not(.examining)');await shot(p,p===a?'shared-a':'shared-b');
    assert.match(await p.locator('#feedback').innerText(),/百叶/);
  }
  await click(a,'#perspective');await wait(a,'#game:not(.firstPerson)');
}
async function run(url){
  const browser=await chromium.launch({channel:'chrome',args:flags});
  const a=await pageFor(browser,{},report.errors),b=await pageFor(browser,{viewport:portrait,isMobile:true,hasTouch:true},report.errors);
  try{
    await make([a,b],url);await call(a,b);await printPair(a,b);await pose(a,b);
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.issues,[]);
    assert.equal(report.passed.length,sizes.length*5);console.log(report.passed.length,'通话与视角组合通过');
  }catch(e){await shot(b,'stop');throw e}
  finally{save('voice-view.json',report);await browser.close()}
}
service(run).catch(e=>{console.error(e);process.exitCode=1});
