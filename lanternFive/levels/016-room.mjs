import {T,bake,blob,bloom,box,brass,drum,flat,glow,group,honey,milk,oak,paint,radial,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {deck} from '../../lanternBox/rooms/workshop.mjs';
import {bush,courtyard,jug,vine} from './012-garden.mjs';

export const berry=0xae3953,sage=0x6daa89,cedar=0x9c5737,pink=0xf7a6a5;

function curtains(g,x){
  for(let i=-2;i<=2;i++){
    const edge=x+i*.204;
    thread(g,i%2?berry:0xc94860,[[[edge,4.62,-4.23],[edge-.11,3.61,-4.173],
      [x+i*.096,2.46,-4.173],[edge+.08,.22,-4.21]],.156]);
  }
  torus(g,honey,[[x,2.42,-4.18],.366,.071,flat]);
  for(const d of sides){
    const u=x+.096*d;
    rod(g,brass,[[x,2.43,-3.83],[u,2.02,-3.78],.036]);
    drum(g,honey,[[u,1.91,-3.768],.061,.136,.24,10]);
    blob(g,brass,[[u,2.078,-3.769],[.088,.095,.088]]);
  }
  vine(g,[x+.4,4.81,-4.01],1.51);
}

function windows(g){
  box(g,oak,[[0,4.56,-4.59],[13.37,.34,.4],.072]);
  box(g,honey,[[0,4.37,-4.4],[13.28,.075,.11]]);
  for(const x of [-6.25,-4.52,-.27,2.95,6.29])box(g,oak,[[x,2.26,-4.67],[.25,4.52,.25],.041]);
  for(let i=0;i<8;i++){
    const x=.162+i*.804;
    box(g,cedar,[[x,.682,-4.59],[.792,1.41,.197],.064]);
    box(g,0xbc7950,[[x,.699,-4.482],[.656,1.041,.093],.043]);
    box(g,cedar,[[x+.36,2.84,-4.67],[.077,3.17,.114]]);
  }
  for(const y of [2.21,3.45])box(g,cedar,[[3,y,-4.62],[6.62,.091,.149]]);
  box(g,oak,[[3,1.42,-4.55],[6.81,.179,.88],.059]);
  for(const x of [-4.62,-.097,6.21])curtains(g,x);
  jug(g,[2.64,1.512,-4.27],milk);jug(g,[5.36,1.51,-4.36],0xe4a277);
  for(let j=0;j<4;j++)vine(g,[j*1.84+.59,4.61,-4.42],.55+.63*Math.cos(j)**2);
}

function books(g){
  const colors=[berry,0x226c61,0xd79758,0x824158,0x386785];
  box(g,oak,[[-5.61,1.91,-2.89],[1.76,3.83,2.09],.097]);
  for(let row=0;row<4;row++){
    const y=row*.94+.14;
    for(let j=0;j<7;j++){
      const x=-6.326+j*.232,h=.59+Math.sin(4*(row+j))*.17;
      box(g,colors[(2*row+j)%5],[[x,y+h/2,-1.798],[.208,h,.441],.031]);
      for(const stripe of [.114,h-.12])box(g,brass,[[x,y+stripe,-1.567],[.162,.029,.022]]);
    }
    box(g,cedar,[[-5.619,y-.08,-2.35],[1.97,.142,1.872],.042]);
  }
  for(let i=0;i<3;i++){
    const y=.34*i+.2;
    box(g,colors[i], [[-5.43,y,-.941],[1.45,.315,1.028],.062,[0,i*.112,0]]);
    box(g,milk,[[-5.43,y,-.924],[1.46,.204,1.041],.046,[0,i*.112,0]]);
  }
  drum(g,brass,[[-5.57,1.116,-.96],.144,.331,.134]);
  rod(g,oak,[[-5.57,1.12,-.96],[-5.57,1.835,-.96],.062]);
  drum(g,glow,[[-5.57,1.974,-.96],.218,.542,.423,12]);
  torus(g,brass,[[-5.57,1.761,-.96],.538,.034,flat]);
  vine(g,[-6.38,3.912,-1.396],2.18);
}

function rug(g){
  drum(g,0x87334a,[[0,.028,.14],3.42,3.48,.052,64]);
  drum(g,berry,[[0,.063,.14],3.271,3.28,.032,64]);
  for(const r of [3.36,3.01,2.93])torus(g,0xf6b18f,[[0,.081,.14],r,.024,flat]);
  for(let i=0;i<52;i++){
    const a=i*Math.PI/26,x=Math.sin(a),z=Math.cos(a);
    blob(g,i%2?0xe2787b:0xf3a383,[[x*3.397,.046,z*3.397+.14],[.254,.034,.16],[0,a,0],8]);
    if(i%4===0)bloom(g,milk,[x*2.81,.078,z*2.81+.14,.154,-Math.PI/2]);
    else blob(g,0xe2b56a,[[x*2.83,.087,z*2.83+.14],[.124,.018,.051],[0,a+.59,0],6]);
  }
}

function railing(g,d){
  const x=6.491*d;
  for(let j=0;j<5;j++){
    const z=-4.27+2.071*j;
    box(g,cedar,[[x,.409,z],[.219,.878,.213],.042]);
    box(g,honey,[[x,.813,z],[.296,.113,.307],.045]);
    blob(g,brass,[[x,.937,z],[.103,.113,.103],null,8]);
  }
  for(let j=0;j<24;j++){
    const z=-4.27+.345*j;
    if(j%6)rod(g,0xbd7046,[[x,.112,z],[x,.728,z],.045]);
  }
  box(g,oak,[[x,.718,-.124],[.179,.142,8.43],.061]);
  box(g,honey,[[x,.778,-.124],[.183,.059,8.43],.025]);
  box(g,cedar,[[x,.112,-.124],[.246,.177,8.43],.051]);
  for(let i=0;i<13;i++)box(g,i%2?0x844731:0x9a593e,[[x,-3.093,4.54-i*.759],[.169,5.63,.745]]);
}

const pullRing=new T.TorusGeometry(.134,.029,4,12);

function linenDrawer(g,[x,y],color){
  box(g,oak,[[x,y,5.019],[2.342,.909,.239]]);
  box(g,color,[[x,y,5.157],[2.175,.759,.118],.045]);
  box(g,0xd78959,[[x,y,5.226],[1.933,.543,.048]]);
  for(const d of sides){
    const u=x+.531*d;
    drum(g,brass,[[u,y+.053,5.276],.073,.079,.146,10,[Math.PI/2,0,0]]);
    const handle=new T.Mesh(pullRing,paint(0xf1ac54));
    handle.position.set(u,y-.072,5.336);g.add(handle);
  }
  radial(6,(u,v,a)=>blob(g,milk,[[x+.105*u,y+.105*v,5.27],[.084,.042,.028],[0,0,a],5]));
  blob(g,brass,[[x,y,5.302],[.069,.069,.028],null,6]);
}

function woodwork(g){
  box(g,0x5b3329,[[0,-3.15,0],[12.922,5.85,9.944]]);
  for(const d of sides)railing(g,d);
  for(const h of [-.142,-.468,-2.53,-4.642]){
    box(g,cedar,[[0,h,5.087],[13.223,.222,.303],.062]);
    box(g,honey,[[0,h+.087,5.159],[13.251,.053,.222],.025]);
  }
  for(let j=0;j<6;j++){
    const x=(j-2.5)*2.56;
    box(g,oak,[[x,-3.159,5.142],[.197,5.766,.294],.054]);
    box(g,brass,[[x,-.619,5.15],[.23,.127,.339],.032]);
    if(j<5){
      linenDrawer(g,[x+1.28,-1.013],0xb26741);
      linenDrawer(g,[x+1.28,-1.986],0x974832);
    }
  }
  for(let i=-10;i<=10;i++){
    const x=i*.608;
    box(g,i%2?0x9d5233:0x8e452f,[[x,-4.281,4.986],[.592,3.416,.117]]);
    if(i%4===0)box(g,honey,[[x,-3.568,5.044],[.076,1.371,.044]]);
  }
}

export function room(root){
  const g=group(root,'窗边的卧室');
  deck(g,'D',{w:13,d:10});woodwork(g);windows(g);books(g);rug(g);
  courtyard(root,[-2.32,0,-4.53]);
  for(let i=0;i<6;i++)bush(g,[.71+i*1.064,.66,-5.48],{tone:i%5,size:1.35});
  for(const d of sides){
    bush(g,[d*5.97,0,3.72],{tone:2,size:1.31});
    bush(g,[d*5.097,0,4.52],{tone:1,size:.79});
    bush(g,[d*6.14,0,2.81],{tone:0,size:.75});
  }
  bake(g);
}
