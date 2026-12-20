import * as T from 'three';
import {bake,blob,box,drum,group,paint,prism,sides,star,thread,torus} from './mesh.js';
import {daisy} from './faces.js';

const gold=0xf4b348,green=0x109977,brown=0x854627,cream=0xffefd7;
const navy=0x283558,yellow=0xffcc1d,ink=0x262746;
export function leg(body,d,boy){
  const side=d<0?'R':'L',mid=boy?.667:.607;
  const g=group(body,'Leg_'+side,[d*.156,mid,0]);
  const boot=group(g,'Boot_'+side,[0,.145-mid,.014]);
  const pants=boy?ink:yellow;
  drum(g,pants,[[0,-.14,0],.144,boy?.109:.13,.372]);
  blob(g,pants,[[0,-.07,0],[.149,.217,.166]]);
  if(!boy){
    drum(g,brown,[[0,-.312,0],.134,.134,.061]);
    drum(g,yellow,[[0,-.312,0],.138,.138,.034]);
    drum(g,cream,[[0,-.397,0],.098,.091,.144]);
    blob(boot,cream,[[0,.02,.024],[.109,.079,.129]]);
    blob(boot,brown,[[0,-.044,.049],[.144,.09,.195],null,18]);
    thread(boot,brown,[[[-.125,-.018,.097],[0,.081,.097],[.125,-.018,.097]],.024]);
    blob(boot,gold,[[d*.106,.038,.117],[.035,.034,.018]]);
  }else{
    drum(boot,0x593427,[[0,.057,0],.129,.127,.233]);
    drum(boot,0x99643f,[[0,.175,0],.156,.143,.094]);
    blob(boot,0x653927,[[0,-.04,.049],[.145,.104,.197],null,18]);
    for(const f of sides)for(let j=0;j<2;j++){
      const h=.102-j*.053;
      thread(boot,0xc5905b,[[[f*.065,h,.113],[0,h-.02,.135],[-f*.065,h-.04,.116]],.011,5]);
    }
  }
  blob(boot,0x3e2821,[[0,-.109,.052],[.149,.037,.20],null,18]);
  return {leg:bake(g),foot:bake(boot)};
}
export function arm(body,d,boy){
  const side=d<0?'R':'L';
  const arm=group(body,'Arm_'+side,[d*.318,boy?1.125:1.047,0]);
  const elbow=group(arm,'Elbow_'+side,[0,-.244,0]);
  const fabric=boy?navy:cream,paw=boy?0x555187:cream;
  blob(arm,fabric,[[0,-.074,0],[boy?.119:.147,.143,.144]]);
  drum(arm,fabric,[[0,-.173,0],.121,.092,.187]);
  if(!boy)drum(arm,brown,[[0,-.193,0],.124,.112,.033]);
  drum(elbow,boy?navy:0xf9a354,[[0,-.046,0],.092,.087,.159]);
  drum(elbow,cream,[[0,-.114,0],.11,.11,boy?.078:.043]);
  if(boy)blob(elbow,gold,[[d*.079,-.114,.067],[.022,.026,.02]]);
  blob(elbow,paw,[[0,-.201,.006],[.099,.111,.102]]);
  blob(elbow,paw,[[-d*.07,-.185,.063],[.053,.056,.055]]);
  return {arm:bake(arm),elbow:bake(elbow)};
}
function bloom(g){
  const lamp=group(g,'Lantern',[0,.934,-.308]);
  const light=paint(0xffea94,true);
  blob(lamp,light,[[0,0,0],[.197,.202,.143],null,24]);
  torus(lamp,0xb86a25,[[0,.207,.005],.062,.014]);
  for(const f of sides){
    drum(lamp,0xc17b2a,[[0,f*.173,0],.131,.135,.045]);
    thread(lamp,gold,[[[.08*f,.175,-.069],[.163*f,0,-.086],[.08*f,-.175,-.063]],.014]);
    thread(lamp,0xd68526,[[[0,.18,-.06],[.016*f,0,-.149],[0,-.18,-.06]],.008]);
    blob(lamp,0xe88b2c,[[f*.037,.017,-.153],[.038,.073,.016],[0,0,f*-.57]]);
  }
  blob(lamp,paint(0xfffbc8,true),[[0,.003,-.18],[.033,.061,.014]]);
  return bake(lamp);
}
export function mechanic(g){
  drum(g,cream,[[0,1.166,0],.231,.24,.165]);
  drum(g,green,[[0,1.128,0],.239,.252,.072]);
  blob(g,cream,[[0,.972,0],[.296,.313,.207]]);
  blob(g,yellow,[[0,.688,0],[.302,.211,.222],null,20]);
  drum(g,yellow,[[0,.745,0],.287,.305,.127]).scale.z=.765;
  box(g,yellow,[[0,.88,.181],[.392,.22,.086],.03]);
  box(g,brown,[[0,.879,.22],[.235,.16,.026],.029]);
  box(g,yellow,[[0,.883,.235],[.211,.135,.022],.026]);
  daisy(g,[0,.88,.252],.057);
  for(const d of sides){
    const x=d*.171;
    thread(g,brown,[[[x,.859,-.181],[d*.227,1.163,-.075],[d*.215,1.156,.123],[x,.964,.212]],.032]);
    blob(g,gold,[[x,.957,.233],[.039,.039,.014]]);
    blob(g,green,[[d*.11,1.089,.221],[.119,.076,.06],[0,0,d*.29]]);
    box(g,0xeb9c0e,[[d*.16,.651,-.174],[.117,.114,.032],.019,[0,d*-.34,0]]);
  }
  blob(g,gold,[[0,1.09,.267],[.051,.054,.049]]);
  return bloom(g);
}
function mantle(g){
  const cape=group(g,'Swallowtail',[0,1.155,-.16]);
  const outline=[[-.236,0],[-.409,-.354],[-.296,-.39],[-.124,-.466],[0,-.332],[.124,-.466],[.296,-.39],[.409,-.354],[.236,0]];
  prism(cape,navy,[outline,.037,[0,0,-.029],[.265,0,0],.018]);
  star(cape,gold,[[-.172,-.356,-.159],.047]);
  thread(cape,gold,[[[-.197,-.337,-.158],[-.25,-.295,-.145],[-.335,-.286,-.14]],.006]);
  thread(cape,0xac6936,[[[-.187,.016,-.061],[0,-.263,-.169],[.25,-.415,-.184]],.034]);
  return bake(cape);
}
export function courier(g){
  drum(g,navy,[[0,1.261,0],.243,.253,.174]);
  blob(g,ink,[[0,.716,0],[.292,.18,.214]]);
  drum(g,navy,[[0,.971,0],.294,.317,.405,28]).scale.z=.79;
  drum(g,0x9f642c,[[0,.774,0],.32,.323,.019]).scale.z=.79;
  drum(g,0x25365a,[[0,1.216,0],.295,.26,.175]);
  for(const d of sides){
    blob(g,navy,[[.217*d,1.115,.123],[.235,.095,.166],[0,0,-d*.36]]);
    for(const y of [.86,.96])blob(g,gold,[[.074*d,y,.248],[.024,.025,.014]]);
  }
  thread(g,0x9b532c,[[[-.217,1.197,.113],[-.145,1.1,.268],[.126,.92,.269],[.305,.76,.173]],.036]);
  star(g,gold,[[0,1.115,.311],.101]);
  const bag=group(g,'Postbag',[.301,.761,.171]);bag.rotation.z=.115;
  box(bag,0x98532f,[[0,0,0],[.307,.261,.169],.044]);
  box(bag,cream,[[0,.117,.055],[.219,.124,.014],.006,[0,0,.12]]);
  thread(bag,0xc48c57,[[[-.107,.161,.07],[0,.096,.07],[.1,.185,.07]],.005]);
  box(bag,0xb56537,[[0,.036,.081],[.302,.112,.045],.02]);
  blob(bag,gold,[[0,.046,.103],[.029,.029,.015]]);bake(bag);
  const scarf=group(g,'Scarf',[-.261,1.216,-.114]);
  blob(scarf,green,[[0,0,0],[.067,.065,.076]]);
  for(const d of sides)blob(scarf,green,[[-.154,.01+d*.044,-.075],[.173,.054,.046],[0,-.29,-d*.25]]);
  return {cape:mantle(g),scarf:bake(scarf)};
}

