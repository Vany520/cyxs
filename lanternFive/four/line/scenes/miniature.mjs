import {T,aqua,bake,box,brass,cast,copper,cream,deep,drum,front,group,hot,milk,moveTo,navy,place,
  prism,red,rod,scarlet,sides,star,torus,wallText} from './parts.mjs';
import {streets,stops,names,start,end,bridgeSpan,travel,secondsPerStreet} from '../rules/town.mjs';

const pitch=.918;
const at=(k,z=.083)=>[(Number(k[0])-2)*pitch,(4-Number(k[1]))*pitch,z];
const tints=[scarlet,0x27a665,0x2671c8,0xffb41b];
function house(g,tint,{pos,size}){
  const [x,y,z]=pos;
  const b=group(g,'沿街小屋',[x,y,z]);b.scale.setScalar(size);
  box(b,cream,[[0,0,.134],[.49,.445,.35],.028]);
  prism(b,tint,[[[-.309,0],[0,.264],[.309,0]],.488,[0,.164,-.061]]);
  for(const d of sides)box(b,deep,[[d*.129,-.036,.313],[.114,.143,.041],.012]);
  bake(b);
}
function street(g,pair){
  const [a,b]=pair.split('-');
  const from=at(a),to=at(b),x=(from[0]+to[0])*.5,y=(from[1]+to[1])*.5;
  const flat=from[1]===to[1];
  box(g,0xe1b06a,[[x,y,.063],flat?[pitch,.169,.053]:[.169,pitch,.053]]);
  return {a,b,x,y,flat};
}
function roads(g){
  const line=streets.map(pair=>street(g,pair));
  const links=line.map(({x,y,flat,a,b})=>{
    const strip=group(g,'纸带路径',[x,y,.099]);
    box(strip,aqua,[[0,0,0],flat?[pitch,.063,.017]:[.063,pitch,.017]]);
    return route=>{strip.visible=route.includes(`${a}:${b}`)||route.includes(`${b}:${a}`)};
  });
  const pins=[...new Set(streets.flatMap(s=>s.split('-')))];
  for(const key of pins){
    drum(g,cream,[at(key,.074),.144,.149,.069,12,front]);
    drum(g,deep,[at(key,.121),.062,.066,.034,12,front]);
  }
  let last;
  return ({s})=>{
    if(last===s.script)return;
    last=s.script;
    const trail=travel(s.script,1).trail.join(':');
    links.forEach(apply=>apply(trail));
  };
}
function landmark(g,key,i){
  const [x,y]=at(key),tint=tints[i],v=group(g,names[i],[x,y+.296,.077]);
  wallText(v,names[i],[[.023,.065,.251],.446,.178,'#ffefbf','#3a2640']);
  const flag=group(v,'已盖邮戳',[-.313,.076,.158]);star(flag,hot,[[0,0,0],.107,5]);
  if(i===0){
    box(v,scarlet,[[0,0,.072],[.608,.263,.182],.056]);
    for(const x of [-.179,0,.179])box(v,hot,[[x,.021,.177],[.125,.102,.021]]);
  }else if(i===1){
    box(v,tint,[[0,0,.083],[.525,.319,.199],.093]);
    for(const x of [-.166,0,.166])rod(v,milk,[[x,-.11,.19],[x,.122,.19],.016]);
  }else if(i===2){
    drum(v,tint,[[0,.081,.09],.067,.147,.427,12]);
    drum(v,red,[[0,.369,.114],.016,.19,.195,12]);
    torus(v,cream,[[0,.227,.191],.081,.02]);
  }else{
    box(v,tint,[[0,.073,.044],[.581,.334,.169],.034]);
    for(const d of sides)box(v,scarlet,[[d*.236,.057,.14],[.125,.353,.069],.027]);
    star(v,navy,[[0,.046,.139],.104]);
  }
  bake(v);return n=>{flag.visible=i<n};
}
function span(g){
  const [a]=bridgeSpan.split('-'),pivot=group(g,'开合桥',at(a,.116));
  box(pivot,copper,[[pitch/2,0,0],[pitch,.332,.066]]);
  for(let i=1;i<=6;i++)box(pivot,brass,[[i*.132,0,.041],[.034,.312,.018]]);
  for(const d of sides)rod(pivot,navy,[[0,d*.165,.076],[pitch,d*.165,.076],.031]);
  bake(pivot);
  return frame=>{pivot.rotation.y=moveTo(pivot.rotation.y,frame.s.bridge?0:-1.204,frame)};
}
function scenery(g){
  box(g,navy,[[0,1.419,-.11],[4.866,3.777,.227],.096]);
  box(g,0x398571,[[0,1.413,.012],[4.687,3.613,.049],.021]);
  for(const d of sides){
    box(g,brass,[[d*2.362,1.403,.034],[.046,3.675,.054]]);
    box(g,brass,[[0,1.4+d*1.823,.037],[4.764,.048,.054]]);
  }
  box(g,0x1e7497,[[1.363,1.077,.041],[.468,2.976,.019]]);
  wallText(g,'北 ↑',[[-1.903,2.977,.057],.67,.289]);
  wallText(g,'车库',[[-1.846,.304,.071],.568,.231]);
  wallText(g,'月牙邮局',[[1.77,3.063,.084],.912,.246]);
  for(const [j,key] of ['02','34','44'].entries())house(g,tints[j%4],{pos:at(key,.04),size:.563});
  for(const [j,x] of [-1.542,-.449,.41].entries())house(g,tints[j],{pos:[x,2.298,.035],size:.402});
  place(g,'insignia',{at:at(end,.112),size:.0062});
}
function axles(van){
  const wheels=['front','rear'].map(name=>van.getObjectByName(name));
  const box=new T.Box3();
  // CAD 母件共用一个原点，将旋转轴移入车轮，几何本身仍由所有实例共享。
  for(const part of wheels){
    box.makeEmpty();
    for(const child of part.children){child.geometry.computeBoundingBox();box.union(child.geometry.boundingBox)}
    box.getCenter(part.position);
    for(const child of part.children)child.position.sub(part.position);
  }
  const radius=box.getSize(new T.Vector3()).y*van.scale.y/2;
  return distance=>{for(const part of wheels)part.rotation.z=-distance/radius};
}
function animateCar(g,flags){
  const car=group(g,'末班邮差',at(start,.166));
  const van=cast(car,'van',[[0,0,0],.509,[Math.PI/2,0,0]]),key=van.getObjectByName('spring');
  const roll=axles(van);
  let epoch,runs,depart,initial=true;
  const target=new T.Vector3();
  return ({s,time,calm,epoch:id})=>{
    if(runs!==s.runs||epoch!==id){
      depart=initial||epoch!==id?-Infinity:time;runs=s.runs;epoch=id;initial=false;
    }
    const path=s.attempt?.trail??[start],count=path.length-1;
    const t=calm?count:T.MathUtils.clamp((time-depart)/secondsPerStreet,0,count),n=Math.max(0,Math.min(Math.floor(t),count-1));
    const a=at(path[n],.169),b=at(path[n+1]||path[n],.169);
    car.position.fromArray(a).lerp(target.fromArray(b),t-n);
    roll(t*pitch);
    car.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);key.rotation.y=s.wound*1.808+t*3;
    let reached=0;
    for(let j=1;j<=t;j++)if(path[j]===stops[reached])reached++;
    flags.forEach(fn=>fn(reached));
  };
}
function schedule(m){
  scenery(m);
  const flags=stops.map((key,i)=>landmark(m,key,i));
  const motions=[roads(m),span(m),animateCar(m,flags)];bake(m);
  return frame=>motions.forEach(fn=>fn(frame));
}
export function repeater(g){
  const m=group(g,'放车回显',[0,2.238,-.052]);m.scale.setScalar(.424);
  for(const d of sides)rod(g,brass,[[d*.826,1.914,-.146],[d*.826,2.22,-.146],.067]);
  const run=schedule(m);
  return frame=>{m.visible=frame.s.wound>0;run(frame)};
}
export function town(g){
  const m=group(g,'纸上的灯港',[0,2.192,-2.047]);m.rotation.x=-.353;m.scale.setScalar(.964);
  for(const d of sides){
    rod(g,copper,[[d*1.852,.93,-1.951],[d*1.852,3,-2.448],.123]);
    rod(g,brass,[[d*1.852,.93,-3.521],[d*1.852,3,-2.448],.091]);
  }
  return schedule(m);
}
