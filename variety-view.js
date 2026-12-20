import {personColor as ink} from './levels.mjs';
import {varietyView} from './variety.mjs';
export {varietyStage as hasVariety} from './variety.mjs';

export function makeVariety(kit,parent,g,s,sign){
 const {T,group,ball,box,hoop,cyl,shine,glow,batch,light,PI,tau}=kit;
 const root=group(parent),gold=light(0xffdf82),white=light(0xfffae1),mint=light(0x75ffd0),dark=0x302749;
 const place=(m,pt,y=0)=>{m.visible=!!pt;if(pt)m.position.set(pt[0],y,pt[1]);return m};
 const station=(pt,r,color,label)=>{
  const m=place(group(root),pt);
  cyl(m,0,.04,0,r,r,.07,dark);hoop(m,0,.088,0,r,.046,light(color));
  if(label)sign(m,0,.21,0,label,color,.74);
  return m;
 };
 function line(material,r=.036){
  const m=cyl(root,0,0,0,r,r,1,material,8),up=new T.Vector3(0,1,0),dir=new T.Vector3();
  return (x,y,z,X,Y,Z)=>{
   dir.set(X-x,Y-y,Z-z);m.position.set((x+X)/2,(y+Y)/2,(z+Z)/2);
   m.scale.y=dir.length();m.visible=m.scale.y>.01;
   if(m.visible)m.quaternion.setFromUnitVectors(up,dir.normalize());
  };
 }
 function cake(){
  const m=group(root);
  cyl(m,0,0,0,.88,.84,.12,0x49a5b1);hoop(m,0,.06,0,.85,.04,gold);
  for(const [r,y] of [[.72,.27],[.48,.64]]){
   cyl(m,0,y,0,r,r,.37,0xf9988f);cyl(m,0,y+.11,0,r+.02,r+.02,.16,0xffefd5);
   for(let i=0;i<10;i++)ball(m,r*Math.cos(i*tau/10),y+.05,r*Math.sin(i*tau/10),.078,.125,.078,0xffefd5);
  }
  for(let i=-1;i<=1;i++){
   cyl(m,i*.26,.99,0,.055,.055,.38,i?0xee496b:0x3595a1);
   ball(m,i*.26,1.26,0,.069,.145,.069,gold);
  }
  batch(m);return m;
 }
 function wheel(){
  const m=group(root);
  hoop(m,0,0,0,1.65,.076,gold,false);hoop(m,0,0,0,1.42,.04,white,false);
  for(let i=0;i<8;i++){
   const a=i*PI/4,x=Math.cos(a),y=Math.sin(a);
   box(m,x*.8,y*.8,0,1.6,.065,.08,0xf6b959).rotation.z=a;
   ball(m,x*1.63,y*1.63,.1,.24,.24,.19,light(ink[i%2]));
  }
  shine(m,0,0,.14,.44,white);batch(m);return m;
 }
 function kite(){
  const m=group(root);m.rotation.x=-.58;
  for(const side of [-1,1]){
   const f=cyl(m,side*.265,0,0,.53,.53,.1,side<0?0xdb425f:0x30acbe,3);
   f.rotation.set(PI/2,side*PI/2,0);f.scale.x=1.85;
   box(m,side*.14,-.91,0,.11,.69,.07,gold).rotation.z=side*.37;
  }
  box(m,0,0,.07,.052,1.74,.05,white);box(m,0,0,.08,1.65,.054,.05,white);
  shine(m,0,0,.13,.25,gold);batch(m);return m;
 }
 function paw(color){
  const m=group(root);ball(m,0,.09,.1,.31,.05,.24,color);
  for(let i=-1;i<=1;i++)ball(m,i*.26,.09,-.3+.1*Math.abs(i),.108,.05,.14,color);
  batch(m);return m;
 }
 function key(color){
  const m=group(root);m.rotation.z=.64;m.rotation.x=-.43;
  hoop(m,0,.36,0,.28,.078,color,false);box(m,0,-.25,0,.145,.79,.14,color);
  for(const y of [-.31,-.55])box(m,.14,y,0,.32,.1,.13,color);batch(m);return m;
 }
 function piece(i){
  const m=group(root),d=i?-1:1;
  box(m,0,0,0,.68,1.21,.25,ink[i],.09);
  ball(m,d*.34,.21*d,0,.23,.21,.14,ink[i]);
  ball(m,d*.34,-.21*d,0,.205,.19,.151,dark);
  shine(m,-d*.1,.1*d,.14,.15,white);m.rotation.x=-.55;return m;
 }
 const {points,goal,obj,progress,extra}=varietyView(s,g),x=g.x;
 const roles=['怡','月'];
 const pair=(pts,r)=>pts.map((p,i)=>station(p,r,ink[i],roles[i]));
 const tick=fn=>(state,t)=>fn(varietyView(state,g),state.cats,t);
 switch(g.type){
 case 'O':{
  const tray=cake(),handles=pair(points,.82);
  for(const d of [-1,1])box(tray,0,0,d*1.05,.15,.12,1.05,light(ink[d>0?1:0]));
  station(goal,1.04,0x88ffcc,'送');
  return tick(({points,obj,extra})=>{
   place(tray,obj,extra.carry?.86:.21);tray.rotation.y=extra.carry?Math.atan2(-extra.tilt,2.7):0;
   handles.forEach((m,i)=>place(m,points[i]));
  });
 }
 case '2':{
  const m=place(wheel(),obj,.36);m.rotation.x=-PI/2;
  hoop(root,x,.06,0,2.65,.034,white);pair(points,.88);
  for(let j=0;j<4;j++){
   const a=(j+.5)*PI/2;
   cyl(root,x+2.65*Math.cos(a),.12,2.65*Math.sin(a),0,.23,.5,gold,5).rotation.set(PI/2,0,a);
  }
  const crank=box(m,0,1,0,.13,1.98,.13,mint);
  crank.position.z=.25;
  return tick(({extra},cats,t)=>{m.rotation.z=-extra.angle-PI/2+(t?.07*Math.sin(t*2):0)});
 }
 case '3':{
  const sail=kite(),strings=ink.map(c=>line(light(c))),shadow=hoop(root,0,.11,0,.45,.04,white);
  points.forEach((p,i)=>{if(i>=progress)station(p,i===progress?.94:.52,i===progress?0xffdf82:0x9291b5,String(i+1))});
  return tick(({obj},cats,t)=>{
   const h=2.04+.09*Math.sin(t*2);place(sail,obj,h);place(shadow,obj,.13);
   cats.forEach((p,i)=>strings[i](p.x,p.y+.71,p.z,obj[0],h,obj[1]));
  });
 }
 case '4':{
  const prints=points.map((pt,i)=>{
   box(root,pt[0],.045,pt[1],1.74,.09,1.74,dark,.04);
   const mark=place(paw(light(ink[extra.echo?1:0])),pt,.045),n=extra.order.indexOf(i);
   const badge=n<0?null:sign(root,pt[0]+.63,.38,pt[1]-.58,String(n+1),ink[0],.69);
   return {mark,badge};
  });
  return tick(({extra})=>prints.forEach(({mark,badge})=>{
   const show=badge&&(!extra.echo||extra.replay);if(badge)badge.visible=show;
   mark.scale.setScalar(show?1.5:1);
  }));
 }
 case '5':{
  const portals=pair(points.slice(0,2),1);
  portals.forEach((m,i)=>{hoop(m,0,1.05,-.3,1,.105,light(ink[i]),false);m.visible=!extra.swapped});
  const keys=points.slice(2).map((pt,i)=>{
   const m=place(key(light(ink[i])),pt,1.06);m.visible=!(extra.mask&1<<i);
   if(m.visible&&extra.swapped)station(pt,.89,ink[i],roles[i]);return m;
  });
  return (_,t)=>keys.forEach((m,i)=>{m.scale.setScalar(extra.swapped?1:.61);m.position.y=1+.11*Math.sin(t*3+i)});
 }
 case '6':{
  points.forEach(([px,pz],i)=>{if(i<progress)return;
   shine(root,px,.65,pz,i===progress?.53:.26,i===progress?gold:white);
   if(i===progress){glow(root,px,.65,pz,1.9,0xffdb69);hoop(root,px,.1,pz,.65,.048,gold)}
  });
  const thread=line(white,.026),net=line(mint,.082);
  return ({cats:[a,b]})=>{
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,span=dx*dx+dz*dz;
   thread(a.x,a.y+.65,a.z,b.x,b.y+.65,b.z);
   if(a.on&&b.on&&span>=4&&span<=29)net(a.x+.22*dx,a.y+.65+.22*dy,a.z+.22*dz,a.x+.78*dx,a.y+.65+.78*dy,a.z+.78*dz);
   else net(0,0,0,0,0,0);
  };
 }
 case '7':{
  const planet=group(root);ball(planet,0,0,0,.62,.62,.62,0x8751d3);
  hoop(planet,0,0,0,.88,.065,white).rotation.z=.4;
  for(let i=0;i<3;i++)ball(planet,.32*Math.cos(i*2),.32*Math.sin(i*2),.5,.13,.13,.13,0x523591);
  station(goal,.96,0x97ffd9);hoop(root,goal[0],.09,goal[1],.54,.035,mint);
  const lamps=ink.map((c,i)=>sign(planet,i?1:-1,.5,0,i?'吸':'推',c,.68));
  return tick(({obj,extra},cats,t)=>{
   place(planet,obj,.8+.06*Math.sin(t*3));lamps.forEach((m,i)=>m.visible=!(extra.mask&1<<i));
  });
 }
 case '8':{
  const strip=group(root);box(strip,0,0,0,7.84,.05,1.68,dark);
  for(const d of [-1,1])box(strip,0,.02,.82*d,7.84,.05,.055,mint);
  for(let j=0;j<10;j++)box(root,x+.14+j*.49,.026,0,.06,.035,9.25,gold);
  const [pt,pass]=points.slice(2*progress);pair([pt,pass],.83).forEach(m=>m.position.y=.13);
  return tick(({extra})=>strip.position.set(x+1,.084,extra.shade));
 }
 case '9':{
  const drums=ink.map((c,i)=>{
   const m=group(root,x+(i?1:-1)*1.75,0,-2.5);
   cyl(m,0,.39,0,.78,.66,.74,c);cyl(m,0,.79,0,.79,.79,.09,0xfff0d4);
   hoop(m,0,.83,0,.77,.065,light(c));sign(m,0,.96,0,roles[i],c,.66);return m;
  });
  const beats=Array.from({length:4},(_,i)=>ball(root,x+(i-1.5)*.76,.34,-.8,.21,.21,.21,white));
  box(root,x,.1,2.75,6.2,.12,.35,dark);const needle=shine(root,x,.31,2.75,.29,gold);
  const target=box(root,x,.21,2.75,.21,.2,.55,mint);
  return tick(({extra:{beat,interval,elapsed}})=>{
   drums.forEach((m,i)=>m.scale.setScalar(i===Math.floor(beat/2)?1.19:.81));
   beats.forEach((m,i)=>m.material=i<beat?light(ink[i>>1]):light(0x726789));
   const scale=6/400;target.visible=beat>=2;target.position.x=x-3+interval*scale;target.scale.x=72*scale/.21;
   needle.position.x=x-3+(beat%2?Math.min(6,elapsed*scale):0);
  });
 }
 case '0':{
  station(goal,1.25,0x8fefde,'合');const halves=ink.map((_,i)=>piece(i));
  return tick(({extra,points},cats)=>halves.forEach((m,i)=>{
   const p=cats[i],held=extra.mask&1<<i;
   if(held)m.position.set(p.x+(i?.56:-.56),p.y+2.04,p.z);else place(m,points[i],.92);
   m.rotation.z=extra.turns[i]*PI/2;
  }));
 }
 }
}