export const origin=[0,.653,-.21];
export function plume(g,boy){
  torus(g,brown,[origin,.102,.019]);
  const tail=group(g,'Tail',origin),sign=boy?1:-1;
  // 前两点落在中线，摆动以孔中心为原点，尾端才向侧面卷起。
  const pts=[[0,0,0],[0,-.032,-.137],[.149,-.16,-.315],[.42,-.238,-.424],[.694,-.189,-.455],[.805,-.017,-.434],[.768,.101,-.411]];
  const path=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x*sign,y,z)));
  const colors=boy?[0x564d81,0x554a81,0x51467d,0x544780,0x60528f,0x655997,0xb4a8ed]:[0xf59746,0xc5632d,0xffa550,0xc5632d,0xf89a41,0xc56431,0xffeed8];
  const geo=new T.TubeGeometry(path,42,boy?.093:.113,12,false).toNonIndexed();
  const rgb=new Float32Array(geo.attributes.position.count*3);
  for(let j=0;j<geo.attributes.position.count;j++){
    const band=Math.floor(j/432);
    new T.Color(colors[band]).toArray(rgb,3*j);
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}));tail.add(m);
  const r=boy?.1:.118;
  blob(tail,colors.at(-1),[path.getPoint(1).toArray(),[r,r,r],null,18]);
  return bake(tail);
}
