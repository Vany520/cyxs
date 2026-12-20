export const FPS=120,dt=1/FPS;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const sun=[3,-2],moon=[16.65,1.2],bells=[[18,-2.75],[22,-2.75]],end=[38,-1];
export const islands=[[-5,6,-4.8,4.8,0],[14.5,24,-4.8,4.8,0],[32,43,-4.8,4.8,0]];
export const shelf=[15.7,23.6,-4.6,-1.35,1.06],books=[[24.85,27.65,-3.9,-.25,.55],[28.75,31.25,-1.8,1.85,.72]],bridge=[5.98,14.52,-.65,3.05,0];
export const motes=[[-3.7,2.4,.64],[.4,-2,.61],[4.9,1.2,.68],[10,1.2,.7],[18.8,2.4,.66],[20,-2.6,1.83],[26,-1.85,1.35],[30,0,1.43],[36,2.2,.68]];
export const names=['怡怡','月月'];
export function create(){return {t:0,lit:false,locked:false,hit:[false,false],won:false,found:0,save:[0,0],falls:0,ring:[0,0],cats:[0,1].map(i=>({x:i?.4:-1.6,z:i?1.2:.46,y:0,dx:0,dz:0,vy:0,on:true,grace:12,buf:0,burst:0,cool:0,angle:i?-.3:.35,fx:1,fz:0,cut:false,step:0,pop:0,airDash:true}))}}
export const near=(p,xy,d)=>Math.hypot(p.x-xy[0],p.z-xy[1])<d;
export const onTop=(p,xy,d)=>p.on&&near(p,xy,d);
export function floor(s,x,z,cap=100){let y=-10;function surface([a,b,c,d,h]){if(x>a-.1&&x<b+.1&&z>c-.1&&z<d+.1&&h<=cap+.015)y=Math.max(y,h)}islands.forEach(surface);surface(shelf);if(s.lit)surface(bridge);if(s.hit.every(Boolean))books.forEach(surface);return y}
export function action(p,a){if(a==='jump')p.buf=16;if(a==='dash'&&!p.cool&&(p.on||p.airDash))p.queue=true}
export function revive(s,i){const p=s.cats[i],sx=[-1.6+2*i,17,34][s.save[i]];Object.assign(p,{x:sx,z:s.save[i]===0?(i?1.2:.46):1.2,y:.3,on:false,dx:0,dz:0,vy:0,grace:0,buf:0,burst:0,cool:0,airDash:true,queue:false})}
function approach(a,b,d){return a+clamp(b-a,-d,d)}
export function moveCat(p,u,emit,i,s,scene=null){
 const mag=Math.hypot(u.x,u.z),nx=u.x/Math.max(1,mag),nz=u.z/Math.max(1,mag);
 if(p.on){p.grace=12;p.airDash=true;p.extra=false;p.flipped=false;p.gliding=false;p.slam=false}p.pop=Math.max(0,p.pop-dt);if(p.cool)p.cool--;if(s.ring[i])s.ring[i]--;
 if(p.buf>0&&p.grace>0){
  p.on=false;p.grace=0;p.buf=0;p.vy=scene?.springSpeed??(scene?.boost?17.5:11.94);p.cut=!!(scene?.boost||scene?.springSpeed);p.extra=!scene?.boost&&!scene?.scripted;p.liftoff=s.t;emit('jump',i)
 }else if(p.buf>0&&p.extra&&!p.slam&&s.t-p.liftoff>=10){
  p.buf=0;p.extra=false;p.flipped=true;p.vy=s.sky?11.65:8.85;p.cut=true;p.burst=0;
  if(mag>.16){p.dx=nx*6.5;p.dz=nz*6.5}
  emit('flip',i)
 }
 if(p.buf>0)p.buf--;
 if(!u.held&&p.vy>0&&!p.cut){p.vy*=.78;p.cut=true}
 if(mag>.1&&!p.burst){p.fx=u.x/mag;p.fz=u.z/mag;const angle=Math.atan2(u.x,u.z);p.angle+=Math.atan2(Math.sin(angle-p.angle),Math.cos(angle-p.angle))*.21}
 if(p.queue){p.queue=false;p.cool=76;p.burst=18;if(!p.on){p.airDash=false;p.vy=Math.max(0,p.vy)}emit('dash',i)}
 if(p.burst){p.dx=p.fx*15;p.dz=p.fz*15;p.burst--}else{const a=(p.on?80:48)*dt;p.dx=approach(p.dx,nx*6.5,a);p.dz=approach(p.dz,nz*6.5,a)}
 if(p.slam){p.dx=p.dz=0;p.burst=0;p.vy=-21}
 let x=clamp(p.x+p.dx*dt,scene?.lo??-4.8,scene?.hi??42.8),z=clamp(p.z+p.dz*dt,scene?.back??-4.6,scene?.front??4.6);
 const shelfBlock=(x,z)=>x>shelf[0]-.15&&x<shelf[1]+.15&&z<shelf[3]+.15&&z>shelf[2]-.15;
 if(!scene&&p.y<1.04&&shelfBlock(x,z)){if(!shelfBlock(p.x,z)){x=p.x;p.dx=0}else{z=p.z;p.dz=0}}
 p.x=x;p.z=z;const y=p.y,was=p.on,h=scene?scene.height(x,z,y,i):floor(s,x,z,y);
 if(!p.burst||p.vy>0)p.vy=Math.max(-21,p.vy-(p.vy>0?33.18:52)*dt);
 p.gliding=!!(scene?.sail&&u.held&&!p.extra&&!p.slam&&!p.on&&p.vy<0);
 if(p.gliding)p.vy=Math.max(-2.85,p.vy);
 p.y+=p.vy*dt;p.on=false;
 if(p.vy<=0&&p.y<=h&&y>=h-.02){p.y=h;p.vy=0;p.on=true;if(!was){emit('land',i);p.pop=.14}}
 if(!p.on&&p.grace>0)p.grace--;
 if(p.on)p.step+=Math.hypot(p.dx,p.dz)*dt*2.9;
}
export function step(s,axes,emit=()=>{}){if(s.won)return;s.t++;
 for(let i=0;i<2;i++){
 const p=s.cats[i];moveCat(p,axes[i],emit,i,s);const {x,z}=p;
 if(!s.lit&&x>11)p.x=11;
 if(p.on&&x>15&&x<23.6)s.save[i]=1;
 if(p.on&&x>32.2)s.save[i]=2;
 if(s.trial&&p.on){
  const index=books.findIndex(([a,b,c,d,h])=>x>=a&&x<=b&&z>=c&&z<=d&&p.y===h);
  if(index>=0)p.book=index;
  else if(x<=24||x>=32)p.book=-1;
 }
 if(p.y< -3.3){
  s.falls++;revive(s,i);p.slam=p.flipped=p.extra=false;
  if(s.trial){
   if(p.book>=0&&s.hit.every(Boolean)&&s.save[i]===1){const [a,b,c,d,y]=books[p.book];Object.assign(p,{x:(a+b)/2,z:(c+d)/2,y,on:true})}
   else if(s.save[i]===1&&s.hit.every(Boolean))Object.assign(p,{x:22.85,z:-2.4,y:shelf[4],on:true});
   else if(s.save[i]===0&&s.lit)Object.assign(p,{x:5.05,z:1.2,y:0,on:true})
  }
  emit('fall',i);continue
 }
 motes.forEach(([mx,mz,my],k)=>{if(!(s.found&1<<k)&&Math.hypot(x-mx,p.y+.72-my,z-mz)<.96){s.found|=1<<k;emit('pick',i)}});
 if(s.locked&&!s.hit[i]&&near(p,bells[i],1.23)&&p.y>1.65){s.hit[i]=true;emit('bell',i)}
 }
 if(!s.locked&&onTop(s.cats[1],moon,1.18)){s.locked=true;emit('lock',1)}
 const open=s.locked||onTop(s.cats[0],sun,1.16);if(open!==s.lit){s.lit=open;emit(open?'bridge':'close',0)}
 if(s.hit.every(Boolean)&&s.cats.every(c=>onTop(c,end,2.1))){s.won=true;emit('win',0)}
}
export function guidance(s,id){let who=id,l,at,place,what,y=0;const p=s.cats[id];
 if(!s.locked){l='01　借光搭桥';if(!s.lit){who=0;at=sun;what='太阳踏板';place='怡怡走上金色太阳踏板，保持站立'}else{who=1;at=moon;what='月亮踏板';place='月月走过光桥，踩亮对岸的蓝色月亮'}}
 else if(!s.hit.every(Boolean)){l='02　屋檐下的和弦';who=s.hit[id]?1-id:id;at=bells[who];y=3.25;what=who?'月铃':'日铃';place='两人跳上书堆，再向上顶响各自的铃'}
 else{l='03　星光书页';who=onTop(p,end,2.1)?1-id:id;const c=s.cats[who];if(c.x<23){at=[23,-2.2];y=1.06;what='书堆右端'}else if(c.x<25){at=[26,-2];y=.55;what='第一本书'}else if(c.x<28.4){at=[30,0];y=.72;what='第二本书'}else{at=end;what='窗边会合'}place='跃过两本浮书，一起站到窗下的星环里'}
 if(who===1&&!s.locked&&s.lit&&s.cats[1].x<5.5){at=[5.7,1.2];what='光桥入口'}
 return {l,at,place,what,who,y}}
