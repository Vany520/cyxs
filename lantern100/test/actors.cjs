const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const esbuild=require('esbuild');
const path=require('node:path');

async function test(){
  const main=path.resolve(__dirname,'..');
  const js=await esbuild.build({stdin:{contents:`
    import {actor} from './view/actor.js';
    import {makeGame,step,operate,still} from './core/game.mjs';
    import {items} from './core/format.mjs';
    import {model} from './view/props.js';
    window.measure=frameRate=>{
      const s=makeGame(1), actors=[actor(0),actor(1)];
      const tail=actors[1].rig.getObjectByName('Tail'),cape=actors[1].rig.getObjectByName('Swallowtail');
      const at=[],p=s.cats[1],swings=new Set(),before=[...tail.position.toArray()];
      for(let f=0;f<240;f++){
        if(f===34)operate(s,1,'jump');
        step(s,[still(),{x:f<30?-.55:f<70?.5:0,z:0,held:true}]);
        if((f+1)%(120/frameRate))continue;
        for(const a of actors)a.update(s,0,1/frameRate);
        if(tail.position.x!==0||!tail.position.toArray().every((v,j)=>v===before[j]))throw Error('tail shifted');
        swings.add(cape.rotation.x.toFixed(4));at.push([p.x,p.y,p.z,p.on]);
      }
      for(const name of Object.keys(items)){
        const obj=model(name);if(!obj.children.length)throw Error(name);
        obj.traverse(n=>{if(n.isMesh&&!n.geometry.attributes.position.array.every(Number.isFinite))throw Error(name)});
      }
      return {at,tail:before,swings:swings.size,items:Object.keys(items).length};
    }`,resolveDir:main},bundle:true,write:false,platform:'browser'});
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();await page.addScriptTag({content:js.outputFiles[0].text});
    const result=await page.evaluate(()=>[window.measure(30),window.measure(60)]);
    const [low,high]=result;
    assert.deepEqual(high.at.filter((_,i)=>i%2===1),low.at);
    assert.ok(!low.at[15][3]&&low.at.at(-1)[3]);
    assert.ok(low.swings>10&&low.tail[2]<0);
    console.log('30/60 fps equivalent',low.at.length,'frames',low.tail,'cape samples',low.swings,'models',low.items);
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e.message);process.exitCode=1});
