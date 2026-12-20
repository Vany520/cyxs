import {station,lastIndex,moteAt,needsStamp,hoopAt} from './sky.mjs';
const styles={
 7:[0x28335f,0xa8587c,0xffce94,0x664459,0xec955c,0x68c9bc],
 15:[0x21597b,0x5ec3b4,0xffe5ac,0x1c5568,0x78cd86,0x59af9a],
 28:[0x8a659e,0xf8999a,0xffdda3,0x8b4f70,0xf39a74,0xdd6698],
 39:[0x141d46,0x415293,0xef977d,0x283350,0xfa784b,0x5497cd],
 46:[0x101a47,0x4b57bb,0x77d3da,0x423d81,0x8672cb,0x59abbf]
};
const ink=[0xffc15e,0x62dfff], butter=0xffedbb, tau=Math.PI*2;
export function skyScene(kit){
 const {root,T,light,mesh,box,cyl,ball,shine,glow,canvasMap,hoop,batch,group,geo}=kit;
 let map,level,viewer,actors=[],sky,props=[],padArt=[],stars=[],fog=root.fog;
 const ring=(g,x,y,z,r,c,w=.034)=>hoop(g,x,y,z,r,w,light(c));
 const hex=n=>'#'+n.toString(16).padStart(6,'0');
 function cleanup(){if(!map)return;map.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.isSprite)m.material.dispose()});root.remove(map);sky.dispose();actors=[];props=[];padArt=[];stars=[];map=null;root.fog=fog}
 function flower(g,x,y,z,r){const petals=group(g,x,y,z);for(let j=0;j<7;j++){let t=j*tau/7;const petal=ball(petals,Math.cos(t)*.41*r,0,Math.sin(t)*.41*r,r*.5,r*.19,r*.24,j%2?0xff98ac:0xffdee1);petal.rotation.y=-t}ball(petals,0,.08,0,.32*r,.24*r,.32*r,light(0xffdd72));batch(petals);return petals}
 function backdrop(s){
  const [night,mid,horizon,shadow,paint,accent]=level===39&&!viewer?[0x462d59,0x955675,0xffc876,0x392b50,0xe58852,0xffcc83]:styles[level];let seed=9474+level;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  sky=canvasMap(1024,768,(c,w,h)=>{
   let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,hex(night));grad.addColorStop(.58,hex(mid));grad.addColorStop(1,hex(horizon));c.fillStyle=grad;c.fillRect(0,0,w,h);
   for(let i=0;i<230;i++){c.fillStyle=`rgba(255,247,207,${.28+rnd()*.68})`;c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}
   for(let i=0;i<3;i++){c.fillStyle='rgba(20,23,59,.09)';c.beginPath();for(let x=0;x<w+18;x+=16)c.lineTo(x,460+i*90+Math.sin(x/92+i)*39+Math.cos(x/33+i)*26);c.lineTo(w,h);c.lineTo(0,h);c.fill()}
  });root.background=sky;root.fog=new T.FogExp2(mid,level===46?.024:.031);
  const surround=group(map),end=station(s,0,lastIndex(s));
  if(level===39){
   const lamps=[];
   for(const f of [-1,1]){
    const mast=group(map,f*5.12,1.05,-13.95);cyl(mast,0,.91,0,.057,.09,1.82,0x344063);box(mast,0,1.82,0,.69,1.28,.45,0x20263d,.13);
    const bulbs=[0,1].map(k=>{const y=1.56+k*.53;const lens=ball(mast,0,y,.226,.204,.204,.1,0x493647);const halo=glow(mast,0,y,.36,1.68,0xffca54);return {lens,halo}});lamps.push({mast,bulbs})
   }
   actors.push((s,t,i)=>{const elapsed=s.t-(s.cats[1-i].knock||Infinity);for(let a=0;a<2;a++){lamps[a].mast.visible=a===i;lamps[a].bulbs.forEach(({lens,halo},j)=>{const lit=elapsed>=j*39;halo.visible=lit;lens.material=light(lit?0xffdb74:0x57435b);if(lit)halo.material.opacity=elapsed-j*39<24?.98:.48})}})
  }
  const moon=group(surround,13,12+end.y,end.z-13);
  ball(moon,0,0,0,4.9,4.9,4.9,light(level===46?0xa6f9ff:0xffdfac));glow(moon,0,0,4,24,horizon,.47);
  if(level===46){const disk=ring(moon,0,0,0,7.5,0xffd795,.16);disk.rotation.x=.98;disk.rotation.y=.34;ring(moon,0,0,0,7.94,0xffedd4).rotation.copy(disk.rotation)}
  for(let j=0;j<98;j++){
   const x=rnd()*65-32,z=14-rnd()*(40-end.z),y=-4-rnd()*10;
   if(level===15){cyl(surround,x,-2.95,z,.38+rnd(),.65,.18,j%2?0x479b7a:0x378b85,12);if(j%6===0)flower(surround,x,-2.8,z,.85)}
   else if(level===39){const h=3+rnd()*6;cyl(surround,x,y-2,z,1.5,2,h,shadow,4);box(surround,x,y+h*.5-1.91,z,.78,.1,.78,light(j%2?butter:accent))}
   else if(level===46){const r=rnd()*1.7+.3;mesh(surround,geo('ast',()=>new T.IcosahedronGeometry(1)),j%2?shadow:paint,x,y,z).scale.setScalar(r)}
   else ball(surround,x,y,z,1+rnd()*4,1+rnd()*1.9,2.3,j%3?mid:horizon)
  }
  if(level===15){box(surround,0,-3.2,-15,118,.2,123,0x358c96);for(let i=0;i<140;i++)box(surround,rnd()*54-27,-3.087,rnd()*58-45,.15+rnd()*1.3,.01,.055,light(i%2?0x99d6bb:0x6bbdbb))}
  for(let i=0;i<28;i++){
   const x=(i%2?-1:1)*(14+rnd()*13),z=6-i*(18-end.z)/28,y=4+rnd()*9;
   if(level===7||level===39){
    const h=y+7;box(surround,x,h*.5-9,z,3,h,3,shadow);box(surround,x,h-9,z,3.3,.29,3.3,paint);
    for(let j=0;j<4;j++)box(surround,x-Math.sign(x)*1.51,h-10-j*1.6,z,.05,.69,1.54,light(j%2?horizon:accent))
   }else if(level===28){cyl(surround,x,y*.5-4,z,.25,.25,y,0xffeabe);ball(surround,x,y-4,z,1.8,1.8,.42,i%3?paint:accent);ball(surround,x-.65,y-3.25,z+.34,.27,.42,.12,light(0xffdec3))}
   else if(level===15){cyl(surround,x,y*.5-4,z,.15,.22,y,0x26806e,7);ball(surround,x,y-4,z,2.5,.34,2,accent);flower(surround,x,y-3.7,z,1.72)}
   else{const r=1.4+rnd();mesh(surround,geo('ast',()=>new T.IcosahedronGeometry(1)),i%2?paint:shadow,x,y,z).scale.setScalar(r)}
  }
  if(level===7){const tower=group(map,0,0,-10.2);cyl(tower,0,-2,0,1.65,1.86,15,shadow,10);
   for(let k=0;k<5;k++)cyl(tower,0,k*1.55-.8,0,1.83,1.83,.25,k%2?paint:0x593953,10);
   cyl(tower,0,6.75,0,.13,2.35,2.6,0x3f647b,10);ball(tower,0,8.12,0,.22,.32,.22,light(butter));
   const face=group(tower,0,3.67,1.8);face.rotation.x=Math.PI/2;cyl(face,0,0,0,1.57,1.57,.29,0xffdfa8,40);ring(face,0,.15,0,1.55,0xf29b54,.11);
   for(let j=0;j<12;j++)box(face,1.27*Math.cos(tau*j/12),.16,1.27*Math.sin(tau*j/12),.19,.04,.10,shadow).rotation.y=-tau*j/12;
   const hand=group(face,0,.22,0);box(hand,.59,0,0,1.26,.06,.1,shadow);box(hand,0,0,-.35,.12,.07,.82,shadow);props.push(t=>hand.rotation.y=-t*.29);props.push((t,p,camera)=>{tower.visible=camera.position.z>-8||Math.abs(camera.position.x)>3||camera.position.y>13});batch(face);batch(tower)
  }
  if(level===39){for(const x of [-7,-3.6,3.6,7]){for(const offset of [-.83,.83])box(surround,x+offset,-2.2,-19,.13,.16,68,0xbba7c5);for(let j=0;j<45;j++)box(surround,x,-2.35,8-j*1.4,2.2,.15,.25,0x332f57)}}
  const dust=group(map);for(let n=0;n<200;n++){const x=(rnd()-.5)*45,y=rnd()*23-3,z=10-rnd()*(27-end.z),r=rnd()*.065+.015;ball(dust,x,y,z,r,r,r,light(n%2?0xffeca5:0xbaf7ff))}batch(dust);props.push(t=>dust.position.y=.46*Math.sin(t*.47));batch(surround)
 }
 function makePad(a){
  const g=group(map),body=group(g),w=a.w,d=a.d,r=w*.5,[night,,rim,base,amber,cyan]=styles[level];
  const face=a.i<0?rim:a.i?cyan:amber,trim=a.i<0?butter:ink[a.i],band=light(trim),n=a.n;
  if(a.shared||level===7){
   const dark=level===7?0x74394b:base;
   box(body,0,-.49,0,w,.96,d,dark,.19);box(body,0,-.72,0,w+.045,.082,d+.04,band,.03);
   if(level===7){box(body,.0,-.3,0,w-.20,.44,d+.055,0xffdfad,.058);box(body,0,-.072,0,w,.15,d+.14,face,.071);box(body,-w*.27,-.34,d*.5+.1,.36,.78,.1,0xbe3c50,.02);
    for(const z of [-1,1])box(body,0,.011,z*(d*.5-.26),w-.5,.02,.04,band)
   }else{box(body,0,-.103,0,w,.21,d,face,.09);for(let j=-2;j<=2;j++)box(body,j*w/5,.006,0,.028,.015,d-.32,base)}
   for(const dir of [-1,1]){box(body,dir*(w/2-.15),.033,0,.065,.044,d-.22,band);if(a.shared){cyl(body,dir*(w*.5-.3),.36,d*.5-.39,.07,.12,.74,base);ball(body,dir*(w*.5-.3),.8,d*.5-.39,.15,.19,.15,band)}}
  }else if(level===15){
   cyl(body,0,-.25,0,r,r*.7,.44,base);cyl(body,0,-.078,0,r,r,.16,face,32);ring(body,0,.014,0,r-.08,0xb7e697,.07);
   for(let j=0;j<8;j++){const angle=tau*j/8;box(body,Math.sin(angle)*r*.5,.013,Math.cos(angle)*r*.5,.04,.024,r*.91,0x56a179).rotation.y=angle}
   flower(body,1.37,.13,.69,.48);flower(body,1.6,.095,.15,.21);
  }else if(level===28){
   cyl(body,0,-1.87,0,r*.92,.19,3.45,0xc58152,12);for(let j=1;j<4;j++)cyl(body,0,-j*.8,0,r*(1-j*.17),r*(1-j*.17),.092,0xf4b976,12);
   cyl(body,0,-.31,0,r,r*.92,.61,face);for(let j=0;j<12;j++){const t=j*tau/12;ball(body,(r-.15)*Math.cos(t),-.34,(r-.15)*Math.sin(t),.29,.21+j%3*.105,.29,0xffe3cb)}
   ring(body,0,0,0,r-.08,0xffe1ba,.072);for(let j=0;j<11;j++)box(body,Math.cos(j*2.4)*r*.75,.027,Math.sin(j*2.4)*r*.75,.25,.05,.09,j%2?0xffe182:cyan,.021).rotation.y=j;
  }else if(level===39){
   box(body,0,-1.25,0,w,2.46,d,face,.32);box(body,0,-.085,0,w+.09,.18,d+.05,0x45466b,.087);
   for(let i of [-1,1]){for(let j=-1;j<=1;j++)box(body,i*w*.494,-.93,j*d*.284,.13,.74,1.11,band,.063);
    box(body,i*w*.44,.018,0,.07,.043,d-.34,band);box(body,i*.96,-.97,d*.5,1.35,.7,.09,0x302d51,.044);ball(body,i*1.3,-1.84,d*.51,.2,.2,.1,light(0xffe599))}
  }else{
   cyl(body,0,-.19,0,r,r*.9,.36,face,10);cyl(body,0,-1.27,0,r*.9,.5,1.81,base,10);ring(body,0,.01,0,r-.17,trim);ring(body,0,-.56,0,r+.13,0x92f6ff);
   for(let j=0;j<7;j++){const u=tau*j/7;cyl(body,Math.sin(u)*r*.69,-1.65,Math.cos(u)*r*.69,.42,0,2+j%3*.5,face,5)}
  }
  batch(body);
  const beacon=group(g),br=ring(beacon,0,.045,0,a.shared?1.86:1.13,trim,.059);
  const flag=group(g);for(let u=0;u<2;u++)for(const sign of [1,-1])box(flag,sign*.19,.055,-.36+u*.33,.51,.045,.12,band).rotation.y=-sign*.64;
  const seal=group(g);if(a.kind==='bud'||a.kind==='drum'){
   cyl(seal,0,.044,0,1,1,.085,0xff5369);ring(seal,0,.11,0,.84,butter,.05);shine(seal,0,.135,0,.46,light(butter)).rotation.x=-Math.PI*.5;
  }
  const portal=group(map);if(a.kind==='rush'){
   hoop(portal,0,0,0,1.86,.104,band,false);hoop(portal,0,0,0,2.08,.031,light(0xfffff5),false);
   for(let j=0;j<8;j++)shine(portal,1.94*Math.cos(j*tau/8),1.94*Math.sin(j*tau/8),0,.166,light(butter));batch(portal)
  }
  padArt.push((s,t,id,camera)=>{
   const i=Math.max(a.i,0),v=station(s,i,n),p=s.cats[id],q=s.cats[i];
   g.position.set(v.x,v.y,v.z);g.visible=n>=Math.min(p.pad,q.pad)-1&&n<=p.pad+4;
   if(n>p.pad&&v.y>p.y+1.3){const dx=camera.position.x-p.x,dz=camera.position.z-p.z,px=v.x-p.x,pz=v.z-p.z;const wgt=(dx*px+dz*pz)/(dx*dx+dz*dz);if(wgt>0&&wgt<1.05&&Math.hypot(px-dx*wgt,pz-dz*wgt)<v.w*.68)g.visible=false}
   if(level===39&&a.i>=0&&a.i!==id){g.visible=portal.visible=false;return}
   const active=v.enabled&&(v.i<0||v.i===id)&&n===p.pad+1;
   body.visible=v.enabled;flag.visible=active;seal.visible=q.watered<n;beacon.visible=n===lastIndex(s)||active||(!v.enabled&&v.i===id)||n===q.pad&&needsStamp(s,i);
   br.material=light(v.enabled?trim:0x9295ba);br.scale.setScalar(active?1+.075*Math.cos(t*4.2):1);
   if(a.kind==='rush'){const h=hoopAt(s,i,n);portal.visible=q.through!==n&&q.pad===n-1;portal.position.set(h.x,h.y,h.z);portal.rotation.z=t*.62}
  });
 }
 function build(s){
  cleanup();level=s.level;map=group(root);backdrop(s);
  for(let n=0;n<=lastIndex(s);n++){const a=station(s,0,n);makePad(a);if(!a.shared)makePad(station(s,1,n))}
  for(let j=0;j<(lastIndex(s)-1)*2;j++){
   const spr=group(map);shine(spr,0,0,0,.34,light(0xffe184));glow(spr,0,0,0,1.35,0xffc651);stars.push(spr)
  }
  for(const i of [0,1]){
   const g=group(map),wing=group(g),blaze=group(g),crest=group(g);
   for(const f of [-1,1])for(let j=0;j<3;j++){const m=ball(wing,f*(.72+.13*j),.71+.09*j,-.22*j,1.06-.17*j,.076,.217,light(j%2?butter:ink[i]));m.rotation.z=f*(.25-.06*j)}
   ring(blaze,0,.12,0,.73,ink[i],.06);ring(blaze,0,.23,0,.44,butter);ring(crest,0,0,0,.15,butter,.04);
   actors.push((s,t,id)=>{g.visible=level!==39||i===id;const p=s.cats[i],via=station(s,i,p.pad);g.position.set(p.x,p.y,p.z);g.rotation.y=p.angle;wing.visible=p.gliding;wing.rotation.x=Math.sin(t*5)*.1;blaze.visible=!!p.slam;crest.visible=!p.on&&p.extra;crest.position.y=1.98;crest.rotation.x=Math.PI*.5;crest.rotation.y=t*3;
    const beacon=via.enabled&&p.pad===lastIndex(s);if(beacon)g.rotation.y=t*.3})
  }
 }
 return {clear:cleanup,update(s,id,t,camera,quiet){
  if(!map||level!==s.level||level===39&&viewer!==id){viewer=id;build(s)}const anim=quiet?0:t;
  props.forEach(f=>f(anim,s.cats[id],camera));padArt.forEach(f=>f(s,anim,id,camera));actors.forEach(f=>f(s,anim,id));
  stars.forEach((g,j)=>{const a=moteAt(s,j);g.visible=(s.level!==39||j%2===id)&&a.enabled&&!(s.found&(1<<j))&&Math.abs(a.n-s.cats[id].pad)<4;g.position.set(a.x,a.y+.1*Math.cos(anim*2.5+j),a.z);g.quaternion.copy(camera.quaternion);g.rotateZ(anim*.65)})
 }}
}
