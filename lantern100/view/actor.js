import * as T from 'three';
import {character} from '../../lantern3d/cast.js';
import {blob,discard,flat,paint,torus} from '../../lantern3d/mesh.js';
import {ghost,FPS} from '../core/game.mjs';
import {level,side} from '../core/book.mjs';
import {distance,mix} from '../core/motion.mjs';
import {prop} from './props.js';
import {depart} from './train.js';

const shadow=new T.MeshBasicMaterial({color:0x311825,transparent:true,opacity:.23,depthWrite:false});
const phantom=new T.MeshBasicMaterial({color:0x76ebfb,transparent:true,opacity:.43,depthWrite:true});
const tint=[paint(0xffd45e,true),paint(0x56ecff,true)];
const blend=(v,to,speed)=>mix(v,to,1-Math.exp(-speed));
const wrap=r=>Math.atan2(Math.sin(r),Math.cos(r));
const node=(a,name)=>a.root.getObjectByName(name);
const sides=['R','L'];
const turnSpeed=17;

function motion(cat){
  const body=node(cat,'Torso'),coat=node(cat,'Swallowtail'),lamp=node(cat,'Lantern');
  const arms=sides.map(x=>node(cat,'Arm_'+x)),legs=sides.map(x=>node(cat,'Leg_'+x));
  const feet=sides.map(x=>node(cat,'Boot_'+x));
  const nodes=[body,cat.head,cat.tail,coat,lamp,...arms,...legs,...feet].filter(Boolean);
  const before=nodes.map(n=>n.quaternion.clone());
  function ease(dt){
    nodes.forEach((n,j)=>{
      const slow=n===cat.tail||n===coat||n===lamp;
      n.quaternion.slerp(before[j],Math.exp(-dt*(slow?10:23)));before[j].copy(n.quaternion);
    });
  }
  return {body,coat,arms,legs,feet,lamp,ease};
}
function journey(s,i){
  const l=level(s.id),p=s.cats[i],event=l.event;
  if(s.boat)return 'Paddle';
  if(s.finishAt!=null){
    if(event==='reunion')return 'Reunion';
    if(['beach','sunset'].includes(event))return 'Sit';
    if(['windowKnock','farewell'].includes(event))return 'Knock';
  }
  if(s.flight?.name==='spin')return 'Reunion';
  if(s.ready[i])return 'Carry';
  if(p.burst)return 'Dash';
  if(!p.on)return 'Jump';
  if(Math.hypot(p.dx,p.dz)>.21)return 'Run';
  if(p.gesture&&s.t-p.gesture.at<63)return p.gesture.key==='wave'?'Wave':'Knock';
  if(p.item)return 'Carry';
  if(s.open[i]<s.open[1-i]&&s.t%525<113)return 'Wave';
  return 'Idle';
}
function flourish(m,p,{mode,time,speed}){
  const {body,arms,legs,feet,lamp,coat}=m;
  const fall=T.MathUtils.clamp(.5-p.vy/18,0,1),air=mode==='Jump';
  const rebound=Math.sin(Math.PI*Math.min(1,p.pop/.14));
  body.scale.set(1+.036*rebound,1-.088*rebound,1+.036*rebound);
  body.position.y-=.035*rebound;
  if(coat)coat.rotation.x+=speed*.37+Math.sin(time*4)*.045+(air?.39:0);
  if(lamp)lamp.rotation.x=.16*speed+.051*Math.sin(time*6);
  for(const j of [0,1]){
    if(air){
      legs[j].rotation.x=mix(-.99+j*.65,-.03+j*.25,fall);
      feet[j].rotation.x=.39*(1-fall)-.18*fall;
    }
    if(mode==='Sit')legs[j].rotation.x=-1.41;
    const hugging=mode==='Reunion';
    arms[j].scale.y=hugging?1.21:1;
    if(hugging){
      arms[j].rotation.set(j?-1.391:-1.561,0,side(j)*.089);
      legs[j].rotation.x=j?.276:-.143;
    }
    if(!hugging&&p.item&&mode!=='Paddle')arms[j].rotation.set(-1.17+.046*Math.cos(time*5),0,-side(j)*.095);
  }
  if(mode==='Sit')body.position.y=-.39;
  if(mode==='Wave')arms[1].rotation.set(-.41,0,2.26+.32*Math.sin(time*15));
}
function place(cat,s,i){
  const p=s.cats[i],b=s.boat,d=side(i),event=level(s.id).event;
  if(b){
    cat.root.position.set(b.x+d*.74*Math.cos(b.angle),.79+.048*Math.sin(s.t/40),-b.d+d*.74*Math.sin(b.angle));
    return Math.PI-b.angle;
  }
  cat.root.position.set(p.x,p.y,p.z);
  if(s.finishAt==null)return p.angle;
  if(event==='farewell'){
    cat.root.position.z+=depart(s,i);return -d*1.34;
  }
  if(event==='beach'||event==='sunset')return Math.PI-d*.25;
  if(ghost(s)||event==='windowKnock')return -d*1.36;
  const f=Math.min(1,(s.t-s.finishAt)/(event==='reunion'?266:86));
  const spin=event==='reunion'?f*f*(3-2*f)*Math.PI*2:0;
  const l=level(s.id),{x,z,span}=l.rows.at(-1),w=l.nodes.at(-1)[i].w;
  const hug=event==='reunion',close=hug?.383:Math.max(.99,span-w*.5+.69),u=Math.min(1,f*2.1);
  const offset=hug?d*.139:0;
  cat.root.position.set(mix(p.x,x+d*close*Math.cos(spin)+offset*Math.sin(spin),u),p.y,
    mix(p.z,z-.717-d*close*Math.sin(spin)+offset*Math.cos(spin),u));
  return spin-d*(hug?1.421:.56);
}
function actorShadow(rig,i){
  const shade=blob(rig,shadow,[[0,0,0],[.633,.031,.441]]);
  const halo=torus(rig,tint[i],[[0,0,0],.705,.037,flat]);
  const wave=torus(rig,tint[i],[[0,0,0],.72,.021,flat]);
  return (s,me,pos)=>{
    const p=s.cats[i],a=level(s.id).nodes[p.pad][i],y=p.on?pos.y:a.y;
    shade.visible=!s.boat&&!s.flight&&p.on;shade.position.set(pos.x,y+.036,pos.z);
    halo.visible=!s.boat&&me===i&&s.finishAt==null;halo.position.set(pos.x,pos.y+.067,pos.z);
    wave.visible=s.ring[i]>0;wave.scale.setScalar(1+(1-s.ring[i]/FPS)*1.4);
    wave.position.set(pos.x,pos.y+.16,pos.z);
  };
}
function carrying(cat){
  let held=null;
  return item=>{
    if(item===(held?.userData.item??null))return;
    if(held){held.removeFromParent();discard(held);held=null}
    if(item){
      held=prop(node(cat,'Torso'),item,[[0,.96,.601],item==='shark'?.92:.739,-.12]);
      held.userData.item=item;
    }
  };
}
export function actor(i){
  const rig=new T.Group(),cat=character(i),m=motion(cat),carry=carrying(cat),floor=actorShadow(rig,i);
  const parts=[];cat.root.traverse(n=>{if(n.isMesh)parts.push([n,n.material])});rig.add(cat.root);
  let dim=false,last='',speed=0;
  function update(s,me,dt){
    const p=s.cats[i],time=s.t/FPS,mode=journey(s,i),other=s.cats[1-i];
    const echo=ghost(s)&&i!==me;
    if(dim!==echo){dim=echo;parts.forEach(([n,mat])=>n.material=dim?phantom:mat)}
    const yaw=place(cat,s,i),angle=cat.root.rotation.y;
    const fresh=last!==s.id;last=s.id;
    cat.root.rotation.y=fresh||s.flight?yaw:angle+wrap(yaw-angle)*(1-Math.exp(-dt*turnSpeed));
    speed=blend(speed,Math.min(1,Math.hypot(p.dx,p.dz)/6.5),dt*18);
    const cycle=s.boat?(s.t-s.boat.last[i])*.121:p.step;
    const mounted=p.item==='shark'&&level(s.id).event==='rack'&&s.devices[i].moves.length;
    const landing=p.item==='shark'&&level(s.id).event==='laundry'&&s.t-s.places[1].at<62;
    cat.pose(time,mode,cycle);carry(dim||mounted||landing||mode==='Reunion'?null:p.item);
    if(mode==='Reunion'){
      cat.head.rotation.y+=side(i)*.213;cat.head.rotation.x-=.094;
      if(!i){m.body.position.y+=.091;m.legs[0].rotation.x=.575}
    }
    flourish(m,p,{mode,time,speed});
    cat.tail.rotation.y+=.23*speed*Math.sin(time*5-i);
    if(mode==='Idle'&&distance(p,other)<5.3&&!dim){
      const look=wrap(Math.atan2(other.x-p.x,other.z-p.z)-yaw);
      cat.head.rotation.y+=T.MathUtils.clamp(look,-.39,.39);
    }
    m.ease(fresh?1:dt);floor(s,me,cat.root.position);
  }
  return {rig,update,cat};
}
