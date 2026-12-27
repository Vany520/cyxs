import {box,brass,honey,milk,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {handle,rivet,setPiece} from './studio.mjs';
import {cobalt,denim,lagoon,linen,peg,pole,poppy,shark} from './linen.mjs';
import {transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

const verbs={'-2':'reverse','-1':'back',1:'step',2:'jump'};
function row(g,[pitch,height,seat]){
  for(const d of sides)pole(g,[d*pitch*2.823,-.189,height+.458]);
  box(g,cobalt,[[0,height,-.189],[pitch*5.776,.199,.173],.062]);
  for(let i=-2;i<=2;i++){
    const x=i*pitch;
    torus(g,brass,[[x,height+.007,-.086],pitch*.352,.036]);
    box(g,i===0?milk:i<0?lagoon:poppy,[[x,height-.791,-.155],[pitch*.791,.083,.12],.038]);
  }
  const items=[...'LLSS'].map((type,j)=>{
    const long=type==='L',part=handle(g,'step',[0,height,.066]);
    peg(part,[0,long?-.189:-.118,0,pitch*(long?2.481:1.713),long?poppy:lagoon]);
    const slide=transfer(.387);
    return (s,f)=>{
      const index=j%2?s.line.lastIndexOf(type):s.line.indexOf(type);
      const distance=(index-s.line.indexOf('_'))*(seat?1:-1);
      const dx=slide(index,f);
      part.position.x=(dx-2)*pitch;part.position.y=height+.309*Math.abs(Math.sin(dx*Math.PI));
      part.rotation.z=s.held?.081:0;
      part.userData.moves=seat==null||type!==(seat?'S':'L')?[]:[verbs[distance]];
    };
  });
  return (s,f)=>items.forEach(draw=>draw(s,f));
}
function rail(g){
  const draw=row(g,[.683,2.425,null]),gate=handle(g,'open lock',[0,.768,.108]);
  for(const d of sides)rod(gate,honey,[[.121*d,0,0],[d*1.664,.261,0],.073]);
  torus(gate,brass,[[0,0,0],.301,.073]);rivet(gate,cobalt,[0,0,.069,.218]);
  return (s,f)=>{draw(s,f);gate.rotation.z=s.loose&&!s.done?.311:0};
}
function station(g,{seat}){
  const draw=row(g,[.427,1.794,seat]);
  box(g,seat?denim:poppy,[[0,1.38,-.32],[2.392,1.33,.13],.064]);
  for(let i=-2;i<=2;i++)box(g,linen,[[i*.427,1.399,-.237],[.391,1.128,.043],.018]);
  for(const d of sides)rod(g,brass,[[d*1.188,.538,0],[d*.211,.372,.264],.047]);
  peg(g,[0,.491,.299,.949,seat?lagoon:poppy]).rotation.z=seat?-1.361:1.361;
  return draw;
}
function cord(g){
  for(const d of sides)pole(g,[.804*d,-.086,2.146]);
  const strand=handle(g,'pull',[0,.936,.017]);
  for(const d of sides)thread(strand,d<0?milk:cobalt,[[[d*.812,.881,0],[d*.558,.161,.19],[d*.126,-.169,.124]],.079]);
  const clasp=handle(g,'bite',[0,.682,.236]);torus(clasp,brass,[[0,0,0],.217,.07]);
  return s=>{strand.scale.y=s.held?.837:1;clasp.position.y=s.locked?.932:.678};
}
function set(g){
  rod(g,cobalt,[[-6.753,3.308,-4.31],[6.731,3.308,-4.31],.053]);
  const toy=shark(g,[1.633,2.485,-4.212,.869]);
  for(const d of sides)peg(g,[1.627+d*.471,3.258,-4.247,.922,cobalt]);
  return (s,f)=>{toy.rotation.z=s.locked?.067:.248*Math.sin(f.time*2.328)};
}
export const build=({level})=>setPiece(level,terrace,{parts:{rail,long:station,short:station,cord},set});
