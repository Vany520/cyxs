import {blob,box,brass,honey,milk,oak,red,rod,sides,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,knob,moving,navy,rivet,setPiece,walnut} from './studio.mjs';
import {garden} from './garden.mjs';

const rain=0xffbb23,lining=0x2caaca;
function pocket(g){
  bench(g,[2.587,.633,1.492]);
  box(g,rain,[[0,1.451,-.167],[2.286,1.726,.336],.16]);
  const flaps=sides.map(d=>{
    const h=handle(g,d<0?'crack':'seam',[d*.533,1.736,.136]);
    box(h,lining,[[0,-.361,.019],[.946,.891,.155],.076]);
    const flap=moving(h,'翻袋');
    box(flap,honey,[[0,-.373,.153],[.907,.847,.157],.092]);
    rivet(flap,brass,[0,-.279,.243,.089]);
    for(let i=0;i<5;i++)for(const y of d<0?[-.702]:[-.702,-.625]){
      if(d<0&&i===2)continue;
      box(flap,milk,[[(i-2)*.147,y,.237],[.091,.039,.031]]);
    }
    return flap;
  });
  const strap=handle(g,'belt',[.529,1.166,.423]);
  box(strap,navy,[[0,0,0],[.741,.227,.104],.032]);
  for(const d of sides)torus(strap,brass,[[d*.253,0,.069],.067,.022]);
  return s=>{
    flaps.forEach((h,i)=>{h.rotation.x=s.pocket===i+1?-2.626:0});
    strap.visible=s.pocket===2;strap.scale.x=s.strap?2.471:1;strap.position.x=s.strap?0:.529;
  };
}
function coat(g){
  for(const d of sides)rod(g,oak,[[d*1.32,0,-.297],[d*1.32,3.86,-.297],.089]);
  rod(g,walnut,[[-1.633,3.769,-.249],[1.633,3.769,-.249],.109]);
  const hook=handle(g,'climb',[0,3.481,-.031]);
  torus(hook,brass,[[0,.101,0],.251,.068]);
  for(const d of sides)rod(hook,honey,[[0,0,0],[d*1.077,-.507,0],.086]);
  box(g,rain,[[0,1.912,0],[1.594,2.284,.459],.191]);
  blob(g,rain,[[0,2.911,0],[.633,.526,.336]]);
  rod(g,milk,[[0,1.022,.271],[0,2.998,.271],.029]);
  for(let i=0;i<4;i++)rivet(g,green,[.114,1.248+.417*i,.249,.063]);
  for(const d of sides)box(g,rain,[[d*.944,2.215,.031],[.516,1.734,.448],.131,[0,0,d*.287]]);
  const sleeve=handle(g,'smooth',[.797,2.881,.576]);
  box(sleeve,lining,[[0,-.942,0],[.716,1.994,.241],.114]);
  for(const d of sides)rod(sleeve,milk,[[d*.281,0,.118],[d*.281,-1.922,.118],.023]);
  const elbow=knob(sleeve,'elbow',[0,-.707,.166,navy,.19]);
  const cuff=knob(sleeve,'cuff',[0,-1.603,.173,red,.217]);
  return s=>{
    cuff.visible=!s.cuff;elbow.visible=!s.elbow;
    sleeve.rotation.z=s.flat?.882:s.elbow?.478:-.722;sleeve.scale.y=s.elbow?1.449:1;
  };
}
function pegs(g){
  bench(g,[2.429,.615,1.537]);
  const studs=sides.map(d=>{
    const h=handle(g,d<0?'peg1':'peg2',[d*.794,1.197,.157]);
    rod(h,oak,[[0,-.619,0],[0,.291,0],.124]);
    rivet(h,brass,[0,0,.127,.226]);
    const eye=moving(h,'带眼');torus(eye,navy,[[0,0,.157],.288,.063]);return eye;
  });
  const slope=handle(g,'sit slide',[0,1.12,0]);
  box(slope,lining,[[0,0,0],[1.128,.241,1.628],.094,[.749,0,0]]);
  for(const d of sides)rod(slope,milk,[[d*.516,.64,-.483],[d*.516,-.362,.699],.053]);
  return s=>{slope.visible=s.flat;studs.forEach((h,i)=>{h.visible=!!(s.studs&1<<i)})};
}
function slide(g){
  const bridge=moving(g,'蓝天滑道',[.91,2.686,-3.056]);
  bridge.rotation.y=.999;
  box(bridge,lining,[[0,-.684,2.006],[.994,.153,4.306],.071,[.321,0,0]]);
  for(const d of sides)rod(bridge,honey,[[d*.456,.107,0],[d*.456,-1.217,4.041],.074]);
  return s=>{bridge.visible=s.flat};
}
function rider(t){
  const ride=Math.min(1,t/.72),land=Math.max(0,(t-.72)/.28);
  const x=.997+3.216*ride,z=-2.964+2.088*ride+.958*land;
  const y=2.797-1.318*ride-1.375*land;
  return {x,z,y,face:1.01-.86*land,motion:'Paddle'};
}
export function build({level}){
  let epoch,started,ready=false,t=0;
  function set(room){
    const show=slide(room);
    return (s,frame)=>{
      show(s);
      if(!s.done||frame.epoch!==epoch||frame.calm)started=undefined;
      else if(ready)started=frame.time;
      epoch=frame.epoch;ready=s.ready&&!s.done;
      t=!s.done?0:started==null?1:Math.min(1,(frame.time-started)/.96);
    };
  }
  function pose(s,p){
    if(p.item==='coat'&&s.hung)return {x:-1.223,z:-2.737,y:1.526,face:1.787,motion:'Carry'};
    if(p.item==='pegs'&&s.ready)return rider(t);
  }
  return setPiece(level,garden,{parts:{pocket,coat,pegs},set,pose});
}
