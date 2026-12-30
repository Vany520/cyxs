import {Vector3,Raycaster,Box3} from 'three';
import {writeFileSync} from 'node:fs';
import {levels} from '../core/session.mjs';
import {sources,studio} from '../test/line-of-sight.mjs';
import {specimen} from '../view/specimens.mjs';

// 给不随机关转动的散件选取真实接触面，场景只带走审核过的放置表。
const up=new Vector3(0,1,0),front=new Vector3(0,0,1),precision=1000;
const round=n=>Math.round(n*precision)/precision;
function cluster(root,key){
  const list=[];
  root.traverseVisible(n=>{
    if(!n.isMesh||n.material.transparent)return;
    for(let m=n;m;m=m.parent){
      if(m.userData.action?.startsWith('take'))return;
      if(!m.userData.site)continue;
      if(m.userData.site===key)list.push(n);return;
    }
  });
  return list;
}
function cast(meshes,at,dir){
  const ray=new Raycaster(at,dir);
  const hit=ray.intersectObjects(meshes,false)[0];
  if(!hit)return;
  const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  if(normal.dot(dir)>-.85)return;
  return hit.point;
}
function surroundings(meshes,point,flat){
  const axis=flat?up:front;
  let value=0;
  for(const x of [-.241,0,.241])for(const y of [-.136,.136]){
    const v=flat?new Vector3(x,.51,y):new Vector3(x,y,.51);
    const test=cast(meshes,point.clone().add(v),axis.clone().negate());
    if(!test)continue;
    const d=test.sub(point).dot(axis);
    if(Math.abs(d)<.061)value+=.202;
    if(d>.069)value-=.622;
  }
  return value;
}
function* tests(){
  for(let j=0;j<8;j++)for(const k of [-2,2,-1,1,0,-3,3]){
    yield {offset:[k*.229,.49+j*.23,2],axis:front,flat:false};
  }
  for(let j=0;j<4;j++)for(const k of [2,-2,1,-1,0,-3,3]){
    yield {offset:[k*.216,3.66,.164+j*.169],axis:up,flat:true};
  }
}
function choose(meshes,site,params){
  const {bias,upward,thick,avoid}=params;
  const base=new Vector3(...site.base),center=base.clone().add(new Vector3(bias,site.focus[1]-.107,.497));
  const spots=[];
  for(const {offset,axis,flat} of tests()){
    const at=cast(meshes,base.clone().add(new Vector3(...offset)),axis.clone().negate());
    if(!at||at.z<base.z-.164||at.z>base.z+1.12||at.y<.182||at.y>2.56)continue;
    if(flat&&at.y>1.296)continue;
    const angular=flat?.14:0,extra=flat===upward?.23:0;
    const pos=at.clone().addScaledVector(axis,thick/2+.007);
    if(avoid&&pos.distanceTo(avoid)<.791)continue;
    const merit=extra-angular-pos.distanceTo(center)+surroundings(meshes,at,flat);
    spots.push({merit,pos,flat});
  }
  return spots.sort((a,b)=>b.merit-a.merit)[0];
}
const manual={
  '4:0':[-2.264,1.61,.983,0,0,.11],'4:1':[1.606,1.831,-.976,0,3.142,.066],
  '12:0':[1.435,.375,3.612,-1.056,-.422,.056],'12:3':[-1.734,1.537,-2.102,-.169,0,.316],
  '16:1':[1.693,.849,1.329,-.942,.616,.174],'16:2':[.184,1.304,1.443,-.063,0,.243],
  '16:3':[1.31,1.169,-.482,-.237,1.509,.086],
  '20:0':[-4.534,1.395,-1.661,-.057,0,-.062],'20:2':[1.39,2.859,-1.72,0,0,-.112],
  '20:3':[4.296,1.419,-1.531,0,0,.159],
  '2:2':[-.69,2.993,-2.527,0,0,.129],
  '18:1':[-3.129,.947,-1.512,0,0,.14],
  '27:1':[5.075,.827,-2.525,-.087,0,.063],'27:3':[3.874,1.336,.315,-.03,0,.073],
  '32:2':[.091,1.948,-1.552,-.061,0,.112],
  '36:2':[-.861,.965,.794,-1.571,0,-.117],
  '41:2':[5.165,.858,-2.409,-1.053,0,-.039],
  '48:1':[.54,.44,-2.067,-.165,0,.353]
};
function arrange(ctx,i,old){
  const {root,level:l}=ctx,{key}=l.story.finds[i];
  const nodes=sources(root,{key,action:`take${i}`});
  if(nodes.length){old.set(key,new Box3().setFromObject(nodes[0]).getCenter(new Vector3()));return null}
  const entry=`${l.id}:${i}`;
  if(manual[entry])return manual[entry];
  const site=l.sites.find(t=>t.key===key),{dimensions}=specimen(l.id,i).userData;
  const thick=dimensions[2]*.646/Math.max(...dimensions);
  const bias=(i%2?1:-1)*(.254+l.id%3*.092),upward=i<2;
  const best=choose(cluster(root,key),site,{bias,upward,thick,avoid:old.get(key)});
  if(!best){console.log('需手工挂点',entry,key);return null}
  old.set(key,best.pos);
  return [...best.pos.toArray().map(round),best.flat?-1.571:0,0,round(.145*Math.sin(i+l.id*31))];
}
const data=[null];
for(const level of levels){
  const room=await studio(level.id),old=new Map();
  const entries=level.story.finds.map(({key},i)=>arrange(room.go(0,key),i,old));
  data.push(entries);
}
const dst=new URL('../view/positions.json',import.meta.url);
writeFileSync(dst,`[\n${data.map(v=>JSON.stringify(v)).join(',\n')}\n]\n`);
