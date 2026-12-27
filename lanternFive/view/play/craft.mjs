import {blob,box,brass,bloom,blue,button,cream,disc,drum,ease,flag,flat,front,glow,grape,group,hit,honey,
  ink,jade,leaf,milk,oak,pink,prism,red,rod,side,sides,sky,star,thread,torus} from './kit.mjs';

function garden(g,k,pick){
  const x=(k-1.5)*.319,h=.61+(k%2)*.336;
  drum(g,oak,[[x,.16,0],.214,.163,.162,12]);rod(g,leaf,[[x,.14,0],[x,h,0],.031]);
  blob(g,leaf,[[x+.103,h*.71,0],[.054,.167,.081],[0,0,-.692]]);
  bloom(g,pick?brass:grape,[x,h,.04,.217]);
  torus(g,sky,[[x,.46,0],.249,.016,flat]);
}
function castle(g,k,pick){
  const x=[-.432,.432,0,0][k],y=[.387,.387,.463,.976][k],c=pick?cream:honey;
  if(k===3)return flag(g,pick?red:blue,[0,1.089,0]);
  if(pick)box(g,c,[[x,y,0],[.471,y*1.813,.49],.034]);
  else drum(g,c,[[x,y,0],.217,.264,y*1.813,14]);
  drum(g,pick?red:sky,[[x,y*1.93,0],.026,.308,.362,8]);
  box(g,oak,[[x,y,.239],[.102,.202,.048],.031]);
}
function house(g,k,pick){
  const c=pick?blue:red;
  if(k===0)return box(g,pick?sky:cream,[[0,.45,0],[1.2,.718,.792],.045]);
  if(k===1)return prism(g,c,[[[-.754,0],[0,.545],[.754,0]],.908,[0,.797,-.459]]);
  if(k===2){
    for(const d of sides)box(g,c,[[d*.33,.561,.408],[.239,.247,.042],.022]);
    box(g,oak,[[0,.296,.407],[.257,.422,.05],.022]);
  }else flag(g,c,[.12,1.209,0]);
}
function tent(g,k,pick){
  if(k===0)return box(g,pick?ink:leaf,[[0,.119,0],[1.58,.086,1.047],.038]);
  if(k===3)return star(g,pick?glow:brass,[[0,1.225,.52],.184,5]);
  const d=k===1?-1:1,c=pick?red:jade;
  box(g,c,[[d*.34,.694,0],[.078,1.34,1.078],.034,[0,0,d*.54]]);
  for(let i=0;i<3;i++)box(g,cream,[[d*.346,.706,-.387+i*.382],[.099,1.32,.091],.03,[0,0,d*.54]]);
  if(!pick)for(const n of [-1,1])box(g,cream,[[d*(.346+n*.165),.706-n*.276,0],[.109,.064,1.079],.017,[0,0,d*.54]]);
}
export function build(root,id){
  const part={6:house,17:garden,25:castle,41:tent}[id];
  const base=group(root,'共作',[0,.085,.15]);disc(base,id===25?honey:jade,[0,.004,0,.87]);
  const pieces=Array.from({length:4},(_,i)=>[0,1].map(n=>{
    const p=group(base,'零件');part(p,i,n);return p;
  }));
  const samples=sides.map((d,i)=>{
    const n=hit(root,i,[d*.971,.128,.849]);disc(n,i?sky:honey,[0,0,0,.333]);
    const bit=group(n,'样件');part(bit,id===41?i+1:0,i);bit.scale.setScalar(.48);return n;
  });
  return ({g,age,calm})=>{
    pieces.forEach((pair,k)=>pair.forEach((p,i)=>{
      p.visible=g.style[k]?.slot===i;p.position.y=k===g.score-1&&!calm?.519*(1-ease(age/.511)):0;
    }));
    samples.forEach(n=>n.visible=!g.done);
  };
}
function hat(h,pick,c){
  if(!pick){
    drum(h,c,[[0,.313,0],.044,.435,.628,18]);blob(h,cream,[[0,.667,0],[.127,.125,.119]]);
  }else{
    blob(h,c,[[0,.124,0],[.424,.329,.388]]);blob(h,milk,[[0,.487,0],[.154,.155,.145]]);
  }
  torus(h,milk,[[0,.066,0],.393,.073,flat]);star(h,brass,[[0,.167,.382],.094,5]);
}
function feathers(h,pick,c){
  torus(h,brass,[[0,.011,0],.386,.045,flat]);
  for(let i=-2;i<=2;i++)blob(h,c,[[i*.133,.167,.215],[.097,pick?.33:.215,.051],[0,0,-i*.264]]);
  star(h,pink,[[0,.087,.397],.129,5]);
}
function glasses(h,pick,c){
  for(const d of sides){
    const at=[d*.147,0,0];
    if(pick)star(h,c,[at,.147,5]);else torus(h,c,[at,.123,.029]);
    rod(h,c,[[d*.246,0,0],[d*.373,.02,-.351],.019]);
  }
  rod(h,c,[[-.041,.02,0],[.041,.02,0],.02]);
}
function sweets(g,pick,c,id){
  if(id===8){
    if(pick)torus(g,c,[[0,0,0],.206,.085,[0,0,.69],4.35]);
    else star(g,c,[[0,0,0],.248,5]);
  }else{
    rod(g,honey,[[0,-.52,0],[0,.06,0],.031]);
    for(let i=0;i<4;i++)blob(g,i%2?c:milk,[[0,i*.111,0],[.269-i*.039,.187,.167],[0,0,pick?.451:0]]);
  }
}
const colors={8:[oak,cream],16:[brass,sky],26:[blue,milk],33:[pink,0x61d5b0],44:[brass,ink]};
export function style(root,id){
  const parts=[0,1].map(seat=>[0,1,2,3].map(n=>{
    const p=group(root,'配饰'),slot=n%2,c=colors[id][Math.floor(n/2)];
    if(id===8||id===33)sweets(p,slot,c,id);else ({16:hat,26:feathers,44:glasses})[id](p,slot,c);
    return p;
  }));
  const selectors=sides.map((d,i)=>{
    const n=hit(root,i,[d*.418,.374,.876]);disc(n,ink,[0,-.219,0,.327]);
    return blob(n,colors[id][i],[[0,.057,0],[.21,.23,.21]]);
  });
  return ({g})=>{
    selectors.forEach(n=>n.parent.visible=!g.done);
    for(const [seat,list] of parts.entries()){
      const selected=g.style.filter(item=>item.seat===seat),tone=selected[1]?.slot||0;
      list.forEach((node,n)=>node.visible=selected[0]?.slot+tone*2===n);
      const active=list[selected[0]?.slot+tone*2];if(!active)continue;
      const x=side(seat)*1.36;
      if(id===44)active.position.set(x,1.439,.402);
      else if(id===8||id===33)active.position.set(x-side(seat)*.21,1.069,.53);
      else active.position.set(x,seat?1.819:1.75,0);
    }
  };
}
