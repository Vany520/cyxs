import {ball,bead,lock,patch,pipe,sides,tau,tint} from './sculpt.js';

export const gold=0xffb746,honey=0xbd661f,bronze=0xb67448,strap=0x925332;
export const ink=0x393352,navy=0x373452,lining=0x394275,trim=0xa56642,emerald=0x078462;
export const yellow=0xffcf1b,fold=0xe99911,ivory=0xffecd8;
export function stud(g,[x,y,z],r){
  ball(g,'hide',[honey,[x,y,z],[r*1.08,r*1.08,r*.42]]);
  bead(g,'brass',[gold,[x,y,z+r*.26],r*.89,r*.113]);
  ball(g,'pin',[0xffc35e,[x,y,z+r*.31],[r*.78,r*.78,r*.45],null,24]);
  if(g.fine)ball(g,'glint',[0xffebae,[x-r*.28,y+r*.37,z+r*.66],[r*.19,r*.072,r*.045],[0,0,.51],10]);
}
export function daisy(g,[x,y,z],r){
  for(let i=0;i<8;i++){
    const a=tau*(i+.48)/8,c=Math.cos(a),s=Math.sin(a);
    const at=[x+c*r*.62,y+s*r*.62,z+Math.sin(i*4.7)*r*.055];
    ball(g,'silk',[i%2?0xfffbf0:0xffeee5,at,[r*.43,r*.257,r*.184],[0,-.12,a],18]);
  }
  ball(g,'satin',[0xffb000,[x,y,z+.134*r],[.333*r,.333*r,.239*r],null,22]);
  if(g.fine)for(let i=0;i<19;i++){
    const a=i*2.399,k=.27*Math.sqrt(i/19);
    ball(g,'matte',[0xffbc13,[x+Math.cos(a)*k*r,y+Math.sin(a)*k*r,z+(.365-k*k)*r],
      [r*.046,r*.046,r*.036],null,7]);
  }
}
export function badge(g,[x,y,z],spec){
  const [w,h,depth,dir=1]=spec;
  for(let i=0;i<8;i++){
    const a=tau*i/8,k=tau*(i+1)/8,r=i%2?.33:1,s=i%2?1:.33;
    patch(g,'pin',[2,2,(u,v)=>{
      const px=(1-u)*Math.cos(a)*r+u*Math.cos(k)*s,py=(1-u)*Math.sin(a)*r+u*Math.sin(k)*s;
      const c=tint(i%2?0xffa92c:0xffe285,0xfff8b6,1-v);
      return [x+px*w*v,y+py*h*v,z+dir*depth*(1-v),c,1.21+.33*(1-v)];
    },{flip:dir>0}]);
  }
  for(const d of sides){
    const corners=[[0,h],[w*.235,h*.235],[w,0],[w*.235,-h*.235],[0,-h]];
    pipe(g,'brass',[gold,corners.map(([i,j])=>[x+i*d,y+j,z]),Math.max(.55,w*.056),{length:4}]);
  }
}
export function piping(g,[c,at],dimensions){
  const [w,h,corner=6,r=1.35]=dimensions;
  const [x,y,z]=at,pts=[];
  for(let i=0;i<4;i++){
    const cx=x+(w/2-corner)*(i===0||i===3?1:-1),cy=y+(h/2-corner)*(i<2?1:-1);
    for(let j=0;j<4;j++){
      const a=(i+j/3)*Math.PI/2;
      pts.push([cx+Math.cos(a)*corner,cy+Math.sin(a)*corner,z]);
    }
  }
  lock(g,'hide',[c,[...pts,pts[0]],r,{length:48,n:8}]);
}
