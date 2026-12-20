import * as T from 'three';
import {bake,blob,box,drum,group,mesh,prism,sides,star,tau,thread} from './mesh.js';

const colors=[0xf79a42,0x505080],chins=[0xffefdb,0x7776a6];
const gold=0xfab94a,navy=0x20305a;
function coat(boy){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=512;
  const pen=cv.getContext('2d'),g=pen.createLinearGradient(0,0,0,482);
  g.addColorStop(0,boy?'#494768':'#ffb252');g.addColorStop(.55,boy?'#595281':'#f99b48');
  g.addColorStop(1,boy?'#70669b':'#ffd2a0');pen.fillStyle=g;pen.fillRect(0,0,1024,512);pen.translate(512,0);
  if(!boy){
    pen.fillStyle='#fff1dc';pen.fill(new Path2D('M0 148 C-30 225 -39 262 -72 278 Q-120 282 -155 325 L-242 512 H242 L155 325 Q120 282 72 278 C39 262 30 225 0 148Z'));
    pen.fillStyle='#c9682f';
    for(const d of sides){
      pen.save();pen.scale(d,1);
      for(const j of [0,29,58])pen.fill(new Path2D(`M108 ${264+j} Q159 ${259+j} 202 ${212+j} Q177 ${278+j} 108 ${264+j}`));
      pen.fill(new Path2D('M30 179 Q24 125 45 63 Q71 91 30 179 M450 176 Q425 149 423 67 Q456 88 450 176'));
      pen.restore();
    }
    pen.fill(new Path2D('M0 159 Q-28 94 0 38 Q28 94 0 159 M512 179 Q480 95 512 44 M-512 179 Q-480 95 -512 44'));
  }
  let seed=130;
  for(let i=0;i<17000;i++){
    seed=seed*16807%2147483647;pen.fillStyle=i%2?'#ffffff15':'#36172e0f';
    pen.fillRect(seed%1024-512,Math.floor(seed/1024)%512,1,2.6);
  }
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return new T.MeshStandardMaterial({map:tex,roughness:.94});
}
function skull(){
  const geo=new T.SphereGeometry(1,48,32),pos=geo.attributes.position;
  for(let j=0;j<pos.count;j++){
    const a=(geo.attributes.uv.getX(j)-.5)*tau,v=pos.getY(j),f=Math.sqrt(Math.max(0,1-v*v));
    pos.setXYZ(j,Math.sin(a)*f*(.566-.045*v+.055*Math.exp(-10*(v+.39)**2)),.483*v,Math.cos(a)*f*.475);
  }
  geo.computeVertexNormals();return geo;
}
function ear(head,d,boy){
  const g=group(head,'Ear'+(d<0?'R':'L'),[d*.34,.213,-.026]);
  const angular=boy?.465:.411;
  const path=[[-.194,0],[-.102,.182],[.075,angular],[.125,angular+.013],[.163,angular-.035],[.191,.163],[.17,-.045]];
  const shell=prism(g,colors[+boy],[path,.103,[0,0,-.057],null,.042]);shell.scale.x=d;
  const lining=prism(g,boy?0xbe7393:0xff9980,[path,.012,[d*.036,.082,.091],null,.015]);
  lining.scale.set(d*.69,.66,1);
  for(let j=0;j<2;j++)blob(g,chins[+boy],[[d*(-.021+j*.062),.095+j*.032,.106],[.035,.067,.022],[0,0,d*.46],9]);
  return bake(g);
}
function eye(head,d,boy){
  const g=group(head,'Eye'+(d<0?'R':'L'),[d*.215,-.031,.431]);
  g.rotation.set(0,d*.345,d*(boy?.17:.078));
  blob(g,0x311e2a,[[0,0,0],[.121,.14,.043],null,20]);
  blob(g,0xffedce,[[0,-.009,.007],[.111,.128,.044],null,20]);
  blob(g,0x914222,[[-d*.009,-.012,.019],[.09,.124,.043],null,20]);
  blob(g,0xd78020,[[-d*.009,-.051,.035],[.079,.072,.031]]);
  blob(g,0x291b2c,[[-d*.01,.009,.052],[.068,.098,.029],null,18]);
  blob(g,0xfff8df,[[-.03,.064,.078],[.027,.028,.011]]);
  blob(g,0xffefd7,[[.035,-.03,.076],[.012,.013,.007]]);
  if(boy){
    thread(head,0x2c213f,[[[d*.131,.106,.468],[d*.225,.158,.394],[d*.302,.163,.345]],.018]);
  }else{
    thread(g,0x552936,[[[d*.053,.113,.01],[d*.11,.078,.016],[d*.154,.112,.01]],.012]);
    thread(g,0x552936,[[[d*.092,.068,.01],[d*.129,.053,.01],[d*.154,.072,.006]],.009]);
    blob(head,0xfd927f,[[d*.325,-.157,.374],[.075,.033,.021],[0,.56*d,0]]);
  }
  return bake(g);
}
export function daisy(g,at,r){
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    blob(g,0xfff8e8,[[at[0]+r*.6*Math.cos(a),at[1]+r*.6*Math.sin(a),at[2]],[r*.47,r*.269,r*.19],[0,0,a],9]);
  }
  blob(g,gold,[[at[0],at[1],at[2]+.018],[r*.366,r*.366,r*.23]]);
}
function postCap(head){
  const cap=group(head,'Post_cap',[.014,.411,-.003]);cap.rotation.z=-.055;
  drum(cap,navy,[[0,.056,0],.345,.295,.127,32]).scale.z=.94;
  blob(cap,0x32446c,[[0,.125,0],[.345,.078,.326],null,24]);
  drum(cap,0x885031,[[0,.036,0],.325,.317,.065,32]).scale.z=.954;
  blob(cap,navy,[[0,-.006,.237],[.31,.036,.201],null,24]);
  box(cap,gold,[[0,.106,.316],[.224,.131,.035],.019]);
  thread(cap,0xaa652a,[[[-.102,.158,.338],[0,.1,.34],[.102,.158,.338]],.008]);
  for(const d of sides)blob(cap,gold,[[d*.251,.032,.207],[.029,.029,.022]]);
  bake(cap);
  for(let j=0;j<3;j++)blob(head,0x423c69,[[.014-j*.096,.332-j*.04,.337+j*.004],[.17-j*.017,.062,.063],[0,0,.43+j*.1]]);
  star(head,gold,[[0,.146,.464],.07]);
}
const skins=[];
export function face(body,boy){
  const h=group(body,'Head',[0,boy?1.695:1.609,.023]);
  skins[+boy]??=coat(boy);
  mesh(h,skull(),{c:skins[+boy],name:'Flock'});
  const ears=sides.map(d=>ear(h,d,boy)),eyes=sides.map(d=>eye(h,d,boy));
  for(const d of sides){
    blob(h,chins[+boy],[[d*.093,-.148,.432],[.116,.08,.059]]);
    thread(h,0x412135,[[[0,-.146,.505],[d*.042,-.182,.498],[d*.092,-.165,.49]],.008]);
    for(let j=0;j<2;j++)thread(h,boy?0xc29475:0xad6749,[[[d*.263,-.132-.054*j,.439],[d*.477,-.111-.093*j,.373],[d*.69,-.094-.15*j,.249]],.0045]);
    if(boy)for(let j=0;j<2;j++){
      const tuft=prism(h,0x514a80,[[[.43,.023],[.571,-.034],[.694,.017],[.641,-.093],[.516,-.144],[.42,-.123]],.076,[0,-j*.104,.012],null,.017]);
      tuft.scale.x=d*(1-j*.056);
    }
  }
  blob(h,boy?0x402543:0xc96252,[[0,-.123,.496],[.051,.032,.03]]);
  blob(h,0xffcfad,[[-.012,-.114,.519],[.014,.006,.005]]);
  if(boy)postCap(h);
  else{daisy(h,[-.355,.283,.301],.125);daisy(h,[-.486,.187,.25],.078)}
  return {head:bake(h),eyes,ears};
}
