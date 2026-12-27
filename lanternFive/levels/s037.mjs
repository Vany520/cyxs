import {box,brass,honey,milk,oak,prism,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,pearl,rivet,setPiece} from './studio.mjs';
import {aqua,cherry,lemon,plane} from './midway.mjs';
import {flag,post} from './marina.mjs';
import {transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

function wing(g){
  bench(g,[2.52,.702,1.638]);
  const wings=sides.map(d=>{
    const fin=handle(g,d<0?'left':'right',[0,1.121,.061]);
    prism(fin,d<0?mint:pearl,[[[0,0],[d*1.175,-.621],[0,1.036]],.065,[0,0,0]]);
    rod(fin,d<0?green:cherry,[[0,1.036,.083],[d*1.178,-.617,.083],.06]);
    for(let j=0;j<4;j++)rod(fin,honey,[[d*.232,.556-j*.216,.074],[d*.293,.473-j*.221,.074],.019]);
    return fin;
  });
  rod(g,oak,[[0,.816,.06],[0,2.178,.06],.056]);
  return s=>wings.forEach((n,i)=>{n.rotation.y=s.fold===sides[i]?-sides[i]*.876:0;n.rotation.x=-.348});
}
const mint=0xb6e8df;
function strip(g){
  bench(g,[3.133,.575,1.816]);
  for(const d of sides){
    post(g,[d*1.414,-.172,d<0?2.067:3.116,.102,green]);
    flag(g,[d*1.416,d<0?1.976:3.021,-.172,.666,d<0?cherry:aqua]);
    rod(g,honey,[[d*1.452,.723,.578],[d*.447,.734,.55],.065]);
  }
  const left=handle(g,'recover'),right=moving(g,'掠过旗尾的弧');
  left.name='穿过旗根的弧';
  thread(left,lemon,[[[0,.947,.081],[-.662,1.564,.052],[-1.291,1.419,0]],.038]);
  thread(right,milk,[[[0,.927,.076],[.631,2.289,.045],[1.307,2.654,-.06]],.046]);
  const planeToy=handle(g,'fly recover');plane(planeToy,[0,0,0,.702]);
  const plunger=handle(g,'fly recover',[0,.829,.711]);
  box(plunger,green,[[0,0,0],[.481,.417,.373],.084]);star(plunger,brass,[[0,0,.2],.178,5]);
  const reel=handle(g,'recover',[-.557,.825,.695]);
  torus(reel,cherry,[[0,0,0],.217,.058]);rivet(reel,brass,[0,0,0,.177]);
  thread(reel,lemon,[[[0,.166,0],[.287,.344,-.413],[.559,.156,-.619]],.029]);
  const glide=transfer(.85);
  return (s,f)=>{
    const t=glide(s.flight?1:0,f),high=s.flight===3,miss=s.flight===1,d=high?1:-1;
    const x=miss?(s.fold+s.wind)*.371:1.229*d;
    planeToy.position.set(t*x,.998+t*(miss?-.148:high?1.698:.423)+.465*Math.sin(t*Math.PI),.07);
    planeToy.rotation.set(-.181*s.fold,high?0:Math.PI,high?.516:-.172);
    left.visible=!!s.mark;right.visible=high;reel.visible=!!s.flight&&!high;
  };
}
function vane(g){
  post(g,[0,0,2.721,.141]);
  const streamers=sides.map(d=>{
    const tail=handle(g,d<0?'west':'east',[0,2.28,.136]);
    for(let j=0;j<3;j++){
      const y=-j*.282;
      prism(tail,[cherry,lemon,aqua][j],[[[0,y],[d*1.179,y-.11],[d*.939,y-.184],[d*1.124,y-.323],[0,y-.231]],.052,[0,0,0]]);
    }
    return tail;
  });
  const line=moving(g,'旗背折线',[.128,1.56,.268]);
  thread(line,milk,[[[0,0,0],[.374,.396,.027],[.872,.497,.044]],.043]);
  return (s,f)=>{streamers.forEach((n,i)=>{n.rotation.z=sides[i]*((s.wind===sides[i]?.122:-.525)+.076*Math.sin(f.time*4.911+i))});line.visible=!!s.mark};
}
function pin(g){
  bench(g,[2.36,.707,1.537]);
  const sheet=handle(g,'mark',[0,1.141,0]);plane(sheet,[0,0,0,.866]);
  const pins=sides.map(d=>{
    const clip=handle(g,d<0?'tail':'nose',[d*.629,.883,.653]);
    box(clip,d<0?cherry:green,[[0,0,0],[.426,.171,.58],.059]);torus(clip,brass,[[0,.169,0],.136,.041]);
    return clip;
  });
  return s=>pins.forEach((n,i)=>{const attached=s.pin===2-i;n.position.y=attached?1.273:.864;n.position.z=attached?.153:.69});
}
function set(g){
  const colors=[aqua,cherry,lemon,pearl];
  for(let j=-3;j<=3;j++){
    const h=3.367+.81*Math.sin(j*1.638),x=j*1.776;
    post(g,[x,-4.842,h,.074]);flag(g,[x,h+.623,-4.829,1.175,colors[(j+3)%4]]);
  }
  const kite=plane(g,[0,3.791,-4.41,1.112]);
  return (s,f)=>{kite.visible=s.done;kite.position.x=3.396*Math.sin(f.time);kite.rotation.z=.228*Math.cos(f.time)};
}
export const build=({level})=>setPiece(level,fairground,{parts:{wing,strip,vane,pin},set});
