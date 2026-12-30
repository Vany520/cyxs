import {T,bake,blob,bloom,box,brass,deep,drum,hot,layer,milk,place,rod,sides,teal,thread,torus} from './parts.mjs';

const panel=new T.MeshBasicMaterial({transparent:true,opacity:.12,color:0x85ffec,depthWrite:false});
const shades=[0x145d4e,0x329362,0x91c94f,0x30906a];
export function leaves(g,[x,y,z],scale=1){
  for(let j=0;j<8;j++){
    const a=j*2.41,r=(.48+j%3*.097)*scale,h=(.48+(j%4)*.123)*scale;
    const dx=Math.cos(a)*r,dz=-Math.sin(a)*r;
    const at=[x+dx*.612,y+h*.67,z+dz*.612];
    blob(g,shades[j%4],[at,[.574*scale,.066*scale,.205*scale],[0,a,.47+j%3*.161],9]);
    rod(g,0x71a959,[[x,y,z],[at[0],at[1]+.068*scale,at[2]],.014*scale]);
  }
}
function beds(g,width){
  box(g,deep,[[0,.215,-.096],[width,.49,.56],.069]);
  box(g,brass,[[0,.409,-.096],[width+.04,.063,.597]]);
  for(let j=0;j<11;j++){
    const x=(j-5)*width/11,y=.288+Math.abs(Math.sin(j*121.21))*.757;
    leaves(g,[x,.33,-.184],y);
    if(j%2===1)bloom(g,j%3?0xff917c:milk,[x,y+.412,.176,.232,-.6]);
  }
}
function eave(g,width){
  box(g,panel,[[0,2.29,0],[width,4.58,.045]]);
  for(const y of [.181,1.5,4.557])box(g,teal,[[0,y,0],[width,.107,.136]]);
  for(let j=-4;j<=4;j++){
    const x=j*width/8;
    box(g,teal,[[x,2.32,0],[.096,4.637,.123]]);
    if(j===4)continue;
    const r=width/16;
    torus(g,teal,[[x+r,3.465,.004],r,.042,null,Math.PI]);
    if(j%2)continue;
    thread(g,deep,[[[x,4.51,.08],[x+r*.728,4.018,.079],[x+r*2,3.78,.08],[x+r*3.981,4.55,.08]],.028]);
    for(let i=0;i<9;i++){
      const v=i/8;
      blob(g,shades[i%4],[[x+v*r*4,3.69+3.09*(v-.5)**2,.07],[.112,.244,.083],[0,0,i%2?.71:-.47],8]);
    }
  }
}
function rib(roof,z){
  const bends=[[-7.65,4.56,z],[-6.22,6.568,z],[-3.293,7.716,z],[0,8.173,z],[3.293,7.716,z],[6.22,6.568,z],[7.65,4.56,z]];
  thread(roof,deep,[bends,.093,26]);
  rod(roof,brass,[[-7.48,4.61,z],[7.48,4.61,z],.043]);
  for(const d of sides){
    rod(roof,teal,[[d*6.803,4.609,z],[d*4.264,7.38,z],.064]);
    rod(roof,teal,[[d*4.008,4.606,z],[d*4.008,7.391,z],.042]);
  }
}
export function greenhouse(root){
  for(const [side,x,z,angle,w] of [['north',0,-6.63,0,15.38],['south',0,6.63,2,15.38],['west',-7.69,0,1,13.26],['east',7.69,0,-1,13.26]]){
    const g=layer(root,side);g.position.set(x,0,z);g.rotation.y=angle*Math.PI/2;
    eave(g,w);beds(g,w);bake(g);
  }
  const top=layer(root,'ceiling');
  for(let i=-2;i<=2;i++)rib(top,i*3.31);
  for(const d of sides){
    for(const [x,y] of [[0,8.107],[3.29,7.716],[6.22,6.568]])rod(top,teal,[[d*x,y,-6.63],[d*x,y,6.63],.065]);
    for(const z of [-3.26,0,3.26]){
      rod(top,deep,[[d*4.92,4.578,z],[d*4.92,3.805,z],.02]);
      place(top,'globe',{at:[d*4.92,3.504,z],size:.0042});
    }
  }
  bake(top);
}
export function lotus(g,[x,y,z],size){
  const w=size;
  drum(g,0x329a64,[[x,y,z],w,w*.96,.036,15]);
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,r=w*.336;
    blob(g,i%2?0xff858c:0xffc3c0,[[x+Math.cos(a)*r,y+.16,z-Math.sin(a)*r],[w*.46,.066,w*.222],[0,a,.74],9]);
  }
  blob(g,hot,[[x,y+.222,z],[.116,.096,.112],null,9]);
}
