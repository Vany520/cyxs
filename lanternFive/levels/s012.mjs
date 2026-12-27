import {T,bake,blob,box,brass,drum,flat,group,honey,milk,oak,rod,sides,tau,thread,torus} from '../../lantern100/view/craft.js';
import {cedar,foam,hit,lanes,stream,tile,yard} from './012-yard.mjs';
import {pond} from './outskirts.mjs';
import {paperBoat} from './012-boat.mjs';

const canopyY=2.47;
const colors=[0xd33940,0xf0614d,0xffb24c,0xe3433e,0xf06947,0xffbe54];
const center=[0,.63,0];
const sector=tau/12;

function tip(angle,r=1){return [1.38*r*Math.cos(angle),.63*(1-r*r),.99*r*Math.sin(angle)];}

function silk(g,i){
  const a=(i-3)*sector;
  const fabric=new T.SphereGeometry(1,5,6,Math.PI-a-sector,sector,0,Math.PI/2);
  fabric.scale(1.38,.63,.99);
  const panel=new T.Mesh(fabric,new T.MeshStandardMaterial({color:colors[i%6],side:T.DoubleSide}));
  panel.material.userData.local=true;
  panel.castShadow=panel.receiveShadow=true;g.add(panel);
  const hem=[tip(a),tip(a+sector/2),tip(a+sector)];
  hem[1][1]=-.07;
  thread(g,0xffdda1,[hem,.027,6]);
  const rib=[];
  for(let k=0;k<7;k++){
    const t=k*Math.PI/12;
    rib.push([1.38*Math.sin(t)*Math.cos(a),.63*Math.cos(t),.99*Math.sin(t)*Math.sin(a)]);
  }
  thread(g,brass,[rib,.018,10]);
  const [x,y,z]=tip(a);
  blob(g,milk,[[x,y-.032,z],[.052,.067,.052],null,7]);
  const m=a+sector/2;
  blob(g,milk,[[1.25*Math.cos(m),.28,.91*Math.sin(m)],[.052,.059,.052],null,7]);
}

function umbrella(cart){
  const frame=group(cart,'伞面',[0,canopyY,0]);
  for(const d of sides){
    const half=hit(group(frame,'油纸'), 'rail',d<0?'left':'right');
    for(let i=0;i<6;i++)silk(half,i+(d<0?6:0));
    bake(half);
    // 合并后的油纸从伞下也能看到。
    const cloth=half.children[0];
    cloth.material=cloth.material.clone();cloth.material.side=T.DoubleSide;
  }
  const button=hit(group(frame,'敲伞骨'),'rail','knock');
  drum(button,brass,[[0,.68,0],.095,.163,.18,10]);
  blob(button,0x7a403c,[[0,.82,0],[.115,.157,.115]]);
  bake(button);
  const rivulet=group(frame,'流向低侧的水');
  thread(rivulet,foam,[[[0,.657,0],[.8,.539,0],[1.19,.365,0],[1.392,.025,0]],.032]);
  const hump=blob(frame,0xffb650,[center,[.273,.187,.293]]);
  return {frame,rivulet,hump};
}

function track(root){
  const beams=hit(group(root,'分段木轨'),'rail','next');
  for(const z of [-3.26,-.32,2.45]){
    drum(beams,oak,[[1.68,.38,z],.109,.136,.768,10]);
    drum(beams,brass,[[1.68,.27,z],.135,.135,.081,10]);
  }
  for(const [z,len] of [[-1.47,3.63],[1.84,1.42]]){
    box(beams,cedar,[[1.68,.694,z],[.267,.188,len],.045]);
    box(beams,honey,[[1.68,.791,z],[.11,.052,len]]);
  }
  bake(beams);
  const cart=group(root,'伞车',[0,0,lanes[0]]);
  const gear=hit(group(cart,'车柄'),'rail','next');
  box(gear,oak,[[1.68,.938,0],[.419,.246,.88],.068]);
  for(const d of sides)drum(gear,brass,[[1.89,.894,.27*d],.129,.129,.105,10,[0,0,Math.PI/2]]);
  rod(gear,brass,[[1.68,1,0],[1.68,2.24,0],.062]);
  rod(gear,honey,[[1.68,2.24,0],[0,2.4,0],.061]);
  thread(gear,cedar,[[[0,2.47,0],[0,1.91,0],[.15,1.79,0],[.26,1.91,0]],.046]);
  bake(gear);
  hit(blob(cart,0xb82c36,[[1.74,1.18,.49],[.126,.17,.144]]),'rail','back');
  return cart;
}

