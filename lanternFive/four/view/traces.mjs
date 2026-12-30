import {T,bake,box,brass,drum,flat,front,group,honey,milk,oak,paint,rod,sides,star,torus} from '../../../lantern100/view/craft.js';
import {envelope,hand,lacquer,midnight,paper,symbol} from '../../levels/lettercraft.mjs';
import {lanes} from '../../levels/012-yard.mjs';
import {latch,coat,cabin,cable,lintel,rigging,windsock} from '../levels/levers.mjs';
import {posting} from './mailbox.mjs';

const goldLight=paint(0xffe69b,true),verdigris=0x217469,seal=0xbf402b;
function drawer(root){
  const inset=hand(root,['灯案抽屉内壁','lamp'],[.099,.768,-3.009]);
  box(inset,0x613620,[[0,0,0],[1.62,.299,.104],.032]);bake(inset);
  const wood=hand(root,['粉笔抽屉','lamp','take0'],[.099,.819,-3.07]);
  box(wood,oak,[[0,-.091,-.26],[1.612,.065,.715],.03]);
  box(wood,0xb45534,[[0,-.041,.088],[1.69,.306,.139],.042]);
  box(wood,honey,[[0,-.021,.159],[1.59,.186,.035],.012]);
  for(const d of sides)box(wood,oak,[[d*.786,.012,-.269],[.081,.184,.654]]);
  drum(wood,brass,[[0,-.037,.199],.092,.096,.127,14,front]);
  for(let i=0;i<7;i++){
    const x=.6*Math.sin(i*11),z=-.26+.173*Math.cos(i*31);
    box(wood,milk,[[x,-.049,z],[.093,.014,.047],0,[0,i*.38,0]]);
  }
  const chalk=group(wood,'短粉笔');
  rod(chalk,milk,[[-.231,.014,-.316],[.336,.014,-.093],.073,10]);
  rod(chalk,verdigris,[[.078,.015,-.195],[.236,.015,-.131],.074,10]);
  bake(chalk);bake(wood);
  return ({s,p,calm},dt)=>{
    chalk.visible=s.file.found[0]<0;
    wood.userData.action=chalk.visible?'take0':undefined;
    const z=p.item==='lamp'||s.file.found[0]>=0?-2.564:-3.079;
    wood.position.z=calm?z:T.MathUtils.damp(wood.position.z,z,9,dt);
  };
}
function postbox(root,today){
  const site=today?'eaves':'steps',at=today?[-5.603,0,1.395]:[3.62,0,-5.748];
  const g=hand(root,[today?'今天':'昨天',site],at);
  g.rotation.y=today?.42:0;
  const face=today?verdigris:seal;
  drum(g,midnight,[[0,.075,0],.448,.51,.136,16]);
  drum(g,brass,[[0,.136,0],.362,.412,.068,16]);
  drum(g,face,[[0,.653,0],.121,.161,1.087,12]);
  box(g,face,[[0,1.476,0],[1.398,1.072,.764],.108]);
  box(g,midnight,[[0,2.03,0],[1.508,.117,.84],.052]);
  box(g,brass,[[0,2.092,0],[1.398,.064,.777],.031]);
  for(const d of sides){
    box(g,brass,[[d*.603,1.468,.381],[.042,.841,.032]]);
    drum(g,brass,[[d*.529,1.127,.385],.04,.04,.052,10,front]);
  }
  const slot=y=>{
    box(g,brass,[[0,y,.389],[1.019,.189,.061],.028]);
    box(g,midnight,[[0,y,.42],[.913,.116,.043],.02]);
  };
  slot(1.755);if(today)slot(1.475);
  star(g,goldLight,[[0,today?1.207:1.313,.401],today?.124:.21,5]);
  const note=envelope(g,[0,today?1.516:1.83,.541],.581);note.rotation.x=-.73;
  const flags=sides.map((d,i)=>{
    const mark=group(g,'星印',[d*.402,today?1.212:1.318,.418]);
    star(mark,i?goldLight:milk,[[0,0,0],.091,5]);return mark;
  });
  bake(g);
  const post=posting(g,note,flags);
  return ctx=>{
    const {s}=ctx;
    g.visible=today||s.file.ending||s.done;
    g.userData.action=s.file.ending?'postcard':undefined;
    post(ctx);
  };
}
function negatives(root){
  const liner=hand(root,['信封的衬纸','steps','take1'],[2.774,.087,-3.284]);
  liner.rotation.set(-1.435,-.037,.245);
  box(liner,milk,[[0,0,0],[.764,.483,.042],.015]);
  for(const d of sides)box(liner,honey,[[0,d*.184,.025],[.696,.024,.014]]);
  for(let i=-1;i<=1;i++)box(liner,oak,[[.057*i,i*.068,.024],[.347,.012,.018]]);
  const plate=hand(root,['窗夹双钉','paper','take3'],[.792,2.536,-3.923]);
  plate.rotation.z=-.156;
  box(plate,verdigris,[[0,0,0],[.769,.414,.047],.018]);
  for(const d of sides){
    box(plate,brass,[[0,d*.167,.023],[.743,.016,.017]]);
    drum(plate,brass,[[d*.248,0,.063],.096,.096,.083,16,front]);
    drum(plate,midnight,[[d*.248,0,.112],.048,.048,.027,16,front]);
  }
  bake(plate);bake(liner);
  return ({s})=>{plate.visible=s.file.found[3]<0;liner.visible=s.file.found[1]<0};
}
function window(root){
  const open=drawer(root),mail=postbox(root,false);
  const evidence=negatives(root),lock=latch(root);
  const trail=hand(root,['磨亮的鞋灰','steps'],[3.61,0,-4.459]);
  for(const [x,y] of [[-.68,.558],[.73,1.066]]){
    for(const d of sides){
      const a=x+d*.167;
      box(trail,paper,[[a,y+.126,0],[.186,.19,.025],.012,[0,0,-.216*d]]);
      box(trail,paper,[[a-d*.024,y-.017,0],[.156,.072,.023],.01]);
    }
  }
  bake(trail);
  const starSheet=hand(root,['枕脚的星孔','quilt','take2'],[-4.585,1.282,-3.024]);
  starSheet.rotation.set(-1.307,.084,.279);
  box(starSheet,milk,[[0,0,0],[.693,.387,.039],.014]);
  for(const d of sides)star(starSheet,midnight,[[d*.167,d*.067,.032],.08,5]);
  bake(starSheet);
  return (ctx,dt)=>{
    open(ctx,dt);mail(ctx);evidence(ctx);lock(ctx);
    trail.visible=ctx.s.file.used>=0&&!ctx.s.done;
    starSheet.visible=ctx.s.file.found[2]<0;
  };
}
function library(root){
  const frontSide=root.getObjectByName('柜前'),rear=root.getObjectByName('柜背');
  const rub=hand(frontSide,['书脊上的借阅卡','books','take2'],[1.979,1.766,.894]);
  rub.rotation.z=-.126;
  box(rub,paper,[[0,0,0],[.485,.374,.027],.01]);
  for(const y of [-.104,-.045,.014])box(rub,oak,[[-.053,y,.021],[.253,.014,.008]]);
  drum(rub,seal,[[.125,.072,.025],.059,.059,.021,12,front]);
  box(rub,brass,[[-.111,.166,.032],[.152,.076,.046],.015]);bake(rub);
  const ribbon=hand(rear,['双结上的半枚红签','cord','take3'],[.733,1.093,.924]);
  ribbon.rotation.z=.2;
  box(ribbon,paper,[[0,0,0],[.407,.381,.041],.01]);
  box(ribbon,lacquer,[[-.083,0,.027],[.184,.398,.037],.01]);
  for(const y of [-.08,.08])box(ribbon,brass,[[.088,y,.035],[.104,.059,.03],.007]);
  bake(ribbon);
  const leaf=hand(frontSide,['钟纹书脊里的纸卷','books'],[1.88,1.795,.469]);
  drum(leaf,paper,[[0,0,0],.159,.154,.656,16]);
  torus(leaf,honey,[[0,.307,0],.104,.021,flat]);
  drum(leaf,lacquer,[[0,-.059,0],.165,.165,.105,16]);
  leaf.rotation.z=-.231;bake(leaf);
  const sign=hand(rear,['月形水印','screen'],[-1.226,3.149,.827]);
  symbol(sign,'moon',[0,0,0,.207,goldLight]);
  return ({s})=>{
    rub.visible=s.file.found[2]<0;ribbon.visible=s.file.found[3]<0;
    leaf.visible=s.book;sign.visible=s.file.used>=0&&!s.done;
  };
}
function rain(root){
  // 水花随雨势起伏。拾取射线应落到下面的泥印或踏石，不能由水花高度决定动作。
  root.getObjectByName('檐雨').traverse(n=>{
    if(n.isMesh&&n.parent.name==='落水')n.raycast=()=>{};
  });
  const clay=hand(root,['三串旧印','path','take2'],[0,.098,0]);
  const wet=hand(root,['湿泥边缘','path','take2'],[0,.089,0]);
  for(const z of lanes){
    box(wet,0xd8be8c,[[0,0,z-.11],[1.44,.005,.522]]);
    for(const d of sides){
      box(clay,0x855037,[[.479*d,0,z-.113],[.217,.015,.175],0,[0,.184*d,0]]);
      box(clay,0x855037,[[.497*d,0,z+.051],[.16,.016,.082]]);
    }
    torus(clay,0x633c2c,[[0,.01,z-.12],.161,.033,[-Math.PI/2,.51,0],Math.PI*1.7]);
  }
  bake(clay);bake(wet);
  const wheel=hand(root.getObjectByName('伞车'),['缺角滚轮','rail','take1'],[1.958,.952,.029]);
  wheel.rotation.y=Math.PI*.474;torus(wheel,brass,[[0,0,0],.269,.061,null,Math.PI*1.756]);
  drum(wheel,oak,[[0,0,0],.149,.141,.16,12,front]);bake(wheel);
  return ({s})=>{
    wet.visible=s.file.found[2]<0;clay.visible=!s.done;wheel.visible=s.file.found[1]<0;
    clay.userData.action=wet.visible?'take2':'step';
  };
}
function rooftop(root){
  const mail=postbox(root,true),glare=new T.PointLight(0xffbd55,0,5.4,1.82);
  glare.position.set(-3.89,1.267,2.42);root.add(glare);
  const lit=hand(root,['灯芯','eaves'],[-3.901,1.07,2.394]);
  star(lit,goldLight,[[0,0,0],.229,8]);
  return ctx=>{
    mail(ctx);lit.visible=ctx.s.done;
    const pulse=ctx.calm?1:1+.069*Math.sin(ctx.time*3.97);
    lit.scale.setScalar(pulse);glare.intensity=ctx.s.done?3.29*pulse:0;
  };
}
export const scenes={1:window,4:library,12:rain,15:coat,20:windsock,25:lintel,37:rigging,40:cabin,44:cable,50:rooftop};
