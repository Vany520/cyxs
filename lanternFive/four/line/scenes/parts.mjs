import {T,bake,box,brass,drum,front,group,milk,paint,red,rod,star,sides,torus} from '../../../../lantern100/view/craft.js';
import {assemble,place} from '../../atelier/castings.mjs';
import castings from '../atelier/castings.json' with {type:'json'};
export * from '../../../../lantern100/view/craft.js';
export {place};

export const navy=0x203246,deep=0x164451,coal=0x2b2233,teal=0x287976,cream=0xffedb8;
export const scarlet=0xc33333,amber=0xffb443,umber=0x71362d,copper=0xc4713e;
export const hot=paint(0xffdf86,true),white=paint(0xfff7cf,true),aqua=paint(0x84fff0,true);
const library=new Map(),signs=new Map();
export function cast(host,id,[at,size,rot]){
  if(!library.has(id))library.set(id,assemble(id,{},castings[id]));
  const mesh=library.get(id).clone(true);
  mesh.position.fromArray(at);mesh.scale.setScalar(size/100);
  if(rot)mesh.rotation.fromArray(rot);
  host.add(mesh);return mesh;
}
export function layer(root,side){
  const g=group(root,side);g.userData.wall=side;return g;
}
export function handle(parent,action,at){
  const g=group(parent,action,at);g.userData.action=action;return g;
}
export function wallText(g,text,[at,w,h,fg='#ffedbe',bg='#193d49',angle=0]){
  const key=[text,w/h,fg,bg].join('-');
  if(!signs.has(key)&&typeof document!=='undefined'){
    const c=document.createElement('canvas');c.height=96;c.width=Math.round(c.height*w/h);
    const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.font='bold 67px "Microsoft YaHei", sans-serif';ctx.fillText(text,c.width/2,51,c.width*.9);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    signs.set(key,new T.MeshBasicMaterial({map}));
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(key)||paint(deep,true));
  m.position.fromArray(at);m.rotation.x=angle;g.add(m);return m;
}
export function plaque(g,label,[at,w,h,fg,bg]){
  const panel=group(g,label,at);
  box(panel,brass,[[0,0,-.031],[w+.075,h+.074,.062],.027]);
  wallText(panel,label,[[0,0,.002],w,h,fg,bg]);return panel;
}
export function dial(g,action,[at,r=.18,color=scarlet,symbol]){
  const knob=handle(g,action,at);
  drum(knob,navy,[[0,0,-.03],r*1.21,r*1.26,.099,20,front]);
  torus(knob,brass,[[0,0,.019],r*1.08,r*.127]);
  drum(knob,color,[[0,0,.043],r,r,.099,20,front]);
  if(symbol)wallText(knob,symbol,[[0,0,.095],r*1.42,r*1.29,'#fff4ca','#1b4550']);
  bake(knob);return knob;
}
export function envelope(g,[at,r=1,tilt=0]){
  const note=group(g,'明天的回信',at);note.scale.setScalar(r);note.rotation.x=tilt;
  box(note,milk,[[0,0,0],[.8,.5,.051],.022]);
  for(const d of sides){
    rod(note,copper,[[d*.382,.23,.025],[0,-.036,.025],.012]);
    rod(note,brass,[[d*.382,-.23,.025],[d*.147,.042,.025],.01]);
  }
  drum(note,red,[[0,-.044,.04],.096,.102,.04,16,front]);star(note,hot,[[0,-.04,.069],.056,5]);
  bake(note);return note;
}
export function pin(g,color,[at,r]){
  drum(g,navy,[at,r*1.13,r*1.13,.08,16,front]);
  drum(g,color,[[at[0],at[1],at[2]+.052],r*.84,r,.065,16,front]);
}
export function moveTo(value,target,frame){
  if(frame.calm||Math.abs(value-target)<.0005)return target;
  return T.MathUtils.damp(value,target,8,frame.dt);
}
export function switchText(parent,labels,[at,w,h]){
  const items=labels.map(text=>wallText(parent,text,[at,w,h]));
  return key=>items.forEach((m,i)=>{m.visible=key===i});
}
