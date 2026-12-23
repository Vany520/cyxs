const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');

async function bake(){
  const app=buildSync({entryPoints:[path.join(__dirname,'bake.js')],bundle:true,write:false});
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage(),results={};
    await page.addScriptTag({content:app.outputFiles[0].text});
    for(const fine of [true,false])for(const id of [0,1]){
      const {name,values,points}=await page.evaluate(options=>window.bakeCast(options),{id,fine});
      assert.ok(points>12000&&Object.keys(values).length>20);
      console.log(name,points,'vertices');results[name]=values;
    }
    const target=path.resolve(__dirname,'../cast/occlusion.json');
    fs.writeFileSync(target,JSON.stringify(results,null,2)+'\n');
  }finally{await browser.close()}
}
bake().catch(error=>{console.error(error);process.exitCode=1});
