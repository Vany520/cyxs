import {T,box,blob,drum,rod,torus,star,thread,prism,radial,sides,flat,front,spindle,bloom,
  brass,oak,cocoa,ink,jade,glow,milk,mint,honey,red,rose,sky,ice,leaf,sky as blue} from './craft.js';

const glass=new T.MeshStandardMaterial({color:0x7cddf8,transparent:true,opacity:.49,roughness:.21});
function paper(g,arm,t){
  const map=t.prop==='board';
  box(g,oak,[[0,.489,0],[1.347,.123,.868],.032]);
  for(const d of sides)rod(g,brass,[[d*.501,.485,0],[d*.501,.026,0],.053]);
  arm.position.set(0,.568,.209);
  for(const d of sides){
    box(arm,map?mint:milk,[[d*.312,.149,-.175],[.61,.574,.042],.018,[-.631,-d*.19,0]]);
    for(let j=0;j<3;j++)box(arm,map?jade:honey,[[d*.327,.287-j*.102,-.202+j*.073],[.372,.039,.024],0,[-.63,0,0]]);
  }
  star(arm,red,[[0,.118,-.086],.108,5]);
}
function shelf(g,arm){
  for(const d of sides)box(g,oak,[[d*.665,.663,0],[.129,1.321,.527],.048]);
  for(let j=0;j<3;j++)box(g,honey,[[0,.106+.58*j,0],[1.46,.103,.603],.035]);
  arm.position.y=.65;
  for(let k=0;k<2;k++)for(let i=-2;i<3;i++){
    const x=i*.227,y=k*.58-.254;
    box(arm,[ink,red,jade,milk,cocoa][i+2],[[x,y,0],[.215,.465,.44],.026]);
    box(arm,brass,[[x,y-.107,.222],[.176,.029,.034]]);
  }
}
function tiles(g,arm){
  for(let j=0;j<3;j++)box(g,j%2?oak:red,[[0,.095+j*.189,0],[1.206,.177,.754],.078,[0,.18*j,0]]);
  arm.position.set(0,.606,0);star(arm,glow,[[0,0,0],.265]).rotation.x=-1.571;
}
function bell(g,arm){
  for(const d of sides)rod(g,oak,[[d*.537,0,0],[d*.537,1.485,0],.066]);
  rod(g,brass,[[-.64,1.48,0],[.64,1.48,0],.075]);arm.position.y=1.418;
  torus(arm,brass,[[0,-.083,0],.146,.051]);drum(arm,brass,[[0,-.598,0],.207,.396,.723,12]);
  torus(arm,honey,[[0,-.95,0],.393,.057,flat]);blob(arm,red,[[0,-1.013,0],[.104,.129,.119]]);
}
function drumKit(g,arm){
  drum(g,red,[[0,.36,0],.518,.45,.712]);drum(g,milk,[[0,.73,0],.523,.523,.044]);
  torus(g,brass,[[0,.735,0],.525,.04,flat]);torus(g,brass,[[0,.103,0],.453,.039,flat]);
  arm.position.y=.812;
  for(const d of sides){
    rod(arm,oak,[[d*.345,.478,-.191],[d*.144,.017,.091],.031]);blob(arm,brass,[[d*.345,.478,-.191],[.08,.08,.08]]);
  }
}
function harp(g,arm){
  arm.position.y=.227;box(g,oak,[[0,.137,0],[1.196,.239,.366],.09]);
  for(let j=-2;j<=2;j++)rod(arm,ice,[[j*.18,0,0],[j*.18,1.016,0],.021]);
  thread(arm,brass,[[[-.574,1.327,0],[-.62,.396,0],[0,.003,0],[.62,.396,0],[.574,1.327,0]],.073]);
  rod(arm,brass,[[-.59,1.019,0],[.59,1.019,0],.052]);
}
function horn(g,arm){
  box(g,oak,[[0,.199,0],[1.07,.391,.875],.079]);
  drum(g,ink,[[0,.429,0],.389,.389,.076]);torus(g,brass,[[0,.471,0],.29,.021,flat]);
  arm.position.set(0,.964,0);
  thread(arm,brass,[[[-.376,-.624,0],[-.477,0,-.093],[0,0,0]],.081]);
  drum(arm,brass,[[.187,.143,.113],.53,.085,.782,13,[.311,.283,-.936]]);
  drum(arm,oak,[[.449,.327,.277],.396,.316,.149,13,[.311,.283,-.936]]);
}
function fan(g,arm,t){
  const wide=t.prop==='windmill',r=wide?.84:.527;
  drum(g,jade,[[0,.564,0],.121,.317,1.125]);arm.position.set(0,1.07,.192);
  if(!wide)torus(g,brass,[[0,1.072,.192],r+.088,.046]);
  radial(wide?4:6,(x,y,a,j)=>blob(arm,j%2?red:milk,[[x*r*.54,y*r*.54,0],[r*.55,.119,.057],[.237,0,a],11]));
  star(arm,brass,[[0,0,.064],.181,5]);
}
function camera(g,arm){
  radial(3,(x,z)=>rod(g,oak,[[0,.91,0],[x*.529,.021,z*.529],.047]));
  arm.position.y=1.12;box(arm,ink,[[0,0,0],[.912,.626,.467],.079]);
  drum(arm,brass,[[0,0,.281],.227,.227,.196,20,front]);drum(arm,jade,[[0,0,.387],.17,.17,.02,20,front]);
  box(arm,glow,[[.291,.366,0],[.201,.141,.212],.032]);
}
function prismBlock(g,arm,t){
  drum(g,oak,[[0,.179,0],.459,.534,.354,10]);arm.position.y=.914;
  if(t.prop==='mirror'){
    drum(arm,ice,[[0,0,0],.51,.51,.124,24,front]);torus(arm,brass,[[0,0,0],.519,.065]);
    for(const d of sides)rod(g,brass,[[.372*d,.228,0],[.612*d,.912,0],.047]);
  }else{
    drum(arm,blue,[[0,-.279,0],.505,.232,.585,6]);drum(arm,ice,[[0,.331,0],.007,.505,.65,6]);
  }
}
function screen(g,arm,t){
  const pocket=t.prop==='pocket';
  for(const d of sides)rod(g,oak,[[d*.654,0,0],[d*.654,1.463,0],.05]);
  rod(g,brass,[[-.753,1.419,0],[.753,1.419,0],.047]);arm.position.y=1.37;
  box(arm,pocket?sky:milk,[[0,-.572,0],[1.186,1.202,.064],.032]);
  if(pocket)box(arm,mint,[[0,-.809,.054],[.694,.542,.138],.064]);
  bloom(arm,pocket?milk:rose,[0,-.788,.166,.236]);
}
function sail(g,arm){
  rod(g,oak,[[0,0,0],[0,1.868,0],.053]);arm.position.y=1.031;
  for(const d of sides)prism(arm,d>0?jade:milk,[[[d*.075,.625],[d*.075,-.586],[d*.688,-.586]],.041,[0,0,0]]);
  star(arm,glow,[[0,.849,.066],.152]);
}
function net(g,arm){
  for(const d of sides)rod(g,oak,[[d*.693,.073,0],[d*.693,1.281,0],.061]);arm.position.y=.838;
  for(let j=-3;j<=3;j++){
    rod(arm,sky,[[j*.203,-.454,.023],[j*.203,.282,.023],.024]);
    rod(arm,milk,[[-.69,j*.125-.081,0],[.69,j*.125-.081,0],.021]);
  }
}
function crab(g,arm){
  blob(g,honey,[[0,.075,0],[.761,.125,.504]]);arm.position.y=.398;
  blob(arm,red,[[0,0,0],[.429,.245,.306]]);
  for(const d of sides){
    blob(arm,red,[[d*.553,.126,.05],[.201,.217,.117],[0,0,d*.435]]);
    for(let i=-1;i<=1;i++)rod(arm,red,[[d*.233,0,i*.123],[d*.528,-.206,i*.207],.041]);
    blob(arm,milk,[[d*.177,.172,.198],[.1,.151,.113]]);blob(arm,ink,[[d*.176,.211,.296],[.041,.051,.045]]);
  }
}
function bottle(g,arm){
  drum(g,jade,[[0,.412,0],.339,.359,.819]);drum(g,ice,[[0,.923,0],.142,.338,.227]);
  drum(g,sky,[[0,1.15,0],.152,.142,.283]);arm.position.y=1.353;drum(arm,oak,[[0,0,0],.13,.13,.241]);
  star(g,brass,[[0,.451,.359],.151,5]);
}
function bubble(g,arm){
  drum(g,brass,[[0,.097,0],.421,.318,.187]);arm.position.y=.871;
  blob(arm,glass,[[0,0,0],[.639,.639,.639],null,24]);torus(arm,ice,[[0,0,0],.618,.022]);
  blob(arm,milk,[[-.252,.317,.481],[.166,.064,.036],[0,0,.331]]);
}
function arch(g,arm){
  for(const d of sides)drum(g,honey,[[d*.551,.321,0],.143,.222,.642,12]);
  arm.position.y=.632;torus(arm,honey,[[0,0,0],.553,.146,null,Math.PI]);star(arm,brass,[[0,.56,.17],.158]);
}
function buoy(g,arm){
  torus(g,milk,[[0,.121,0],.413,.112,flat]);arm.position.y=.351;
  drum(arm,red,[[0,.176,0],.182,.348,.733]);torus(arm,brass,[[0,.69,0],.145,.041]);
}
function oar(g,arm){
  drum(g,oak,[[0,.184,0],.273,.361,.368,10]);arm.position.y=.914;
  rod(arm,honey,[[0,-.704,0],[0,.89,0],.052]);box(arm,jade,[[0,.557,0],[.337,.76,.143],.071]);
}
export const decor={paper,board:paper,shelf,tile:tiles,bell,drum:drumKit,harp,horn,windmill:fan,fan,camera,
  mirror:prismBlock,prism:prismBlock,screen,pocket:screen,sail,net,crab,bottle,bubble,arch,buoy,oar};
