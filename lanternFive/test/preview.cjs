const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const {join}=require('node:path');
const {launch,pageFor,start,show,visit,click,pixels,shot,assertLayout,save,desktop,portrait,args}=require('./browser.cjs');
const levels=require('../core/session.mjs').levels.map(l=>l.id),landscape={width:844,height:390},small={width:320,height:568};
const report={errors:[],views:[]};
async function plates(browser){
  const folder=join(__dirname,'../prints');mkdirSync(folder,{recursive:true});
  const page=await pageFor(browser,{viewport:{width:390,height:294}},report.errors);
  await start(page);
  await page.addStyleTag({content:'.hud,#stick{display:none!important}'});
  for(const id of levels){
    if(id!==1){
      await page.keyboard.press('g');await visit(page,id);
      await page.waitForSelector(`#game[data-room="${id}"]`);
    }
    await page.waitForTimeout(950);
    console.log(`实拍 ${id}`);
    await page.screenshot({path:join(folder,`${id}.jpg`),type:'jpeg',quality:76});
  }
  await page.close();
}
async function sheet(browser,viewport){
  const hasTouch=viewport!==desktop;
  const page=await pageFor(browser,{viewport,isMobile:hasTouch,hasTouch},report.errors);
  try{
    await start(page);
    for(const id of levels){
      if(id!==1)await show(page,id);
      await page.waitForTimeout(420);
      await shot(page,`${viewport.width}-${id}`);
      const row={viewport,id,...await pixels(page)};
      report.views.push(row);console.log(viewport.width,id,row.colors,row.changed);
      await assertLayout(page);
    }
    for(const key of ['album','journal','menu']){
      await click(page,`#${key}`);
      await page.waitForFunction(()=>Array.from(document.images).every(n=>n.complete));
      await shot(page,`${viewport.width}-${key}`);await assertLayout(page);
      await click(page,'#dismiss');
    }
  }catch(error){await shot(page,'preview-failed');throw error}
  finally{await page.close()}
}
async function main(browser){
  try{
    if(args[2]==='prints')await plates(browser);
    else for(const view of [desktop,portrait,landscape,small])await sheet(browser,view);
    assert.deepEqual(report.errors,[]);report.passed=true;
  }finally{save('preview.json',report)}
}
launch(main).catch(e=>{console.error(e);process.exitCode=1});
