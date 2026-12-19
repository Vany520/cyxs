import {seat,bell,leafPos,lightPos} from './duo.mjs';
export function setPieces(kit,sign){
 const {T,box,group,ball,hoop,light,shine,cyl,batch,glow,mesh,geo,PI}=kit;
 const ink=[0xffbf62,0x79e3ff],leather=0x793544,gold=0xf2b56c,paper=0xffe9bd;
 function library(root,n){
  box(root,0,-.81,0,10.66,1.48,9.74,leather,.14);box(root,0,-.37,0,10.6,.63,9.68,paper,.08);
  for(let i=0;i<4;i++)box(root,0,-.15-i*.14,4.845,10.3,.018,.02,0xc99563);
  box(root,0,-.075,0,10.63,.15,9.7,0x39515d,.055);box(root,0,-.035,0,10.35,.091,9.47,0x3c6468,.045);
  for(const d of [-1,1]){box(root,0,.028,d*4.59,10.25,.03,.04,light(gold));box(root,d*5.1,.028,0,.04,.03,9.21,light(gold))}
  for(let i=0;i<22;i++){
   const x=i*.86-9,h=1.85+Math.cos(i*1.98+n)*.95;
   if(x>-3&&x<3)continue;
   const g=group(root,x,0,-6.7);box(g,0,h*.5-.77,0,.79,h+1.6,1.61,[0xa54a44,0x2d6c6e,0x854469,0x354270][i%4],.055);
   for(let v of [.25,.49])box(g,0,h-v,.82,.65,.051,.06,gold);shine(g,0,h-.98,.84,.17,light(gold));batch(g)
  }
  const moon=group(root,0,1.9,-7);cyl(moon,0,0,0,2.63,2.63,.12,0x523753,48).rotation.x=PI/2;
  hoop(moon,0,0,.09,2.6,.09,light(gold),false);ball(moon,.95,.75,.16,.59,.59,.14,light(0xffda90));glow(moon,.95,.75,.24,3.1,0xffb96d);
  for(let i=0;i<22;i++){const a=i*.62,r=1.2+Math.cos(i*9)*.9;shine(moon,Math.sin(a)*r,Math.cos(a)*r,.2,.075,light(0xfbe0bc))}
  box(root,0,-.5,-6,19,.38,2,leather);batch(root)
 }
 function pages(root,g,s,marker){const a=g.lead,tone=ink[a];
  box(root,g.x+2.55,.06,0,.27,.1,6.5,0x172d47);box(root,g.x+2.55,.12,0,.056,.04,6.5,light(gold));
  const lamp=group(root,g.x+1.38,0,0);cyl(lamp,0,.15,0,.42,.56,.19,gold);cyl(lamp,0,.85,0,.064,.069,1.4,leather);cyl(lamp,0,1.68,0,.32,.74,.73,tone,12);ball(lamp,0,1.37,0,.42,.32,.42,light(0xfff3b6));glow(lamp,0,1.4,0,2.1,tone);
  const leaves=[];for(let j=0;j<2;j++){
   const [x,z]=leafPos(g,j),h=.25+.21*j,pin=j<s.gate.seq,live=s.gate.seq===j;
   if(!pin)marker(lightPos(g,j),a,String(j+1),'',live?1.06:.62);
   const leaf=group(root,x,h,z);box(leaf,0,-.123,0,2.85,.23,2.76,pin?paper:0x4f507e,.067);
   for(let n=-1;n<3;n++)box(leaf,0,.01,n*.34,1.8,.026,.03,pin?0xab7858:0x797bad);
   box(leaf,-1.23,.02,0,.073,.054,2.63,pin?leather:light(ink[1-a]));
   const lit=group(leaf);for(const d of [-1,1]){box(lit,0,.035,d*1.3,2.76,.043,.062,light(tone));box(lit,d*1.36,.035,0,.062,.045,2.63,light(tone))}
   if(pin)shine(leaf,.85,.068,-.8,.28,light(gold)).rotation.x=-PI/2;
   leaves.push({leaf,lit,pin});batch(leaf)
  }
  const beam=box(root,0,0,0,1,.042,.095,light(tone));const line=new T.Vector3(1,0,0),dir=new T.Vector3();
  return state=>{const k=state.gate,p=state.cats[a];lamp.position.z= Math.abs(p.x-g.x-2.55)<1.3?Math.min(3,Math.max(-3,p.z)):0;
   const active=k.glowUntil>=state.t;
   leaves.forEach(({leaf,lit,pin},j)=>{lit.visible=pin||j===k.seq&&active;leaf.position.y=.25+.21*j-(lit.visible?0:.98)});
   beam.visible=!k.fixed;if(!beam.visible)return;
   const [x,z]=leafPos(g,k.seq);dir.set(x-lamp.position.x,-1.2,z-lamp.position.z);beam.scale.x=dir.length();beam.position.copy(lamp.position).addScaledVector(dir,.5);beam.position.y=.85;beam.quaternion.setFromUnitVectors(line,dir.normalize());beam.visible=active
  }
 }
 function relay(root,g,s,marker){const k=s.gate,a=k.seq,b=1-a;
  const rocker=group(root,g.x,.11,0);box(rocker,0,0,0,5.14,.21,1.08,0x762547,.092);box(rocker,0,.11,0,5.07,.035,.98,gold);cyl(root,g.x,.08,0,.29,.29,1.44,0x252c5a).rotation.x=PI/2;
  for(const i of [0,1]){const p=seat(g,i);hoop(root,p[0],.41,0,1,.074,light(ink[i]));sign(root,p[0],.57,-.91,i===a?'↓':'↑',ink[i],.65)}
  for(const d of [-1,1]){
   const [x,z]=bell(g,b,d),chosen=d===k.choice;
   const top=group(root,x,3.57,z);top.visible=!k.choice;cyl(top,0,0,0,.24,.52,.6,chosen?light(0xfff3b0):ink[b]);hoop(top,0,-.29,0,.5,.052,light(0xffe290));ball(top,0,-.39,0,.119,.119,.119,light(ink[a]));cyl(top,0,1.29,0,.02,.02,2,gold);glow(top,0,0,0,chosen?2.6:1.2,ink[b]);
   for(let n=0;n<7;n++){const v=n*.897;ball(root,x+Math.cos(v)*.89,.045,z+Math.sin(v)*.89,.48,.19,.48,n%2?0xffbccc:0xffefe4)}
   hoop(root,x,.28,z,1.37,chosen?.102:.025,light(chosen?0x8affe4:ink[b]));if(chosen)sign(root,x+1.28,.75,z,'接',0x8affe4,.72)
  }
  return (state,t)=>{rocker.rotation.z=(a?1:-1)*(k.flight?-.098:.058)*Math.cos(t*.4)}
 }
 return {library,pages,relay}
}
