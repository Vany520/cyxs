import {Group,MathUtils} from 'three';
import {place} from './castings.mjs';
import {instrument} from '../view/instruments.mjs';
import {discard} from '../../../lantern3d/mesh.js';

// 用案卷的已确认变化触发，失败、换房、恢复或旧快照不会被误认作新动作。
function record(frame,seat){
  const {id,epoch,s}=frame,f=s.file;
  return {room:`${epoch}:${id}`,Gather:f.found.filter(n=>n===seat).length,Join:f.maker===seat,
    Apply:f.used===seat,Give:f.shared[seat],Receive:f.shared[1-seat],Stamp:f.stamps[seat],
    Seal:f.signed[seat]+1,Brace:!!seat&&f.brace,Resolve:!!s.done};
}
export function events(seat){
  let before;
  return frame=>{
    const old=before;
    before=record(frame,seat);
    if(before.room!==old?.room)return;
    for(const key of ['Resolve','Stamp','Give','Apply','Join','Gather','Brace','Receive','Seal']){
      if(before[key]&&before[key]!==old[key])return key;
    }
  };
}
export const gestures=['Gather','Join','Apply','Give','Receive','Stamp','Seal','Brace','Resolve'];
const smooth=MathUtils.smoothstep,blend=MathUtils.lerp;
export const lengths={Gather:1.36,Join:1.52,Apply:1.37,Give:1.62,Receive:1.62,Stamp:1.22,Seal:1.56,Brace:1.69,Resolve:2.4};
const palm=['Elbow_L','Elbow_R'];
function tools(root,seat){
  const hand=root.getObjectByName(palm[seat]),held=new Group();
  held.name='Carried';hand.add(held);held.position.set(0,seat?-.275:-.229,.057);
  const note=place(held,'insignia',{size:.0051,name:'FoldedNote',rot:[1.58,0,0],
    colors:{honey:0xffe2a9,waxgold:0xffe9bb,rim:0xae5b37,gleam:0xfff4d7}});
  const stamp=place(held,'seal',{size:.0046,name:'Handstamp',rot:[1.61,0,0],at:[0,-.009,-.085]});
  const tool=new Group();held.add(tool);tool.name='FieldTool';tool.rotation.x=1.57;
  let number;
  function set(id){
    if(number===id)return;
    discard(tool);tool.clear();number=id;
    const obj=instrument(id);obj.scale.setScalar(.152);tool.add(obj);
  }
  function hold([paper,press,kit],id){
    if(kit)set(id);
    // 极小静息尺寸使 GLB 仍包含可动画的道具，无需扩展显隐轨道。
    note.scale.setScalar(.0051*Math.max(.0001,paper));
    stamp.scale.setScalar(.0046*Math.max(.0001,press));tool.scale.setScalar(Math.max(.0001,kit));
  }
  hold([0,0,0]);return hold;
}
function arms(root,seat){
  const find=name=>root.getObjectByName(name);
  const joints=['L','R'].map(side=>[find('Arm_'+side),find('Elbow_'+side)]);
  return (index,weight,[reach,spread,bend])=>{
    const which=index===0?seat:1-seat,[arm,elbow]=joints[which];
    arm.rotation.x=blend(arm.rotation.x,reach,weight);
    arm.rotation.z=blend(arm.rotation.z,which?-spread:spread,weight);
    elbow.rotation.x=blend(elbow.rotation.x,bend,weight);
  };
}
const patterns={
  Gather:(t,p)=>[[.28+p*.27,.32,-.15],[-.43-p*.74,.17,-.45],[.31,.64,-.57]],
  Join:(t,p)=>[[.15,.24,0],[-.87-.17*p,-.36,-.69],[-1.01,-.31,-.38]],
  Apply:(t,p)=>[[.19,.17,-.11],[-1.01-p*.31,.09,-.45],[-.5,-.04,-.71]],
  Give:(t,p)=>[[.05,.02,.38],[-1.08-p*.36,.46,-.54+p*.5],[-.53,-.23,-.97]],
  Receive:(t,p)=>[[.12,.12,.28],[-1.16-p*.29,.34,-.58+p*.39],[-1.02,-.32,-.41]],
  Stamp:(t,p)=>[[.12+p*.18,.15,-.05],[-1.63+p*.57,-.15,-.13],[-.96,-.33,-.24]],
  Seal:(t,p)=>[[.06,.19,.16],[-1.46+.32*p,-.26,-.24],[-.97,-.32,-.42]],
  Brace:(t,p)=>[[.15,-.13,0],[-1.85,.29,-.12],[-1.78,.27,-.18]],
  Resolve:(t,p)=>[[-.04,-.11,.32],[-2.13-.28*p,.64,-.41],[-1.69,.87,-.48]]
};
function held(mode,t,w){
  const paper={Give:1-smooth(t,.47,.58),Receive:smooth(t,.47,.58),Seal:1};
  return [(paper[mode]||0)*w,mode==='Stamp'?w:0,mode==='Apply'||mode==='Join'?w:0];
}
export function performance(root,seat,wardrobe){
  const body=root.getObjectByName('Torso'),head=root.getObjectByName('Head');
  const pose=arms(root,seat),hold=tools(root,seat),side=seat?-1:1;
  return (name,t,id=1)=>{
    if(!name||t>=1||t<=0){hold([0,0,0]);return}
    const weight=smooth(t,0,.24)*(1-smooth(t,.74,1)),strike=Math.exp(-(((t-.52)/.155)**2));
    const [[lean,nod,turn],near,far]=patterns[name](t,strike);
    body.rotation.x+=weight*lean;body.rotation.y+=side*weight*turn*.47;
    head.rotation.x+=weight*nod;head.rotation.y+=side*weight*turn;
    head.rotation.z+=side*weight*(name==='Resolve'?.18:.044);
    pose(0,weight,near);pose(1,weight,far);
    hold(held(name,t,weight),id);wardrobe.show(weight);
  };
}
export function director(root,seat,wardrobe){
  const read=events(seat),act=performance(root,seat,wardrobe);
  let name,start,visit;
  return frame=>{
    const {players,time,id,epoch,calm,arrangement,pair}=frame,p=players[seat],room=`${id}:${epoch}`;
    wardrobe.animate(time,p.walking,calm);
    if(room!==visit){name=null;visit=room}
    const event=read(frame);
    if(event){name=event;start=time}
    if(calm||pair||arrangement||p.hop||p.walking)name=null;
    act(name,name?(time-start)/lengths[name]:0,id);
  };
}
