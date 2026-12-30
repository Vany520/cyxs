import {blob,box,brass,drum,group,honey,jade,milk,oak,prism,red,rod,sides,sky,star,tau,thread,torus} from '../../../lantern100/view/craft.js';
import {berry,cobalt,disk,flax,frame,hoop,lens,pine,rivet,ruler,shaft} from './tool-parts.mjs';

function dewnet(g){
  shaft(g,pine,[-.869,0,0,1.53]);hoop(g,jade,[.53,.786,.071]);
  for(let i=-4;i<=4;i++){
    const x=i*.154,y=Math.sqrt(.546-x*x);
    rod(g,milk,[[.53-y,x,0],[.53+y,x,0],.017]);
    rod(g,milk,[[.53+x,-y,0],[.53+x,y,0],.017]);
  }
  for(const d of sides)blob(g,pine,[[-.284,d*.148,.013],[.26,.107,.075],[0,0,-d*.615]]);
  disk(g,lens,[.53,0,.045,.71,.03]);blob(g,sky,[[.932,-.31,.114],[.16,.19,.12]]);
}
function wheel(g){
  shaft(g,honey,[-.91,0,0,1.562,.153]);
  rod(g,cobalt,[[-.347,0,0],[.636,0,0],.076]);
  disk(g,pine,[.637,0,0,.522,.427]);
  for(const d of sides)torus(g,milk,[[.637,0,d*.141],.533,.117,null,tau*.889]);
  for(const d of sides){
    torus(g,brass,[[.637,0,d*.259],.347,.041]);
    disk(g,brass,[.637,0,d*.244,.158,.13]);
  }
  star(g,berry,[[.637,0,.317],.095,5]);
}
function fountain(g){
  shaft(g,oak,[-.378,0,0,2.406,.179]);shaft(g,pine,[.811,0,0,.423,.187]);
  prism(g,cobalt,[[[.978,.189],[1.39,.136],[1.721,0],[1.39,-.136],[.978,-.189]],.163,[0,0,-.081]]);
  rod(g,brass,[[1.018,0,.107],[1.558,0,.107],.027]);
  for(const d of sides)box(g,flax,[[-.38,0,d*.177],[1.356,.03,.034]]);
  thread(g,jade,[[[-1.39,0,.11],[-1.461,.331,.239],[-.869,.312,.245],[-.647,.264,.246]],.046]);
}
function buoy(g){
  ruler(g,flax,[5,2.544,.49]);
  const stop=group(g,'软木浮子',[-.54,0,0]);
  blob(stop,berry,[[0,0,0],[.344,.543,.402]]);
  torus(stop,brass,[[0,0,0],.415,.055]);
  for(const d of sides)disk(stop,milk,[0,0,d*.391,.126,.062]);
  box(g,pine,[[1.26,0,0],[.153,.649,.307],.026]);
}
function button(g){
  disk(g,0xe8c887,[-.362,0,0,.73,.19]);disk(g,milk,[-.362,0,.078,.619,.105]);
  torus(g,honey,[[-.362,0,.148],.554,.036]);
  for(const x of [-.549,-.175])disk(g,pine,[x,0,0,.094,.278]);
  thread(g,berry,[[[-.55,0,.147],[-.335,.084,.248],[-.175,0,.147]],.052]);
  thread(g,berry,[[[-.175,0,-.164],[.452,.362,-.19],[1.119,.216,-.09],[1.25,-.413,.086],[.57,-.458,.158],[1.117,-.133,.217]],.047,32]);
  for(const d of sides)star(g,brass,[[-.363,d*.367,-.128],.141,5]);
}
function breeze(g){
  shaft(g,honey,[-.627,0,0,1.904,.099]);
  shaft(g,berry,[.293,0,0,.502,.14]);
  for(const d of sides)for(let i=0;i<5;i++){
    const x=.558+i*.197;
    blob(g,i%2?milk:flax,[[x,.166*d,0],[.36,.142,.151],[0,0,d*.586]]);
  }
  rod(g,pine,[[.511,0,.121],[1.685,0,.095],.027]);
}
function nursery(g){
  frame(g,oak,[2.45,1.367]);box(g,lens,[[0,0,0],[2.381,1.278,.074]]);
  prism(g,flax,[[[.726,.624],[1.19,.624],[1.19,.193]],.077,[0,0,.086]]);
  box(g,pine,[[0,-.263,.051],[2.34,.026,.023]]);
  for(const d of sides){
    blob(g,d>0?pine:jade,[[d*.222,.22,.057],[.326,.128,.048],[0,0,d*.56]]);
    box(g,brass,[[d*.852,-.61,.072],[.223,.327,.064],.018]);
  }
  rod(g,pine,[[0,-.442,.057],[0,.098,.057],.04]);
}
function winds(g){
  shaft(g,pine,[-.237,0,0,2.551,.176]);
  for(let i=0;i<4;i++)disk(g,brass,[-.858+.33*i,0,.14,.068,.108]);
  for(const d of sides)thread(g,d>0?red:berry,[[[.811,0,.219],[1.079,d*.383,.1],[1.601,d*.423,.22],[1.91,d*.314,.13]],.057]);
  torus(g,berry,[[.786,0,0],.192,.063,[0,Math.PI/2,0]]);
}
function leafBag(g){
  shaft(g,honey,[.816,0,0,1.39,.141]);
  blob(g,jade,[[-.475,0,0],[.937,.646,.479]]);
  drum(g,pine,[[.397,0,0],.321,.271,.47,16,[0,0,Math.PI/2]]);
  for(const d of sides){
    thread(g,flax,[[[-1.4,0,0],[-.976,.028,d*.392],[-.518,.042,d*.49],[.211,0,d*.347]],.03]);
    blob(g,pine,[[-.765,d*.213,.421],[.287,.089,.061],[0,0,d*.572]]);
  }
}
function level(g){
  frame(g,honey,[3.033,.555]);
  rod(g,jade,[[ -1.37,0,0],[1.37,0,0],.204,26]);
  blob(g,milk,[[.27,0,.133],[.274,.147,.095]]);
  for(const d of sides){
    box(g,pine,[[d*1.329,0,0],[.321,.552,.473],.039]);
    rivet(g,[d*1.329,0,.236]);
    torus(g,brass,[[d*.479,0,0],.218,.036,[0,Math.PI/2,0]]);
    box(g,oak,[[0,d*.256,-.098],[1.865,.03,.03]]);
  }
}
export const gardenTools=[dewnet,wheel,fountain,buoy,button,breeze,nursery,winds,leafBag,level];
