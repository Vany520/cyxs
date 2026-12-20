const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core'),{buildSync}=require('esbuild');
const dest=path.resolve(process.argv[2]||path.join(__dirname,'../dist/lantern3d/sets'));
fs.mkdirSync(dest,{recursive:true});
async function exportSets(){
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    const script=buildSync({entryPoints:[path.join(__dirname,'scene-check.js')],bundle:true,write:false});
    const records=[];let page;
    for(let n=1;n<=50;n++){
      if(n%10===1){
        await page?.close();page=await b.newPage();page.on('pageerror',e=>console.error(e.message));
        await page.addScriptTag({content:script.outputFiles[0].text});
      }
      const {bin,stats,name}=await page.evaluate(j=>window.packScene(j),n);
      const bytes=Buffer.from(bin,'base64'),filename=`${String(n).padStart(2,'0')}-${name}.glb`;
      fs.writeFileSync(path.join(dest,filename),bytes);
      records.push({level:n,name,filename,...stats,bytes:bytes.length});
      if(n%5===0)console.log(n,name,stats.meshes,stats.triangles,bytes.length);
    }
    fs.writeFileSync(path.join(dest,'inventory.json'),JSON.stringify(records,null,2));
  }finally{await b.close()}
}
exportSets().catch(e=>{console.error(e);process.exitCode=1});
