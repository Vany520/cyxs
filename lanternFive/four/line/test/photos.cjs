const assert=require('node:assert/strict');
const {join}=require('node:path');
const {mkdirSync,writeFileSync}=require('node:fs');
const {out,launch,pageFor,start,show,pixels}=require('../../../test/browser.cjs');
const {openings}=require('../domain.mjs');
const dest=join(__dirname,'../prints');
const viewport={width:1504,height:800};
async function frame(page,width){
  const data=await page.evaluate(w=>new Promise(resolve=>requestAnimationFrame(()=>{
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=w*300/564;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.drawImage(document.querySelector('#world'),0,0,w,canvas.height);
    resolve(canvas.toDataURL('image/jpeg',w>564?.94:.86));
  })),width);
  return Buffer.from(data.split(',')[1],'base64');
}
async function photograph(browser){
  const errors=[],page=await pageFor(browser,{viewport},errors);
  mkdirSync(dest,{recursive:true});await start(page);
  for(const {id,title} of openings){
    if(id>1)await show(page,id);
    await page.waitForSelector('#arrival [data-act=embark]');
    assert.equal(await page.locator('#episode').innerText(),title);
    await page.locator('#arrival [data-act=embark]').click();
    await page.waitForTimeout(970);
    const stats=await pixels(page),full=await frame(page,viewport.width),small=await frame(page,564);
    assert.ok(small.length>7000);
    writeFileSync(join(out,`${id}-${title}.jpg`),full);
    writeFileSync(join(dest,`${id}.jpg`),small);
    console.log(title,stats,small.length);
  }
  assert.deepEqual(errors,[]);await page.close();
}
launch(photograph).catch(err=>{console.error(err);process.exitCode=1});
