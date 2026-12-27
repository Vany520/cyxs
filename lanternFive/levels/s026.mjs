import {blob,box,brass,drum,front,group,honey,milk,oak,red,rod,sides,thread} from '../../lantern100/view/craft.js';
import {azure,bench,green,handle,moving,navy,paper,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {coral,post,sail,slate} from './marina.mjs';
import {quay} from './quay.mjs';

function wing(g,c,[x,y,z,r=1]){
  const bird=group(g,'掠过箱盖的翼影',[x,y,z]);bird.scale.setScalar(r);
  for(const d of sides)thread(bird,c,[[[0,0,0],[d*.431,.342,0],[d*.827,.283,0]],.073]);
  blob(bird,c,[[0,.086,0],[.153,.182,.25]]);return bird;
}
function awning(g){
  post(g,[0,0,.841,.384]);
  const pole=handle(g,'spread reef',[0,.361,0]);sail(pole,[0,0,0,1.228,coral]);
  const tiller=wheel(g,'trim',[0,1.071,.638,.394,green]);
  for(let i=-1;i<=1;i++)rod(g,i===-1?brass:oak,[[.55*i,0,.49],[.55*i,.463,.49],.087]);
  return s=>{pole.scale.x=s.sail?1:.2;pole.rotation.y=[0,-.917,.886][s.angle];tiller.rotation.z=pole.rotation.y};
}
function postbox(g){
  blob(g,slate,[[0,.083,0],[1.472,.752,1.071],null,9]);
  box(g,red,[[0,1.457,-.05],[1.938,1.558,1.296],.191]);
  box(g,navy,[[0,1.831,.623],[1.576,.296,.083],.039]);
  const lid=handle(g,'open close',[0,2.213,-.722]);
  box(lid,green,[[0,0,.725],[2.126,.177,1.545],.081]);box(lid,brass,[[0,-.071,1.503],[.646,.294,.162],.048]);
  const tray=handle(g,'rescue',[0,1.048,.82]);
  box(tray,oak,[[0,0,0],[2.257,.169,.785],.051]);box(tray,honey,[[0,.069,.381],[2.287,.191,.131],.036]);
  const slip=handle(g,'take rescue');paper(slip,[0,0,0,1.182,.682]);rivet(slip,coral,[.377,.108,.047,.116]);
  const shade=wing(g,navy,[0,1.85,.619,.605]);
  return (s,f)=>{
    lid.rotation.x=s.lid?-1.29:0;slip.visible=s.map!==1;
    slip.position.set(0,s.map===2?1.316:1.82,s.map===2?.934:.738);slip.rotation.x=s.map===2?-.965:-.53;
    shade.position.x=s.sail?[-.003,-1.72,1.049][s.angle]:.399*Math.sin(f.time*1.972);
    shade.position.setY(s.sail&&s.angle===1?2.014:1.539);shade.position.z=.772;
  };
}
function canopy(g){
  bench(g,[2.474,.718,1.458]);
  const legs=handle(g,'prop',[0,.693,-.596]);
  for(const d of sides)rod(legs,green,[[d*1.042,0,0],[d*1.042,1.893,0],.081]);
  const top=handle(legs,'canopy',[0,1.861,0]);
  for(let j=-3;j<=3;j++){
    box(top,j%2?pearl:azure,[[j*.343,-.101,.724],[.343,.098,1.632],.041,[.187,0,0]]);
    blob(top,j%2?pearl:azure,[[j*.343,-.293,1.486],[.172,.199,.091]]);
  }
  rod(top,honey,[[-1.359,0,0],[1.364,0,0],.074]);
  return s=>{legs.scale.y=s.canopy?1:.168;top.scale.z=s.canopy===2?1:.216};
}
function chart(g){
  bench(g,[2.476,.839,1.69]);
  const glass=handle(g,'turn trace',[0,1.067,-.044]);glass.rotation.x=-1.035;
  box(glass,green,[[0,0,0],[2.175,1.445,.141],.047]);
  const sheet=moving(glass,'旧渡船的海图');paper(sheet,[0,0,.11,1.95,1.27]);
  const marks=moving(sheet,'三处针孔');
  const bend=[[-.692,-.188,.163],[-.096,.273,.166],[.628,.052,.163]];
  thread(marks,azure,[bend,.047]);
  for(const p of bend)drum(marks,red,[p,.107,.107,.119,13,front]);
  return s=>{sheet.visible=s.map===1&&!s.lid;marks.visible=s.turned;glass.rotation.z=s.turned?Math.PI:0};
}
function set(g){
  for(const d of sides)for(let j=0;j<4;j++){
    const h=3.16+Math.cos(j*2+d)*1.381;
    drum(g,j%2?slate:0x8596a6,[[d*(5.417+j*.704),h*.391,-5.316+j*.584],.73,1.276,h,6]);
  }
  const gulls=Array.from({length:5},(_,i)=>wing(g,milk,[0,3.458+Math.sin(i*5)*.761,-5.244-i*.514],.746));
  return (s,f)=>gulls.forEach((n,i)=>{
    const rest=s.done&&i===0;
    n.position.x=rest?-4.22:(i-2)*2.581+Math.sin(f.time*.645+i)*1.619;
    n.position.y=rest?3.676:3.961+Math.sin(i*2.6+f.time)*.638;n.rotation.z=rest?0:.23*Math.sin(i+f.time*1.773);
    n.position.z=rest?-1.926:-5.244-i*.514;
  });
}
export const build=({level})=>setPiece(level,quay,{parts:{awning,postbox,canopy,chart},set});
