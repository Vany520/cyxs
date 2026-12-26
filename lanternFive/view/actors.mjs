import {T,blob,group} from '../../lantern100/view/craft.js';
import {character} from '../../lantern100/cast/index.js';
import {leap} from '../core/motion.mjs';

const pace=1.82/2.35;
const shortest=r=>Math.atan2(Math.sin(r),Math.cos(r));
const shadow=new T.MeshBasicMaterial({color:0x491326,transparent:true,opacity:.23,depthWrite:false});
function motion(p){
  if(p.hop)return 'Jump';
  if(p.walking)return 'Run';
  if(p.gesture)return 'Knock';
  if(p.rest)return 'Paddle';
  return p.item?'Carry':'Idle';
}
export function actor(scene,seat){
  const pivot=group(scene,'旅人'),cat=character(seat,false,false);
  pivot.add(cat.root);cat.root.scale.setScalar(pace);
  const circle=blob(pivot,shadow,[[0,.074,0],[.6,.012,.39]]);
  const lamp=cat.root.getObjectByName('Lantern');
  let last='',step=0;
  return function draw(view,frame){
    const {players,dt,time,s,epoch,id}=frame,p=players[seat];
    const pose=view.pose?.(s,p)||p,stamp=[epoch,id,p.item].join(':');
    const snap=last!==stamp,alpha=snap?1:1-Math.exp(-dt*20);
    pivot.position.x+=(pose.x-pivot.position.x)*alpha;
    pivot.position.z+=(pose.z-pivot.position.z)*alpha;
    pivot.position.y+=((pose.y||0)-pivot.position.y)*alpha;
    const reverse=id===4&&seat===1&&!p.item&&!p.walking&&p.step===0;
    const face=reverse?Math.PI+.22:pose.face;
    cat.root.rotation.y+=shortest(face-cat.root.rotation.y)*alpha;
    step+=(p.step-step)*alpha;
    const carrying=!seat&&s.pig==='held';
    const mode=carrying&&!p.walking?'Carry':pose.motion||motion(p);
    cat.pose(time,mode,p.walking?step:time*3.1);
    cat.head.rotation.x-=p.item?.055:p.walking?.035:.179;
    cat.root.position.y=leap(p)+(p.rest?.16:.064);
    if(carrying)view.carry(s,{x:pivot.position.x,y:pivot.position.y+leap(p),z:pivot.position.z,face:cat.root.rotation.y});
    if(p.gesture)cat.head.rotation.z+=.14*Math.sin(p.gesture*6);
    if(lamp)lamp.visible=!(id===1&&s.lamp&&!s.done||id===4&&s.light&&!s.done);
    circle.scale.x=.6-.19*leap(p);last=stamp;
  };
}
