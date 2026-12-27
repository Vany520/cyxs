import {blob,box,brass,drum,front,glow,honey,oak,radial,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {bench,dial,green,handle,knob,moving,navy,paper,pearl,rivet,setPiece,wheel as crank} from './studio.mjs';
import {aqua,basket,cherry,lemon,mint,stripe} from './midway.mjs';
import {post,steps} from './marina.mjs';
import {rotation,transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';
import {progress} from '../view/play/ride.mjs';

const center=2.809,radius=2.157,step=Math.PI/4;
function coupler(g){
  bench(g,[2.461,.718,1.732]);
  dial(g,[0,1.593,-.114,.938]);
  const needles=sides.map(d=>{
    const pointer=handle(g,d<0?'apart':'near',[0,1.589,.191]);
    rod(pointer,d<0?cherry:green,[[0,0,0],[0,.746,0],.074]);
    blob(pointer,d<0?cherry:green,[[0,.671,.077],[.135,.206,.138]]);return pointer;
  });
  knob(g,'board',[0,.67,.931,lemon,.224]);
  for(const d of sides)knob(g,d<0?'apart':'near',[d*.786,.721,.923,d<0?cherry:green,.196]);
  return s=>{needles[0].rotation.z=-step*s.space;needles[1].rotation.z=0};
}
function mapcase(g){
  for(const d of sides)post(g,[d*.789,-.146,1.558,.162,green]);
  box(g,honey,[[0,1.536,0],[2.141,.822,1.274],.096]);
  const lid=handle(g,'open',[0,1.923,-.626]);
  box(lid,cherry,[[0,0,.637],[2.203,.184,1.392],.071]);rivet(lid,brass,[0,-.057,1.327,.156]);
  const chart=handle(g,'take',[0,2.177,.239]);paper(chart,[0,0,0,1.486,.829]);
  thread(chart,green,[[[-.604,.072,.049],[-.193,-.207,.049],[.042,.197,.049],[.576,.104,.049]],.032]);
  for(const d of sides)rod(chart,oak,[[d*.752,-.485,.014],[d*.752,.49,.014],.069]);
  return s=>{lid.rotation.x=s.open?-1.49:0;chart.visible=s.open&&!s.chart};
}
function trim(g){
  bench(g,[2.334,.596,1.513]);
  const weights=sides.map(d=>{
    const medal=handle(g,d===1?'remove':'add',[d*.548,1.211,.091]);
    drum(medal,brass,[[0,0,0],.438,.436,.187,19,front]);torus(medal,honey,[[0,0,.11],.364,.043]);
    star(medal,cherry,[[0,0,.111],.232,5]);return medal;
  });
  const release=crank(g,'release',[0,.688,.713,.293]);
  return s=>{weights.forEach((n,i)=>{n.position.y=i<s.weight?1.191:1.691;n.rotation.x=i<s.weight?-.157:-.793});release.rotation.z=s.level?1.249:0};
}
function ring(g){
  for(const d of sides)rod(g,green,[[d*1.729,.042,-.328],[0,center,-.267],.141]);
  const hoop=handle(g,'rise',[0,center,0]);
  for(const r of [radius-.198,radius+.119])torus(hoop,cherry,[[0,0,0],r,.073]);
  radial(8,(u,v)=>{
    rod(hoop,brass,[[0,0,0],[u*radius,v*radius,0],.063]);
    star(hoop,glow,[[u*radius,v*radius,.062],.181,5]);
  });
  const hub=handle(g,'stop land',[0,center,.284]);
  drum(hub,green,[[0,0,0],.484,.562,.371,21,front]);star(hub,lemon,[[0,0,.205],.389,5]);
  const handles=sides.map(d=>{
    const x=d*1.772;
    post(g,[x,.949,.83,.118,green]);
    return crank(g,d<0?'return':'rise',[x,.852,1.133,.416,d<0?green:cherry]);
  });
  const cars=[cherry,0x318bce].map((c,i)=>{
    const car=basket(g,[0,0,.424,.946,c]);car.name=i?'蓝舱':'红舱';return car;
  });
  const scroll=moving(cars[1],'月月保管的整图');rod(scroll,pearl,[[-.611,.414,.591],[.594,.57,.591],.12]);
  const gangway=handle(g,'land',[2.007,2.612,.496]);gangway.rotation.order='YXZ';gangway.rotation.y=Math.PI/2;
  steps(gangway,[0,0,0,1.016,7]);
  return (s,poses,paired)=>{
    const a=poses[1].angle;hoop.rotation.z=a;hub.rotation.z=s.brake?0:.377;
    handles.forEach((n,i)=>{n.rotation.z=sides[i]*a});
    cars.forEach((n,i)=>n.position.set(poses[i].x,poses[i].y-.279,.473));scroll.visible=s.chart&&!paired;
    cars[1].scale.x=paired?1.89:.946;cars[1].scale.y=paired?1.32:.946;
    gangway.visible=s.level&&!paired;gangway.rotation.x=s.turn===6?0:-1.231;
  };
}
function village(g){
  for(const d of sides){
    const x=d*5.722;
    post(g,[x,-4.924,4.049,.146,green]);
    box(g,honey,[[x,1.428,-5.332],[2.574,2.742,1.881],.093]);
    stripe(g,[x,2.971,-5.522,2.811,d>0?cherry:aqua]);
    rod(g,navy,[[x,3.914,-4.726],[x-d*3.28,4.804,-6.317],.031]);
    for(let j=0;j<3;j++){
      const u=x-d*(j*.862+.68),y=3.56+j*.243,z=-5.026-.414*j;
      box(g,j%2?mint:pearl,[[u,y,z],[.777,1.194,.056],.029,[.166,-d*.432,.181*d]]);
    }
  }
}
function carriage(angle){
  return {x:Math.sin(angle)*radius,y:center-Math.cos(angle)*radius-.113,z:-2.384,face:.132,motion:'Paddle',angle};
}
export function build({level}){
  const turn=rotation(1.21),space=transfer(.637);let poses=[],paired=false;
  function set(g){
    village(g);
    return (s,f)=>{
      const play=f.pair?.play;paired=!!play;
      if(play){
        const angle=Math.PI*progress(play,f.playTime??f.time,f.calm);
        poses=[carriage(angle+Math.PI),carriage(angle)];return;
      }
      const a=turn(s.turn*step,f);poses=[carriage(a-space(s.space*step,f)),carriage(a)];
    };
  }
  function wheel(g){const show=ring(g);return s=>show(s,poses,paired)}
  function pose(s,p){
    if(paired)return {...poses[1],x:poses[1].x+(p.seat?.47:-.47),y:poses[1].y+.19,face:p.seat?-.13:.13};
    if(p.item==='wheel'&&s.board)return poses[0];
    if(p.item==='mapcase'&&s.brake)return poses[1];
  }
  return setPiece(level,fairground,{parts:{coupler,wheel,mapcase,trim},set,pose});
}
