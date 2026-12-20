import {book,profile,personColor as ink,isHold} from './levels.mjs';
import {waypoints,places} from './places.mjs';
import {bookStage,relayStage,seat,bell,leafPos,lightPos} from './duo.mjs';
import {hasVariety,makeVariety} from './variety-view.js';
import {makeToss,tossFrame} from './toss-view.js';
import {setPieces} from './set-pieces.js';
import {makeLocations} from './landmarks.js';
import {floorHere,current,combination,stepsFor,blocks,needsBar,barAt} from './adventure.mjs';
export function journey(kit){
 const {T,root,group,mesh,geo,box,hoop,ball,cyl,light,shine,glow,canvasMap,add,batch,PI,tau,skyTex}=kit;
 let scene,mechanism,lastId=-1,gateId='',sets=[],stars=[],moving=[],spinners=[],sails=[],textures=[],signalObjects=[],followers=[],routeLayer,resetKey=-1;
 const special=setPieces(kit,sign);let updateSpecial=null;
 const locations=makeLocations(kit);let animated=[],terrain=[],landingBeacon=null;
 const tint=[0xb06a35,0x395ea7];const styleCache=new Map();
 function dispose(g){if(!g)return;g.removeFromParent();g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSprite)o.material.dispose()})}
 function sign(g,x,y,z,text,color=0xffecc6,size=.78){const code=text+'_'+color;
  if(!styleCache.has(code)){let map=canvasMap(128,128,c=>{c.fillStyle='#'+color.toString(16).padStart(6,'0');c.beginPath();c.arc(64,64,59,0,tau);c.fill();c.fillStyle='#231d3a';c.textAlign='center';c.textBaseline='middle';c.font='bold 77px sans-serif';c.fillText(text,64,67)});styleCache.set(code,new T.SpriteMaterial({map,transparent:true,depthWrite:false}))}
  const m=add(g,new T.Sprite(styleCache.get(code).clone()),x,y,z);m.scale.set(size,size,1);return m
 }
 function backdrop(id){if(textures[id])return textures[id];const tints=[['#131631','#5a3754','#15152d'],['#172e4c','#3d8c83','#142e45'],['#362553','#bc5865','#32203b'],['#131637','#634f96','#202143'],['#0b133a','#294389','#141235']][id];
 return textures[id]=canvasMap(1024,1024,(c,w,h)=>{const bg=c.createLinearGradient(0,0,0,h);tints.forEach((v,i)=>bg.addColorStop(i/2,v));c.fillStyle=bg;c.fillRect(0,0,w,h);let n=5221;const rnd=()=>((n=n*16807%2147483647)/2147483647);for(let i=0;i<230;i++){c.fillStyle=`rgba(255,240,193,${rnd()*.66})`;c.beginPath();c.arc(w*rnd(),h*rnd(),i%8===0?2.2:.94,0,tau);c.fill()}for(let i=0;i<24;i++){c.fillStyle='#d3e8ff0b';c.beginPath();c.ellipse(w*rnd(),h*rnd(),rnd()*120+60,12+rnd()*20,-.08,0,tau);c.fill()}})}
 function landscape(g,l,x,idx){const [dark,base,soft,accent,night,rim]=profile(l.index).colors;const y=0;
  box(g,0,-.65,0,10.54,1.13,9.56,dark,.21);box(g,0,-.48,0,10.65,.09,9.61,soft,.03);
  for(let i=0;i<10;i++){const z=-4.32+i*.96;box(g,0,-.144,z,10.56,.28,.945,(i+idx)%3?base:soft,.045);for(const a of [-4.99,4.99])cyl(g,a,.006,z,.049,.049,.024,dark,8)}
  for(let j=-2;j<=2;j++)shine(g,j*1.86,-.84,4.813,.135,light(accent));
  for(const a of [-4.74,4.74]){box(g,a,-2.82,3.71,.63,4.22,.84,night,.08);box(g,a,-1.55,3.71,.86,.13,1,accent,.04);box(g,a,.93,-4.93,.23,1.94,.23,dark,.04);ball(g,a,1.95,-4.93,.17,.22,.17,light(accent));glow(g,a,1.96,-4.93,1.07,accent,.52)}
  const back=group(g,0,0,-6.72);box(back,0,-.62,0,19,.44,1.64,night);
  const ch=l.ch;
  if(ch===0||ch===3){for(let j=-10;j<=10;j++){
   const xx=j*.87;if(ch===0){const h=1.45+(j*j+idx)%5*.38;box(back,xx,h/2-.41,0,.811,h,1.21,[0x733551,0x386774,0x724b50,0xaf5451,0x484267][(j+10+idx)%5]);box(back,xx,h*.56,.613,.68,.063,.04,accent)}
   else{const h=1.4+((j*j+idx*2)%7)*.46;box(back,xx,h/2-.41,0,.86,h,1.21,(j%2?night:dark));for(let row=0;row<h-.62;row+=.72)box(back,xx,row+.04,.626,.22,.32,.04,(row+j+idx)%3>0?light(accent):rim)}
  }}
  if(ch===1){for(let j=-7;j<=7;j++){let xx=j*1.25,h=1.6+(j*j+idx)%5*.45;box(back,xx,h/2-.4,0,.11,h,.1,0x335549);for(let side of [-1,1])ball(back,xx+.27*side,h*.47,0,.43,.19,.24,side===1?0x7dba66:0x3b855f).rotation.z=side*.52;for(let a=0;a<5;a++){const v=a*tau/5;ball(back,xx+.35*Math.sin(v),h+.35*Math.cos(v)-.41,.12,.25,.25,.15,[0xff9583,0xffd179,0xf0b5d3][(j+7+idx)%3])}ball(back,xx,h-.41,.27,.2,.2,.15,0xffd77a)}}
  if(ch===2){for(let j=-8;j<=8;j++){box(back,j,.46,0,.995,1.65,1.1,j%2?0xd16d69:0xf0bd79);ball(back,j,1.32,0,.49,.18,.52,light(j%2?0xf6aa92:0xffda94))}
   const wheel=group(g,0,3,-8.8);hoop(wheel,0,0,0,3.8,.124,0xdda373,false);hoop(wheel,0,0,0,3.5,.039,light(accent),false);for(let j=0;j<10;j++){let a=j*tau/10;box(wheel,Math.cos(a)*1.86,Math.sin(a)*1.86,0,3.78,.067,.05,0xfed49e).rotation.z=a;ball(wheel,Math.cos(a)*3.8,Math.sin(a)*3.8,0,.31,.31,.25,j%2?0x73cccc:0xf58a63)}batch(wheel);spinners.push(wheel)
  }
  if(ch===4){for(let j=-6;j<=6;j++){const xx=j*1.5,h=(j*j+idx)%5;ball(back,xx,h*.64-.32,0,1.19,.72,.9,j%2?0x394683:0x506fae);shine(back,xx,h*.66+1.15,.25,.18,light(accent))}ball(back,3.6,4.28,-1.3,1.97,1.97,1.97,0x907bc2);const h=hoop(back,3.6,4.28,-1.3,2.67,.12,light(0xffc690));h.rotation.x=1.53;h.rotation.z=.42;h.rotation.y=.42}
  if(ch!==2){for(let j=-7;j<=7;j++){const xx=1.28*j,y=4.36+Math.cos(j*.59+idx)*.71;ball(back,xx,y,.67,.079,.121,.079,light(accent));box(back,xx,y+.91,.645,.018,1.82,.018,dark);if(j%3===0)shine(back,xx,y-.39,.674,.26,light(accent))}}
  if(ch===0||ch===3){const w=group(g,0,4.6,-8);cyl(w,0,0,0,2.63,2.63,.14,light(ch?0x504c8d:0x575786),48).rotation.x=PI/2;hoop(w,0,0,.08,2.72,.165,soft,false);if(!ch){box(w,0,0,.23,5.18,.15,.2,dark);box(w,0,0,.23,.15,5.18,.2,dark);ball(w,1.14,1.19,.16,.57,.57,.11,light(0xffdf98))}else{box(w,0,.85,.22,.094,1.7,.12,accent);box(w,.5,0,.22,1.12,.12,.12,accent);for(let k=0;k<12;k++)ball(w,Math.cos(k*PI/6)*2.23,Math.sin(k*PI/6)*2.23,.21,.075,.075,.09,light(accent))}}
  if(ch===1||ch===4)for(const end of [-1,1]){cyl(g,end*5.14,1.53,-5.45,.05,.1,3.2,dark);ball(g,end*5.14,3.05,-5.45,.42,.55,.42,light(ch===1?0xffca77:0xffd4f2));glow(g,end*5.14,3.09,-5.45,2.25,0xffdfad)}
  batch(back);batch(g)
 }
 function build(l){dispose(scene);animated=[];terrain=waypoints(l.index);sets=[];stars=[];lastId=l.index;gateId='';scene=group(root);const accent=places[terrain[0]][4];
  for(let n=0;n<=l.stations.length;n++){const g=group(scene,n*19,0,0);if(l.index===6&&n<3)special.library(g,n);else locations.model(g,terrain[n%3],n,animated);sets.push(g)}
  for(const pt of l.motes){const g=group(scene,pt[0],pt[2],pt[1]);shine(g,0,0,0,.235,light(0xffed99));glow(g,0,0,0,.92,0xffc34b);stars.push(g)}
  const [x,z]=l.end;landingBeacon=hoop(scene,x,.08,z,2,.08,light(0xffd17c));hoop(scene,x,.079,z,1.76,.023,light(0xffebc4));shine(scene,x,.087,z,1.19,light(0xffe597)).rotation.x=-PI/2;for(let j=0;j<8;j++)shine(scene,x+Math.cos(j*PI/4)*1.9,.22,z+Math.sin(j*PI/4)*1.9,.14,light(accent));
 }
 function marker(pt,i,label,kind='',wide=1.04){const g=group(mechanism,pt[0],.032,pt[1]),color=ink[i]||0xffc6da;
  cyl(g,0,0,0,wide,wide,.054,tint[i]||0xb95275);hoop(g,0,.075,0,wide,.047,light(color));hoop(g,0,.072,0,wide*.78,.021,light(color));
  if(label)sign(g,0,.28,.15,label,color,.77);if(kind==='bell'||kind==='spring'){const y=kind==='spring'?4:2.36;cyl(g,0,y,0,.27,.49,.55,color);ball(g,0,y+.26,0,.275,.193,.275,color);hoop(g,0,y-.27,0,.48,.053,light(color));ball(g,0,y-.38,0,.105,.105,.105,light(color));cyl(g,0,y+2.42,0,.023,.023,4.27,color);glow(g,0,y,0,1.5,color,.35)}
  if(kind==='gem'){const obj=mesh(g,geo('crystal',()=>new T.OctahedronGeometry(.39)),light(color),0,.82,0);obj.scale.y=1.55;moving.push(obj);glow(g,0,.9,0,1.62,color)}
  if(kind==='dash'){hoop(g,0,1,0,.91,.074,light(color),false);sign(g,0,1,0,'»',color,.64)}
  return g
 }
 function populate(s){dispose(mechanism);mechanism=group(scene);moving=[];sails=[];followers=[];signalObjects=[];routeLayer=null;
  updateSpecial=null;const g=current(s);if(!g)return;const {type:t,lead:a,lane:z,x,sign:side}=g,b=1-a,k=s.gate;
  if(hasVariety(g)&&!k.fixed){updateSpecial=makeVariety(kit,mechanism,g,s,sign);return}
  if(g.route==='c'){updateSpecial=makeToss(kit,mechanism,g,sign);return}
  if(bookStage(g)){updateSpecial=special.pages(mechanism,g,s,marker);return}
  if(relayStage(g)&&!k.fixed){updateSpecial=special.relay(mechanism,g,s,marker);return}
  if(k.open){routeLayer=group(mechanism);const pieces=blocks(s);for(const [j,p] of pieces.entries()){
    const m=group(routeLayer,p.x,p.h,p.z),isBoat=g.route==='f',color=p.owner>=0?tint[p.owner]:isBoat?0xb05c3e:g.route==='b'?0xbe7086:profile(s.level).colors[4];
    box(m,0,-.18,0,p.w,.36,p.d,color,.105);for(const dir of [-1,1])box(m,0,.016,dir*(p.d/2-.125),p.w-.16,.036,.056,light(p.owner>=0?ink[p.owner]:0xffdb9c));
    if(isBoat){for(let n=-2;n<=2;n++)box(m,n*.64,.02,0,.614,.05,p.d*.85,0xe9ad6e,.021);box(m,0,.09,-1.62,3.33,.25,.18,0x7c4b47);cyl(m,.7,.74,-1.64,.035,.035,1.45,0xffdd95);box(m,1.01,1.26,-1.64,.6,.39,.07,0xf6806e)}
    if(needsBar(s,g)){const bar=group(m);m.userData.bar=bar;const high=s.trial?.89:.47;box(bar,0,high*.5,0,.23,high,p.d,0xe34548,.05);for(let n=-2;n<=2;n++)box(bar,0,high+.015,n*p.d*.19,.24,.03,.14,light(0xffdf95));for(const side of [-1,1])ball(bar,0,high,side*p.d*.5,.11,.11,.11,light(0xff5f45));batch(bar)}
    if(g.route==='b')for(const step of [-1,0,1])hoop(m,0,.045,step*.77,.23,.032,light(0xffddb9));
    if(!['f','b'].includes(g.route))for(let n=0;n<Math.max(1,Math.floor(p.w/1.36));n++)shine(m,-p.w*.5+(n+.5)*p.w/Math.max(1,Math.floor(p.w/1.36)),.053,0,.17,light(0xffecbd)).rotation.x=-PI/2;
    if(p.owner>=0){sign(m,-2.8,.31,0,p.owner?'月':'怡',ink[p.owner],.7);sign(m,2.8,.31,0,p.owner?'月':'怡',ink[p.owner],.7)}
    if(p.owner===-1&&!isBoat&&g.route!=='b')locations.crossing(m,terrain[s.stage%3],p,j);
    batch(m);sails.push(m)
  }}
  if(k.fixed)return;
  if('SR'.includes(t)){const p=g.pads[a],q=g.pads[b];for(let j=1;j<10;j++){const z=j/10;box(mechanism,p[0]*(1-z)+q[0]*z,.052,p[1]*(1-z)+q[1]*z,.14,.047,.18,light(j<5?ink[a]:ink[b])).rotation.y=.78}}
  if(isHold(g)){marker(g.anchor,a,a?'月':'怡');marker(g.far,b,b?'月':'怡');return}
  if(t==='W'){const j=k.seq;marker(stepsFor(g)[j],j%2,String(j+1));return}
  if(t==='E'){combination(g,k.seq).forEach((v,i)=>marker(v,i,i?'月':'怡'));return}
  if(t==='H'){marker(g.pairs[k.seq],2,'♥','',1.52);return}
  if(t==='C'){g.gems.forEach((pt,j)=>{if(!(k.mask&1<<j)){const mark=marker(pt,j%2,'','gem',.84);if(s.trial?.order)sign(mark,0,1.7,0,['日','月','星','雨'][j],ink[j%2],.78)}});return}
  if('NM'.includes(t)){g.digits.forEach((pt,i)=>marker(pt,b,String(i+1)));const letter=group(mechanism,x-2,1.18,0);box(letter,0,0,0,1.34,.86,.12,0xffe3bc,.058);for(let i of [-1,1])box(letter,i*.32,.07,.076,.73,.056,.04,0xba7268).rotation.z=i*.53;ball(letter,0,-.06,.13,.125,.125,.05,0xc5445b);return}
  if('GF'.includes(t)){if(k.seq!==1)marker(g.pads[k.seq?b:a],k.seq?b:a,k.seq?'◎':'火','gem');if(k.seq){const g0=group(mechanism);ball(g0,0,0,0,.19,.3,.19,light(0xffde79));glow(g0,0,0,0,1.9,0xffa03e);followers.push([g0,k.seq===1?a:b])}return}
  for(let i=0;i<2;i++){
   let kind=t==='J'||'TU'.includes(t)?'bell':t==='L'?'dash':'SR'.includes(t)&&i===b?'spring':'';
   const lit=!!(k.mask&1<<i);const gate=marker(g.pads[i],i,lit?'✓':i?'月':'怡',kind);
   if(lit||('TU'.includes(t)&&i===(g.lead+k.seq)%2)){glow(gate,0,.9,0,2.1,ink[i],.69)}
   if(t==='P'){const ring=hoop(gate,0,.14,0,.84,.05,light(0xfff2ba));signalObjects.push(ring)}
   if('SR'.includes(t)&&i===b)for(let j=0;j<3;j++)hoop(gate,0,.14+.17*j,0,.68,.04,light(ink[i]));
  }
 }
 function update(s,id,t,dt,quiet){if(s.level===1||s.sky){if(scene)scene.visible=false;if(!s.sky)root.background=skyTex;return}const l=book(s.level);if(lastId!==s.level)build(l);scene.visible=true;root.background=locations.sky(terrain[s.stage%3]);
  landingBeacon.material=light(s.trial?.finish.some(Boolean)?0x82ffe2:0xffd17c);
 const k=s.gate,key=[s.level,s.stage,k.open,k.fixed,k.seq,k.mask,!!k.swapped,!!k.flight,k.choice,!!s.trial,!!s.trial?.order].join('|');if(key!==gateId){populate(s);gateId=key}updateSpecial?.(s,quiet?0:t);
 sets.forEach((obj,i)=>obj.visible=Math.abs(i-s.stage)<=1);
 for(const v of animated){if(Math.abs(v.idx-s.stage)>1)continue;const live=v.idx<s.stage||v.idx===s.stage&&(k.open||s.trial?.charged);v.fn(v.obj,quiet?0:t,live)}
 stars.forEach((g,j)=>{const local=l.motes[j];g.visible=!(s.found&1<<j)&&Math.abs(local[0]-s.cats[id].x)<23;if(g.visible){g.position.y=local[2]+.11*Math.sin(t*3+j);g.rotation.z=t*.65+j}});
 const parts=blocks(s);sails.forEach((m,j)=>{const pt=parts[j];if(!pt)return;m.position.set(pt.x,pt.down?-.9:pt.h,pt.z);m.visible=!pt.down;if(m.userData.bar)m.userData.bar.position.x=barAt(s,current(s))-pt.x;m.rotation.z=k.crack[j]&&!quiet?Math.sin(s.t/4)*.031:0});
 moving.forEach(v=>v.rotation.y=t*2);followers.forEach(([v,i])=>{const p=s.cats[i];v.position.set(p.x+.58,p.y+1.33,p.z)});signalObjects.forEach(r=>r.scale.setScalar(.08+k.charge/98));
 }
 return {height:floorHere,update,tossFrame:s=>tossFrame(s,current(s)),tableFrame(s){const g=current(s);return hasVariety(g)&&!s.gate.fixed?g.x:null},maxX:s=>book(s.level).span+1.4,springZoom(s){const g=current(s);if(!g||!'SR'.includes(g.type))return 0;return Math.max(0,Math.min(1,(g.x+7.5-s.cats[1-g.lead].x)/4.4))}}
}
