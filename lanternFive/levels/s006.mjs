import {box,brass,honey,jade,oak,prism,red,rod,sides,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,paper,rivet,setPiece,tilt,walnut} from './studio.mjs';
import {seated} from './l006.mjs';
import {attic} from './attic.mjs';

function stamp(root,i,arch){
  const g=moving(root,'活字面');g.rotation.x=-tilt*i;
  box(g,arch?green:walnut,[[0,0,.547],[1.07,1.067,.089],.041]);
  box(g,honey,[[0,0,.611],[.989,.945,.046],.023]);
  if(arch){
    torus(g,navy,[[0,0,.672],.314,.07,[0,0,i<2?Math.PI:0],Math.PI]);
    rivet(g,navy,[0,i<2?.194:-.194,.684,i===1||i===2?.153:.072]);
  }else{
    const a=i===0||i===3?.33:0;
    box(g,red,[[0,-.179,.69],[.746,.166,.106],.027,[0,0,a]]);
    box(g,red,[[0,.068,.685],[i%2?.117:.304,.456,.12],.021]);
  }
}
function die(g,site){
  const right=site.key==='rightDie';
  bench(g,[2.686,.711,1.72,right?green:walnut]);
  const gear=handle(g,'roll',[0,1.657,.091]);
  for(let i=0;i<4;i++)stamp(gear,i,right);
  rod(g,brass,[[-1.25,1.657,0],[1.25,1.657,0],.108]);
  for(const d of sides){
    box(g,oak,[[d*.986,1.767,-.256],[.223,2.184,.31],.042]);
    const pin=handle(g,d<0?'setPin':'wrongPin',[d*.949,1.581,.431]);
    rivet(pin,navy,[0,0,0,.241]);rivet(pin,brass,[0,0,.076,d<0?.186:.096]);
  }
  const sheet=handle(g,'trace',[0,2.641,-.123]);paper(sheet,[0,0,0,2.073,.701]);
  for(const d of sides)torus(sheet,red,[[d*.776,0,.064],d<0?.149:.082,.028]);
  const mark=moving(sheet,'拓痕',[0,0,.05]);
  if(right)torus(mark,navy,[[0,-.104,0],.248,.046,null,Math.PI]);
  else box(mark,red,[[0,-.101,0],[.772,.107,.064]]);
  const lever=handle(g,'shift',[0,.94,.74]);
  box(lever,jade,[[0,0,0],[1.028,.186,.186],.036]);rivet(lever,brass,[0,0,.102,.11]);
  return s=>{
    gear.rotation.x=(right?s.right:s.left)*tilt;
    const pin=right?s.pinB:s.pinA;
    sheet.rotation.z=pin===1?.265:0;mark.visible=pin===2;
    sheet.position.y=right?s.b?2.756:2.643:s.a?2.756:2.643;
    lever.visible=right&&s.bridge;lever.position.x=s.shift?-.449:.097;
  };
}
function platen(g){
  bench(g,[2.921,.92,1.718]);
  box(g,walnut,[[0,1.944,-.465],[2.433,2.054,.204],.074]);
  const boards=[],halves=[];
  for(const d of sides){
    const board=handle(g,'cross',[d*1.382,1.095,.493]);boards.push(board);
    for(let i=0;i<4;i++)box(board,oak,[[-d*(.177+i*.346),0,0],[.322,.206,.963],.031]);
    const piece=moving(g,'半月');halves.push(piece);
    paper(piece,[.463*d,2.102,-.279,.919,1.338]);
    prism(piece,red,[[[0,-.407],[.421*d,-.23],[.707*d,.182],[.32*d,-.084],[0,-.161]],.055,[0,2.138,-.21]]);
  }
  const arm=handle(g,'impress',[0,2.963,.126]);
  rod(arm,green,[[-1.226,0,0],[1.226,0,0],.116]);
  for(const d of sides)rivet(arm,brass,[d*1.066,0,.065,.13]);
  return s=>{
    seated(s).forEach((ok,i)=>{boards[i].rotation.z=ok?0:(i?-.737:.737)});
    halves[1].position.y=s.shift?0:.233;arm.position.y=s.done?2.462:2.962;
  };
}
export const build=({level})=>setPiece(level,attic,{parts:{leftDie:die,rightDie:die,platen}});
