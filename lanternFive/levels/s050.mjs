import {T,blob,box,brass,drum,front,honey,oak,prism,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {cobalt,lagoon,linen,pole,poppy,tile,trunk} from './linen.mjs';
import {harborLamp,steps} from './marina.mjs';
import {rotation,transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

const heights=[.694,.686,.798,.318];
const curves=[
  [[-4.349,.694,-1.843],[-2.21,.69,-2.72],[0,.686,-3.028]],
  [[0,.686,-3.028],[1.993,.771,-2.139],[1.56,.644,-.609],[-1.372,.592,.751],[-3.906,.798,1.841]]
];
function crate(g){
  bench(g,[2.686,.667,1.829,cobalt]);
  const handleBox=handle(g,'seal push',[0,heights[0],0]);
  const pack=trunk(handleBox,[0,0,0,1.034]);
  const light=handle(g,'insert',[-.957,.694,.226]);harborLamp(light,[0,0,0,.913]);
  const cloth=handle(g,'line',[.928,.779,.394]);
  for(let j=0;j<3;j++)box(cloth,j%2?linen:lagoon,[[0,j*.094,0],[.689,.118,.849],.052]);
  const back=wheel(g,'back',[.142,.534,.954,.324,poppy]);
  return (s,u)=>{
    handleBox.visible=u<=.002;light.visible=!s.lamp;light.position.set(s.lined?-1.123:-.974,s.lined?1.283:.701,.264);
    pack.lid.rotation.x=s.sealed?0:-1.681;pack.bundle.visible=s.lined;pack.lamp.visible=s.lamp;
    cloth.visible=!s.lined;back.visible=s.pos>0;
  };
}
function mount(g){
  drum(g,cobalt,[[0,.273,0],1.446,1.579,.538,24]);
  const table=handle(g,'turn send',[0,.556,0]);
  drum(table,honey,[[0,0,0],1.412,1.432,.204,24]);
  for(const d of sides)rod(table,brass,[[-1.38,.172,d*.419],[1.38,.172,d*.419],.042]);
  const brake=handle(g,'park',[0,.398,1.426]);
  box(brake,poppy,[[0,0,0],[.686,.173,.436],.054]);
  const crank=wheel(g,'turn',[-1.116,.879,.853,.354,green]);
  const toe=handle(g,'hold',[1.191,.717,.764]);
  rod(toe,green,[[0,-.357,0],[0,.537,0],.111]);blob(toe,lemon,[[0,.538,0],[.218,.203,.195]]);
  const turn=rotation(.473);
  return (s,f)=>{
    table.rotation.y=turn(s.turn*Math.PI*2/3,f);crank.rotation.z=s.turn*.873;
    toe.rotation.z=s.held?.613:-.163;brake.position.y=s.brake?.236:.487;
  };
}
const lemon=0xffc246;
function ramp(g){
  for(const d of sides)pole(g,[.939*d,-.411,1.736]);
  const catches=handle(g,'seat',[0,.166,.913]);
  box(catches,cobalt,[[0,0,0],[1.826,.242,.623],.071]);
  for(const d of sides){
    box(catches,brass,[[.683*d,.127,0],[.336,.165,.549],.061]);
    box(catches,navy,[[.683*d,.215,0],[.194,.026,.417],.012]);
  }
  const plank=handle(g,'unfold seat',[0,1.262,-.583]);
  steps(plank,[0,0,0,1.693,6]);
  const joint=handle(plank,'seat',[0,.094,1.57]);
  for(const d of sides)torus(joint,brass,[[d*.601,0,0],.171,.054]);
  const flap=transfer(.463);
  return (s,f)=>{plank.rotation.x=flap([-1.319,-.197,.585][s.ramp],f);catches.position.y=s.ramp===2?.11:.166};
}
function eaves(g){
  const plate=handle(g,'lower',[0,.651,0]);
  box(plate,cobalt,[[0,0,0],[2.271,.21,1.521],.096]);
  for(const d of sides)box(plate,brass,[[.994*d,.044,0],[.159,.296,1.641],.058]);
  const ladder=handle(g,'descend',[0,.121,.766]);
  const stairs=steps(ladder,[0,0,0,2.384,11]);
  for(const d of sides){
    rod(stairs,oak,[[d*1.182,.262,0],[d*1.182,.294,3.201],.081]);
    for(const z of [.121,1.578,3.112]){
      rod(stairs,cobalt,[[d*1.182,.283,z],[d*1.182,.608,z],.055]);
      blob(stairs,brass,[[d*1.182,.627,z],[.092,.092,.092]]);
    }
  }
  return (s,u)=>{
    const t=Math.max(0,u-2);plate.position.y=.651-.479*t;
    ladder.visible=s.ladder;ladder.rotation.x=-1.287*(1-t);stairs.scale.z=.612+.388*t;
  };
}
function trestle(g,guide,[start,end,count]){
  const track=moving(g,'双轨');
  const sleepers=Array.from({length:count+1},(_,i)=>{
    const t=start+(end-start)*i/count,{x,y,z}=guide.getPointAt(t),axis=guide.getTangentAt(t);
    const onTable=Math.hypot(x,z+3.028)<1.42||Math.hypot(x+4.349,z+1.843)<1.33;
    const angle=Math.atan2(-axis.z,axis.x);
    if(!onTable)box(track,honey,[[x,y-.157,z],[.216,.12,1.113],.026,[0,angle,0]]);
    if(!onTable&&i%4===2)box(track,oak,[[x,(y-.206)/2,z],[.193,y-.206,.733],.026,[0,angle,0]]);
    return {x,y,z,axis,onTable};
  });
  for(const d of [-1,0,1]){
    const line=sleepers.map(({x,y,z,axis,onTable})=>[x-d*.4*axis.z,y-(d&&!onTable?.07:.146),z+d*.4*axis.x]);
    thread(track,d===0?oak:d<0?navy:brass,[line,d?.054:.079,count*2]);
  }
  return track;
}
function route(g){
  const guides=curves.map(points=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))));
  const path=moving(g,'从第五片瓦延伸过来的轨道');
  trestle(path,guides[0],[0,1,14]);
  const bend=trestle(path,guides[1],[0,.85,26]),end=trestle(path,guides[1],[.85,1,5]);
  const group=trunk(g,[0,0,0,1.034],true).trunk;
  const turn=rotation(.499),extend=transfer(.612);
  return (s,f,u)=>{
    const angle=turn(s.turn*Math.PI*2/3,f),lift=extend(s.ramp/2,f);
    // 两席操作紧邻时，托轨必须在箱子出发之前就位。
    const rise=s.pos>=2?1:lift;
    group.visible=u>.002;bend.visible=end.visible=rise>0;
    // 归程的最后几帧依然是同一只可推动的箱子。
    group.userData.site=s.pos===0?'box':s.pos===1?'bend':'eaves';
    group.userData.action=s.pos===0&&f.key==='box'?'push':undefined;
    end.position.y=bend.position.y=-.806*(1-rise);
    end.position.y-=.48*Math.max(0,u-2);
    if(u<2)group.position.copy(guides[u<1?0:1].getPointAt(u<1?u:u-1));
    else group.position.set(-3.906,heights[2]+(heights[3]-heights[2])*(u-2),1.841);
    group.rotation.y=u<=1?angle*u:Math.atan2(Math.sin(angle),Math.cos(angle))*Math.max(0,2-u);
  };
}
function gables(g){
  for(const i of [-2,-1,0,1,2]){
    const x=i*2.465,h=i?3.016-.448*(Math.abs(i)-1):3.533;
    box(g,i%2?0xf9be78:0xe5a076,[[x,h*.5,-5.432],[2.439,h,1.021],.043]);
    prism(g,pearl,[[[-1.24,0],[0,.789],[1.24,0]],1.014,[x,h,-5.954]]);
    for(const d of sides){
      box(g,i%2?cobalt:tile,[[x+d*.686,h+.401,-5.331],[1.736,.174,1.485],.056,[0,0,-d*.559]]);
      rod(g,oak,[[x+d*.839,.057,-4.905],[x+d*.839,h+.065,-4.905],.074]);
    }
    box(g,oak,[[x,1.605,-4.929],[1.409,1.612,.136],.061]);
    box(g,i%2?cobalt:lagoon,[[x,1.605,-4.841],[1.207,1.418,.07],.042]);
    box(g,honey,[[x,.841,-4.778],[1.527,.139,.31],.031]);
    for(const d of sides)rod(g,pearl,[[x+d*.23,.918,-4.783],[x+d*.23,2.336,-4.783],.039]);
    rod(g,pearl,[[x-.641,1.771,-4.779],[x+.641,1.771,-4.779],.044]);
    drum(g,navy,[[x,h-.035,-4.904],.361,.365,.118,24,front]);
    torus(g,brass,[[x,h-.035,-4.841],.361,.049]);star(g,brass,[[x,h-.035,-4.83],.278,5]);
    for(const d of sides)rivet(g,brass,[x+d*.841,h-.023,-4.816,.104]);
  }
}
function together(p,t){
  const d=p.seat?1:-1,step=T.MathUtils.smoothstep(t,.56,1),join=T.MathUtils.smoothstep(t,0,.61);
  const x=p.item==='ramp'?2.808:p.item==='eaves'?-3.906+d*1.56:p.x;
  const z=p.item==='ramp'?-.722:p.item==='eaves'?2.981:p.z;
  return {x:T.MathUtils.lerp(x??0,-3.906+d*.807,join),z:T.MathUtils.lerp(z??0,3.081,join)+step*1.116,
    y:.225*join,face:-d*(1.51*(1-join)+.168),motion:t<.98?'Run':'Reunion'};
}
export function build({level}){
  let progress=0,finish=null;
  const ride=transfer(1.311),walk=transfer(1.137);
  function set(g){
    gables(g);const show=route(g);
    return (s,f)=>{
      progress=ride(s.pos,f);show(s,f,progress);
      const t=walk(s.done?1:0,f);
      finish=s.done&&f.key==='eaves'?t:null;
    };
  }
  const sync=make=>g=>{const draw=make(g);return s=>draw(s,progress)};
  const pose=(_,p)=>finish===null?undefined:together(p,finish);
  return setPiece(level,terrace,{parts:{box:sync(crate),bend:mount,ramp,eaves:sync(eaves)},set,pose});
}
