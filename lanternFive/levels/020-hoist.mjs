import {bake,blob,bloom,box,brass,drum,flat,front,group,honey,leaf,milk,prism,radial,rod,sides,torus} from '../../lantern100/view/craft.js';
import {part,sea,pool,trim,berry,rope} from './020-coast.mjs';

const towerX=1.13,towerZ=-2.11,lift=2.31,ropeStep=.31;
function frame(root){
  const g=part(root,'吊架',[[towerX,0,towerZ],'basket']);
  box(g,trim,[[0,4.73,-.32],[3.28,.29,1.29],.09]);
  box(g,brass,[[0,4.57,-.32],[3.16,.086,1.18]]);
  for(const side of sides){
    const x=side*1.31;
    box(g,trim,[[x,2.25,-.49],[.24,4.63,.51],.065]);
    for(const y of [.28,1.45,3.8])box(g,brass,[[x,y,-.49],[.32,.11,.59],.025]);
    rod(g,honey,[[x,3.57,-.4],[side*.54,4.57,-.4],.079]);
    drum(g,rope,[[side*.96,4.4,.14],.21,.21,.32,12,front]);
    torus(g,brass,[[side*.96,4.4,.31],.14,.032]);
  }
  box(g,0xa3bcbe,[[0,.18,.34],[2.54,.36,1.14],.06]);
  box(g,milk,[[0,.36,.34],[2.54,.07,1.15],.036]);
  bake(g);
  return g;
}

function cable(g,side){
  const left=side<0,x=side*.96,c=left?sea:pool;
  const action=left?'markSea':'markPool';
  const cord=part(g,'绳',[[x,0,.16],'basket',action]);
  drum(cord,rope,[[0,.5,0],.052,.052,1,9]);
  const knot=part(g,left?'海结':'池结',[[x,0,.16],'basket',action]);
  for(const y of [-.08,0,.08])torus(knot,c,[[0,y,0],.112,.055,flat]);
  const grass=group(knot,'草茎');
  rod(grass,leaf,[[-.23,-.21,.18],[.27,.22,.18],.041]);
  blob(grass,0xc4dd44,[[.26,.22,.19],[.23,.087,.093],[0,0,.73]]);
  bake(grass);bake(knot);
  return (s,y)=>{
    const key=left?'sea':'pool';
    cord.position.y=y+s[key]*ropeStep/2;
    cord.scale.y=4.4-cord.position.y;
    knot.position.y=s.top?3.95:1.45+(s.open?s[key]*ropeStep:0);
    grass.visible=s.mark===key;
  };
}

function gondola(g){
  const car=part(g,'吊篮',[[0,0,.07],'basket','board']);
  box(car,honey,[[0,.09,0],[2.05,.18,1.28],.05]);
  for(const z of [-.58,.58]){
    for(const y of [.21,.36,.51])box(car,y===.36?0xdf8548:honey,[[0,y,z],[2.03,.135,.11],.025]);
    box(car,trim,[[0,.62,z],[2.12,.11,.16],.035]);
    for(const side of sides)box(car,brass,[[side*.91,.42,z],[.13,.48,.14],.03]);
  }
  bloom(car,berry,[0,.44,.69,.29]);
  const fallen=part(g,'落叶',[[0,1.48,.41],'basket','leaf']);
  blob(fallen,0xde7136,[[0,0,0],[.37,.15,.065]]);
  rod(fallen,milk,[[.26,0,-.06],[-.44,.03,-.06],.019]);
  const ropes=sides.map(side=>cable(g,side));
  bake(fallen);bake(car);
  return (s,t)=>{
    const height=s.top?lift:s.open?.39+(s.sea+s.pool)*ropeStep/2:.68;
    car.position.y=height;
    car.rotation.z=s.open?(s.pool-s.sea)*.157:0;
    car.userData.action=s.aboard?'exit':'board';
    fallen.visible=!s.aboard;
    fallen.position.y=height+.96+Math.sin(t*3)*.11;
    fallen.rotation.x=s.leaf===2?Math.PI:s.leaf===1?t*2:0;
    fallen.rotation.z=.4*Math.sin(t*2);
    for(const update of ropes)update(s,height+.27);
  };
}

