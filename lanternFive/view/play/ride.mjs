import {blob,box,brass,bloom,blue,button,cream,disc,drum,ease,flat,glow,group,hit,honey,ink,jade,lantern,
  leaf,milk,oak,pink,prism,red,rod,side,sides,sky,star,thread,torus} from './kit.mjs';
import {pony} from '../../levels/midway.mjs';

function payload(g,id,c){
  if(id===5){
    blob(g,c,[[0,.236,0],[.179,.221,.17]]);torus(g,honey,[[0,.41,0],.086,.026,flat]);
    star(g,cream,[[0,.228,.175],.113,5]);
  }else if(id===18){
    drum(g,c,[[0,.219,0],.162,.16,.28,14]);
    for(const d of sides)drum(g,oak,[[0,.22+d*.141,0],.194,.194,.06,16]);
  }else if(id===27){
    for(let n=0;n<4;n++)drum(g,n%2?brass:cream,[[0,.078+.078*n,0],.185,.182,.064,16]);
  }else if(id===35){
    rod(g,honey,[[-.094,0,0],[.159,.511,0],.022]);blob(g,c,[[0,.288,0],[.134,.287,.064],[0,0,-.48]]);
  }else{
    for(let n=0;n<3;n++)box(g,n%2?cream:c,[[0,.11+n*.121,0],[.356,.128,.27],.061]);
  }
}
export function balance(root,id){
  const seesaw=group(root,'平衡杆',[0,.713,.642]);
  drum(root,oak,[[0,.346,.642],.071,.284,.691,8]);
  box(seesaw,jade,[[0,0,0],[2.147,.119,.226],.041]);
  const stack=sides.map((d,i)=>{
    const tray=group(seesaw,'托盘',[d*.764,.037,0]);disc(tray,brass,[0,0,0,.367]);
    return [0,1].map(k=>{
      const h=group(tray,'配重',[(k-.5)*.336,.059,0]);payload(h,id,i?blue:red);return h;
    });
  });
  if(id===18||id===35){
    const kite=group(seesaw,'双翼',[0,.548,0]);
    for(const d of sides)prism(kite,d<0?red:cream,[[[0,.372],[d*.417,.099],[0,-.396]],.033,[0,0,0]]);
  }
  const controls=sides.map((d,i)=>button(root,i,[d*.421,.137,1.328]));
  let tilt=0;
  return ({g,age,calm})=>{
    tilt=calm?g.tilt:tilt+(g.tilt-tilt)*.22;seesaw.rotation.z=tilt*.21;
    stack.forEach((tray,i)=>tray.forEach((item,k)=>{
      const last=g.style.findLast(v=>v.seat===i);item.visible=!!last&&last.slot>=k;
    }));
    controls.forEach((n,i)=>{n.visible=!g.done;n.position.y=g.last?.slot===i&&age<.22?.092:.137});
  };
}
export function progress(g,now,calm){
  if(!g.last||calm)return g.score/g.goal;
  const delta=g.score-(g.last.before??0);
  return (g.score-delta*(1-ease((now-g.last.at)/.964)))/g.goal;
}
function carpet(g){
  box(g,red,[[0,.056,0],[3.99,.105,1.571],.05]);
  box(g,brass,[[0,.115,0],[3.628,.029,1.312],.012]);
  box(g,ink,[[0,.126,0],[3.498,.037,1.189],.011]);
  for(let i=-3;i<=3;i++){
    star(g,brass,[[i*.47,.15,0],.169,5]).rotation.x=-Math.PI/2;
    for(const d of sides)rod(g,honey,[[d*1.956,.056,i*.188],[d*2.167,-.063,i*.188],.032]);
  }
}
function boat(g,id){
  const pad=id===13,c=pad?leaf:oak;
  blob(g,c,[[0,.093,0],[2.191,.198,.81]]);
  for(const d of sides){
    if(pad)bloom(g,d<0?pink:milk,[d*1.761,.263,.396,.329,-.62]);
    else{
      const lamp=group(g,'船灯',[d*1.79,.22,0]);lantern(lamp,[0,0,0]);
      thread(g,honey,[[[-2.217,.624,d*.19],[-1.047,.214,d*.604],[1.047,.214,d*.604],[2.217,.624,d*.19]],.072]);
    }
  }
}
function rideCar(root,id,i){
  const g=hit(root,i,[side(i)*1.36,0,0]);
  if(id===32){
    const horse=pony(g,[0,0,0,.862,i?jade:pink]);
    horse.rotation.y=i?Math.PI+.3:-.3;
    rod(g,brass,[[0,-.26,-.27],[0,2.72,-.27],.037]);
  }else if(id===50){
    carpetSeat(g);lantern(g,[0,.165,.415]);
    torus(g,brass,[[0,.591,0],.714,.041]);
  }else if(id===40)star(g,glow,[[0,0,0],.123,5]);
  return g;
}
function carpetSeat(g){disc(g,red,[0,.118,0,.692]);disc(g,brass,[0,.19,0,.618])}
export function ride(root,id){
  const stage=group(root,'兜风'),cars=[0,1].map(i=>rideCar(stage,id,i));
  if(id===10)carpet(stage);
  if(id===13||id===30)boat(stage,id);
  if(id===32)disc(root,jade,[0,.06,0,2.13]);
  const levers=sides.map((d,i)=>button(root,i,[d*.387,.149,1.103]));
  return ({g,time,calm,spot})=>{
    const t=progress(g,time,calm),a=t*Math.PI*2;
    levers.forEach(n=>n.visible=!g.done);
    const height={10:1.83,50:2.142,32:.32}[id]??.119;
    stage.position.y=height*t+(calm?0:Math.sin(time*2)*.042);
    stage.position.x=Math.sin(a)*.44;
    const lifts=cars.map((car,i)=>{
      const bounce=id===32?.414+.196*Math.sin(a*3+i*Math.PI):0;
      car.position.y=bounce;
      return bounce+(id===32?.328:.218)+stage.position.y;
    });
    if(id===40){
      const wheel=Math.PI*t,x=2.157*Math.sin(wheel),y=2.696-2.157*Math.cos(wheel);
      stage.position.set(x-spot.x,y+1.949,-2.384-spot.z);
      levers.forEach((n,i)=>n.position.set(x-spot.x+side(i)*.44,y+.08,-1.541-spot.z));
      return {focus:[x,y+.88,-2.384]};
    }
    return {focus:[spot.x+stage.position.x,1.052+stage.position.y,spot.z],
      poses:lifts.map((y,i)=>({x:spot.x+stage.position.x+side(i)*1.36,y,z:spot.z,face:-side(i)*.178,motion:id===32?'Paddle':'Idle'}))};
  };
}
