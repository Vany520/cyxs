import {T,bake,blob,box,brass,drum,front,group,honey,milk,oak,prism,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {hand,turntable,lacquer,midnight,teal,envelope} from './lettercraft.mjs';

const coral=0xeb4836,sky=0x3086b8,thread=0xffedd2,base=[3.23,0,2.24];
const heights=[1.23,1.37,1.58,1.25,3.78];
function wings(root){
  const g=hand(root,['燕尾纸鸢','kite','launch'],[0,1.2,.02]);
  for(const d of sides){
    const edge=[.632*d,.159];
    prism(g,d>0?coral:honey,[[[0,.741],edge,[0,.159]],.037,[0,0,0]]);
    prism(g,d>0?teal:sky,[[[0,.159],edge,[0,-.641]],.036,[0,0,0]]);
    rod(g,milk,[[0,.741,.04],[...edge,.04],.018]);rod(g,milk,[[0,-.641,.04],[...edge,.04],.018]);
    star(g,milk,[[.243*d,.292,.061],.117]);
  }
  rod(g,oak,[[0,.764,.049],[0,-.66,.049],.017]);
  rod(g,oak,[[-.64,.16,.049],[.64,.16,.049],.018]);
  blob(g,brass,[[0,.153,.091],[.113,.113,.041]]);
  const tail=group(g,'纸尾',[0,-.641,0]);
  rod(tail,honey,[[0,0,0],[0,-1,0],.016]);
  for(let i=1;i<=3;i++)for(const d of sides){
    const z=i*.291;
    prism(tail,i===2?milk:lacquer,[[[0,-z],[d*.172,-z+.094],[d*.146,-z-.089]],.037,[0,0,0]]);
  }
  bake(g);bake(tail);return {g,tail};
}
function spool(root){
  const g=group(root,'竹支架');
  box(g,teal,[[0,.156,0],[1.546,.303,.963],.082]);
  box(g,honey,[[0,.321,0],[1.635,.077,1.024],.021]);
  for(const d of sides){
    box(g,midnight,[[d*.65,.562,0],[.146,.57,.865],.028]);
    rod(g,oak,[[d*.65,.431,-.312],[d*.49,1.563,-.218],.057]);
    blob(g,brass,[[d*.49,1.563,-.218],[.084,.088,.082]]);
  }
  const knobs=sides.map(d=>{
    const k=hand(g,['线轴','kite',d>0?'unwind':'windIn'],[d*.37,.712,.421]);
    drum(k,oak,[[0,0,0],.294,.294,.328,20,front]);
    drum(k,d>0?sky:teal,[[0,0,.17],.26,.26,.059,16,front]);
    torus(k,honey,[[0,0,.203],.223,.02]);
    blob(k,brass,[[d*.118,.083,.26],[.072,.072,.105]]);return bake(k);
  });
  const fixed=group(g,'支架上的红结',[0,.566,.522]);
  blob(fixed,lacquer,[[0,0,0],[.077,.081,.053]]);
  const knot=blob(root,coral,[[0,.566,.518],[.066,.066,.064]]);
  bake(g);return {knobs,knot};
}
function line(g){
  const count=21,points=new T.BufferAttribute(new Float32Array(count*3),3);
  const path=new T.BufferGeometry().setAttribute('position',points);
  const wire=new T.Line(path,new T.LineBasicMaterial({color:thread}));wire.frustumCulled=false;g.add(wire);
  wire.material.userData.local=true;
  return (to,sag)=>{
    for(let i=0;i<count;i++){
      const u=i/(count-1);
      points.setXYZ(i,to.x*u-sag*.25*Math.sin(Math.PI*u),.62+(to.y-.49)*u-sag*4*u*(1-u),.56*(1-u)+u*(to.z+.153));
    }
    points.needsUpdate=true;
  };
}
export function kite(root){
  const rack=hand(root,['放飞台','kite'],base),{g,tail}=wings(rack);
  const {knobs,knot}=spool(rack),string=line(rack),mail=envelope(g,[0,-.529,.164],.434);
  return turntable((n,{dt=.016,time,skip,calm,kick})=>{
    const glide=n===4,blend=skip?1:1-Math.exp(-dt*(glide?3.1:10));
    const breeze=calm?0:Math.sin(time*3.4)*.102;
    g.position.x+=((glide?-.82+2*breeze:0)-g.position.x)*blend;
    g.position.y+=(heights[n]+(glide?breeze:.12*kick)-g.position.y)*blend;
    g.rotation.z=glide?-.34+breeze:n===3?-.39:.03*breeze;
    tail.rotation.z=-.54-breeze*2;tail.rotation.x=glide?.38:1.25;
    mail.visible=glide;
    for(const [i,k] of knobs.entries())k.rotation.z+=(n*(i?-1.46:1.46)-k.rotation.z)*blend;
    knot.position.y+=([1.03,.814,.692,.438,.891][n]-knot.position.y)*blend;
    string(g.position,n===3?.76:glide?.37:.041*n);
  });
}
