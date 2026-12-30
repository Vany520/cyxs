const assert=require('node:assert/strict');
const {launch,pageFor,start,local,shot,save,assertLayout}=require('../../test/browser.cjs');
const {textLimit}=require('../../core/conversation.mjs');
const report={errors:[],checks:[],issues:[]};
const views=[[390,844],[320,568],[568,320],[844,390],[768,1024],[1024,600],[1280,800]];
const wait=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));

function examine(){
  const select=q=>document.querySelector(q),bounds=q=>select(q).getBoundingClientRect();
  const q=select('#feedback').checkVisibility()?'#feedback':'#chatStatus';
  const note=bounds(q),input=bounds('#compose'),r=bounds('#chat'),button=select('#say');
  const style=getComputedStyle(button),rgb=s=>s.match(/\d+/g).slice(0,3).map(Number);
  const luminance=color=>rgb(color).reduce((total,x,k)=>{
    const t=x/255,linear=t<=.04045?t/12.92:((t+.055)/1.055)**2.4;
    return total+linear*[.2126,.7152,.0722][k];
  },0);
  const ratio=(.05+luminance(style.color))/(.05+luminance(style.backgroundColor));
  const overlap=['#chat header','#compose','#express','#moods','#phrases','#thread'].filter(key=>{
    const box=bounds(key);
    return Math.min(box.right,note.right)>Math.max(box.left,note.left)+1&&
      Math.min(box.bottom,note.bottom)>Math.max(box.top,note.top)+1;
  });
  return {ratio:Math.max(ratio,1/ratio),overlap,text:select(q).innerText,
    visible:note.height>0&&note.top>=0&&note.bottom<=innerHeight&&input.bottom<=r.bottom&&input.right<=r.right};
}
async function scenario(browser,[width,height]){
  const touch=width<1000,viewport={width,height};
  const p=await pageFor(browser,{offline:true,viewport,hasTouch:touch,isMobile:touch},report.errors);
  const press=q=>touch?p.tap(q):p.click(q);p.setDefaultTimeout(5000);
  try{
    await start(p,local+'#eyes');await press('[data-act=embark]');await press('#talk');
    const input=p.locator('#words');await input.fill('信'.repeat(textLimit+1));await press('#say');await wait(p);
    const status=await p.evaluate(examine);report.checks.push({width,...status});
    if(status.ratio<3||status.overlap.length||!status.visible||!status.text.includes(String(textLimit)))report.issues.push(width);
    await shot(p,`limit-${width}`);
    assert.equal(await input.inputValue(),'信'.repeat(textLimit+1));
    await input.fill('窗边有东西');await press('#say');await p.waitForSelector('#thread li');
    assert.equal(await input.inputValue(),'');await assertLayout(p);await press('#foldTalk');await p.waitForSelector('#fieldBook');
  }finally{await p.close();save('chatNotice.json',report)}
}
launch(async browser=>{
  for(const size of views)await scenario(browser,size);
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.issues,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
