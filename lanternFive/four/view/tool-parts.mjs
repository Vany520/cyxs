import {T,box,brass,drum,front,honey,ink,jade,milk,oak,prism,red,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';

export const cobalt=0x34577d,berry=0xab3544,flax=0xffd892,pine=0x165957,steel=0xb6ced1;
export const lens=new T.MeshStandardMaterial({color:0x64c3d1,transparent:true,opacity:.52,roughness:.24});
export function disk(g,c,[x,y,z,r,t=.12]){return drum(g,c,[[x,y,z],r,r,t,28,front])}
export function rivet(g,[x,y,z],radius=.062){
  disk(g,brass,[x,y,z,radius,.048]);
  box(g,oak,[[x,y,z+.028],[radius*1.1,.016,.008],0,[0,0,.61]]);
}
export function print(g,c,[x,y,z,size=.18]){
  disk(g,c,[x,y,z,size,.06]);torus(g,c,[[x,y,z+.022],size,.023]);
  star(g,brass,[[x,y,z+.036],size*.69,5]);
}
export function sheet(g,c,[w,h,corner=.18]){
  const a=w/2,b=h/2;
  prism(g,c,[[[-a,b],[a-corner,b],[a,b-corner],[a,-b],[-a,-b]],.056,[0,0,-.028]]);
  for(const d of sides)box(g,flax,[[0,-b+.093,d*.041],[w-.13,.025,.016]]);
  if(corner>0)prism(g,honey,[[[0,0],[0,corner],[corner,0]],.019,[a-corner,b-corner,.04]]);
}
export function shaft(g,c,[x,y,z,length,r=.12]){
  const a=length/2;
  rod(g,c,[[x-a,y,z],[x+a,y,z],r,20]);
  for(const d of sides)rod(g,brass,[[x+d*(a-.11),y,z],[x+d*(a-.05),y,z],r+.018,20]);
}
export function ruler(g,c,[n,w=2.8,h=.56]){
  box(g,c,[[0,0,0],[w,h,.24],.045]);
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*(w-.53)/(n-1);
    box(g,i===0?red:ink,[[x,.114,.124],[.03,.194,.017]]);
    disk(g,pine,[x,-.093,-.121,.027,.012]);
  }
  for(const d of sides)rivet(g,[d*(w*.5-.15),-.135,.124],.042);
}
export function hoop(g,c,[x,r,t=.055]){
  torus(g,c,[[x,0,0],r,t]);torus(g,brass,[[x,0,.028],r-t,.023]);
}
export function frame(g,c,[w,h]){
  for(const d of sides){
    box(g,c,[[d*w/2,0,0],[.138,h+.116,.167],.034]);
    box(g,c,[[0,d*h/2,0],[w-.1,.133,.153],.022]);
    for(const j of sides)rivet(g,[d*w/2,j*h/2,.087],.046);
  }
}
export function shuttle(g,n,c){
  const pts=[[-1.6,0],[-1.31,.27],[-.81,.33],[1.24,.33],[1.52,.07],[1.26,-.27],[-1.17,-.28]];
  prism(g,honey,[pts,.21,[0,0,-.105]]);
  box(g,oak,[[.04,0,0],[1.98,.42,.234],.063]);
  for(let i=0;i<n;i++){
    const x=.61-i*1.24/(n-1);
    const wire=i<n*.5?berry:c;
    rod(g,wire,[[x,.32,.16],[x-.087,-.28,.16],.052]);
    rod(g,wire,[[x,.32,-.16],[x-.087,-.28,-.16],.052]);
    for(const d of sides)rod(g,wire,[[x+(d-1)*.043,.297*d,-.16],[x+(d-1)*.043,.297*d,.16],.052]);
  }
  disk(g,ink,[-1.225,.014,0,.078,.24]);torus(g,brass,[[-1.225,.014,.119],.083,.03]);
  thread(g,c,[[[-1.225,.014,.122],[-1.63,-.39,.29],[-.32,-.63,.32],[.56,-.49,.31]],.028,24]);
}
export function wings(g,[nose,weight]){
  for(const d of sides){
    prism(g,d<0?milk:flax,[[[1.48,0],[-1.248,d*.78],[-.96,0]],.06,[0,0,.025],[d*.37,0,0]]);
    rod(g,cobalt,[[1.48,0,.081],[-1.248,d*.72,.36],.021]);
    star(g,d<0?red:jade,[[-.76,d*.352,.286],.125,5]);
  }
  rod(g,oak,[[-1,0,0],[1.47,0,0],.053]);
  disk(g,weight,[nose,0,.17,.153,.22]);rivet(g,[nose,0,.288]);
}
