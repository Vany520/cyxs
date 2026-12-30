import {bake,blob,box,brass,copper,drum,front,group,hot,layer,milk,navy,paint,place,prism,rod,
  sides,star,thread,torus,white,moveTo} from './parts.mjs';
import {aligned} from '../rules/theatre.mjs';

const wine=0x951d43,velvet=0x651637,plum=0x481838,shadow=paint(0x43203a,true),blue=paint(0x186679,true);
const amber=paint(0xffc470,true),frost=paint(0x96ece4,true),brown=paint(0xc85f41,true);
function figure(g,d){
  const x=d*1.651;
  blob(g,shadow,[[x,2.676,.094],[.532,.495,.034],null,16]);
  for(const s of sides){
    prism(g,shadow,[[[s*.467,0],[s*.381,.454],[s*.059,.126]],.023,[x,2.919,.084]]);
    rod(g,shadow,[[x+s*.111,1.72,.124],[x+s*.193,1.41,.124],.097]);
    blob(g,shadow,[[x+s*.191,1.373,.121],[.172,.093,.036],null,9]);
  }
  blob(g,white,[[x-d*.277,2.724,.153],[.033,.065,.013],null,9]);
  prism(g,shadow,[[[-.229,.011],[-.389,-.691],[.389,-.691],[.229,.011]],.033,[x,2.358,.091]]);
  rod(g,shadow,[[x,2.113,.119],[d*.715,2.417,.121],.093]);
  blob(g,shadow,[[d*.712,2.414,.119],[.101,.107,.072],null,9]);
  rod(g,shadow,[[x,2.167,.121],[x+d*.488,1.844,.121],.088]);
  thread(g,shadow,[[[x+d*.319,1.751,.103],[x+d*.874,1.842,.103],[x+d*.857,2.25,.104]],.091]);
  blob(g,shadow,[[x+d*.857,2.25,.104],[.091,.105,.069],null,9]);
  if(d===1){
    for(const k of sides)rod(g,amber,[[x+k*.193,2.279,.162],[x+k*.116,2.084,.168],.023]);
  }else rod(g,brown,[[x-.227,2.238,.169],[x+.248,2.323,.169],.046]);
  star(g,hot,[[x,2.044,.172],.114,5]);
}
function paper(g,tint){
  box(g,tint,[[0,0,0],[.738,.712,.042],.021]);
  prism(g,tint,[[[-.365,.342],[.368,.342],[.174,.721]],.033,[0,0,-.018]]);
  for(const d of sides){
    rod(g,milk,[[d*.357,.324,.032],[0,-.013,.035],.014]);
    rod(g,tint,[[d*.329,.056,.012],[d*.672,.217,.012],.067]);
  }
  star(g,hot,[[.012,-.012,.052],.132,5]);
  bake(g);
}
function shadowPlay(g,d){
  const screen=group(g,'影窗',[0,2.54,.037]);
  const cloth=box(screen,amber,[[0,0,0],[6.187,2.972,.061]]);
  const sun=drum(screen,white,[[0,-.114,.042],1.096,1.096,.017,52,front]);
  for(const dir of sides)figure(g,dir);
  for(let j=0;j<26;j++){
    const a=j*Math.PI/13;
    box(g,brown,[[1.093*Math.cos(a),2.42+1.093*Math.sin(a),.097],[.149,.022,.023],0,[0,0,a+1.571]]);
  }
  const first=group(g,'车票折影',[0,2.207,.189]),second=group(g,'铜镜映影',[0,2.207,.266]);
  paper(first,brown);paper(second,blue);
  return frame=>{
    const {s}=frame;
    cloth.material=s.filter?frost:amber;sun.material=s.fixed?hot:white;
    first.position.x=moveTo(first.position.x,d*(s.slide-2)*.253,frame);
    first.rotation.z=moveTo(first.rotation.z,s.flip?0:Math.PI,frame);
    second.position.x=moveTo(second.position.x,d*(2-s.pan)*.259,frame);
    second.scale.setScalar(moveTo(second.scale.x,[1.27,1,.66][s.depth],frame));
    first.visible=!aligned(s)||Math.abs(second.position.x)>.01||Math.abs(second.scale.x-1)>.01;
  };
}
function proscenium(root,d){
  const g=group(root,'戏台',[0,0,d*.123]);
  g.rotation.y=d===1?0:Math.PI;g.userData.site=d===1?'stage':'beam';
  const show=shadowPlay(g,d);
  for(const x of sides){
    box(g,plum,[[x*3.62,2.366,.138],[1.168,4.657,.524],.082]);
    place(g,'valance',{at:[x*3.274,.027,.591],size:[.0118,.0093,.008],colors:{cloth:wine}});
    place(g,'baluster',{at:[x*4.052,0,.318],size:[.017,.048,.017]});
  }
  box(g,velvet,[[0,4.339,.247],[8.586,.554,.632],.104]);
  for(let j=-3;j<=3;j++){
    const x=j*1.007;
    blob(g,wine,[[x,4.256,.572],[.702,.459,.145],null,14]);
    thread(g,brass,[[[x-.55,4.122,.703],[x,3.874,.716],[x+.55,4.122,.703]],.026]);
    star(g,hot,[[x,4.167,.722],.127,5]);
  }
  for(let i=-13;i<=13;i++)blob(g,hot,[[i*.311,4.564,.644],[.071,.071,.064],null,8]);
  box(g,velvet,[[0,.572,.319],[8.608,1.143,.742],.13]);
  for(const y of [.215,1.046])box(g,brass,[[0,y,.691],[8.474,.052,.036]]);
  bake(g);return show;
}
export function showhouse(root){
  box(root,plum,[[0,2.214,0],[8.413,4.335,.246],.085]);
  return sides.map(d=>proscenium(root,d));
}
export function hall(root){
  for(const d of sides){
    const g=layer(root,d>0?'south':'north');
    g.position.z=d*6.658;g.rotation.y=d>0?Math.PI:0;
    box(g,plum,[[0,3.293,0],[16.339,6.689,.154]]);
    for(let j=-3;j<=3;j++){
      const x=j*2.208;
      box(g,velvet,[[x,2.073,.112],[1.963,3.447,.158],.075]);
      torus(g,copper,[[x,2.84,.21],.941,.035]);
      star(g,brass,[[x,2.841,.25],.56,6]);
      place(g,'globe',{at:[x,1.45,.29],size:.0042});
    }
    bake(g);
    const side=layer(root,d>0?'east':'west');side.position.x=d*8.057;side.rotation.y=-d*Math.PI/2;
    box(side,navy,[[0,2.664,-.076],[13.191,5.458,.116]]);
    for(let k=-3;k<=3;k++){
      place(side,'valance',{at:[k*1.778,.002,.467],size:[.0147,.0118,.009]});
      rod(side,brass,[[k*1.778,0,.201],[k*1.778,5.835,.201],.049]);
    }
    bake(side);
  }
  const roof=layer(root,'ceiling');
  box(roof,plum,[[0,6.636,0],[16.436,.184,13.639]]);
  for(let i=-6;i<=6;i++)box(roof,wine,[[i*1.296,6.43,0],[.23,.25,13.436]]);
  bake(roof);roof.traverse(n=>{n.castShadow=false});
}
