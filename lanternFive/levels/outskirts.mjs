import {T,bake,blob,box,brass,drum,group,milk,radial,rod,sides} from '../../lantern100/view/craft.js';
import {tide} from './020-tide.mjs';

const bankColors=[0x2f8270,0x4e9272,0x679e75,0x91b46c];
const pinks=[0xd77177,0xe78580,0xe9a08f,0xf7b794];
function border(g,meadow){
  for(let j=-8;j<=8;j++){
    const x=j*3.1,y=Math.cos(j*8.12),z=-17+Math.sin(j*12.32);
    blob(g,meadow?0xb8cb7f:0x6aaba0,[[x,-1.45,z],[5.6,2.13+y*.86,3.68],null,10]);
    blob(g,bankColors[Math.abs(j%4)],[[x,-1.55,z+3.01],[2.85,1.67-y*.44,2.75],null,9]);
    const high=1.82+Math.cos(j*2.5)*.68,u=z+4.11;
    drum(g,0x89614c,[[x,.36,u],.124,.21,2.61,7]);
    blob(g,bankColors[3-Math.abs(j%4)],[[x,high*.73,u],[.98,high,1.02],null,10]);
    for(const d of sides)blob(g,bankColors[Math.abs((j+d)%4)],[[x+.83*d,-.17,u+1],[1.23,.85+.31*y,1.14],null,9]);
  }
}
function lilies(g,[x,z],i){
  const y=-1.1;
  for(const d of sides){
    const u=x+d*.37,v=z+d*.5;
    blob(g,0x358684,[[u,y,v],[.72,.02,.63],null,9]);
    blob(g,d>0?0x84b965:0x579e61,[[u,y+.034,v],[.63,.055,.56],null,10]);
    rod(g,0xa8c978,[[u,y+.083,v],[u+d*.45,y+.078,v+.23],.022,5]);
  }
  if(i%3===0)return;
  radial(8,(u,v,a)=>blob(g,i%2?0xf69a97:milk,[[x+.2*u,y+.18,z+.2*v],[.28,.09,.14],[0,-a,.56],7]));
  blob(g,brass,[[x,y+.25,z],[.14,.13,.14],null,7]);
}
function reeds(g,x,z){
  blob(g,0x5b8574,[[x,-1.19,z],[1.7,.45,1.18],null,8]);
  for(let i=0;i<8;i++){
    const h=.68+Math.cos(13.4*i)*.45,u=x+Math.sin(i*2.36),v=z+.68*Math.cos(i);
    rod(g,0x91ac52,[[u,-1.06,v],[u+.15,h,v],.046,6]);
    blob(g,i%2?0xac7141:0xca9048,[[u+.15,h,v],[.11,.39,.11],[0,0,-.08],7]);
    blob(g,0x609045,[[u+.15,-.49,v],[.14,.76,.096],[.13*i,0,-.45],6]);
  }
}
function bloom(g,[x,y,z],size){
  radial(5,(u,v,a)=>blob(g,milk,[[x+u*size,y+.7*v*size,z-.7*v*size],
    [size*.87,size*.57,size*.55],[-.72,0,a],5]));
  blob(g,brass,[[x,y+.037,z+.031],[size*.83,size*.73,size*.73],null,6]);
}
function tree(g,[x,z],size){
  const wood=0x865440,y=1.65*size;
  drum(g,wood,[[x,y*.36,z],.16*size,.27*size,y+3,8]);
  for(let i=0;i<6;i++){
    const a=i*2.49,dx=Math.cos(a)*size,dz=Math.sin(a)*size,h=y+size*(1.81-i*.22);
    rod(g,wood,[[x,y*.47,z],[x+dx,h,z+dz],size*.094,6]);
    blob(g,pinks[i%4],[[x+dx,h,z+dz],[1.44*size,1.28*size,1.39*size],null,10]);
    for(let j=0;j<3;j++){
      const b=a+j*2.05;
      const u=x+dx+.61*size*Math.cos(b),v=h+.6*size*Math.sin(b);
      bloom(g,[u,v,z+dz+1.26*size],.083*size);
    }
  }
}
function finish(g){
  bake(g);
  for(const m of g.children){m.castShadow=false;m.receiveShadow=false;m.raycast=()=>{}}
}
export function pond(root,cascade=true){
  const g=group(root,'院外荷塘');border(g,false);
  for(const side of sides){
    for(const [i,[x,z]] of [[8.12,-.45],[9.6,-2.6],[7.83,-5.15],[11.47,-5.4],[9.8,-8.94],
      [13.7,-7.36],[8.19,3.35],[13.62,-2.52]].entries())lilies(g,[x*side,z+(side>0?.72:0)],i);
    for(const [x,z] of [[8,-8.73],[14,-5.12],[10.96,.69]])reeds(g,x*side,z);
    if(!cascade)for(const [i,[x,z]] of [[5.3,7.16],[2.13,9.62],[4.26,10.77],[.71,12.38]].entries()){
      lilies(g,[x*side,z+side*.764],i);
    }
  }
  finish(g);const flow=tide(root);
  if(!cascade)return time=>flow(time*.59);
  const foam=group(root,'落水泡沫',[1.51,-1.06,6.2]);
  radial(16,(u,v,a,i)=>blob(foam,i%2?0xd8fffa:0x9de8e1,
    [[u*.49,0,v*.42],[.31,.19+.08*Math.cos(a*5),.24],null,6]));
  finish(foam);
  return time=>{flow(time*.59);foam.scale.y=.82+.34*Math.sin(time*7.31)};
}
function walk(g){
  for(let i=0;i<8;i++){
    const x=Math.sin(i*.8)*.81,z=5.94+1.13*i;
    box(g,i%2?0xe1c790:0xeecfa4,[[x,-1.32,z],[2.43,.15,1.06],.052,[0,.089*x,0]]);
    for(const d of sides){
      const u=x+d*(1.96+i%2*.46);
      blob(g,bankColors[i%4],[[u,-1.28,z],[.91,.4,.86],null,8]);
      for(let n=0;n<3;n++)bloom(g,[u+.34*Math.sin(i+n*2),-.9,z+.32*Math.cos(i+n*2)],.106);
    }
  }
}
function falling(root){
  const count=40,petal=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xffc4b2}),count);
  root.add(petal);petal.frustumCulled=false;
  const tmp=new T.Object3D();tmp.scale.set(.09,.02,.059);
  return time=>{
    for(let i=0;i<count;i++){
      const t=(time*.127+i*.6123)%1;
      tmp.position.set((i%2?1:-1)*(7.26+i%7)+.6*Math.sin(i+t*6),4.67-t*5.21,-i%10+2*t);
      tmp.rotation.set(time+i,t*12,Math.cos(time+i));tmp.updateMatrix();petal.setMatrixAt(i,tmp.matrix);
    }
    petal.instanceMatrix.needsUpdate=true;
  };
}
export function orchard(root){
  const g=group(root,'后院花树');border(g,true);
  box(g,0x88ac62,[[0,-1.47,-4],[60,.21,39]]);
  walk(g);
  for(const side of sides){
    for(const [x,z,r] of [[9.33,-5.7,.97],[12.28,-8.4,1.07],[8.31,-10.07,.69],[10.61,-.62,.79]]){
      tree(g,[x*side,z+.5*side],r);
    }
    for(let i=0;i<11;i++){
      const x=(8.3+Math.cos(i*3)*.28)*side,z=i*1.52-10.95;
      blob(g,bankColors[i%4],[[x,-.74,z],[1.47,1.3+.59*Math.sin(i*5.48),1.53],null,9]);
      for(let j=0;j<3;j++)bloom(g,[x+Math.sin(2*j+i)*.46,.51+.54*Math.sin(i*5.48),z+j*.46-.46],.079);
    }
  }
  finish(g);return falling(root);
}
