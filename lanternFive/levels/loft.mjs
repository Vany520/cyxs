import {bake,box,drum,front,group,paint,rod,sides,star,torus} from '../../lantern100/view/craft.js';

const beam=0x382639,rivet=0xaf7140,night=0x20334c;
const halls={
  2:[0x672e39,0x9f5140,0xffbf70],5:[0x2d354e,0x4a4d60,0x6bb3b9],
  6:[0x402439,0x794143,0xffaa63],7:[0x203648,0x2d5360,0xe69a58],
  8:[0x602f39,0x8e4440,0xffac55],10:[0x1f334d,0x2d435f,0x7597c2]
};
function wall(g,[base,trim]){
  box(g,base,[[0,2,-9.4],[74,36,1]]);
  for(let j=-7;j<=7;j++){
    const x=j*4.56;
    box(g,beam,[[x,3,-8.601],[.386,32,.568]]);
    for(const d of sides)rod(g,trim,[[x,6.38,-8.58],[x+2.28*d,9.32,-8.58],.154]);
    drum(g,rivet,[[x,6.59,-8.234],.115,.109,.128,9,front]);
  }
  for(const y of [1,5.45,9.49,13.67]){
    box(g,beam,[[0,y,-8.25],[72,.412,.472]]);
    box(g,trim,[[0,y+.233,-8.204],[72,.075,.565]]);
  }
}
function atticWindows(g,id,[,trim,glow]){
  const glass=paint(glow,true),r=id===2?1.23:.96;
  for(let i=-5;i<5;i++){
    const x=(i+.5)*4.56,y=7.39;
    drum(g,glass,[[x,y,-8.744],r,r,.15,22,front]);
    for(const d of sides)torus(g,d>0?beam:trim,[[x,y,-8.575],r+.088*d,.099]);
    for(const a of [0,Math.PI/2])box(g,beam,[[x,y,-8.507],[.112,2*r,.101],0,[0,0,a]]);
    if(id===10)star(g,0xffc578,[[x,y,-8.407],.311]);
    if(id!==2)continue;
    box(g,glass,[[x,6.69,-8.739],[r*2,1.367,.149]]);
    for(const d of sides)box(g,beam,[[x+r*d,6.726,-8.54],[.223,1.397,.125]]);
  }
}
function chains(g,id,[,trim,glow]){
  for(let i=-3;i<=3;i++){
    const x=i*4.56,r=i%2===0?1.63:1.238,y=7.45+.3*Math.cos(3*i);
    torus(g,trim,[[x,y,-7.98],r,.192]);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      rod(g,trim,[[x,y,-7.962],[x+r*Math.sin(a),y+r*Math.cos(a),-7.962],.084]);
    }
    drum(g,rivet,[[x,y,-7.836],.28,.28,.275,10,front]);
    for(const d of sides){
      const u=x+d*r;
      rod(g,id===5?beam:glow,[[u,1.4,-7.989],[u,y,-7.989],.059]);
    }
  }
}
function flues(g,id,[,trim]){
  for(let i=-4;i<=4;i++){
    const x=(i+.5)*4.56;
    for(const d of sides){
      const u=x+d*.69;
      rod(g,trim,[[u,.05,-7.763],[u,10.7,-7.763],.366]);
      for(const y of [6,8.764])drum(g,rivet,[[u,y,-7.763],.45,.45,.222,12]);
    }
    if(id===8)box(g,beam,[[x,7.15,-7.71],[2.64,.312,.928]]);
  }
}
function floor(g,id){
  const shade=halls[id]?.[0]??night,frontZ=id===4?5.72:id===1?4.72:5.08;
  const top=id===1||id===4?-5.58:-.65;
  box(g,shade,[[0,top-6,0],[13.36,12,2*frontZ]]);
  for(const d of id===4?sides:[1]){
    const z=d*(frontZ+.061);
    for(const y of [top-.27,top-3.92,top-7.64])box(g,beam,[[0,y,z],[13.7,.39,.292]]);
    for(let j=-2;j<=2;j++){
      const x=j*3.24;
      box(g,beam,[[x,top-5.12,z],[.38,10.07,.249]]);
      for(const side of sides)rod(g,beam,[[x,top-2.1,z],[x+side*1.48,top-.16,z],.134]);
      drum(g,rivet,[[x,top-.25,z+.17*d],.103,.102,.16,9,front]);
      if(j===2)continue;
      const pane=paint(id===5||id===10?0x58859a:0xc6824e,true);
      box(g,pane,[[x+1.62,top-2.13,z],[1.65,1.766,.097]]);
      for(const a of [0,Math.PI/2])box(g,beam,[[x+1.62,top-2.13,z+d*.057],[.106,1.84,.093],0,[0,0,a]]);
    }
  }
}
function tiles(g){
  for(let j=0;j<4;j++){
    const y=-.755-.489*j,z=5.684+.869*j;
    box(g,night,[[0,y,z],[13.66,.241,1.125],0,[.506,0,0]]);
    for(let i=-12;i<=12;i++){
      rod(g,(i+j)%2?0xb95144:0xc96049,[[i*.554,y+.368,z-.46],[i*.554,y-.147,z+.479],.283,8]);
    }
  }
}

// 老屋的上下层仅作远景。合并静态网格，不占拾取或阴影预算。
export function loft(root,id){
  const shell=group(root,'阁楼剖面'),hall=halls[id];
  if(id===3||id===9)tiles(shell);else floor(shell,id);
  if(hall){
    wall(shell,hall);
    const detail=id===5||id===7?chains:id===8?flues:atticWindows;
    detail(shell,id,hall);
  }
  bake(shell);
  shell.traverse(n=>{if(n.isMesh){n.castShadow=n.receiveShadow=false;n.raycast=()=>{}}});
}
