const {buildSync}=require('esbuild');
const {chromium}=require('playwright-core');
const {resolve,join}=require('node:path');
const {mkdirSync}=require('node:fs');
const [dir,num,...args]=process.argv.slice(2),id=Number(num),out=resolve(dir);
const {openings}=require('../domain.mjs');
const shots=args.length?args:['front','wide','mobile',...openings[id-1].sites.map(s=>s.key)];
mkdirSync(out,{recursive:true});
const bundle=buildSync({entryPoints:[join(__dirname,'render.mjs')],write:false,format:'iife',bundle:true,
  alias:{'scene-entry':resolve(__dirname,`../scenes/s00${id}.mjs`)}}).outputFiles[0].text;
async function inspect(){
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({deviceScaleFactor:1});
    p.on('pageerror',e=>console.warn(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
    await p.setContent('<body style="margin:0;overflow:hidden"></body>');
    await p.evaluate(n=>{window.index=n},id);await p.addScriptTag({content:bundle});
    for(const name of shots){
      const [key,step,s]=name.split(':'),size=key==='mobile'?[390,844]:[1072,620];
      const site=openings[id-1].sites.find(t=>t.key===key),seat=s!=null?+s:site?.operator||0;
      const cfg={size,seat,n:Number(step)||0,key,wide:key==='wide'};
      await p.setViewportSize({width:size[0],height:size[1]});
      const {calls,triangles}=await p.evaluate(o=>window.frame(o),cfg);
      console.log(id,name,calls,triangles);
      await p.screenshot({path:join(out,`${id}-${name.replaceAll(':','-')}.jpg`),quality:91});
    }
  }finally{await browser.close()}
}
inspect().catch(e=>{console.error(e);process.exitCode=1});