function plumbing(root){
  const rig=hit(group(root,'檐槽'),'spout');
  const trough=hit(group(rig,'托槽',[-1.93,1.12,lanes[2]]),'spout','raise');
  box(trough,cedar,[[.35,0,0],[.94,.101,.45],.027]);
  for(const d of sides)box(trough,honey,[[.35,.099,d*.205],[.94,.172,.074],.03]);
  rod(trough,brass,[[0,-.19,0],[.72,-.31,0],.041]);bake(trough);
  const mouth=hit(group(rig,'短嘴',[-1.95,1.037,lanes[2]]),'spout','bucket');
  box(mouth,tile,[[-.59,-.081,0],[1.26,.13,.33],.051,[0,0,.17]]);
  for(const d of sides)box(mouth,brass,[[-.59,-.009,d*.168],[1.32,.092,.068],.025,[0,0,.17]]);
  bake(mouth);
  const bucket=hit(group(rig,'接水斗',[-3.29,.55,lanes[2]]),'spout','bucket');
  drum(bucket,cedar,[[0,0,0],.562,.399,.643,14]);
  drum(bucket,0x5e3630,[[0,.324,0],.501,.501,.017,14]);
  for(const h of [-.22,.292])torus(bucket,brass,[[0,h,0],.497+.17*h,.041,flat]);
  thread(bucket,honey,[[[-.49,.29,0],[0,.94,0],[.49,.29,0]],.036]);bake(bucket);
  const water=drum(bucket,stream,[[0,.339,0],.515,.515,.045,14]);
  rod(rig,honey,[[-3.29,1.27,lanes[2]],[-3.29,3.9,lanes[2]],.024]);
  rod(rig,honey,[[-3.29,3.9,lanes[2]],[-1.71,4,-3.51],.024]);
  const flap=box(rig,brass,[[-1.75,4.17,-3.62],[.6,.115,.64],.046]);
  const drain=hit(group(rig,'回水沟'),'spout','ditch');
  box(drain,tile,[[-.24,.23,-3.16],[3.83,.205,.33],.069,[0,0,-.079]]);
  box(drain,stream,[[-.24,.34,-3.16],[3.74,.044,.208],.02,[0,0,-.079]]);bake(drain);
  const bubbles=group(rig,'沟沫',[1.51,.08,-3.17]);
  for(let i=0;i<12;i++)blob(bubbles,foam,[[.16*Math.sin(i*7),.095*Math.sin(i),i*.063],[.09,.113,.092],null,6]);
  bake(bubbles);
  return (s,lerp,time)=>{
    trough.userData.action=s.raised?'lower':'raise';
    trough.rotation.z=lerp(trough.rotation.z,s.raised?.94:-.32);
    mouth.rotation.y=lerp(mouth.rotation.y,{ditch:-2.28,bucket:0,'':1.35}[s.mouth]);
    bucket.position.y=lerp(bucket.position.y,s.done?.334:.55);
    water.visible=s.done;
    flap.rotation.x=lerp(flap.rotation.x,s.done?-.78:.73);
    bubbles.visible=s.done||s.cart===2&&s.raised&&s.mouth==='ditch'&&s.slope===-1;
    bubbles.scale.y=1.4+Math.sin(time*8)*.58;
  };
}

