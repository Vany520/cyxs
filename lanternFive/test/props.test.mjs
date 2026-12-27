import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Box3} from 'three';
import {outings} from '../core/outings.mjs';
import {startPlay} from '../core/play.mjs';
import {activity} from '../view/play/index.mjs';
import {sample} from '../ui/foley.mjs';

test('五十组消遣的实景道具可选、坐标有限，存在对应短音效，游玩后可收起',()=>{
  for(const {id,sound} of Object.values(outings)){
    const view={root:new Group()},w={current:id,pair:{by:0},elapsed:0};startPlay(w);
    const f={id,time:0,pair:w.pair,calm:false,players:[{seat:0},{seat:1}]};
    const g=w.pair.play,root=activity(view,f);assert.ok(root?.visible,`${id}`);
    const slots=new Set();
    root.traverseVisible(n=>{if(n.userData.slot!=null)slots.add(n.userData.slot)});
    assert.ok(slots.has(0),`${id} 需要可触物件`);
    assert.ok(sample(sound,16000).length>0);
    for(const score of [0,1,g.goal]){
      Object.assign(g,{score,done:score===g.goal,last:{slot:0,seat:0,at:0,hit:true,answer:0},
        style:Array.from({length:score},(_,i)=>({slot:i%2,seat:i%2}))});
      for(const time of [.17,.8,1.5]){
        activity(view,{...f,time});root.updateMatrixWorld(true);
        const box=new Box3().setFromObject(root);
        assert.ok(!box.isEmpty()&&[...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),String(id));
        root.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite),`${id} ${n.name}`));
      }
    }
    activity(view,{...f,pair:null});assert.equal(root.visible,false);
  }
});
