import {T,blob,box,brass,drum,front,group,honey,milk,prism,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {navy,pearl,walnut} from './studio.mjs';
import {harborLamp} from './marina.mjs';
import {toy as stuffedPig} from './s016.mjs';

export const cobalt=0x275690,poppy=0xd4493f,tile=0xc65845,linen=0xfff6da,lagoon=0x47b7bc,denim=0x5498c5;
export function pole(g,[x,z,h=2.811]){
  drum(g,cobalt,[[x,h*.5,z],.089,.108,h,12]);
  for(const y of [.136,h-.241])drum(g,brass,[[x,y,z],.155,.159,.171,12]);
  blob(g,linen,[[x,h,z],[.147,.161,.149]]);
}
export function peg(g,[x,y,z,r=1,c=poppy]){
  const clip=group(g,'木衣夹',[x,y,z]);clip.scale.setScalar(r);
  for(const d of sides)box(clip,c,[[0,.038,d*.069],[.187,.726,.091],.027,[d*.127,0,0]]);
  for(let i=-1;i<=1;i++)torus(clip,brass,[[i*.056,0,.019],.124,.024,[0,Math.PI/2,0]]);
  return clip;
}
// 布顶固定，布边只随风轻摆。颜色沿顶点织出双线，避免另取纹理。
export function sheet(g,[x,y,z,w,h,c=linen,hem=cobalt]){
  const cloth=group(g,'晾着的布',[x,y,z]),cols=12,rows=18;
  const geo=new T.PlaneGeometry(w,h,cols,rows);geo.translate(0,-h/2,0);
  const pos=geo.attributes.position,colors=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){
    const row=Math.floor(i/(cols+1)),stripe=row===rows-3||row===rows-1;
    new T.Color(stripe?hem:c).toArray(colors,i*3);
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.93});mat.userData.local=true;
  const panel=new T.Mesh(geo,mat);panel.castShadow=panel.receiveShadow=true;cloth.add(panel);
  for(const d of sides)peg(g,[x+d*w*.37,y,z,.512,hem]);
  const wind=(time,gust=1)=>{
    for(let i=0;i<pos.count;i++){
      const t=-pos.getY(i)/h,u=pos.getX(i)/w;
      const swell=.202+.174*Math.sin(time*2.183+x+t*2.241+u*1.557);
      pos.setZ(i,t*gust*swell+.063*Math.sin(u*17.185+t*1.86+time*.803));
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
  };
  wind(0);return {cloth,wind};
}
export function yarn(g,[x,y,z,r=.52,c=poppy]){
  const ball=group(g,'绒线球',[x,y,z]);ball.scale.setScalar(r);
  blob(ball,c,[[0,0,0],[.963,.967,.968]]);
  for(let j=0;j<8;j++)torus(ball,j%4?c:0xff9873,[[0,0,0],.961,.063,[j*1.033,j*.828,j*.581]]);
  return ball;
}
export function shark(g,[x,y,z,r=1]){
  const toy=group(g,'蓝鳍布鲨鱼',[x,y,z]);toy.scale.setScalar(r);
  blob(toy,denim,[[.013,0,0],[.967,.448,.491],null,22]);
  blob(toy,linen,[[.16,-.182,.067],[.783,.29,.463],null,17]);
  prism(toy,cobalt,[[[-.294,.343],[-.238,.798],[.184,.361]],.139,[0,0,-.083],null,.071]);
  for(const d of sides){
    blob(toy,denim,[[-.988,.212*d,0],[.166,.403,.151],[0,0,d*.617]]);
    blob(toy,cobalt,[[-.056,-.169,.492*d],[.171,.362,.123],[d*-.753,0,-.781]]);
    blob(toy,navy,[[.567,.081,.393*d],[.068,.081,.059]]);
    blob(toy,milk,[[.584,.11,.444*d],[.019,.021,.018]]);
    for(let j=0;j<3;j++)rod(toy,cobalt,[[.254-.077*j,.133,.461*d],[.224-.077*j,.039,.487*d],.013]);
    thread(toy,walnut,[[[.948,-.037,.011],[.895,-.102,.177*d],[.748,-.102,.31*d]],.019]);
  }
  for(let j=-3;j<=2;j++)rod(toy,pearl,[[j*.106,.235,.409],[j*.106+.038,.289,.369],.014]);
  return toy;
}
export function piglet(g,[x,y,z,r=1]){
  const toy=group(g,'攒着阳光的豆袋小猪',[x,y-r*.55,z]);toy.scale.setScalar(r);
  const nap=stuffedPig(toy);nap.visible=false;
  return toy;
}
export function trunk(g,[x,y,z,r=1],packed=false){
  const trunk=group(g,'耐雨箱',[x,y,z]);trunk.scale.setScalar(r);
  box(trunk,cobalt,[[0,.667,0],[1.572,1.139,1.026],.118]);
  for(const d of sides){
    box(trunk,brass,[[d*.643,.673,0],[.127,1.156,1.076],.048]);
    for(const k of sides)drum(trunk,navy,[[d*.584,.123,k*.394],.137,.137,.22,12,front]);
  }
  drum(trunk,navy,[[0,.661,.516],.414,.426,.086,22,front]);
  torus(trunk,brass,[[0,.669,.564],.426,.061]);
  const lid=group(trunk,'防雨盖',[0,1.229,-.518]);
  box(lid,lagoon,[[0,0,.522],[1.689,.205,1.132],.076]);
  torus(lid,honey,[[0,.122,.421],.214,.041,null,Math.PI]);
  const bundle=group(trunk,'两个侧袋');
  for(const d of sides)box(bundle,0x98664d,[[.921*d,.497,0],[.428,.704,.771],.121]);
  piglet(bundle,[-.926,.969,0,.571]);shark(bundle,[.94,1.066,0,.454]).rotation.z=.953;
  const lamp=harborLamp(trunk,[0,.344,.541,.711]);
  bundle.visible=lamp.visible=packed;
  return {trunk,bundle,lamp,lid};
}
