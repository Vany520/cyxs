import {MathUtils,PerspectiveCamera,Vector3} from 'three';
import {siteAt} from '../core/motion.mjs';

const fov=40,angle=Math.tan(MathUtils.degToRad(fov/2)),clamp=MathUtils.clamp;
const near=.1,far=140,topSpace=68,edge=.65;
const compositions={
  1:[12.65,.42,1.39,-.57],4:[14.7,.53,1.28,-.22],12:[14.2,.47,1.59,.35],
  16:[13.35,.5,1.34,-.26],20:[15.6,.424,1.96,-.76]};
const endings={
  1:{focus:[3.38,1.79,-4.48],range:7.7,pitch:.29},
  4:{focus:[-.92,1.64,0],range:11.8,pitch:.32},
  12:{focus:[0,2,-1.86],range:11.7,pitch:.35},
  16:{focus:[0,1.17,.18],range:8.96,pitch:.52},
  20:{focus:[1.12,3.26,-1.99],range:11.55,pitch:.2}};

export function compose(camera,{w,h},panel){
  const side=panel&&panel.left>w/3,top=panel&&!side?topSpace:0;
  const width=side?panel.left:w,height=panel&&!side?Math.max(1,panel.top-top):h;
  if(panel)camera.setViewOffset(w,h,(w-width)/2,(h-height)/2-top,w,h);
  else if(camera.view?.enabled)camera.clearViewOffset();
  return {width,height,top};
}
export function overview({level,p},{w,h},ratio=1){
  const [base,pitch,y,z]=compositions[level.id],aspect=w/h;
  const narrow=aspect<.95,rear=level.id===4&&p.seat===1;
  const span={4:12.25,12:10.92,16:11.14,20:12.4}[level.id]||9.35;
  const initial=Math.max(base,Math.min(28,span/aspect));
  const fit=(level.size[0]/2+1)/(angle*aspect)+3.2;
  const limit=Math.max(1.42,fit/initial),zoom=clamp(ratio,.56,limit);
  const weight=1-MathUtils.smoothstep(zoom,1,limit);
  const follow=clamp(1-aspect*.49,.14,.82)*weight;
  const x=narrow?mobileCenter(level.id,p,zoom)*weight:p.x*follow;
  const depth=narrow?(rear?.35:z)+p.z*.21*weight:z+p.z*follow*.79;
  const focus=new Vector3(x,y,depth);
  return {focus,pitch,radius:zoom*initial,limit,zoom,yaw:rear?Math.PI:0};
}
function mobileCenter(id,p,zoom){
  const start={1:.32,12:.19,16:p.seat===1?1.13:.12}[id];
  const edge=Math.max(0,Math.abs(p.x)-2.7)*Math.sign(p.x);
  const x=id===4||id===20?p.x*.29:start+edge;
  return MathUtils.lerp(p.x,x,MathUtils.smoothstep(zoom,.57,1));
}
function closeup(t,ratio,{width,height,h}){
  const scale=Math.max(h/height,h/width);
  return {focus:new Vector3(...t.focus),pitch:t.pitch??.46,yaw:t.yaw||0,
    radius:scale*ratio*(t.range||6.2)};
}
export function locate(cam,view,angles={}){
  const pitch=clamp(view.pitch+(angles.pitch||0),.09,1.19),yaw=(view.yaw||0)+(angles.yaw||0);
  const flat=view.radius*Math.cos(pitch);
  cam.position.set(flat*Math.sin(yaw),view.radius*Math.sin(pitch),flat*Math.cos(yaw)).add(view.focus);
  cam.lookAt(view.focus);cam.updateMatrixWorld();
}
export function viewCamera(canvas,panel){
  const camera=new PerspectiveCamera(fov,1,near,far),focus=new Vector3();
  const size={w:1,h:1},angles={yaw:0,pitch:0};
  let zoom=1,detail=1,last='',limit=1.42,yaw=0,previous=0,angle=0,completed=false,reveal=false;
  function resize(){
    size.w=canvas.clientWidth;size.h=canvas.clientHeight;
    camera.aspect=size.w/size.h;camera.updateProjectionMatrix();
  }
  function align(){angles.yaw=0;angles.pitch=0;detail=1}
  function reset(){align();last='';zoom=1}
  function track(ctx,dt){
    const {level,p}=ctx,site=siteAt(level,p.item);
    const key=[level.id,p.seat,p.item].join(':'),snap=key!==last;
    if(snap){align();reveal=false}
    if(!snap&&!completed&&ctx.s?.done&&site){align();reveal=true}
    completed=ctx.s?.done;
    const frame=compose(camera,size,site?panel.getBoundingClientRect():null);
    const t=reveal?{...endings[level.id],yaw:level.id===4?site.yaw:0}:site;
    const view=t?closeup(t,detail,{...frame,h:size.h}):overview(ctx,size,zoom);
    if(!site){zoom=view.zoom;limit=view.limit}
    const mix=reveal?1-Math.exp(-dt*4.2):1;
    previous=MathUtils.lerp(previous,view.radius,mix);angle=MathUtils.lerp(angle,view.pitch,mix);
    focus.lerp(view.focus,snap?1:1-Math.exp(-dt*(reveal?4.2:8)));last=key;
    locate(camera,{...view,focus,radius:previous,pitch:angle},angles);yaw=(view.yaw||0)+angles.yaw;
  }
  function drag(dx,dy){
    angles.yaw=clamp(angles.yaw-dx*.005,-edge,edge);
    angles.pitch=clamp(angles.pitch+dy*.004,-.29,.62);
  }
  function magnify(factor){
    if(panel.hidden)zoom=clamp(zoom*factor,.56,limit);
    else detail=clamp(detail*factor,.59,1.51);
  }
  return {camera,resize,track,reset,drag,zoom:magnify,get yaw(){return yaw}};
}
