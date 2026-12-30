import {MathUtils,Vector3} from 'three';
import {leap} from '../../core/motion.mjs';

const eyeLine=1.415,sitting=.41,limit=1.446,turn=.0054;
const headRadius=.87,bodyHeight=2.13,nearHand=.26;
export function frameActors({models,firstPerson,p},at){
  // 两人共用一个站位时只让开本地镜头，保持同伴的动作、站位和另一席视野不变。
  models.forEach((model,seat)=>{
    const base=model.parent.position,height=at.y-base.y-model.position.y;
    const inside=height>=-nearHand&&height<=bodyHeight&&Math.hypot(at.x-base.x,at.z-base.z)<headRadius;
    model.visible=!firstPerson||seat!==p.seat&&!inside;
  });
}
export function eyes(p,height=0){
  return new Vector3(p.x,eyeLine+leap(p)+height-(p.rest?sitting:0),p.z);
}
export function vantage(p,base,ctx){
  const at=eyes(p,base.y||0);
  if(base.y>.22){at.x=base.x;at.z=base.z}
  // 肩钩的外沿才是头部所在处；原演出的中心在布筒里面。
  if(ctx?.level.id===15&&p.item==='coat'&&base.y>.22)at.z+=1.01;
  return at;
}
export function aim(at,focus){
  const x=focus[0]-at.x,y=focus[1]-at.y,z=focus[2]-at.z;
  const pitch=Math.atan2(-y,Math.hypot(x,z));
  return {yaw:Math.atan2(-x,-z),pitch:MathUtils.clamp(pitch,-limit,limit)};
}
export function look(){
  return {yaw:0,pitch:0,speed:turn,zoom:1,
    drag(dx,dy){
      this.yaw-=dx*this.speed;
      this.pitch=MathUtils.clamp(this.pitch+dy*this.speed,-limit,limit);
    },
    reset(){this.yaw=this.pitch=0;this.zoom=1}
  };
}
export function worldAxis({x,z},angle){
  const sin=Math.sin(angle),cos=Math.cos(angle);
  return {x:x*cos+z*sin,z:z*cos-x*sin};
}
