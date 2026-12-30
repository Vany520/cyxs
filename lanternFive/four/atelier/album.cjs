const {join,resolve}=require('node:path');
const {mkdirSync,readFileSync}=require('node:fs');
const {createRequire}=require('node:module');
const assert=require('node:assert/strict');
const {levels}=require('../core/session.mjs');
const [source,dependencies]=process.argv.slice(2);
const sharp=dependencies?createRequire(resolve(dependencies))('sharp'):require('sharp');
const target=join(__dirname,'../prints');
const size={width:564,height:300};
async function main(){
  const {frames,errors,issues}=JSON.parse(readFileSync(join(source,'tour.json'),'utf8'));
  assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);
  mkdirSync(target,{recursive:true});
  let total=0;
  for(const {id} of levels){
    const photo=frames.find(f=>f.id===id&&f.side==='start');
    assert.ok(photo?.colors>150,`第 ${id} 幕未完成实拍`);
    const file=join(source,`${id}-start.jpg`),out=join(target,`${id}.jpg`);
    const info=await sharp(file).resize(size).jpeg({quality:81,mozjpeg:true}).toFile(out);
    total+=info.size;
  }
  console.log(levels.length,'frames',total,'bytes');
}
main().catch(e=>{console.error(e);process.exitCode=1});
