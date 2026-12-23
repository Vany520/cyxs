const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const esbuild=require('esbuild');
const path=require('node:path');

const main=path.resolve(__dirname,'..');
const script=`
    import {actor} from './view/actor.js';
    import {makeGame,step,operate,still} from './core/game.mjs';
    import {items} from './core/format.mjs';
    import {model} from './view/props.js';
    import {Vector3} from 'three';
    window.plush=()=>{
      const s=makeGame(46),a=actor(1);
      s.cats[1].item='shark';
      const visible=()=>{
        a.update(s,1,1/60);
        return a.cat.root.getObjectByName('Torso').children.some(o=>o.userData.item==='shark');
      };
      const early=visible();s.places=[{at:s.t},{at:s.t}];const landing=visible();s.t+=62;
      return [early,landing,visible()];
    };
    window.contact=states=>{
      const cast=[actor(0),actor(1)],taken=[];
      const at=(i,hand)=>{
        const glove=cast[i].cat.root.getObjectByName('Elbow_'+hand);
        return glove.localToWorld(new Vector3(0,(i?-80:-65)/320,0));
      };
      for(const s of states){
        for(const a of cast){a.update(s,0,1/60);a.rig.updateMatrixWorld(true)}
        const gap=cast[0].cat.head.getWorldPosition(new Vector3()).distanceTo(cast[1].cat.head.getWorldPosition(new Vector3()));
        taken.push([gap,at(0,'L').distanceTo(at(1,'R')),at(0,'R').distanceTo(at(1,'L'))]);
      }
      return taken;
    };
    window.measure=frameRate=>{
      const s=makeGame(1), actors=[actor(0),actor(1)];
      const budgets=actors.map(({cat})=>{
        let faces=0,skin=0;
        cat.root.traverse(m=>{
          if(m.isMesh)faces+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;
          if(m.isSkinnedMesh)skin++;
        });
        if(cat.root.fine!==false||cat.unshaded!==0||!skin)throw Error('missing tailored lite rig');
        return faces;
      });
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
      return {at,tail:before,swings:swings.size,items:Object.keys(items).length,budgets};
    }`;
async function test(){
  const js=await esbuild.build({stdin:{contents:script,resolveDir:main},bundle:true,write:false,platform:'browser'});
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();await page.addScriptTag({content:js.outputFiles[0].text});
    await verifyContact(page);
    assert.deepEqual(await page.evaluate(()=>window.plush()),[true,false,true]);
    const result=await page.evaluate(()=>[window.measure(30),window.measure(60)]);
    const [low,high]=result;
    assert.deepEqual(high.at.filter((_,i)=>i%2===1),low.at);
    assert.ok(!low.at[15][3]&&low.at.at(-1)[3]);
    assert.ok(low.swings>10&&low.tail[2]<0);
    assert.ok(low.budgets.every(count=>count>18000&&count<60000));
    console.log('Lite triangles',low.budgets);
    console.log('30/60 fps equivalent',low.at.length,'frames',low.tail,'cape samples',low.swings,'models',low.items);
  }finally{await browser.close()}
}
async function verifyContact(page){
  const {run,playOne}=require('./play.mjs'),g=run(38),frames=[];
  for(let j=0;j<12&&!g.s.flight;j++)playOne(g,j%2);
  while(g.s.flight?.name==='spin'){frames.push(structuredClone(g.s));g.tick(2)}
  assert.ok(frames.length>50);
  const contact=await page.evaluate(s=>window.contact(s),frames);
  const hands=contact.flatMap(([,l,r])=>[l,r]);
  const maxGap=Math.max(...hands),minGap=Math.min(...hands);
  assert.ok(minGap>.061&&maxGap<.153,`spin: hands ${minGap} .. ${maxGap}`);
  assert.ok(contact.every(([heads])=>heads>.95),'spin: heads overlap');
  const final=require('./sequence.cjs').keyframes(100).at(-1).s;
  const [[gap]]=await page.evaluate(s=>window.contact([s]),final);
  assert.ok(gap>.84&&gap<.98,`reunion: heads ${gap}`);
  console.log('Spin contact',frames.length,'steps',minGap,maxGap,'reunion',gap);
}
test().catch(e=>{console.error(e.message);process.exitCode=1});
