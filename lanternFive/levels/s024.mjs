import {blob,box,brass,drum,flat,honey,milk,oak,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {azure,green,handle,knob,moving,pearl,setPiece,wheel} from './studio.mjs';
import {foam,post,sand,scallop,slate,surf} from './marina.mjs';
import {quay} from './quay.mjs';

const clay=0xc68048;
function channel(g,[bit,x,z,angle]){
  const trench=handle(g,'cut'+bit,[x,.442,z]);trench.rotation.y=angle;
  box(trench,clay,[[0,0,0],[1.275,.103,.527],.051]);
  for(const d of sides)blob(trench,sand,[[0,.043,d*.329],[.78,.092,.131],null,9]);
  const plug=moving(trench,'可挖开的沙埂');
  for(let i=-1;i<=1;i++)blob(plug,0xfad493,[[i*.194,.151,0],[.229,.161,.38],null,8]);
  const current=moving(trench,'白沫的流向');
  box(current,surf,[[0,.087,0],[1.306,.084,.453],.041]);
  const bubbles=moving(current,'浪花');
  for(let j=-1;j<=1;j++)blob(bubbles,foam,[[.041*j,.133,j*.128],[.106,.041,.067]]);
  return (s,f)=>{
    plug.visible=!(s.sand&bit);current.visible=!plug.visible;
    bubbles.position.x=((f.time*.657+bit*.31)%1-.5)*(bit===1?-.98:.98);
    current.position.y=s.tide?.054:-.039;
  };
}
function dunes(g){
  box(g,sand,[[0,.175,0],[3.544,.448,2.32],.191]);
  const flow=[[1,-.843,.227,Math.PI],[2,.808,.502,-.393],[4,0,-.503,Math.PI/2]].map(path=>channel(g,path));
  drum(g,azure,[[0,.429,.159],.371,.404,.174,21]);
  const flood=moving(g,'漫上滩头的水');
  blob(flood,surf,[[1.312,.424,.895],[.793,.091,.594]]);
  torus(flood,foam,[[1.227,.464,.918],.475,.046,flat]);
  return (s,f)=>{flow.forEach(t=>t(s,f));flood.visible=s.tide===2};
}
function shellbed(g){
  blob(g,clay,[[0,.134,0],[1.286,.349,.984],null,10]);
  for(const d of sides)blob(g,slate,[[d*.856,.346,-.082],[.298,.243,.299],null,8]);
  const shell=handle(g,'take',[0,.278,.168]);scallop(shell,[0,0,0,1.01,milk]);
  const marks=moving(g,'两道蓝痕');
  for(const d of sides)rod(marks,green,[[d*.427,.464,-.197],[d*.426,.462,.311],.074]);
  return s=>{
    marks.visible=s.pearl;shell.position.y=s.pearl?.937:s.tide===1?.332:.043;
    shell.rotation.x=s.pearl?-.274:s.tide===1?-.706:-1.184;
  };
}
function dam(g){
  box(g,clay,[[0,.202,0],[2.492,.391,1.38],.133]);
  const blocks=[1,2,4].map((bit,i)=>{
    const x=(i-1)*.745,block=handle(g,'wall'+bit,[x,.72,0]);
    box(block,slate,[[0,0,0],[.702,.693,.681],.128]);
    if(bit!==2)box(block,surf,[[0,.096,.331],[.318,.074,.036],.017]);
    return s=>{block.position.z=s.stones&bit?.077:.482;block.rotation.x=s.stones&bit?0:-.447};
  });
  const press=handle(g,'press',[0,1.623,-.101]);
  box(press,honey,[[0,0,0],[2.369,.284,.614],.068]);
  for(const d of sides)rod(press,oak,[[d*.443,0,0],[d*.443,.413,0],.084]);
  rod(press,red,[[-.534,.407,0],[.534,.407,0],.094]);
  return s=>{blocks.forEach(t=>t(s));press.position.y=s.bank?1.197:1.721};
}
function weir(g){
  for(const d of sides)post(g,[d*.837,0,2.13,.182]);
  const gate=handle(g,'walk');
  for(let j=0;j<4;j++)box(gate,j%2?green:oak,[[0,.221+.284*j,0],[1.636,.278,.346],.024]);
  const crank=wheel(g,'flood',[0,1.716,.248,.43,red]);knob(g,'drain',[.844,.685,.286,brass,.237]);
  return s=>{gate.position.y=s.tide?.775:0;crank.rotation.z=s.tide?1.747:0};
}
function set(g){
  const inlet=moving(g,'潮口'),outlet=moving(g,'退水沟');
  for(const gully of [inlet,outlet]){
    const path=gully===inlet?[[-4,.041,1.422],[-2.378,.041,.148],[-1.72,.041,-2.79],[0,.041,-3.029]]:
      [[0,.041,-3.095],[.437,.041,-4.746],[-.464,-.075,-5.882],[-.24,-1.188,-6.211]];
    thread(g,clay,[path,.259]);thread(gully,surf,[path.map(([x,y,z])=>[x,y+.051,z]),.248]);
  }
  for(const d of sides)for(let i=0;i<3;i++){
    const x=d*(3+i*1.024),h=1.261+Math.sin(i*3+d)*.493;
    drum(g,sand,[[x,h*.5,-4.751],.676,.887,h,9]);
    for(let k=-1;k<=1;k++)box(g,sand,[[x+k*.472,h,-4.551],[.228,.491,.315],.066]);
  }
  return s=>{inlet.visible=!!s.tide;outlet.visible=s.tide===1||s.tide===3};
}
export const build=({level})=>setPiece(level,quay,{parts:{dunes,shellbed,dam,weir},set});
