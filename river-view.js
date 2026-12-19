import {center,bank,length,gates,splitWidth,branchX} from './river.mjs';
export function riverScene({T,group,mesh,box,ball,cyl,light,shine,hoop,glow,rope,batch,makeCat,canvasMap}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.2,100),pi=Math.PI;
 scene.background=new T.Color(0xf6b190);scene.fog=new T.FogExp2(0xb4a2c6,.029);
 scene.add(new T.HemisphereLight(0xfff6e0,0xc2beff,1.76));const sun=new T.DirectionalLight(0xffddb6,2.05);sun.position.set(-8,11,3);scene.add(sun);
 const teal=0x135661,wood=0x904235,honey=0xffba63,cream=light(0xffedac),ink=0x372c54;
 let seed=217;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function strip(lo,hi,h,color){const verts=[],ix=[];for(let n=-24;n<=164;n++){const x=center(n),shift=k=>k+Math.sign(k)*splitWidth(n)*.46;verts.push(x+shift(lo),h,-n,x+shift(hi),h,-n);const v=verts.length/3;if(n>-24)ix.push(v-4,v-3,v-2,v-2,v-3,v-1)}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(ix);geom.computeVertexNormals();mesh(scene,geom,light(color))}
 strip(-bank,bank,0,0x277d94);for(const sign of [-1,1]){const water=[0x2b9c9c,0x45b4aa,0x6dc4b3];water.forEach((c,i)=>{const edge=bank-1.42+i*.49;strip(sign===1?edge:-edge-.51,sign===1?edge+.51:-edge,.004+i*.004,c)});strip(sign===1?bank:-60,sign===1?60:-bank,-.05,teal)}
 const chunks=[];
 function lamp(g,x,y,z){cyl(g,x,y,z,.28,.28,.5,light(0xffad48),8);cyl(g,x,y+.3,z,.17,.37,.15,wood,8);cyl(g,x,y-.28,z,.22,.26,.09,wood,8);ball(g,x,y,z,.21,.26,.29,cream)}
 function tree(g,x,z,v){cyl(g,x,.7,z,.13,.22,1.85,wood,7);for(let i=0;i<3;i++){const a=i*2.1;ball(g,x+.56*Math.cos(a),1.82+i*.42,z+.5*Math.sin(a),v,v*.92,v,[0x1e6a6c,0x348376,0x5cad82][i])}}
 function house(g,x,z){box(g,x,1.25,z,3.4,2.45,2.55,0xf5b374,.1);for(const side of [-1,1]){box(g,x+side*.97,2.93,z,2.45,.26,3.35,ink,.05).rotation.z=-side*.45;box(g,x+side*.88,1.2,z+1.29,.82,1,0.07,cream);box(g,x+side*.88,1.2,z+1.34,.06,1,.04,wood)}box(g,x,1,z+1.31,.62,1.8,.1,wood);box(g,x,2.43,z+1.36,3.6,.17,.16,wood);lamp(g,x+1.46,1.93,z+1.46)}
 for(let start=-20;start<146;start+=10){const g=group(scene,0,0,-start);chunks.push({g,start});
  for(const sign of [-1,1]){
   for(let n=0;n<6;n++){const f=n*1.67,x=center(start+f)+sign*(bank+splitWidth(start+f)*.46+.86);ball(g,x,-.15,-f,1.3,.76+rnd()*.37,1.37,n%2?0x47956a:0x398676);ball(g,x-sign*.56,.09,-f-.4,.5,.45,.72,0x366371);if(n%2){for(let j=0;j<4;j++)ball(g,x+sign*(rnd()*1.5-.6),.74+rnd()*.32,-f+rnd(),.16,.24,.16,j%2?0xffb379:0xff7e80)}
    const xx=center(start+f)+sign*(bank+splitWidth(start+f)*.46-.35-rnd()*.62);cyl(g,xx,.025,-f,.3,.32,.05,0x58b682,10);if(n%3===0){ball(g,xx,.16,-f,.16,.18,.16,0xff90a2);ball(g,xx,.29,-f,.08,.085,.08,cream)}}
   const xx=center(start+5)+sign*(9.1+splitWidth(start+5)*.46);tree(g,xx,-1,1.28);tree(g,xx+sign*3,-4,2.12);if((start/10+sign+1)%3===0)house(g,xx,-7);else tree(g,xx,-7,1.65);
   const a=center(start+3)+sign*(6.18+splitWidth(start+3)*.46);cyl(g,a,.73,-3,.065,.088,1.65,wood,7);lamp(g,a,1.63,-3);for(let j=0;j<5;j++)box(g,a-sign*rnd()*.32,.029,-2.92+.21*j,.4*(1-rnd()*.7),.01,.065,light(0xffcc76));
  }
  for(let j=0;j<62;j++){const f=rnd()*10,x=center(start+f)+12*(rnd()-.5);box(g,x,.022,-f,.08+rnd()*.56,.009,.018+rnd()*.044,light([0x58b4c3,0x3793a7,0x36869f,0x489eac][j%4]));if(j%8===0)ball(g,x,rnd()*1.5+.2,-f,.032,.032,.032,cream)}batch(g)
 }
 // Widen the channel around an island so each fork has its own scenery and lamp.
 const island=group(scene);for(let d=38;d<=66;d+=1){const w=splitWidth(d),x=center(d);ball(island,x,-.44,-d,w*.47,.93,1.48,0x38836d);if(d%3===0){ball(island,x,.56,-d,w*.3,.8,1.04,0x51a667);if(d%2===0)lamp(island,x,1.58,-d)}
  for(const a of [-1,1]){const u=branchX(d,a);if(d%4===0){hoop(island,u,.04,-d,.48,.031,light(a<0?0xffbdc8:0x9deffc));if(a<0){for(let j=0;j<5;j++)ball(island,u+.18*Math.cos(1.26*j),.18,-d+.18*Math.sin(1.26*j),.18,.19,.18,0xff9eb9);ball(island,u,.32,-d,.12,.12,.12,cream)}else{ball(island,u,.18,-d,.35,.17,.16,0xffb44a);cyl(island,u-.4,.18,-d,.22,.025,.32,0xffaf54,3).rotation.z=1.57;ball(island,u+.17,.23,-d+.14,.04,.04,.04,ink)}}}}
 batch(island);
 const cargo=group(scene,0,.91,1.4);const bloom=group(cargo),fish=group(cargo);for(let i=0;i<6;i++)ball(bloom,.24*Math.cos(i*1.05),0,.24*Math.sin(i*1.05),.19,.29,.19,0xff9dbc);ball(bloom,0,.16,0,.23,.23,.23,cream);ball(fish,0,0,0,.43,.25,.19,0xffae43);cyl(fish,-.5,0,0,.25,.02,.32,0xff9940,3).rotation.z=1.57;ball(fish,.21,.05,.17,.04,.04,.04,ink);
 const markers=gates.flatMap(({x,d},i)=>(i===2?[-1,1]:[0]).map(side=>{if(side)x=branchX(d,side);const g=group(scene,x,0,-d);
  for(const a of [-1,1]){const u=a*2.25;cyl(g,u,.34,0,.11,.17,.9,wood,10);cyl(g,u,.18,0,.27,.34,.2,0xf37245);lamp(g,u,1.1,0);glow(g,u,1.12,.04,1.85,0xff9940,.68);hoop(g,u,.037,0,.45,.026,cream);for(let j=0;j<7;j++)box(g,u,.026,.21+j*.15,.38*(1-rnd()*.8),.01,.065,cream)}
  for(let j=-4;j<=4;j++)box(g,j*.43,.05,0,.22,.02,.074,cream);
  const gem=group(g,0,1,0);shine(gem,0,0,0,.56,cream);glow(gem,0,0,0,2.4,0xffad43);return {g,gem,d,gateIndex:i}
 }));
 const port=group(scene,0,0,-length-4);house(port,0,-.8);house(port,-4,-2);house(port,4,-2);for(let n=0;n<6;n++)box(port,0,.11,n*.42,12,.21,.4,n%2?0xbf7249:0xdc9855,.045);for(let x=-5;x<=5;x+=2){cyl(port,x,.38,2.2,.15,.15,1,wood,10);lamp(port,x,1.1,2.2)}
 const badge=canvasMap(512,116,(c,w,h)=>{c.fillStyle='#472843';c.fillRect(0,0,w,h);c.strokeStyle='#ffcf68';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.textAlign='center';c.font='bold 72px sans-serif';c.fillStyle='#fff0b3';c.fillText('水上邮局',w/2,84)});mesh(port,new T.PlaneGeometry(4.5,1.02),new T.MeshBasicMaterial({map:badge}),0,3.08,1.08);
 const hull=group(scene),oars=[],cats=[],wake=[];hull.add(cargo);
 // Rounded, tapered plank hull with brass trim.
 for(let j=-7;j<=7;j++){const z=j*.286,w=2.56-.84*Math.pow(Math.abs(j)/7,2);box(hull,0,.19,z,w,.39,.31,j%2?0xc8814d:0xd99356,.045);for(const a of [-1,1]){box(hull,a*w*.48,.38,z,.14,.44,.34,wood,.04);box(hull,a*w*.48,.61,z,.17,.075,.34,honey,.025)}}
 for(const z of [-2.09,2.09]){box(hull,0,.4,z,1.76,.46,.15,wood,.05);box(hull,0,.64,z,1.78,.07,.17,honey)}
 box(hull,0,.59,.4,2.38,.2,.58,0xb85c3f,.08);box(hull,0,.58,-1.29,1.25,.4,.79,0xb75637,.06);box(hull,0,.81,-1.29,1.29,.08,.83,honey);box(hull,0,.89,-1.27,.81,.05,.54,0xfff1ce);ball(hull,0,.94,-1.27,.1,.04,.1,0xe5453a);lamp(hull,0,.98,-2.06);glow(hull,0,.98,-2.06,1.3,0xffcc6f);
 for(const a of [-1,1]){const i=a===1?1:0,blade=group(hull,a*.86,1,.23);box(blade,a*1.04,0,0,2.5,.093,.096,wood,.045);box(blade,a*2.24,0,0,.98,.16,.38,i?0x5ecfff:0xffac47,.075);box(blade,a*2.04,0,0,.12,.18,.39,0xfff1c5,.03);oars.push(blade);const cat=makeCat(hull,i,()=>-10);cat.carrier.scale.setScalar(.93);cats.push(cat)}batch(hull);
 for(let j=0;j<34;j++){const m=ball(hull,0,0,0,.045,.02,.12,light(j%2?0xbff5e7:0x72dbe6));wake.push(m)}
 let d=0,x=0,angle=0;
 return {draw(renderer,s,t,dt,ratio,quiet){const b=s.boat,mix=1-Math.exp(-14*dt);if(Math.abs(b.d-d)>3||s.t<4){d=b.d;x=b.x;angle=b.angle}d+=(b.d-d)*mix;x+=(b.x-x)*mix;angle+=(b.angle-angle)*mix;
  hull.position.set(x,quiet?0:Math.sin(t*3)*.031,-d);hull.rotation.y=-angle;hull.rotation.z=quiet?0:Math.sin(t*2.3)*.018-b.turn*.024;
  oars.forEach((o,i)=>{const a=i?1:-1,phase=Math.min(1,(s.t-b.last[i])/44),pull=Math.sin(pi*phase);o.rotation.order='YXZ';o.rotation.y=a*(.24-.5*pull);o.rotation.z=-a*(.23+.27*pull);cats[i].update({...s.cats[i],x:a*.58,y:.7,z:.36,angle:a*.19,step:phase*pi},s,t,false);cats[i].carrier.rotation.x=.18*pull-.04});
  wake.forEach((w,j)=>{const f=(j/34+t*1.05)%1,a=j%2?1:-1;w.visible=b.speed>.3;w.position.set(a*(1.12+f*1.3),.09,f*4.8-.34);w.scale.set(.04*(1-f),.025,(.14+.24*b.foam)*(1-f))});
  cargo.visible=b.prize;bloom.visible=b.fork===-1;fish.visible=b.fork===1;cargo.rotation.y=quiet?0:Math.sin(t*3)*.25;
  chunks.forEach(v=>v.g.visible=v.start>d-26&&v.start<d+57);markers.forEach(({g,gem,d:at,gateIndex:i})=>{g.visible=at>d-6&&at<d+50;gem.visible=i>=b.visit;gem.position.y=1.06+Math.sin(t*2+i)*.12;gem.rotation.x=-.53;gem.rotation.z=t*.8});
  cam.aspect=ratio;cam.fov=ratio<1?61:51;const k=ratio<1?Math.min(1.7,.72/ratio):1;
  cam.position.set(x*.82+center(d)*.18,6.95*k,7.52*k-d);cam.lookAt(x*.68+center(d+5)*.32,.15,-d-(ratio>1?3.17:3.7));cam.updateProjectionMatrix();renderer.render(scene,cam)
 }}
}
