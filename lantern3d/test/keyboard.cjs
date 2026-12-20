const path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const dir=path.resolve(process.argv[2]||'dist/lantern3d'),out=path.resolve(process.argv[3]||'dist/qa3d');
async function run(){
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage({viewport:{width:896,height:504}});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    // 只控制浏览器每帧的时间。角色、落点和通关状态都由实际游戏代码计算。
    await p.addInitScript(()=>{
      const frames=new Map();let id=0,now=0;
      window.requestAnimationFrame=f=>{frames.set(++id,f);return id};window.cancelAnimationFrame=k=>frames.delete(k);
      window.advance=n=>{while(n>0){const k=Math.min(10,n);now+=k*1000/120;n-=k;
        const queue=[...frames.values()];frames.clear();for(const draw of queue)draw(now)}};
    });
    await p.goto(pathToFileURL(path.join(dir,'offline.html')).href);
    const tick=n=>p.evaluate(n=>advance(n),n),press=k=>p.keyboard.press(k),down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
    const inspect=()=>p.evaluate(()=>['role','job','hint','stars'].map(id=>document.getElementById(id).textContent).join(' ')+' '+document.querySelector('#progress').style.width);
    const click=id=>p.evaluate(id=>document.querySelector(id).click(),id);
    await click('#single');await tick(15);
    async function move(d){await down('w');await down(d);await tick(34);await up(d);await tick(42);await up('w');await tick(50)}
    async function leap(n){await down('w');await down('Space');await tick(38);await up('Space');await down('Space');await tick(n-38);await up('Space');await up('w');await tick(59)}
    await move('a');await press('Tab');await move('d');console.log(await inspect());
    assert.equal(await p.innerText('#job'),'跃向亮处');
    for(const d of ['a','d']){
      await down('w');await down(d);await tick(39);await up(d);await up('w');await tick(13);
      await leap(76);await leap(85);console.log(await inspect());await press('Tab');
    }
    for(let j=0;j<2;j++){await leap(126);console.log(await inspect());if(!j)await press('Tab')}
    await p.screenshot({path:path.join(out,'keyboard-end.png')});assert(await p.isVisible('[data-do=next]'));
    await click('[data-do=next]');await tick(36);assert.match(await p.innerText('#level'),/^02/);
    await p.reload();assert.match(await p.innerText('#selection'),/^02/);assert.deepEqual(errors,[]);
    console.log('level 1 cleared via keyboard; selected 02 persisted');
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
