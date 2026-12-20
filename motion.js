import {localPoint} from './display.js';
import {courses,dive} from './sky.mjs';
import {step,action,FPS,clamp,canDive} from './adventure.mjs';
// Rendering only. Switches, rewards and checkpoints always come from the room.
const empty=()=>({x:0,z:0,held:false});
function copy(s){return {...s,trial:s.trial?{...s.trial,finish:s.trial.finish.slice()}:undefined,cats:s.cats.map(c=>({...c})),gate:{...s.gate,pulse:[...s.gate.pulse],crack:[...s.gate.crack]},ring:[...s.ring],save:[...s.save],hit:[...s.hit]}}
export function createMotion(){
 let samples=[],axis=empty(),base=empty(),rtt=38,received=0,calibrated=false,seq=0,land,landTime=0;
 function clear(){samples=[];axis=empty();base=empty();rtt=38;received=landTime=seq=0;calibrated=false;land=null}
 function record(x,z,held,act,n){axis={x,z,held};if(!n||n<=seq)return;seq=n;samples.push({at:performance.now(),axis,act,n});if(samples.length>140)samples.shift()}
 function sync(ack){received=performance.now();let event;
  while(samples.length&&samples[0].n<=ack){event=samples.shift();base=event.axis}
  if(event&&event.n===ack){const v=clamp(received-event.at-15,4,145);rtt=calibrated?.82*rtt+.18*v:v;calibrated=true}
 }
 function predict(s,i,now=performance.now()){
  const age=now-received;if(!received||age>185||s.won)return s.cats[i];
  const lead=clamp(age+rtt,8,155),ticks=Math.min(19,Math.max(1,Math.round(lead*FPS/1000)));
  const ghost=copy(s),c=ghost.cats[i],controls=[empty(),empty()];controls[i]=base;
  let at=0;const start=now-lead;
  for(let frame=1;frame<=ticks;frame++){
   while(at<samples.length&&(frame===ticks||samples[at].at<=start+frame*1000/FPS)){
    const e=samples[at++];controls[i]=e.axis;if(e.act==='dash'||e.act==='jump')action(c,e.act);else if(e.act==='call'&&canDive(ghost,i))dive(c)
   }
   step(ghost,controls);if(ghost.falls!==s.falls||ghost.stage!==s.stage)return s.cats[i]
  }
  return c
 }
 // Forecast the first landing without changing either actual player. Only display it during a jump.
 function landing(s,i,now){const p=s.cats[i];if(p.on||s.won||p.y<-.22){landTime=0;return null}
  if(landTime&&now-landTime<48)return land;landTime=now;
  const shadow=copy(s),u=[empty(),empty()];u[i]=axis;const c=shadow.cats[i];let n=0;
  while(!c.on&&!shadow.won&&shadow.falls===s.falls&&n++<(s.sky?370:145)){const pos=[c.x,c.y,c.z];step(shadow,u);if(shadow.falls!==s.falls){[c.x,c.y,c.z]=pos;break}if(c.y<-.3)break}
  if(Math.hypot(c.x-p.x,c.z-p.z)<.7){land=null;return null}
  land={x:c.x,y:Math.max(.05,c.y+.055),z:c.z,safe:c.on&&shadow.falls===s.falls};return land
 }
 return {clear,record,sync,predict,landing}
}
export function cameraControls(canvas,allowed,toast,level){
 const button=document.createElement('button');button.type='button';button.id='perspective';button.hidden=true;button.setAttribute('aria-label','切换 2.5D 和 3D 视角');button.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 2 22 7.5V17l-10 5-10-5V7.5ZM2 7.5 12 13l10-5.5M12 13v9"/></svg><b>3D</b>';
 document.querySelector('#audio').before(button);let drag=null,x=0,y=0,moved=false,lastTap=-1;
 const view={depth:false,yaw:-.54,pitch:.59,targetYaw:-.54,targetPitch:.59,landing:null};
 function center(){const angle=courses[level()]?0:-.54;view.targetYaw=angle+Math.round((view.yaw-angle)/(Math.PI*2))*Math.PI*2;view.targetPitch=courses[level()]?.56:.59}
 function toggle(force){drag=null;center();view.depth=force??!view.depth;button.setAttribute('aria-pressed',String(view.depth));button.title=view.depth?'切回 2.5D':'切到 3D';button.lastElementChild.textContent=view.depth?'2.5D':'3D';document.body.classList.toggle('deep',view.depth);if(force===undefined)toast(view.depth?'3D 视角 · 拖动画面观察，双击回正':'2.5D 视角 · 自动跟随',2000)}
 button.onclick=()=>{if(allowed())toggle()};
 canvas.addEventListener('pointerdown',e=>{if(!view.depth||!allowed()||drag!==null||e.button!==0)return;drag=e.pointerId;[x,y]=localPoint(e);moved=false;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId!==drag||!allowed())return;const [px,py]=localPoint(e),dx=px-x,dy=py-y;if(!moved&&Math.abs(dx)+Math.abs(dy)<4)return;moved=true;view.targetYaw=courses[level()]?view.targetYaw-dx*.01:clamp(view.targetYaw-dx*.008,-1.32,1.32);view.targetPitch=clamp(view.targetPitch+dy*.006,.34,1.12);x=px;y=py});
 function end(e){if(e.pointerId!==drag)return;drag=null;if(!moved&&e.type==='pointerup'){const now=performance.now();if(lastTap>0&&now-lastTap<310){center();lastTap=-1;toast('镜头已回正',700)}else lastTap=now}}
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
 function update(dt){const enabled=level()>0;button.hidden=!enabled;if(!enabled&&view.depth)toggle(false);const factor=1-Math.exp(-20*dt);view.yaw+=(view.targetYaw-view.yaw)*factor;view.pitch+=(view.targetPitch-view.pitch)*factor}
 function relative(x,z){if(!view.depth)return [x,z];const c=Math.cos(view.yaw),s=Math.sin(view.yaw);return [c*x+s*z,-s*x+c*z]}
 return {view,update,relative,initial(force){toggle(force);view.yaw=view.targetYaw=courses[level()]?0:-.54;view.pitch=view.targetPitch},cancelDrag(){if(drag!==null&&canvas.hasPointerCapture(drag))canvas.releasePointerCapture(drag);drag=null;lastTap=-1;moved=false},clear(){drag=null;center()}}
}
