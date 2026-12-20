const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const out=path.resolve(process.argv[2]||path.join(__dirname,'../dist/lantern3d/models'));
fs.mkdirSync(out,{recursive:true});
const save=(name,data)=>fs.writeFileSync(path.join(out,name),Buffer.from(data,'base64'));
async function run(){
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e));
    const script=buildSync({entryPoints:[path.join(__dirname,'model-check.js')],bundle:true,write:false});
    await p.addScriptTag({content:script.outputFiles[0].text});
    const reports=[];
    for(const [i,name] of ['怡怡','月月'].entries()){
      const {stats,bin}=await p.evaluate(j=>window.pack(j),i);
      reports.push({name,...stats});save(name+'.glb',bin);
    }
    for(const [j,label] of ['正面','斜侧','侧面','背面'].entries()){
      save(label+'.png',await p.evaluate(a=>window.view(a),[0,.68,Math.PI*.5,Math.PI][j]));
    }
    if(errors.length)throw errors[0];
    fs.writeFileSync(path.join(out,'stats.json'),JSON.stringify(reports,null,2));console.log(reports);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
