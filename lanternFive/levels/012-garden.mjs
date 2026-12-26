import {bake,blob,bloom,box,brass,drum,flat,group,honey,milk,oak,radial,rod,sides,thread,torus} from '../../lantern100/view/craft.js';

const greens=[0x327d52,0x528e4c,0x73ab53,0x9bba55,0x287664];
const flowers=[0xf58585,0xffbd54,0xa58cdc,0xf1a6cb,milk];

export function bush(g,[x,y,z],{size=1,tone=0}={}){
  const scale=size;
  blob(g,greens[0],[[x,y+.29*scale,z],[.78*scale,.54*scale,.64*scale],null,8]);
  radial(11,(u,v,a,i)=>{
    const h=.44+.23*Math.sin(i*14+z);
    blob(g,greens[i%5],[[x+.48*u*scale,y+h*scale,z+.48*v*scale],
      [.53*scale,.15*scale,.24*scale],[0,-a,.4+h*.21],7]);
  });
  radial(3,(u,v,a,i)=>{
    const color=flowers[(tone+i%2)%flowers.length];
    bloom(g,color,[x+.37*u*scale,y+(.79+i*.085)*scale,z+.34*v*scale,.255*scale,-.69]);
  });
}

export function arch(g,[x,y,z],r){
  for(const d of sides){
    rod(g,oak,[[x+d*r,y,z],[x+d*r,y+2.44,z],.119]);
    for(let j=0;j<5;j++){
      const h=y+j*.5;
      blob(g,greens[(j+2)%5],[[x+d*r,h,z+.05],[.34,.29,.26],null,7]);
      if(j%2)bloom(g,milk,[x+d*r,h+.08,z+.3,.13,-.39]);
    }
  }
  torus(g,oak,[[x,y+2.44,z],r,.12,null,Math.PI]);
  for(let j=0;j<=18;j++){
    const a=j*Math.PI/18,px=x+r*Math.cos(a),py=y+2.44+r*Math.sin(a);
    blob(g,greens[j%5],[[px,py,z],[.35,.3,.29],[0,0,a],7]);
    if(j%2)bloom(g,j%3?0xf09393:milk,[px,py,z+.26,.19,-.25]);
  }
}

export function vine(g,[x,y,z],length){
  thread(g,greens[1],[[[x,y,z],[x+.12,y-length*.43,z+.07],[x-.19,y-length,z+.19]],.025]);
  for(let i=0;i<7;i++){
    const t=i/7,d=i%2?1:-1,k=1-t*.45;
    blob(g,greens[i%4+1],[[x+.16*Math.sin(t*5)+d*.137*k,y-t*length,z+t*.22+.06],
      [.286*k,.13*k,.102*k],[.26,0,-d*.83],7]);
  }
}

export function bedOfFlowers(g,[x,z],d){
  box(g,0x466d43,[[x,.1,z],[1.45,.36,d],.17]);
  for(let i=0;i<7;i++){
    const p=z+d*(i-3)/7,h=.75+.48*(1-i/7);
    bush(g,[x+.16*Math.sin(i*5),.11,p],{size:h,tone:i%5});
    drum(g,0xc5bc91,[[x-Math.sign(x)*.72,.04,p],.19,.25,.23,8]);
  }
}

export function courtyard(parent,[x,y,z]){
  const g=group(parent,'月季门外',[x,y,z]);
  box(g,0x94bd66,[[2.32,-.14,-3.65],[13,.19,7.6]]);
  for(let i=0;i<11;i++){
    const bend=Math.sin(i*.5)*.46;
    box(g,i%2?0xd6bd89:0xe9d6ac,[[bend,-.015,-i*.65],[2.6,.106,.64],.052,[0,bend*.18,0]]);
  }
  for(const d of sides){
    for(let j=0;j<7;j++)bush(g,[d*(2.18+Math.cos(j)*.26),0,-.58-j],{tone:(j+1)%5,size:1.07});
    box(g,honey,[[d*4.56,.79,-5.78],[5.88,.15,.14]]);
    for(let i=0;i<15;i++)box(g,milk,[[d*(1.8+i*.38),.8,-5.85],[.26,1.55,.1],.05]);
    for(let i=0;i<4;i++){
      const u=d*(2.8+i*1.36),h=1+Math.sin(i*2.41)*.61;
      blob(g,greens[i],[[u,h,-6.6],[1.4,1.83,1.28],null,9]);
    }
  }
  arch(g,[0,0,-4.13],1.48);
  return bake(g);
}

export function jug(g,[x,y,z],color){
  blob(g,color,[[x,y+.26,z],[.36,.32,.35]]);
  torus(g,brass,[[x,y+.52,z],.22,.044,flat]);
  torus(g,color,[[x-.32,y+.33,z],.151,.041]);
  bush(g,[x,y+.44,z],{size:.56,tone:2});
}
