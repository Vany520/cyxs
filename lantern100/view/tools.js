import {T,box,blob,drum,rod,torus,star,thread,prism,radial,sides,flat,front,spindle,
  brass,oak,cocoa,ink,jade,glow,milk,mint,honey,red,rose,sky,ice,leaf} from './craft.js';

function stand(g){
  drum(g,oak,[[0,.089,0],.443,.542,.177,12]);
  drum(g,brass,[[0,.214,0],.28,.34,.112]);
}
function lever(g,arm){
  box(g,oak,[[0,.161,0],[1.162,.324,.688],.081]);
  box(g,ink,[[0,.324,0],[.835,.042,.167],.022]);
  arm.position.y=.294;rod(arm,brass,[[0,0,0],[0,.814,0],.059]);
  blob(arm,red,[[0,.83,0],[.197,.19,.169]]);
}
function bolt(g,arm){
  box(g,jade,[[0,.467,0],[1.285,.933,.266],.082]);
  for(const d of sides)box(g,brass,[[d*.378,.492,.254],[.257,.43,.257],.038]);
  arm.position.set(-.195,.514,.291);rod(arm,ink,[[-.497,0,0],[.508,0,0],.076]);
  rod(arm,brass,[[0,0,0],[0,0,.251],.061]);blob(arm,red,[[0,0,.246],[.141,.141,.141]]);
}
function scale(g,arm){
  stand(g);drum(g,oak,[[0,.782,0],.083,.115,1.148]);arm.position.y=1.243;
  rod(arm,brass,[[-.829,0,0],[.829,0,0],.041]);
  for(const d of sides){
    const x=d*.635;for(const e of sides)rod(arm,brass,[[x,0,0],[x+.261*e,-.583,0],.017]);
    drum(arm,jade,[[x,-.621,0],.343,.176,.144,14]);torus(arm,brass,[[x,-.547,0],.339,.031,flat]);
    blob(arm,d<0?glow:ice,[[x,-.461,0],[.173,.139,.171]]);
  }
  star(arm,glow,[[0,0,.126],.161]);
}
function gear(g,arm){
  stand(g);arm.position.y=.891;
  torus(arm,brass,[[0,0,0],.528,.117]);spindle(arm,[0,0,0],.435);
  radial(10,(x,y,a,j)=>box(arm,j?brass:red,[[x*.666,y*.666,0],[.185,.171,.228],.03,[0,0,a]]));
}
function spool(g,arm){
  stand(g);arm.position.set(0,.722,.158);
  for(const d of sides){
    drum(arm,honey,[[0,0,d*.278],.582,.582,.12,26,front]);
    torus(arm,brass,[[0,0,d*.339],.451,.036]);
  }
  for(let j=0;j<5;j++)torus(arm,rose,[[0,0,-.199+j*.097],.366,.071]);
  star(arm,red,[[0,0,.362],.312,5]);blob(arm,oak,[[0,.407,.455],[.071,.073,.158]]);
}
function stamp(g,arm){
  box(g,oak,[[0,.196,0],[1.153,.388,.827],.098]);
  box(g,red,[[0,.396,0],[1.04,.046,.775],.023]);arm.position.y=.756;
  drum(arm,ink,[[0,0,0],.236,.447,.244,13]);drum(arm,brass,[[0,.182,0],.103,.127,.351]);
  blob(arm,red,[[0,.416,0],[.282,.183,.269]]);
}
function base(g,arm){
  stand(g);drum(g,jade,[[0,.365,0],.421,.32,.201,10]);
  arm.position.y=.557;torus(arm,brass,[[0,0,0],.431,.052,flat]);
  for(const d of sides)rod(arm,brass,[[d*.413,0,0],[d*.473,.222,0],.034]);
  star(arm,glow,[[0,.083,0],.269]).rotation.x=-Math.PI/2;
}
function brace(g,arm){
  arm.position.set(0,.109,0);
  for(const d of sides){
    rod(g,oak,[[d*.56,.052,0],[0,.948,0],.098]);rod(arm,brass,[[0,.241,0],[d*.66,.934,0],.051]);
    box(g,cocoa,[[d*.552,.067,0],[.326,.134,.591],.046]);
  }
  box(arm,honey,[[0,.957,0],[1.509,.158,.449],.054]);
}
function track(g,arm){
  box(g,ink,[[0,.253,0],[1.286,.508,.934],.092]);
  for(const d of sides){
    rod(g,brass,[[d*.163,.531,.419],[d*.47,.526,-.401],.048]);
    blob(g,d>0?ice:glow,[[d*.47,.604,-.412],[.08,.097,.08]]);
  }
  arm.position.set(0,.57,.264);box(arm,red,[[0,0,-.32],[.127,.106,.711],.043]);
  blob(arm,red,[[0,.154,0],[.135,.161,.134]]);
}
function tray(g,arm,t){
  const cart=t.prop==='cart';arm.position.y=cart?.54:.724;
  box(arm,honey,[[0,0,0],[1.414,.173,.943],.062]);
  for(const d of sides){
    box(arm,oak,[[d*.627,.145,0],[.133,.245,.906],.045]);
    if(!cart){rod(g,brass,[[d*.515,.048,0],[d*.515,.709,0],.081]);continue}
    for(const f of sides){
      drum(arm,ink,[[.467*d,-.24,.37*f],.257,.257,.162,14,front]);
      drum(arm,brass,[[.467*d,-.24,.467*f],.122,.122,.053,14,front]);
    }
  }
  if(cart)rod(arm,jade,[[-.625,.037,0],[-.85,.713,0],.067]);
}
function spring(g,arm){
  drum(g,ink,[[0,.093,0],.547,.571,.179,14]);arm.position.y=.638;
  for(let j=0;j<4;j++)torus(g,brass,[[0,.179+j*.131,0],.336,.043,[1.57,0,.126]]);
  drum(arm,red,[[0,0,0],.623,.646,.198,16]);star(arm,glow,[[0,.115,0],.35,5]).rotation.x=-1.57;
}
function magnet(g,arm){
  stand(g);arm.position.y=.913;torus(arm,red,[[0,0,0],.491,.147,[0,0,Math.PI],Math.PI]);
  for(const d of sides){
    box(arm,d<0?red:jade,[[d*.494,.181,0],[.292,.395,.286],.057]);
    box(arm,milk,[[d*.494,.449,0],[.297,.154,.293],.037]);
    box(arm,milk,[[d*.494,.17,.145],[.165,.04,.027]]);
  }
  box(arm,milk,[[-.494,.17,.145],[.04,.165,.027]]);
}
function signal(g,arm){
  stand(g);rod(g,oak,[[0,.184,0],[0,1.253,0],.069]);arm.position.y=1.037;
  box(arm,jade,[[0,0,0],[1.186,.522,.154],.077]);
  rod(arm,glow,[[-.411,0,.091],[.374,0,.091],.031]);
  for(const d of sides)rod(arm,glow,[[.186,.148*d,.091],[.374,0,.091],.031]);
}
export const tools={lever,bolt,scale,gear,spool,stamp,base,brace,track,tray,cart:tray,spring,magnet,signal};
