import {group,blob,box,drum,rod,torus,thread,star,bloom,radial,flat,front,prism,
  red,blue,cream,brass,pink,leaf,ice,milk,ink,jade,oak,honey,sky,glow,
  hit,hues,side,sides,trio,cloth,cap,shell,boxGift,burst,ease,disc} from './kit.mjs';
import {flight} from '../../core/play.mjs';

function umbrella(root,c){
  const o=group(root,'拼色雨伞',[0,.29,0]);
  radial(10,(u,v,a,i)=>{
    blob(o,i%2?milk:c,[[u*.212,.24,v*.212],[.26,.09,.143],[0,-a,-.36]]);
  });
  rod(o,oak,[[0,-.3,0],[0,.45,0],.024]);blob(o,brass,[[0,.45,0],[.058,.069,.058]]);
  o.rotation.z=-.27;
}
function berry(root){
  blob(root,red,[[0,0,0],[.266,.296,.256]]);
  radial(5,(u,v,a)=>blob(root,leaf,[[.11*u,.242,.11*v],[.198,.042,.073],[0,-a,-.17]]));
  radial(8,(u,v)=>blob(root,cream,[[.255*u,0,.247*v],[.025,.035,.025]]));
}
function missile(o,id,c){
  if(id===1)return cloth(o,c,[0,0,0,.79]);
  if(id===39)return berry(o);
  if(id===42){
    torus(o,c,[[0,0,0],.166,.067]);
    return thread(o,milk,[[[0,0,0],[-.32,-.23,0],[-.57,-.14,0],[-.67,-.3,.03]],.051]);
  }
  radial(6,(u,v,a,i)=>blob(o,id===12?sky:i%2?milk:ice,[[u*.176,v*.086,0],[.154,.16,.13]]));
}
export function duel(root,id){
  const offers=sides.map((d,i)=>{
    const name=hit(root,i,[d*.56,.32,.79]);
    if(id===12)umbrella(name,hues[i]);else missile(name,id,hues[i]);
    return name;
  });
  const shot=group(root,'飞来一团');missile(shot,id,pink);
  const scatter=burst(root,id===12||id===24?ice:cream);
  return ({g,time,age,calm})=>{
    const last=g.last,flying=last?.answer!=null,u=ease(age/.74);
    shot.visible=flying&&u<1;
    if(flying){
      shot.position.set(side(last.seat)*(u*2.42-1.21),.84+u*(1-u)*4.62,.1+side(last.answer)*.55*u);
      shot.rotation.z=calm?0:u*6;
    }
    scatter(flying&&!calm?(age-.61)/.56:1,shot.position.toArray());
    offers.forEach((n,i)=>{n.rotation.z=calm?0:.137*Math.sin(time*2+i);n.visible=!g.done});
  };
}
function screen(node,id,i){
  const c=hues[i];
  if(id===4){
    for(let n=0;n<4;n++){
      const book=group(node,'小书',[0,.18+n*.217,0]);book.rotation.y=(n%2-.5)*.27;
      box(book,c,[[0,0,0],[.841,.206,.597],.056]);box(book,cream,[[.014,0,.061],[.812,.119,.531],.013]);
      box(book,brass,[[-.217,0,.313],[.106,.221,.024]]);
    }
  }else if(id===22)shell(node,c,[0,.06,0,.84]);
  else if(id===31)cap(node,c,[0,.04,0]).scale.setScalar(1.15);
  else{
    const jacket=id===15;
    box(node,c,[[0,.64,0],[.769,1.016,.157],.068]);
    if(jacket)blob(node,c,[[0,1.095,0],[.336,.337,.245]]);
    for(const d of sides){
      if(jacket)box(node,c,[[d*.359,.726,0],[.169,.627,.211],.065,[0,0,d*.247]]);
      else box(node,honey,[[d*.245,1.17,0],[.077,.216,.205],.017]);
    }
    bloom(node,milk,[0,.59,.101,.227]);
  }
}
export function hide(root,id){
  const covers=trio.map((d,i)=>{const g=hit(root,i,[d*.97,0,.97]);screen(g,id,i);return g});
  const prize=group(root,'找到啦');
  if(id===22)blob(prize,glow,[[0,0,0],[.227,.227,.227]]);
  else if(id===15)drum(prize,brass,[[0,0,0],.19,.19,.069,18,front]);
  else star(prize,brass,[[0,0,0],.275,5]);
  return ({g,age,time,calm})=>{
    const found=g.last?.answer;
    root.userData.hiddenSeat=g.phase==='guess'&&(id===47||id===4)?1-g.turn:null;
    covers.forEach((n,i)=>{
      const lift=found===i?1-ease((age-1)*1.4):0;
      n.rotation.z=calm?0:Math.sin(time*1.7+i)*.038;
      n.position.y=.02+lift*.68;n.scale.y=g.excluded.includes(i)?.22:1;
    });
    prize.visible=found!=null&&(age<1.49||g.done);
    if(prize.visible)prize.position.set((found-1)*.97,.437,1.246);
  };
}
function parcel(root,id,c){
  if(id===36)return boxGift(root,c,[0,0,0]);
  if(id===2){
    box(root,honey,[[0,0,0],[.497,.566,.136],.083]);box(root,cream,[[0,0,.065],[.439,.492,.04],.07]);
    blob(root,honey,[[0,.209,0],[.319,.161,.091]]);box(root,brass,[[0,0,.1],[.153,.148,.04],.028]);
  }else if(id===20){
    drum(root,honey,[[0,0,0],.437,.437,.057,32]);blob(root,cream,[[0,.057,0],[.246,.224,.249]]);
    drum(root,c,[[0,.087,0],.253,.253,.075,24]);bloom(root,milk,[0,.102,.246,.11]);
  }else if(id===21){
    blob(root,sky,[[0,0,0],[.339,.187,.117]]);
    prism(root,blue,[[[-.447,.166],[-.231,0],[-.447,-.161]],.05,[0,0,0]]);
    blob(root,ink,[[.216,.062,.093],[.04,.04,.04]]);
  }else{
    blob(root,c,[[0,0,0],[.43,.186,.201]]);blob(root,milk,[[0,-.084,.069],[.375,.117,.164]]);
    for(const d of sides)blob(root,ink,[[d*.129,.045,.181],[.023,.027,.019]]);
    prism(root,c,[[[-.17,.087],[0,.348],[.119,.109]],.06,[0,0,0]]);
    prism(root,c,[[[-.579,.224],[-.282,0],[-.579,-.211]],.046,[0,0,0]]);
  }
}
function fishing(root){
  disc(root,blue,[0,.054,.36,1.1]);
  const float=hit(root,0,[0,.41,.31]);
  blob(float,red,[[0,0,0],[.104,.182,.104]]);drum(float,cream,[[0,0,0],.107,.107,.1,14]);
  const rodSet=group(root,'鱼竿');rod(rodSet,oak,[[.83,.83,.171],[.14,1.76,.42],.034]);
  const line=rod(rodSet,cream,[[.14,1.76,.42],[.06,.451,.31],.009]);
  return (g,u)=>{
    rodSet.scale.x=side(g.turn);const depth=u>.42?.171:.408;
    float.position.y=depth+.039*Math.sin(u*24);line.scale.y=1.309+(.408-depth);
  };
}
export function catchSet(root,id){
  const line=id===21?fishing(root):null;
  const pair=sides.map((d,i)=>{const n=hit(root,i,[d*.482,.45,.87]);parcel(n,id,hues[i]);return n});
  const toss=hit(root,0);parcel(toss,id,id===46?blue:jade);
  const drops=burst(root,id===21?sky:brass);
  return ({g,age,time,calm})=>{
    const sent=g.phase==='flight',u=sent?Math.min(1,flight(g,time)):0,sign=side(g.turn);
    pair.forEach(n=>n.visible=!sent&&!g.done);
    toss.visible=sent||g.done||!!g.last?.hit&&age<.44;
    const x=sign*(Math.min(1,u*1.7)*2-1)*.96;
    toss.position.set(sent?x:sign*.92,sent?.916+3.78*u*(1-u):1.08,.48);
    toss.rotation.z=calm?0:Math.sin(u*7.1)*.31;
    if(line){
      line(g,u);toss.visible=!!g.last?.hit;toss.position.set(sign*.17,1.28,.5);
    }
    drops(g.last?.hit&&!calm?age/.74:1,toss.position.toArray());
  };
}
