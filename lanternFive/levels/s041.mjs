import {blob,brass,drum,flat,honey,milk,oak,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,pearl,rivet,setPiece} from './studio.mjs';
import {cobalt,lagoon,linen,peg,pole,poppy,sheet,tile} from './linen.mjs';
import {transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

function bar(g){
  for(const d of sides){
    pole(g,[d*1.481,-.154,2.951]);
    rod(g,cobalt,[[d*1.719,0,.629],[d*1.468,2.537,-.154],.079]);
  }
  const rail=handle(g,'lift let fan',[0,1.047,-.137]);
  rod(rail,honey,[[-1.791,0,0],[1.784,0,0],.134]);
  for(const d of sides){
    peg(rail,[d*.748,0,.087,.866,poppy]);
    drum(rail,brass,[[d*1.447,0,0],.213,.196,.467,14]);
    torus(rail,brass,[[d*1.674,.218,0],.188,.054]);
  }
  const towel=sheet(rail,[0,-.012,-.072,1.139,.929,linen,lagoon]),rise=transfer(.576);
  return (s,f)=>{rail.position.y=rise(s.free?2.468:s.up?2.688:1.033,f);rail.rotation.z=s.slot===2?.154:0;towel.wind(f.time)};
}
function feet(g){
  bench(g,[2.369,.561,1.611]);
  for(const d of sides){
    const slot=handle(g,d<0?'shallow':'deep',[d*.642,.664,0]);
    drum(slot,d<0?cobalt:navy,[[0,.045,0],.437,.441,.283,17]);
    torus(slot,honey,[[0,.194,0],.396,.074,flat]);
    for(let i=0;i<(d===1?2:1);i++)rivet(slot,milk,[i*.128,.05,.438]);
  }
  const leg=handle(g,'pull',[0,.758,-.253]);
  rod(leg,cobalt,[[0,0,0],[0,1.217,0],.172]);torus(leg,brass,[[0,1.187,0],.208,.043,flat]);
  return s=>{leg.position.x=[0,-.642,.642][s.slot];leg.position.y=[.939,.733,.416][s.slot]};
}
function ridge(g){
  for(let j=-2;j<=2;j++)rod(g,tile,[[j*.471,.197,.739],[j*.471,.989,-.662],.273]);
  const strut=handle(g,'lean',[.296,1.037,-.401]);
  rod(strut,cobalt,[[0,0,0],[-.168,1.624,0],.126]);
  for(const y of [1.233,1.48])torus(strut,brass,[[-.137,y,0],.136,.041,flat]);
  const leg=handle(g,'peg',[-.082,1.631,.022]);
  rod(leg,green,[[0,0,0],[-.692,-1.055,.599],.086]);blob(leg,honey,[[-.703,-1.049,.614],[.199,.198,.173]]);
  return s=>{strut.rotation.z=s.leg?.275:-.419;leg.rotation.z=s.fixed?0:-.593};
}
function lines(g){
  for(const d of sides)pole(g,[d*.808,-.214,2.259]);
  const cords=sides.map(d=>{
    const y=1.378+d*.437,spool=handle(g,d<0?'low':'high',[0,y,0]);
    rod(spool,oak,[[-.879,0,0],[.879,0,0],.082]);
    for(let i=-3;i<=3;i++)torus(spool,d<0?pearl:lagoon,[[i*.111,0,0],.249,.057,[0,Math.PI/2,0]]);
    return spool;
  });
  const knot=handle(g,'tie',[0,.42,.434]);
  for(const d of sides)torus(knot,poppy,[[d*.171,0,0],.198,.057]);
  return s=>{cords[0].scale.y=s.low?.463:1;cords[1].scale.y=s.high?.454:1;knot.rotation.z=s.knot?.657:0};
}
function set(g){
  const cords=sides.map(d=>{
    const guide=moving(g,'双线绳道');
    const h=d<0?1.781:3.432;
    thread(guide,d<0?cobalt:milk,[[[d*1.632,2.649,-3.127],[d*4.495,h,-3.968],[d*8.413,h+.749,-5.252]],.039]);
    for(let j=0;j<4;j++)peg(guide,[d*(3.282+j*.768),h+.116,-3.612-j*.247,.674,j%2?poppy:lagoon]);
    return guide;
  });
  return s=>{cords[0].visible=s.low;cords[1].visible=s.high;cords.forEach(n=>{n.scale.x=s.done?1:.714})};
}
export const build=({level})=>setPiece(level,terrace,{parts:{bar,feet,ridge,lines},set});
