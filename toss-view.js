import {tossView} from './toss.mjs';
import {onTop} from './physics.mjs';
import {personColor} from './levels.mjs';

// Hold the frame across launch, including both shores before either cat moves.
export function tossFrame(s,g){
 if(g?.route!=='c')return null;
 const {phase,start,target,item,anchor,socket}=tossView(s,g);
 if(phase==='done')return null;
 const [p,q]=s.cats,returning=phase==='landed'||phase==='pull';
 const left=Math.min(p.x,q.x,returning?anchor[0]:start[0],phase==='pickup'?item[0]:Infinity);
 const right=Math.max(p.x,q.x,returning?socket[0]:target[0]);
 return {x:(left+right)/2,width:right-left+5.6};
}

export function makeToss(kit,parent,g,sign){
 const {T,group,box,cyl,hoop,shine,glow,batch,geo,light,add,PI}=kit;
 const lead=g.lead,flyer=1-lead,kite=g.type==='Q',magnet=g.type==='Z';
 const accent=kite?0xff95af:magnet?0x87fafa:0xffcd68,bright=light(accent),ivory=light(0xfff4cc),dark=0x36294f;
 const layer=group(parent),tool=group(layer),body=group(tool);
 body.rotation.x=-.52;
 if(kite){
  for(const side of [-1,1]){
   const wing=cyl(body,side*.24,.05,0,.48,.48,.1,side<0?bright:0x4ec9d1,3);
   wing.rotation.x=PI/2;wing.rotation.y=side*PI/2;wing.scale.x=1.55;
   box(body,side*.17,-.58,.02,.09,.5,.075,bright).rotation.z=side*.48;
  }
  box(body,0,.04,.07,.055,1.32,.06,ivory);box(body,0,.12,.08,1.42,.05,.06,ivory);
  shine(body,0,.12,.12,.19,ivory);
 }else if(magnet){
  box(body,0,-.31,0,.94,.3,.32,dark,.08);
  for(const side of [-1,1]){
   box(body,.34*side,0,0,.3,.78,.34,side<0?0xf44669:0x2686cc,.06);
   box(body,.34*side,.38,0,.31,.2,.35,ivory,.03);
  }
  shine(body,0,.24,.12,.18,bright);
 }else{
  hoop(body,0,.46,0,.19,.075,ivory,false);box(body,0,-.06,0,.14,.8,.17,bright);
  for(const side of [-1,1]){
   box(body,.235*side,-.33,0,.59,.13,.16,ivory).rotation.z=side*.45;
   cyl(body,.47*side,-.12,0,0,.195,.35,bright,6).rotation.z=-side*.27;
  }
  box(body,0,.13,0,.62,.12,.15,bright);
 }
 batch(body);glow(tool,0,0,0,2.1,accent,.44);
 const pickup=group(layer),launch=group(layer),goal=group(layer),near=group(layer),far=group(layer);
 function pad(obj,r,color,label){
  cyl(obj,0,.04,0,r,r,.07,dark);hoop(obj,0,.09,0,r,.052,light(color));
  if(label)sign(obj,0,.19,0,label,color,.86);
 }
 pad(pickup,1.12,accent);pad(launch,1.35,personColor[lead],'抛');
 hoop(launch,0,.1,0,1.09,.045,light(personColor[flyer]));
 pad(near,1.15,personColor[lead],lead?'月':'怡');pad(far,1.15,personColor[flyer],'接');
 const litPad=(obj,r)=>hoop(obj,0,.17,0,r,.081,light(0x83ffbc));
 const armed=litPad(launch,1.35),nearLit=litPad(near,1.15),farLit=litPad(far,1.15);
 const cursor=group(layer),hit=hoop(cursor,0,.21,0,.34,.075,light(0x83ffbc)),miss=group(cursor);
 for(const side of [-1,1])box(miss,0,.21,0,.88,.085,.13,light(0xff6344)).rotation.y=side*PI/4;
 pad(goal,1,accent);hoop(goal,0,.1,0,.56,.045,ivory);
 for(let i=0;i<4;i++){
  const a=i*PI/2;box(goal,.86*Math.cos(a),.12,.86*Math.sin(a),.48,.065,.11,ivory).rotation.y=-a;
 }
 batch(goal);const arrow=cyl(goal,0,.72,0,.27,0,.48,bright,4);
 // One instanced strip for the dotted trajectory. Reuse transforms across frames.
 const dots=add(layer,new T.InstancedMesh(geo('tossDot',()=>new T.SphereGeometry(.095,8,6)),ivory,19));
 dots.frustumCulled=false;dots.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const matrix=new T.Matrix4(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
 const cable=cyl(layer,0,0,0,.047,.047,1,bright,8),pulse=shine(layer,0,0,0,.21,ivory);
 const at=(obj,[x,z])=>obj.position.set(x,0,z);
 return (s,t)=>{
  const {phase,item,start,target,socket,anchor,radius}=tossView(s,g);
  layer.visible=phase!=='done';if(!layer.visible)return;
  const p=s.cats[lead],q=s.cats[flyer],get=phase==='pickup',flight=phase==='flight',pull=phase==='pull',land=phase==='landed';
  pickup.visible=get;launch.visible=get||phase==='ready';goal.visible=launch.visible||flight;
  near.visible=land||flight;far.visible=land||pull;
  armed.visible=!get&&onTop(p,start,1.35)&&onTop(q,start,1.35);
  nearLit.visible=onTop(p,anchor,1.15);farLit.visible=onTop(q,socket,1.15);
  cursor.visible=flight;cursor.position.set(target[0],0,q.z);
  hit.visible=Math.abs(q.z-target[1])<=radius;miss.visible=!hit.visible;
  at(pickup,item);at(launch,start);at(goal,target);at(near,anchor);at(far,socket);
  goal.scale.set(radius,1,radius);arrow.position.y=.72+.12*Math.sin(t*4);
  const free=get||pull;
  tool.scale.setScalar(free?1.22:kite&&flight?1.42:.82);
  tool.rotation.y=.32*Math.sin(t*2);
  if(free){const [x,z]=get?item:socket;tool.position.set(x,1.12+.1*Math.sin(t*3),z)}
  else tool.position.set(q.x+.73,q.y+2.08+.08*Math.sin(t*3),q.z);
  dots.visible=goal.visible;
  if(dots.visible){
   for(let i=0;i<dots.count;i++){
    const u=(i+1)/(dots.count+1);
    matrix.makeTranslation(start[0]+(target[0]-start[0])*u,.09+4*u*(1-u)*4.25,start[1]+(target[1]-start[1])*u);
    dots.setMatrixAt(i,matrix);
   }
   dots.instanceMatrix.needsUpdate=true;
  }
  cable.visible=pulse.visible=pull;
  if(pull){
   dir.set(q.x-p.x,q.y-p.y,q.z-p.z);cable.scale.y=dir.length();
   cable.position.set((p.x+q.x)/2,(p.y+q.y)/2+.72,(p.z+q.z)/2);
   pulse.position.copy(cable.position).addScaledVector(dir,(t*2)%1-.5);
   cable.quaternion.setFromUnitVectors(up,dir.normalize());
  }
 };
}
