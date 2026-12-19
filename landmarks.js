import {places,waypoints} from './places.mjs';
// Built directly from geometry so machinery, water, platforms and the actors share one camera.
export function makeLocations(kit){
 const {T,group,mesh,box,hoop,ball,cyl,light,shine,glow,canvasMap,add,batch,PI,tau,geo}=kit;
 const materials=new Map(),skies=new Map();
 const hex=x=>'#'+x.toString(16).padStart(6,'0');
 function map(kind,id){const k=kind+id;if(materials.has(k))return materials.get(k);let [,dark,base,soft,gold,night,rim]=places[id];
  const tex=canvasMap(768,512,(c,w,h)=>{c.fillStyle=hex(base);c.fillRect(0,0,w,h);let n=145+id;const rng=()=>((n=n*16807%2147483647)/2147483647);
   const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
   if(kind==='sea'){let f=c.createLinearGradient(0,0,w,h);f.addColorStop(0,hex(night));f.addColorStop(1,hex(rim));c.fillStyle=f;c.fillRect(0,0,w,h);for(let i=0;i<260;i++)rect(rng()*w,rng()*h,rng()*30+3,rng()*1.7+.6,'#bff7ff32');return}
   if([0,2,3,10].includes(id))for(let j=0;j<10;j++){const y=j*h/10;rect(0,y,w,50,j%3?'#0000000d':'#ffffff0a');rect(0,y,w,2,'#25182c68');rect(0,y+2,w,1,'#fff4d450');for(let a=0;a<90;a++)rect(w*rng(),y+3+46*rng(),rng()*56,1,'#39182c10')}
   if([1,6,8,9,11,13,14].includes(id))for(let i=0;i<6;i++)for(let j=0;j<4;j++){let x=128*i,y=128*j;rect(x,y,126,126,(i+j)%2?'#1e10261a':'#07324714');rect(x,y,126,2,'#20203c55');rect(x,y,2,126,'#20203c55');rect(x+4,y+4,120,1,'#ffffff30');for(let ix of [8,117])for(let iy of [8,117])rect(x+ix,y+iy,3,3,'#fff3c472')}
   if([4,5,7,12].includes(id)){for(let j=0;j<8;j++){c.strokeStyle=j%2?'#ffffff21':'#23132739';c.lineWidth=3;c.beginPath();c.ellipse(w/2,h/2,58+j*53,36+j*33,0,0,tau);c.stroke()}for(let j=0;j<16;j++){c.strokeStyle='#24133322';c.beginPath();c.moveTo(w/2,h/2);c.lineTo(w/2+w*Math.cos(j*PI/8),h/2+h*Math.sin(j*PI/8));c.stroke()}}
   for(let i=0;i<11000;i++)rect(rng()*w,rng()*h,1+rng()*1.8,1+rng()*1.8,rng()>.5?'#ffffff15':'#140e2416');
   c.lineWidth=3;c.strokeStyle=hex(gold)+'a0';c.strokeRect(13,12,w-26,h-24);c.strokeStyle='#fff7cb58';c.lineWidth=1;c.strokeRect(18,17,w-36,h-34);for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.save();c.translate(i?w-35:35,j?h-35:35);c.rotate(PI/4);rect(-8,-8,16,16,hex(gold));rect(-4,-4,8,8,hex(dark));c.restore()}
  });tex.anisotropy=2;const material=new T.MeshStandardMaterial({map:tex,roughness:.83});materials.set(k,material);return material
 }
 function sky(id){if(skies.has(id))return skies.get(id);const [,dark,base,soft,gold,night,rim]=places[id];const t=canvasMap(1100,760,(c,w,h)=>{let n=71+id;const rng=()=>((n=n*16807%2147483647)/2147483647);const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,hex(night));gr.addColorStop(.43,hex(rim));gr.addColorStop(.62,hex(dark));gr.addColorStop(1,hex(night));c.fillStyle=gr;c.fillRect(0,0,w,h);for(let i=0;i<320;i++){const x=rng()*w,y=rng()*h;c.fillStyle=hex(gold);c.globalAlpha=rng()*.7;c.beginPath();c.arc(x,y,rng()*1.8+.35,0,tau);c.fill()}
   for(let j=0;j<3;j++){c.globalAlpha=.24+j*.11;c.fillStyle=hex(night);c.beginPath();c.moveTo(0,h);for(let x=-70;x<w+90;x+=48)c.lineTo(x,h*(.46+j*.15)-rng()*125);c.lineTo(w,h);c.fill()}
   if(id>=12){for(let j=0;j<23;j++){c.globalAlpha=.05;c.lineWidth=6;c.strokeStyle=hex(gold);c.beginPath();c.moveTo(0,130+j*2);c.bezierCurveTo(240,j*10,730,380-j*10,1100,45+j*5);c.stroke()}}});skies.set(id,t);return t}
 const makeDisk=(g,x,y,z,r,c)=>{let obj=cyl(g,x,y,z,r,r,.18,c,40);obj.rotation.x=PI/2;return obj};
 function deck(g,id,base,soft,night,accent){
  box(g,0,-.46,0,10.58,.9,9.58,base,.16);box(g,0,-.12,0,10.65,.1,9.63,soft,.04);
  const face=mesh(g,geo('travel-deck',()=>new T.PlaneGeometry(10.54,9.52)),map('deck',id),0,.003,0);face.rotation.x=-PI/2;face.castShadow=false;
  if([0,1,6,8,10,11,14].includes(id)){
   box(g,0,-.91,0,10.2,.32,9.29,night,.07);for(let j=-2;j<=2;j++){box(g,j*1.93,-.49,4.797,1.34,.31,.09,night,.036);for(let a=-1;a<=1;a++)box(g,j*1.93+a*.31,-.48,4.861,.16,.089,.03,light(accent))}
   for(const side of [-1,1]){box(g,side*4.53,-1.92,.05,.5,2.72,8.1,night,.1);box(g,side*4.52,-1.24,0,.74,.43,8.4,soft,.08)}
  }else if([3,5,9,13].includes(id)){
   for(let j=-3;j<=3;j++){const h=1.26+Math.cos(j*1.55)*.46;const rock=cyl(g,j*1.34,-1.98,3.63,1.14,.33,h+.99,night,5);rock.rotation.y=j;rock.rotation.z=j*.12}cyl(g,0,-1.76,0,4.78,2.84,2.72,night,8);
  }else{for(let x of [-3.7,0,3.7]){ball(g,x,-1.2,2.45,1.25,.98,1.86,night);hoop(g,x,-1.36,2.45,1.08,.081,accent,false)}}
 }
 function gear(g,x,y,z,r,color,accent){const o=group(g,x,y,z);hoop(o,0,0,0,r*.85,r*.135,color,false);hoop(o,0,0,.024,r*.68,.046,accent,false);makeDisk(o,0,0,0,r*.25,color);makeDisk(o,0,0,.14,r*.14,accent);
  for(let i=0;i<14;i++){let a=i*PI/7;box(o,Math.cos(a)*r,Math.sin(a)*r,0,r*.25,r*.18,.26,color).rotation.z=a;if(i%2===0){box(o,r*.46*Math.cos(a),r*.46*Math.sin(a),0,r*.72,.13,.15,color).rotation.z=a;ball(o,r*.86*Math.cos(a),r*.86*Math.sin(a),r*.13,.055,.055,.055,light(accent))}}batch(o);return o}
 function building(g,x,z,h,c,cap,i){box(g,x,h/2-.7,z,1.75,h,1.7,c,.052);cyl(g,x,h-.15,z,.05,1.55,1.2,cap,4).rotation.y=.785;for(let j=0;j<3;j++)for(let d of [-.4,.4])box(g,x+d,h-1.33-j*.72,z+.87,.28,.4,.05,j%2===i?light(0xffd79c):0x433553)}
 function model(g,id,idx,animate){const [,dark,base,soft,gold,night,rim]=places[id],lit=light(gold);const addMotion=(obj,fn)=>animate.push({obj,fn,idx});
  deck(g,id,base,soft,night,gold);
  const back=group(g,0,-.96,-6.54);back.scale.set(.94,.74,.77);if([4,10].includes(id))back.position.y=-.26;if([9,14].includes(id))back.position.y=-1.51;
  if([2,4,9,10,12].includes(id)){const sea=mesh(g,geo('sea-slice',()=>new T.PlaneGeometry(19.015,48)),map('sea',id),0,-3.27,-1);sea.rotation.x=-PI/2;sea.castShadow=false;for(let k=0;k<7;k++)hoop(g,k*2.75-8,-3.19,3*Math.cos(k*4),.35+(k%3)*.28,.022,light(0x83bfcd))}
  if(id===0){
   box(back,0,.31,0,17,1.72,1.5,dark,.13);for(let i=0;i<16;i++){const x=i*.91-6.8;box(back,x,1.25,.14,.88,.26,1.7,0xffe9ba,.058);if(![1,4,8,11,14].includes(i))box(back,x+.48,1.46,-.18,.45,.26,1.14,night,.06)}
   for(let x of [-4,0,4]){const b=group(back,x,2.7,0);cyl(b,0,0,0,.35,.8,1.04,0xf3b65f);hoop(b,0,-.52,0,.8,.065,lit);ball(b,0,-.82,0,.22,.22,.22,0xe08232);cyl(b,0,1.22,0,.042,.042,1.75,gold);addMotion(b,(o,t,q)=>o.rotation.z=Math.sin(t*(q?5:1.4)+x)*(q?.35:.08))}
  }else if(id===1||id===8){
   for(let i=0;i<7;i++){const h=1.7+Math.sin(i*2)*1.16;box(back,i*2.44-7.4,h/2-.65,-2.4,2.25,h+3,2.15,dark);for(let k=0;k<2;k++)cyl(back,i*2.44-7.75+k*.7,h-.44,-2,.26,.35,2.42,soft);box(back,i*2.44-7.4,.68,-1.28,1.55,.15,.23,lit)}
   for(let j=-1;j<=1;j++){if(id===8&&!j)continue;const r=j?1.62:2.3;const wheel=gear(back,j*4.32,j?1.24:2.35,0,r,j?0xbd714e:0xc78b52,gold);addMotion(wheel,(o,t,q)=>o.rotation.z=(j?-1:1)*t*(q?.84:.19))}
   if(id===1){makeDisk(back,0,2.35,.34,1.51,0xefe0bb);for(let j=0;j<12;j++){let a=j*PI/6;box(back,1.33*Math.cos(a),2.35+1.33*Math.sin(a),.5,.18,.072,.07,dark).rotation.z=a}const hands=group(back,0,2.35,.6);box(hands,0,.55,0,.085,1.2,.05,dark);box(hands,.44,0,0,.91,.11,.06,dark);addMotion(hands,(o,t)=>o.rotation.z=-t*.32)}
   else{for(let side of [-1,1]){const piston=group(back,6.92*side,0,.46);cyl(piston,0,1,0,.29,.32,3.4,0xaabacb);cyl(piston,0,2.7,0,.66,.66,.46,0xd97137);hoop(piston,0,2.8,0,.66,.04,lit);addMotion(piston,(o,t,q)=>o.position.y=Math.sin(t*2.6+side)*.53+(q?1.2:0))}}
  }else if(id===2||id===11){
   for(let i=0;i<8;i++)building(back,i*2-7,-2.3,1.84+(i*3%7)*.43,i%2?dark:base,i%3?0xac5544:0x48728b,i%2);
   if(id===2){const boat=group(back,0,.16,1.18);box(boat,0,0,0,4.32,.79,1.19,0x923f38,.33);box(boat,0,.3,0,4.36,.13,1.25,gold);cyl(boat,0,1.98,0,.05,.08,3.55,dark);for(const side of [-1,1]){const wing=cyl(boat,.81*side,1.87,0,.08,1.08,2.51,side<0?0xffe3bb:0xff9d67,3);wing.scale.z=.14;wing.rotation.z=.34*side}addMotion(boat,(o,t)=>{o.position.x=Math.sin(t*.54)*2.86;o.rotation.z=.07*Math.cos(t*1.6)})}
   else for(let j=-1;j<=1;j++){const kite=group(back,j*3.2,2.9,1);box(kite,0,0,0,1.07,1.07,.084,j?0xff8863:0x95eee4).rotation.z=.785;for(let k=1;k<=5;k++)box(kite,.16*Math.sin(k),-.63-.25*k,0,.2,.2,.05,gold).rotation.z=.785;addMotion(kite,(o,t)=>{o.position.y=3.8+.56*Math.sin(t+j);o.rotation.z=.3*Math.cos(t+j)})}
  }else if(id===3||id===4||id===5){
   for(let j=0;j<13;j++){const x=j*1.34-8,h=1.2+Math.sin(j*2.7)*.8;ball(back,x,-.53,-.95,1.39,h,1.45,j%2?0x24575a:0x307663)}
   if(id===3){cyl(back,0,1,0,1.02,1.42,4.7,0xffe1ad,10);cyl(back,0,3.6,0,.03,1.58,1.48,0xb95243,10);const fan=group(back,0,2.72,1.66);for(let j=0;j<4;j++){const blade=group(fan);blade.rotation.z=j*PI/2;box(blade,0,1.58,0,.072,3.38,.13,0x794339);box(blade,.32,2.21,0,.6,2.07,.084,0xffe8c1);for(let n=0;n<4;n++)box(blade,.32,1.36+.54*n,.06,.64,.038,.04,0xb7744b)}ball(fan,0,0,.11,.33,.33,.21,0xe85548);addMotion(fan,(o,t,q)=>o.rotation.z=-t*(q?1.58:.42))}
   else if(id===4){for(let j=-3;j<=3;j++){let x=j*2.23;const lotus=group(back,x,.19,.4);cyl(lotus,0,0,0,1.45,1.27,.15,0x70aa68);for(let k=0;k<9;k++){const a=k*tau/9,m=ball(lotus,.46*Math.cos(a),.53,.46*Math.sin(a),.29,.72,.26,k%2?0xffb4b1:0xffdee1);m.rotation.z=-.8*Math.cos(a);m.rotation.x=.8*Math.sin(a)}ball(lotus,0,.83,0,.32,.29,.32,lit);glow(lotus,0,1,0,1.52,gold);batch(lotus);addMotion(lotus,(o,t,q)=>{o.position.y=.36*Math.cos(t*1.4+j)+(q?.95:.12);o.rotation.y=.36*t})}}
   else for(let i=0;i<6;i++){let m=group(back,i*2.74-6.75,0,i%2);const h=1.4+(i*3%4)*.68;cyl(m,0,h*.44,0,.25,.49,h,0xe4b7a6);ball(m,0,h,0,1.64,.9,1.56,i%2?0xe45972:0x9785d9);for(let j=0;j<7;j++){let a=j*tau/7;ball(m,1.23*Math.cos(a),h+.49,1.21*Math.sin(a),.19,.16,.19,lit)}batch(m);addMotion(m,(o,t,q)=>o.scale.y=1+(q?.11:.036)*Math.sin(t*2+i))}
  }else if(id===6){
   for(const side of [-1,1]){const rocket=group(back,side*3.85,0,0);rocket.scale.setScalar(.88);cyl(rocket,0,1.95,0,.72,.72,3.24,0xffe4bc);cyl(rocket,0,4.24,0,.05,.75,1.4,0xf05b4b);for(const k of [-1,1])box(rocket,k*.72,.74,0,.53,1.29,.29,0xd04a37).rotation.z=k*.39;makeDisk(rocket,0,2.47,.73,.38,0x325574);hoop(rocket,0,2.47,.85,.39,.061,gold,false);cyl(rocket,0,.2,0,.43,.65,.38,dark);const fire=cyl(rocket,0,-.76,0,.49,.01,1.55,light(0xffae54));glow(rocket,0,-.63,0,2.73,0xff7c34);addMotion(rocket,(o,t,q)=>{o.position.y=.16*Math.sin(2*t+side)+(q?2.65:.02);fire.scale.y=1+.19*Math.sin(t*20)})}
   for(let k=-2;k<=2;k++)box(back,k*.72,1.1,-.43,.28,4.2,.65,dark);
  }else if(id===7){
   const tent=group(back,0,0,-.4);for(let j=0;j<16;j++){const a=j*tau/16;const sector=mesh(tent,geo('tent-sector',()=>new T.CylinderGeometry(.17,3.5,2.85,4,1,true,0,tau/16)),j%2?0xf8cf8c:0xe55262,0,3.41,0);sector.rotation.y=a;const x=3.33*Math.sin(a),z=3.33*Math.cos(a);ball(tent,x,1.95,z,.71,.47,.48,j%2?0xffd59d:0xe65660);cyl(tent,x,.62,z,.07,.09,2.6,gold)}cyl(tent,0,4.98,0,.04,.05,1.6,gold);box(tent,.66,5.45,0,1.34,.53,.06,0xf46361);batch(tent);for(const side of [-1,1]){const balloon=group(back,side*5,0,0);ball(balloon,0,1.63,0,.77,1.05,.77,side>0?0x8ecadf:0xff964a);box(balloon,0,.11,0,.46,.41,.43,dark);cyl(balloon,0,.51,0,.032,.032,.74,gold);addMotion(balloon,(o,t)=>o.position.y=1.16+Math.sin(t+side))}
  }else if(id===9){
   for(let i=0;i<10;i++){const x=i*1.75-8,h=2.35+i*1.47%2;cyl(back,x,.51,-2,.1,1.38,h,0x527190,6);cyl(back,x,1.25,-2,.01,.94,h*.63,0xfff6dd,6)}
   for(let i=0;i<5;i++)cyl(back,0,.58+i*.81,0,.91-i*.086,1-i*.086,.83,i%2?0xc94541:0xf6e7cb,12);cyl(back,0,4.16,0,.93,.93,.22,night);cyl(back,0,4.72,0,.53,.53,.9,lit,12);cyl(back,0,5.43,0,.04,1.04,.68,0xbe4b45,10);const beacon=glow(back,0,4.74,1.1,4.23,gold);addMotion(beacon,(o,t,q)=>o.material.opacity=q?.88:.22+Math.sin(3*t)*.18)
  }else if(id===10){
   box(back,0,-.37,0,19,.4,2.3,night);for(let x=-8;x<=8;x++)box(back,x,-.1,0,.46,.14,2,soft);const train=group(back,0,0,0);for(let j=-1;j<=1;j++){const x=j*4.43;box(train,x,1.34,0,4.21,2.05,1.93,base,.23);box(train,x,2.42,0,4.32,.25,1.97,dark,.095);for(let k=-1;k<=1;k++)box(train,x+1.24*k,1.56,1.04,.91,.75,.12,lit,.06);for(let w of [-1,1])makeDisk(train,x+1.27*w,.34,1,.44,night)}batch(train);addMotion(train,(o,t,q)=>o.position.x=Math.sin(t*.34)*(q?5.5:1.4))
  }else if(id===12){const whale=group(back,0,2,-.24);ball(whale,0,0,0,3.55,1.53,1.61,0x497ba9);ball(whale,0,-.53,0,3.16,1.11,1.52,0xbadbe1);ball(whale,2.19,.09,1.26,.18,.18,.11,0x131632);ball(whale,2.24,.15,1.34,.051,.051,.051,lit);for(let side of [-1,1]){ball(whale,-3.6,.63,side*.78,1.29,.25,.74,0x5283be).rotation.z=-.56;ball(whale,.08,-.51,side*1.53,.58,.25,1.23,0x336597).rotation.z=.46}for(let j=0;j<8;j++)shine(whale,Math.sin(2*j)*1.15,1.53+j*.27,0,.13,lit);addMotion(whale,(o,t,q)=>{o.position.y=2.13+.56*Math.sin(t)+(q?.84:0);o.position.x=Math.sin(t*.48)*2.72;o.rotation.z=Math.cos(t)*.099})
  }else if(id===13){ball(back,0,2,-.73,2.26,2.26,2.26,0xab98d0);const belt=group(back,0,2,-.73);for(let k=0;k<22;k++){const a=k*tau/22;const rock=mesh(belt,geo('meteor',()=>new T.DodecahedronGeometry(.47)),k%3?0x7f7198:0xeac2af,4.47*Math.cos(a),.42*Math.sin(a*3),3.9*Math.sin(a));rock.rotation.x=k;rock.scale.setScalar(.55+.42*Math.cos(k*3))}hoop(belt,0,0,0,4.2,.036,lit);batch(belt);addMotion(belt,(o,t)=>{o.rotation.z=.29;o.rotation.y=.37*t})
  }else{const scope=group(back,0,2,0);cyl(back,0,.06,0,.95,1.61,2.83,dark);ball(scope,0,0,0,1.87,1.59,1.87,base);for(let j=0;j<3;j++){const h=hoop(scope,0,0,0,2.32+j*.43,.075,j===2?lit:soft,false);h.rotation.y=.9*j;h.rotation.z=.28}cyl(scope,0,1.5,0,.54,.81,3.91,soft).rotation.z=-.88;ball(scope,1.47,2.76,.04,.49,.49,.37,lit);addMotion(scope,(o,t,q)=>{o.rotation.y=q?t:.42*Math.sin(t*.8)})}
  batch(back);batch(g)
 }
 function crossing(m,id,p,j){
  const [,dark,base,soft,gold,night]=places[id],w=p.w,d=p.d;
  if(id===0){for(let j=0;j<Math.max(1,Math.floor(w));j++){const dx=w/Math.max(1,Math.floor(w));box(m,-w*.5+dx*(j+.5),.004,0,dx-.05,.038,d*.77,0xffedbc,.016);if(j%3!==1)box(m,-w*.5+dx*(j+1),.025,-d*.18,.19,.06,d*.32,dark)}}
  else if(id===1||id===8){const r=Math.min(w,d)*.48;for(let q=0;q<8;q++){const a=q*PI/4;box(m,r*Math.cos(a),-.16,r*Math.sin(a),.38,.2,.24,soft).rotation.y=-a}hoop(m,0,.024,0,r*.71,.033,light(gold));cyl(m,0,.023,0,.15,.15,.052,soft,8);for(let i=0;i<4;i++)box(m,0,.013,0,r*1.5,.035,.083,soft).rotation.y=i*PI/4}
  else if([3,4,5].includes(id)){for(let side of [-1,1]){const leaf=ball(m,side*w*.2,-.169,0,w*.34,.21,d*.5,id===5?0xcc7582:0x609e63);leaf.rotation.y=side*.14;for(let v of [-1,1])box(m,side*w*.16,.04,v*d*.14,w*.22,.032,.044,0xb3d580).rotation.y=side*v*.48}ball(m,0,.15,-d*.41,.17,.12,.17,light(0xffd399))}
  else if(id===10||id===6){for(let side of [-1,1]){box(m,0,-.56,side*d*.46,w*.9,.61,.16,base,.05);for(let v of [-1,0,1])box(m,w*.29*v,-.54,side*d*.51,w*.21,.28,.04,light(gold));if(id===6){const jet=cyl(m,side*w*.32,-.6,0,.24,.045,.54,light(0xfbb06e));jet.rotation.z=.03}}}
  else if(id===12||id===13||id===14){ball(m,0,-.37,0,w*.51,.39,d*.52,base);const rim=hoop(m,0,-.33,0,1,.04,light(gold));rim.scale.set(w*.56,d*.61,1);if(id===12)for(const side of [-1,1])ball(m,-w*.41,-.36,side*d*.48,.45,.13,.39,soft).rotation.z=-.3}
  else if(id===2||id===9){for(let j=0;j<3;j++)box(m,(j-1)*w*.29,-.23,0,w*.24,.45,d*1.04,id===9?0xb7e1f9:0xd29558,.08)}
  else if(id===7){for(let j=0;j<5;j++)box(m,0,-.19,d*(j-2)*.2,w*.97,.406,d*.185,j%2?0xffc785:0xc44751,.035)}
  else for(let side of [-1,1])box(m,0,-.14,side*d*.47,w,.21,.28,0xffb277).rotation.z=.05*side
 }
 return {model,sky,crossing}
}
