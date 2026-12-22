import {box,blob,board,drum,torus,rod,star,thread,flat,radial,sides,brass,oak,ink,milk,jade,red,
  glow,ice,cocoa,honey,leaf,rose,bloom,mint} from './craft.js';

function border(g,{w,d},color){
  for(const q of sides){
    box(g,color,[[0,.022,(d*.5-.18)*q],[w-.36,.023,.045]]);
    box(g,color,[[(w*.5-.18)*q,.022,0],[.045,.023,d-.36]]);
  }
}
function slab(g,node,color){
  const {w,d}=node;box(g,color,[[0,-.288,0],[w,.564,d],.121]);
  box(g,brass,[[0,-.294,0],[w+.028,.068,d+.024],.033]);
}
function plank(g,node,style){
  const {w,d}=node,thick=style==='dock';
  for(let j=0;j<8;j++){
    const z=(j-3.5)*d/8;
    box(g,j%2?0xc17c52:0xd69059,[[0,-.133,z],[w,.265,d/8-.018],.039]);
    for(const s of sides)drum(g,oak,[[s*(w*.5-.294),0,z],.049,.049,.016,7]);
  }
  for(const q of sides){
    box(g,oak,[[(w*.5-.306)*q,-.445,0],[.473,.498,d+.061],.048]);
    for(const j of sides){
      const x=q*(w*.5-.278),z=j*(d*.5-.264);
      drum(g,oak,[[x,-.921,z],.228,.249,thick?2.61:2.063,12]);
      torus(g,brass,[[x,thick?.278:.032,z],.237,.042,flat]);
    }
  }
  if(thick)for(const j of sides)box(g,ink,[[j*.632,.02,0],[.104,.042,d]]);
}
function compass(g,node,style){
  const {w,d}=node,r=Math.min(w*.45,d*.446),clock=style==='clock',paper=style==='map';
  if(paper||clock){
    slab(g,node,paper?jade:cocoa);board(g,'paper',[w,d]);border(g,node,oak);
  }
  const copper=style==='copper';
  if(copper){slab(g,node,0x956042);border(g,node,brass)}
  const c=copper?brass:oak;
  for(const radius of [r,r*.866,r*.168])torus(g,c,[[0,.036,0],radius,.025,flat]);
  radial(clock?12:24,(x,z,a,j)=>{
    box(g,c,[[x*r*.927,.023,z*r*.927],[r*.107,.024,j%3?.05:.124],0,[0,-a,0]]);
  });
  if(clock){
    rod(g,ink,[[0,.03,0],[-r*.344,.03,-r*.671],.068]);rod(g,red,[[0,.03,0],[r*.498,.03,.033],.091]);
  }else star(g,c,[[0,.043,0],r*.718,8]).rotation.x=-1.571;
  if(paper){
    const parcel=[[-3.99,.084,1.41],[-1.784,.084,-1.129],[0,.084,.683],[2.642,.084,-.671],[4.05,.084,1.58]];
    thread(g,jade,[parcel,.052,24]);for(const p of parcel)torus(g,red,[p,.178,.043,flat]);
  }
}
function paper(g,node){
  const {w,d}=node;slab(g,node,jade);board(g,'paper',[w,d]);border(g,node,honey);
  for(let j=-3;j<=3;j++){
    box(g,0xe5c395,[[0,.014,j*.565],[w-1.086,.011,.018]]);
    if(j%2===0)box(g,0xd5ab76,[[-w*.5+.627,.016,j*.565],[.167,.013,.071]]);
  }
  for(const x of [-.074,.074])box(g,honey,[[x,.016,0],[.048,.022,d]]);
  drum(g,red,[[0,.043,1.661],.496,.535,.072,12]);star(g,brass,[[0,.116,1.661],.294,5]).rotation.x=-1.571;
}
function quilt(g,node,style){
  const c=style==='rug'?[0x873955,0x943951]:[0x58adad,0x5dbcb5];
  slab(g,node,c[0]);const {w,d}=node;
  for(let j=0;j<12;j++)for(let k=0;k<6;k++){
    box(g,c[(k+j)%2],[[(j-5.5)*w/12,.003,(k-2.5)*d/6],[w/12,.021,d/6]]);
  }
  border(g,node,milk);border(g,{w:w-.17,d:d-.17},honey);
  for(let j=-14;j<=14;j++){
    const x=j*w/30;box(g,milk,[[x,-.193,d*.5],[.157,.337,.093],.042,[.187,0,0]]);
  }
  bloom(g,style==='rug'?rose:milk,[0,.028,0,.655,-1.57]);
}
function glass(g,node,style){
  const {w,d}=node,soft=style==='moon',c=soft?0x8674af:0x438f9e;
  slab(g,node,soft?ink:jade);border(g,node,soft?brass:ice);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const x=(i-3.5)*(w-.47)/8,z=(j-1.5)*(d-.49)/4;
    box(g,(i+j)%3?c:soft?0x9683bf:0x59a7b2,[[x,.005,z],[(w-.58)/8,.035,(d-.583)/4]]);
  }
  const r=d*.33;
  torus(g,soft?glow:ice,[[0,.044,0],r,.036,flat]);
  if(soft)torus(g,glow,[[0,.063,0],r*.756,.092,[-1.571,0,.547],Math.PI*1.31]);
  else star(g,ice,[[0,.049,0],.772,6]).rotation.x=-1.571;
}
function lotus(g,{w,d}){
  box(g,leaf,[[0,-.224,0],[w,.424,d],.19]);
  for(const q of sides){
    blob(g,0x84bd61,[[q*w*.247,-.133,0],[w*.274,.157,d*.543],null,23]);
    radial(11,(x,z)=>rod(g,mint,[[q*w*.247,.031,0],[q*w*.247+x*w*.229,.031,z*d*.467],.022]));
    bloom(g,q>0?rose:milk,[q*w*.423,.07,-1.787,.51,-1.5]);
  }
}
function drumStage(g,node){
  const {w,d}=node;slab(g,node,red);border(g,node,brass);
  for(const q of sides){
    const x=q*w*.249,r=Math.min(w*.239,d*.47);
    drum(g,milk,[[x,.002,0],r,r,.042,32]);torus(g,brass,[[x,.038,0],r,.058,flat]);
    for(let j=0;j<7;j++){
      const offset=(j-3)*.642;rod(g,milk,[[x+offset,-.487,d/2],[x+offset+.316,-.084,d/2],.023]);
    }
    torus(g,honey,[[x,.037,0],r*.79,.029,flat]);
  }
}
export const surfaces={plank,dock:plank,clock:compass,copper:compass,map:compass,paper,rug:quilt,cloth:quilt,
  glass,moon:glass,lotus,drum:drumStage};
