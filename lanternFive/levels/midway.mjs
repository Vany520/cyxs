import {T,blob,box,brass,drum,flat,front,glow,group,honey,milk,prism,radial,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {green,navy,pearl,rivet,ruby,walnut} from './studio.mjs';

export const aqua=0x38b7b3,cherry=0xdf3554,mint=0xa6edd6,cream=0xffebba,lemon=0xffc545,plum=0x824568;
export function canopy(g,[x,y,z,r=1,c=cherry,h=1.176]){
  const roof=group(g,'糖霜条纹顶',[x,y,z]);
  const count=16,sector=Math.PI*2/count,up=new T.Vector3(0,1,0);
  for(let i=0;i<count;i++){
    const a=i*sector,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
    const w=r*Math.sin(sector*.5),s=r*Math.cos(sector*.5),pitch=Math.atan2(h,s);
    const face=prism(roof,i%2?pearl:c,[[[0,0],[Math.hypot(s,h),-w],[Math.hypot(s,h),w]],.036,[0,h,0],[-Math.PI/2,pitch,0],0]);
    face.rotateOnWorldAxis(up,-a-sector*.5);
    blob(roof,i%2?c:pearl,[[dx,-.052,dz],[r*.096,r*.124,r*.219],[0,-a,0],9]);
    if(i%2===0)blob(roof,glow,[[dx,-r*.152,dz],[.071,.08,.074]]);
  }
  torus(roof,brass,[[0,.013,0],r,.069,flat]);
  drum(roof,brass,[[0,h,0],.111,.301,.327,14]);blob(roof,brass,[[0,h+.191,0],[.167,.208,.164]]);
  return roof;
}
export function stripe(g,[x,y,z,w=2.781,c=cherry]){
  const roof=group(g,'条纹檐',[x,y,z]);
  for(let i=-4;i<=4;i++){
    const u=i*w/9,shade=i%2?milk:c;
    box(roof,shade,[[u,.121,0],[w/9,.122,1.516],.043,[.357,0,0]]);
    blob(roof,shade,[[u,-.164,.706],[w/17.57,w/14,.111]]);
  }
  return roof;
}
export function spiral(g,[x,y,z,r=.596,c=cherry]){
  drum(g,milk,[[x,y,z],r,r,.159,21,front]);
  const path=Array.from({length:48},(_,i)=>[x+r*i*Math.cos(i*.411)/51,y+r*i*Math.sin(i*.411)/51,z+.079]);
  thread(g,c,[path,r*.079,54]);torus(g,c,[[x,y,z],r,.049]);
}
export function pony(g,[x,y,z,r=1,c=aqua]){
  const horse=group(g,'青瓷小马',[x,y,z]);horse.scale.setScalar(r);
  blob(horse,c,[[0,.506,0],[.648,.349,.314]]);
  blob(horse,c,[[.466,.769,0],[.254,.523,.25],[0,0,-.397]]);
  blob(horse,c,[[.686,1.098,0],[.325,.302,.243]]);
  blob(horse,pearl,[[.907,.969,0],[.24,.155,.182]]);
  blob(horse,ruby,[[0,.732,0],[.316,.167,.317]]);
  thread(horse,lemon,[[[-.536,.59,0],[-.879,.667,0],[-1,.39,0],[-1.138,.298,0]],.136]);
  for(let j=0;j<5;j++)blob(horse,lemon,[[.219+.083*j,.819+.111*j,0],[.135,.197,.193]]);
  for(const d of sides){
    blob(horse,navy,[[.765,1.139,d*.211],[.055,.064,.047]]);
    blob(horse,c,[[.541,1.372,d*.138],[.082,.185,.078],[0,0,.351]]);
    for(const k of sides){
      const p=[d*.543,.011+.206*Number(d===k),k*.156];
      rod(horse,c,[[d*.292,.497,k*.136],p,.11]);blob(horse,honey,[p,[.149,.091,.112]]);
    }
  }
  star(horse,brass,[[-.249,.521,.298],.15,5]);return horse;
}
export function berry(g,[x,y,z,r=1]){
  const fruit=group(g,'草莓花冠',[x,y,z]);fruit.scale.setScalar(r);
  blob(fruit,cherry,[[0,.1,0],[.788,.745,.676],null,19]);
  drum(fruit,cherry,[[0,-.288,0],.712,.253,.824,18]);
  for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
    const dx=i*.329+j%2*.142,dy=j*.207;
    const dz=.676*Math.sqrt(Math.max(.1,1-(dx/.788)**2-((dy-.1)/.745)**2));
    blob(fruit,cream,[[dx,dy,dz],[.047,.079,.051],[0,0,-dx],7]);
  }
  const leaves=group(fruit,'冠叶',[0,.72,0]);
  radial(7,(u,v,a)=>blob(leaves,green,[[.374*u,.043,.374*v],[.439,.075,.17],[0,-a,-.296]]));
  rod(leaves,green,[[0,.01,0],[.157,.573,0],.079]);return {fruit,leaves};
}
export function basket(g,[x,y,z,r=1,c=green]){
  const seat=group(g,'软垫舱',[x,y,z]);seat.scale.setScalar(r);
  box(seat,c,[[0,.148,0],[1.426,.342,.968],.139]);
  for(const d of sides){
    rod(seat,brass,[[d*.566,.246,0],[d*.566,1.278,0],.056]);
    rod(seat,brass,[[d*.566,1.278,0],[0,1.498,0],.056]);
  }
  box(seat,c,[[0,.506,.409],[1.426,.467,.172],.073]);
  box(seat,pearl,[[0,.717,.402],[1.452,.089,.214],.034]);
  star(seat,brass,[[0,.451,.497],.19,5]);
  return seat;
}
export function plane(g,[x,y,z,r=1]){
  const craft=group(g,'返航纸机',[x,y,z]);craft.scale.setScalar(r);
  for(const d of sides){
    const wing=group(craft,'纸机翼');wing.rotation.x=-d*.23;
    prism(wing,d<0?cream:milk,[[[1.071,0],[-.819,d*.831],[-.534,0]],.044,[0,0,0],flat]);
    rod(wing,d>0?cherry:aqua,[[.62,.053,-.177*d],[-.687,.053,-.733*d],.039]);
  }
  prism(craft,honey,[[[-.539,-.26],[1.037,0],[-.539,.015]],.063,[0,0,0]]);return craft;
}
export function stamp(g,[x,y,z,w=1,c=pearl]){
  const ticket=group(g,'票根',[x,y,z]);ticket.scale.setScalar(w);
  box(ticket,c,[[0,0,0],[1.035,.951,.091],.045]);
  for(const d of sides)box(ticket,cherry,[[0,d*.381,.05],[.944,.062,.029],.011]);
  for(let j=0;j<5;j++)rivet(ticket,walnut,[-.395,j*.127-.251,.036,.026]);
  star(ticket,aqua,[[.053,0,.073],.303,5]);return ticket;
}
