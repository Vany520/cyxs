import {box,brass,drum,flat,glow,honey,jade,milk,oak,prism,rod,sides,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,longLeaf,moving,navy,rivet,setPiece,walnut,wheel} from './studio.mjs';
import {garden} from './garden.mjs';
import {focused} from './l017.mjs';

function mirrors(g){
  bench(g,[2.426,.732,1.549]);
  const panes=sides.map(d=>{
    const pane=handle(g,d<0?'west':'east',[d*.04,1.747,0]);
    box(pane,brass,[[d*.564,0,0],[1.105,1.955,.202],.044]);
    box(pane,0x78cad9,[[d*.564,0,.121],[.929,1.802,.097],.027]);
    for(const x of [.435,.693])box(pane,milk,[[d*x,0,.189],[.077,1.332,.028],.014,[0,0,-.319]]);
    rivet(pane,navy,[d*.901,-.658,.183,.116]);return pane;
  });
  rod(g,oak,[[0,.68,.135],[0,2.859,.135],.047]);
  return s=>{panes[0].rotation.y=s.west?.864:.105;panes[1].rotation.y=s.east?-.864:-.105};
}
function seedling(g,d){
  rod(g,green,[[0,-.523,0],[0,.177,0],.033]);
  for(const k of sides)longLeaf(g,jade,[0,-.311,0,.469,.953*k]);
  prism(g,green,[[[-.281*d,.252],[-.201*d,.563],[0,.737],[.284*d,.559],[.079*d,.477],[.319*d,.283],[0,.055]],.061,[0,0,0]]);
  rod(g,0xafca67,[[0,.079,.086],[0,.632,.086],.014]);
}
function nursery(g){
  bench(g,[2.998,.761,1.691,walnut]);
  const windows=sides.map((d,i)=>{
    const h=handle(g,'fold'+(i+1),[d*.683,2.064,-.221]);
    box(h,green,[[0,0,0],[1.344,2.162,.268],.066]);
    box(h,0x72b4b5,[[0,0,.137],[1.15,1.891,.097]]);
    const light=moving(h,'背光');box(light,glow,[[0,0,.196],[1.113,1.83,.071]]);
    const sprout=moving(h,'苗影',[0,-.052,.271]);seedling(sprout,d);
    const cover=handle(h,'reopen',[0,0,.456]);
    for(let j=-3;j<=3;j++)box(cover,honey,[[0,j*.243,0],[1.094,.218,.124],.028]);
    return {light,sprout,cover};
  });
  const slit=handle(g,'slit',[0,1.126,.626]);
  box(slit,navy,[[0,0,0],[2.461,.287,.236],.045]);
  box(slit,brass,[[0,0,.124],[2.217,.072,.071]]);
  const sheet=handle(g,'card',[.156,1.419,.762]);
  prism(sheet,milk,[[[-.417,-.33],[.417,-.33],[.417,.143],[.201,.059],[.382,.344],[-.417,.344]],.071,[0,0,0]]);
  const sign=moving(sheet,'缺角',[0,-.092,.082]);seedling(sign,1);sign.scale.setScalar(.37);
  return s=>{
    windows.forEach(({light,sprout,cover},i)=>{
      light.visible=i?s.east:s.west;cover.visible=s.cover===i+1;
      sprout.scale.x=light.visible?1:.472;sprout.position.y=focused(s)&&i?.098:-.052;
    });
    sheet.visible=s.slit;sheet.position.x=s.card?-.692:.173;slit.position.y=s.slit?.784:1.126;
  };
}
function handles(g){
  bench(g,[2.569,.758,1.442]);
  const cranks=sides.map(d=>{
    box(g,oak,[[d*.633,1.349,-.211],[.332,1.68,.26],.032]);
    return wheel(g,d<0?'westCrank':'eastCrank',[d*.633,1.401,.248,.478,d<0?green:navy]);
  });
  return s=>{cranks[1].rotation.z=-s.rise*1.361};
}
function tray(g){
  bench(g,[2.363,.673,1.582]);
  const rail=handle(g,'level send',[0,1.044,.071]);
  for(const d of sides)rod(rail,honey,[[-1.093,0,d*.43],[1.093,0,d*.43],.099]);
  const pot=moving(rail,'苗盘');
  box(pot,green,[[0,.11,0],[1.083,.139,.997],.053]);
  drum(pot,0xb75436,[[0,.426,0],.419,.301,.459,12]);torus(pot,honey,[[0,.635,0],.421,.061,flat]);
  const sprout=moving(pot,'真苗',[0,1.126,0]);seedling(sprout,1);
  return s=>{rail.rotation.z=s.done?-.294:s.flat?0:.323;pot.position.set(s.done?.903:-.37,-.267*(2-s.rise),0)};
}
export const build=({level})=>setPiece(level,garden,{parts:{mirrors,nursery,handles,tray}});