function rainfall(root){
  const rain=group(root,'檐雨');
  const count=54;
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),
    new T.MeshBasicMaterial({color:0xc3fcff,transparent:true,opacity:.68,depthWrite:false}),count*3);
  drops.frustumCulled=false;rain.add(drops);
  const dummy=new T.Object3D();
  const splash=lanes.map(z=>{
    const g=hit(group(rain,'落水',[0,.107,z]),'path','step');
    for(let i=0;i<9;i++)blob(g,i%2?stream:foam,[[Math.sin(i*7)*.61,0,.13*Math.cos(i)],
      [.19,.06,.101],null,6]);
    return bake(g);
  });
  const spill=blob(rain,foam,[[0,1,0],[.042,1,.045]]);
  return (s,time,cart)=>{
    rain.visible=!s.done;
    if(s.done)return;
    lanes.forEach((z,j)=>{
      const covered=Math.abs(cart.position.z-z)<.87;
      splash[j].visible=!covered;
      splash[j].scale.y=1.36+Math.sin(9*time+j)*.59;
      for(let i=0;i<count;i++){
        const progress=(i*.618+time*(covered?3.9:1.18))%1;
        const w=.012+.008*(i%3);
        dummy.position.set((i%9-4)*.127+Math.sin(i*17)*.037,3.85-progress*(covered?.825:3.77),z+.091*Math.sin(i*4));
        dummy.scale.set(w,covered?.096:.13+.035*(i%4),w);dummy.updateMatrix();
        drops.setMatrixAt(j*count+i,dummy.matrix);
      }
    });
    drops.instanceMatrix.needsUpdate=true;
    spill.visible=!!s.slope;
    const catchPoint=s.slope<0?(s.cart===2&&s.raised?1.76:.85):.065;
    spill.position.set(s.slope*1.29,1.01+catchPoint*.5,cart.position.z);
    spill.scale.y=1.02-catchPoint*.5;
  };
}

export function build(){
  const root=new T.Group();
  const garden=yard(root),cart=track(root),{frame,rivulet,hump}=umbrella(cart);
  const pipes=plumbing(root),rain=rainfall(root),drift=pond(root),mail=paperBoat(root);
  let speed=1,spun=0,tapped=0,echo=0,turn=0;
  const lerp=(a,b)=>a+(b-a)*speed;
  function update(state){
    const {s,time,dt=.016}=state;
    speed=Math.min(1,dt*8);
    if(spun!==s.spin){spun=s.spin;turn=tau;}
    if(tapped!==s.knock){tapped=s.knock;echo=1;}
    turn=Math.max(0,turn-dt*7);echo=Math.max(0,echo-dt*.91);
    cart.position.z=lerp(cart.position.z,lanes[s.cart]);
    frame.rotation.z=lerp(frame.rotation.z,-s.slope*.345);
    frame.scale.set(1-s.done*.86,1+s.done*.23,1-s.done*.86);
    rivulet.visible=s.slope!==0&&!s.done;rivulet.scale.x=s.slope||1;
    hump.visible=echo>0;hump.position.set(.66*Math.cos(echo*tau),.57,.41*Math.sin(echo*tau));
    garden(s,lerp);pipes(s,lerp,time);rain(s,time,cart);drift(time);mail(state);
  }
  function pose(s,p){
    if(p.item==='boat')return {x:p.seat?3.08:-.08,y:0,z:3.19,face:p.seat?-1.28:1.28,motion:'Carry'};
    if(p.item==='path')return {x:0,y:.085,z:[3.22,.69,-1.33][s.crossed],face:Math.PI+turn,motion:'Idle'};
    if(p.item==='rail')return {x:2.57,y:0,z:cart.position.z+.32,face:-1.87,motion:echo?'Knock':'Idle'};
  }
  return {root,update,pose};
}