function crown(g){
  const petals=sides.map(side=>{
    const upper=side<0;
    const half=part(g,upper?'海瓣':'池瓣',[[side*.82,4.81,upper?.32:-.1],upper?'basket':'winch',upper?'upperPetal':'lowerPetal']);
    for(const i of [-1,0,1]){
      const blade=group(half,'瓣',[0,0,i*.16]);
      blade.rotation.x=i*.42;
      blade.rotation.z=side*(.53-Math.abs(i)*.35);
      blob(blade,i===0?berry:0xfa7c76,[[0,.78,0],[.57,1.15,.31],[0,0,0],15]);
      blob(blade,0xffce84,[[0,.43,.23],[.31,.64,.12],[0,0,0],10]);
      bake(blade);
    }
    return half;
  });
  const heart=part(g,'花蕊',[[0,4.94,.24],'basket']);
  radial(9,(u,v)=>blob(heart,brass,[[u*.56,.26,v*.43],[.14,.24,.14]]));
  blob(heart,0xffdf63,[[0,.09,0],[.75,.34,.62]]);
  bake(heart);
  return s=>{
    petals[0].rotation.z=s.upper?2.01:0;
    petals[1].rotation.z=s.done?-2.01:0;
    heart.visible=s.upper;
  };
}

function crank(g,x){
  const short=x!==0,left=x<0;
  const handle=part(g,'摇把',[[x,short?1.25:1.59,.32],'winch',short?(left?'sea':'pool'):'haul']);
  const c=short?(left?sea:pool):brass,r=short?.32:.51;
  torus(handle,c,[[0,0,.16],r,.081]);
  radial(5,(u,v)=>rod(handle,honey,[[0,0,.16],[r*u,r*v,.16],.035]));
  drum(handle,c,[[0,0,.17],.115,.115,.35,12,front]);
  rod(handle,c,[[0,r,.16],[0,r,.53],.085]);
  bake(handle);
  if(short){
    const tab=part(g,'退齿',[[x,.65,.53],'winch',left?'slackSea':'slackPool']);
    box(tab,c,[[0,0,0],[.43,.21,.23],.056]);
  }
  const sprig=group(handle,'叶夹');
  blob(sprig,0xc4dd44,[[0,0,.38],[.28,.1,.068],[0,0,.74]]);
  let lastPull=0,start=0;
  return (s,time)=>{
    const k=left?'sea':'pool';
    if(lastPull!==s.pull){lastPull=s.pull;start=time}
    const direction=s.handle===k?-1:s.handle===(left?'slackSea':'slackPool')?1:0;
    const phase=(time-start)/.44;
    sprig.visible=short&&s.mark===k;
    const flick=phase>=0&&phase<1?Math.sin(phase*Math.PI)*direction*.89:0;
    handle.rotation.z=short?flick:s.top?Math.PI:.43;
    if(!short)handle.userData.action=s.top?'lowerPetal':s.leaf===1&&!s.aboard?'catch':'haul';
  };
}

function winch(root){
  const g=part(root,'塔内绞盘',[[4.1,0,-2.3],'winch']);
  box(g,trim,[[0,.99,0],[2.94,1.98,.56],.11]);
  box(g,milk,[[0,1.21,.26],[2.78,1.38,.14],.08]);
  for(const side of sides){
    rod(g,trim,[[side*1.39,0,0],[side*1.39,2.71,0],.135]);
    rod(g,rope,[[side*1.01,1.37,0],[side*1.01,2.95,-.36],.045]);
    rod(g,rope,[[side*1.01,2.95,-.36],[-2.06,4.35,-.36],.045]);
    bloom(g,berry, [side*1.39,2.3,.16,.235]);
  }
  prism(g,trim,[[[-1.72,0],[0,.66],[1.72,0]],1.69,[0,2.55,-1.12]]);
  for(const side of sides)rod(g,brass,[[0,3.21,.63],[side*1.72,2.55,.63],.058]);
  const cranks=[-1,0,1].map(x=>crank(g,x));
  bake(g);
  return (s,time)=>{for(const update of cranks)update(s,time)};
}

export function hoist(root){
  const g=frame(root),liftCar=gondola(g),unfold=crown(g),turn=winch(root);
  return (s,t)=>{liftCar(s,t);unfold(s);turn(s,t)};
}

export function pose(s,p){
  if(p.item==='kite')return {x:p.seat?4.72:1.74,y:0,z:2.47,face:p.seat?-1.71:1.71,motion:'Carry'};
  if(p.seat===0&&s.aboard)return {x:towerX,y:(s.top?lift:.39)+.18,z:towerZ,face:0,motion:'Idle'};
  if(p.item==='socket'&&s.tray==='teeth')return {x:-1.31,y:0,z:-.86,face:-2.36,motion:'Carry'};
}
