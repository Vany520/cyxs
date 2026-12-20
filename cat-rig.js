// Character master, +Y up, +Z forward. Rigid animated nodes are shared by the mobile game and the model viewer.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const designs=[
 {name:'怡怡',key:'Yiyi',title:'黄昏修灯师',coat:0xf4a052,mark:0xb75d2f,chin:0xffeed4,tip:0xffe7be,collar:0x128779,inner:0xea8675,iris:0xa15b26},
 {name:'月月',key:'Yueyue',title:'星夜送信人',coat:0x444979,mark:0x282b55,chin:0x8389b5,tip:0xa1a8e1,collar:0xc58437,inner:0xa46a8e,iris:0xed9e29}
];
const TAU=Math.PI*2, cache=new Map(), mats=new Map();
function shared(k,build){if(!cache.has(k))cache.set(k,build());return cache.get(k)}
function surface(c,gloss=false){if(c.isMaterial)return c;const k=c+'-'+gloss;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:gloss?.23:.87,metalness:gloss?.12:0}));return mats.get(k)}
function add(g,m,x=0,y=0,z=0,name=''){m.name=name;m.position.set(x,y,z);g.add(m);return m}
const node=(g,name,...p)=>add(g,new T.Group(),...p,name);
function shape(g,geom,c,x=0,y=0,z=0){const m=add(g,new T.Mesh(geom,surface(c)),x,y,z);m.castShadow=m.receiveShadow=true;return m}
function orb(g,x,y,z,a,b,d,c,k=10){const m=shape(g,shared('s'+k,()=>new T.SphereGeometry(1,k,Math.max(6,Math.round(k*.7)))),c,x,y,z);m.scale.set(a,b,d);return m}
function line(g,id,pts,r,c){return shape(g,shared(id,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),10,r,5)),c)}
function symbol(g,x,y,z,r,c){const m=shape(g,shared('star',()=>{const sh=new T.Shape();for(let j=0;j<8;j++){const a=j*TAU/8,d=j%2?.39:1;sh[j?'lineTo':'moveTo'](d*Math.cos(a),d*1.12*Math.sin(a))}sh.closePath();return new T.ExtrudeGeometry(sh,{depth:.15,bevelThickness:.06,bevelSize:.06,bevelSegments:1})}),c,x,y,z);m.scale.setScalar(r);return m}
function skin(i){return shared('skin'+i,()=>{
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');const d=designs[i];const hex=k=>'#'+k.toString(16).padStart(6,'0');
 const grad=x.createLinearGradient(0,36,0,418);grad.addColorStop(0,i?'#62648c':'#ffbf70');grad.addColorStop(.52,hex(d.coat));grad.addColorStop(1,hex(d.chin));x.fillStyle=grad;x.fillRect(0,0,1024,512);
 function paint(color,path){x.fillStyle=color;x.fill(new Path2D(path))}
 x.translate(512,0);
 if(!i)paint('#ffeed4','M0 164 C-10 207 -32 210 -37 257 C-55 296 -116 274 -152 323 L-230 426 L-260 512 H260 L230 426 L152 323 C116 274 55 296 37 257 C32 210 10 207 0 164Z');
 for(const sign of [-1,1]){x.save();x.scale(sign,1);for(let j=0;j<3;j++){
  x.save();x.translate(0,j*31);paint(i?'#30305c':'#d9783c','M112 265 Q187 254 202 211 Q206 247 168 266 Q128 279 112 265');x.restore()
 }for(let n=0;n<3;n++){x.save();x.translate(0,n*40);paint(i?'#33355d':'#d5753b','M502 40 Q440 85 343 65 Q371 108 502 82');x.restore()}
 paint(i?'#363464':'#cd7039','M36 194 Q22 170 41 113 Q69 116 36 194');x.restore()}
 paint(i?'#383669':'#cd7039','M0 181 Q-25 146 -10 81 L10 81 Q25 146 0 181');
 let seed=427;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<7400;j++){const xx=rand()*1024-512,yy=rand()*512;x.fillStyle=j%2?'#ffffff0e':'#34142708';x.fillRect(xx,yy,1.1,rand()*4+1)}
 if(i){for(let j=0;j<66;j++){const a=rand()*1024-512,b=rand()*240+88;if(Math.abs(a)<95)continue;x.fillStyle='#e2dcffa1';x.beginPath();x.arc(a,b,rand()*1.6+.7,0,TAU);x.fill()}}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 return new T.MeshStandardMaterial({map:tex,roughness:.88})
})}
function face(){return shared('face',()=>{
 const g=new T.SphereGeometry(1,48,28),pos=g.attributes.position,uv=g.attributes.uv;
 for(let j=0;j<pos.count;j++){
  const a=(uv.getX(j)-.5)*TAU,v=pos.getY(j),f=Math.sqrt(Math.max(0,1-v*v));
  pos.setXYZ(j,Math.sin(a)*f*(.586-.04*v+.03*Math.exp(-14*(v+.32)**2)),.501*v,Math.cos(a)*f*.491)
 }
 g.computeVertexNormals();return g
})}
function ear(side,inner=false){return shared('ear'+side+inner,()=>{
 const pts=[],uv=[],ix=[],rings=10,seg=16;
 for(let j=0;j<=rings;j++){
  const h=j/rings,k=(1-h)**.65+.016;
  for(let a=0;a<=seg;a++){
   const t=a/seg*TAU;pts.push(side*(.035+h*.109)+Math.sin(t)*k*.202,h*.43,Math.cos(t)*k*.15-.025*h);
   uv.push(a/seg,h);if(j&&a){const n=j*(seg+1)+a;ix.push(n-seg-2,n-seg-1,n,n-seg-2,n,n-1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
})}
// A single vertex-colour mesh per rigid part avoids dozens of small draw calls.
function pack(g,id){const parts=g.children.filter(m=>m.isMesh&&!m.material.map&&!m.material.metalness&&m.material.roughness>.5);if(parts.length<2)return;
 const geo=shared('join'+id,()=>{const all=parts.map(m=>{m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);q.deleteAttribute('uv');const color=m.material.color,arr=new Float32Array(q.attributes.position.count*3);for(let j=0;j<arr.length;j+=3)color.toArray(arr,j);q.setAttribute('color',new T.BufferAttribute(arr,3));return q});const out=mergeGeometries(all);all.forEach(q=>q.dispose());return out});
 parts.forEach(m=>g.remove(m));const mat=shared('vertex',()=>new T.MeshStandardMaterial({roughness:.84,vertexColors:true}));shape(g,geo,mat).name=id
}
function petalSkirt(parent){
 const skirt=node(parent,'Petal_skirt',0,.831,0);
 // The pleats continue into the two stitched stripes and the ivory scalloped lining.
 const rings=[[0,.262,0xf18187],[.064,.294,0xee7d82],[.178,.382,0xff9592],[.275,.447,0xf77480],[.289,.451,0xffd7b4],[.304,.456,0xf57480],[.326,.459,0xff8890],[.329,.446,0xffedcd],[.367,.469,0xfff4d9],[.373,.442,0xffe8cc],[.361,.11,0xe06370]];
 const geo=shared('skirt_flower_02',()=>{
  const idx=[],xyz=[],rgb=[],segments=120;
  for(const [j,[drop,width,clr]] of rings.entries()){
   for(let k=0;k<segments;k++){
    const angle=TAU*k/segments,s=drop/.373,petal=Math.cos(angle*10),r=width+(.002+.018*s)*petal;
    xyz.push(r*Math.sin(angle),-drop-.021*s*s*petal,r*.806*Math.cos(angle));
    const tone=new T.Color(clr).multiplyScalar(.974+.025*petal);rgb.push(tone.r,tone.g,tone.b);
    if(j){const a=(j-1)*segments+k,b=(j-1)*segments+(k+1)%segments;idx.push(a,a+segments,b,b,a+segments,b+segments)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();return g
 });
 shape(skirt,geo,shared('petal_fabric',()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}))).name='Scalloped_hem';
 for(const angle of [-1.257,-.628,0,.628,1.257,2.51,-2.51,Math.PI]){
  const x=Math.sin(angle),z=Math.cos(angle);const bud=symbol(skirt,.427*x,-.22,.349*z,.032,0xfff0d5);bud.rotation.y=angle;bud.rotateX(.52);
 }
 return skirt
}
function daisy(parent,name,x,y,z,r){const g=node(parent,name,x,y,z);for(let j=0;j<8;j++){const a=j*TAU/8;orb(g,.622*r*Math.cos(a),.622*r*Math.sin(a),0,.47*r,.257*r,.196*r,0xfff5d7,9).rotation.z=a}orb(g,0,0,.032,r*.426,r*.426,r*.205,0xffb333,14);pack(g,name+'Petals');return g}
export function catRig(i){
 const d=designs[i],fur=d.coat,cream=d.chin,dark=i?0x191934:0x65332b,gold=0xffca56;
 const rig=new T.Group();rig.name=d.key;
 const body=node(rig,'Torso',0,0,0),head=node(body,'Head',0,1.68,.045);
 const eyes=[],ears=[],legs=[],arms=[],elbows=[],boots=[];
 const capeShade=i?0x657abc:0x0e9080;
 const height=i?1.717:1.665;
 const oat=0xfff1da,rose=0xe75b75,sea=0x138a75,lavender=0x9199db,ink=0x283453,blue=0x445a99,honey=0xd2914c;
 const softBox=(g,x,y,z,w,h,b,c,bevel=.016)=>shape(g,shared('round'+[w,h,b,bevel],()=>new RoundedBoxGeometry(w,h,b,2,bevel)),c,x,y,z);
 const tube=(g,x,y,z,rt,rb,h,c,squash=1)=>{const m=shape(g,shared('sleeve'+[rt,rb,h],()=>new T.CylinderGeometry(rt,rb,h,24)),c,x,y,z);m.scale.z=squash;return m};
 const rivet=(g,x,y,z,r=.025)=>orb(g,x,y,z,r,r,.016,gold,8);
 head.scale.setScalar(i?.957:.99);shape(head,face(),skin(i)).name='Painted_mask';
 const skirt=i?null:petalSkirt(body);
 if(!i){orb(body,0,1.192,.015,.209,.154,.179,cream,14);tube(body,0,1.155,0,.211,.229,.09,sea,.86)}
 orb(body,0,.956,0,i?.304:.288,.352,.218,i?0x7c87ce:oat,16);
 orb(body,0,.638,0,i?.297:.251,.162,.207,i?ink:0xf7968e,18);
 for(const side of [-1,1]){
  const part=side<0?'R':'L';
  const leg=node(body,'Leg_'+part,.156*side,.601,0),foot=node(leg,'Boot_'+part,0,-.448,.009);legs.push(leg);boots.push(foot);
  tube(leg,0,-.152,0,i?.134:.10,i?.104:.083,.292,i?ink:oat);
  orb(leg,0,-.253,.01,i?.111:.087,.106,i?.116:.093,i?blue:oat);tube(leg,0,-.247,0,i?.134:.10,i?.13:.099,i?.067:.042,i?0x6271b2:0xfff8ec);
  if(i){
   const bootColor=0x383059;tube(foot,0,.051,0,.122,.132,.142,bootColor);
   orb(foot,0,-.025,.049,.139,.121,.192,bootColor,16);orb(foot,0,-.101,.049,.143,.051,.196,0x231e44,14);
   tube(foot,0,.118,0,.14,.137,.051,lavender);
   for(let j=0;j<2;j++)softBox(foot,0,.064-j*.047,.118+j*.047,.129,.016,.02,oat,.007)
  }else{
   tube(foot,0,.063,0,.087,.091,.166,oat);orb(foot,0,-.035,.037,.119,.097,.159,oat,12);
   orb(foot,0,-.069,.054,.135,.084,.174,0xd85169,16);orb(foot,0,-.126,.059,.134,.032,.175,0x82384d,14);
   orb(foot,0,-.038,.143,.128,.065,.11,rose,12);line(foot,'shoeRibbon',[[-.118,-.036,.081],[0,.032,.115],[.118,-.036,.081]],.019,0xd44f67);rivet(foot,side*.071,.021,.129,.022)
  }
  const arm=node(body,'Arm_'+part,side*.322,1.059,0),fore=node(arm,'Elbow_'+part,0,-.244,.001);arms.push(arm);elbows.push(fore);
  orb(arm,0,-.066,0,i?.118:.147,.146,i?.125:.146,i?blue:oat,14);
  tube(arm,0,-.152,0,.114,.089,.176,i?blue:oat);
  if(!i){tube(arm,0,-.174,0,.126,.108,.036,rose);tube(arm,0,-.205,0,.107,.122,.037,0xfff4e9)}
  orb(fore,0,-.025,0,i?.095:.078,.125,i?.101:.08,i?0x6979b1:0xffc98f);
  tube(fore,0,-.103,0,.093,.09,.039,i?lavender:0xffdbc7);
  orb(fore,.008*side,-.186,.012,.103,.111,.105,i?d.chin:cream,12);
  orb(fore,-.06*side,-.161,.077,.047,.056,.047,i?d.chin:cream);
  for(let j=-1;j<=1;j++)orb(fore,side*.041*j,-.205,.093,.024,.042,.024,i?0xafaee2:0xfff6e4,7);
  for(const limb of [leg,foot,arm,fore])pack(limb,d.key+limb.name)
 }
 if(!i){
  tube(body,0,.829,0,.294,.291,.066,rose,.79);
  for(const f of [-1,1]){
   orb(body,.112*f,1.047,.197,.135,.067,.05,0xfff9ed,16).rotation.z=f*.30;
   orb(head,-.413,.345,.207,.133,.064,.049,sea).rotation.z=f*.66;
   orb(head,-.435,.347,.24,.139,.073,.06,0xf36478).rotation.z=f*.72;
   orb(body,.123*f,.807,-.226,.132,.076,.072,0xee6c82,14).rotation.z=f*.33;
   line(body,'bowt'+f,[[.038*f,.805,-.232],[.12*f,.708,-.273],[.197*f,.59,-.307]],.036,rose)
  }
  rivet(body,0,.936,.223,.019);rivet(body,0,.879,.217,.017);
  daisy(head,'Ear_daisy',-.414,.341,.319,.151).rotation.set(-.18,-.32,.13);
  daisy(head,'Small_bud',-.527,.238,.263,.062).rotation.y=-.34;
  const lantern=node(body,'Glow_lantern',0,.952,-.272);
  orb(lantern,0,0,0,.156,.156,.115,0xffbd60,14);
  orb(lantern,0,0,-.032,.14,.129,.117,0xffe89a,14);
  for(const f of [-1,1])line(lantern,'lampPetal'+f,[[0,-.128,-.10],[.086*f,.004,-.131],[0,.132,-.1]],.012,0xcd8640);
  tube(lantern,0,.127,0,.073,.155,.065,sea);tube(lantern,0,-.141,0,.143,.074,.046,0xdb8b39);symbol(lantern,0,-.018,-.162,.048,0xfffcde);pack(lantern,'Glow_cage')
 }else{
  tube(body,0,.831,0,.29,.347,.391,blue,.744);tube(body,0,.647,0,.345,.35,.041,lavender,.75);
  for(const f of [-1,1]){
   const flap=orb(body,f*.216,.858,-.216,.215,.423,.117,blue,16);flap.rotation.z=f*.244;
   orb(body,f*.213,.806,-.253,.189,.346,.087,0x5d6fb0,14).rotation.z=f*.23;
   for(let j=0;j<3;j++)symbol(body,f*(.18+j*.032),.965-j*.154,-.337,.025+j*.004,0xffdf94);
  }
  line(body,'satchelFront',[[.254,1.168,.095],[.15,1.003,.211],[-.055,.849,.253],[-.294,.71,.193]],.035,0x894536);
  line(body,'satchelBack',[[.264,1.198,-.118],[.164,1.001,-.348],[-.104,.834,-.352],[-.31,.694,-.157]],.031,honey);
  const post=node(body,'Postbag',-.265,.665,.163);post.rotation.z=-.135;
  softBox(post,0,0,0,.337,.255,.154,0x8f4931,.033);
  softBox(post,0,.081,.071,.316,.146,.038,0xffefd0);
  for(const f of [-1,1])softBox(post,.072*f,.089,.093,.177,.014,.01,0xb87c63,.004).rotation.z=f*.52;
  softBox(post,0,-.018,.091,.349,.141,.045,honey,.02);rivet(post,0,.022,.121,.03);
  pack(post,d.key+'Messenger');
 }

 for(const f of [-1,1]){
  const l=f===-1?'R':'L',e=node(head,'Ear_'+l,f*.315,.266,-.01);ears.push(e);
  if(!i){e.scale.set(1.01,.80,1);orb(e,.127*f,.315,-.018,.073,.081,.063,fur)}
  const shell=shape(e,ear(f),fur);shell.rotation.z=-f*.066;
  const lining=shape(e,ear(f,true),d.inner,f*.018,.051,.083);lining.scale.set(.655,.73,.55);lining.rotation.z=-f*.127;
  for(let j=0;j<2;j++)orb(e,f*(.022+j*.041),.073+j*.028,.14,.033,.057,.025,cream).rotation.z=f*.58;
  const eye=node(head,'Eye_'+l,f*.227,-.025,.45);eyes.push(eye);eye.rotation.y=f*.32;
  orb(eye,0,0,0,.109,.139,.046,i?0x19162c:0x442522,16);
  orb(eye,0,-.01,.012,.093,.117,.043,d.iris,16);
  orb(eye,0,-.058,.028,.076,.067,.03,i?0xffcc5a:0xe9993a,14);
  orb(eye,-f*.005,.017,.034,.062,.096,.038,0x24172a,16);
  orb(eye,-.031,.063,.069,.027,.029,.012,0xfffee7);orb(eye,.037,-.031,.068,.012,.012,.006,0xffffff);
  orb(head,f*.103,-.14,.441,.122,.081,.065,cream,14);
  orb(head,f*.326,-.159,.376,.069,.026,.02,i?0xc082a6:0xf39179).rotation.y=f*.54;
  line(head,'smile'+f,[[0,-.135,.511],[f*.043,-.176,.51],[f*.095,-.16,.504]],.009,dark);
  for(let j=0;j<2;j++)line(head,'whisker'+f+j,[[f*.245,-.142-j*.04,.455],[f*.48,-.115-j*.082,.389],[f*.728,-.097-j*.15,.299]],.006,i?0xb4a4c9:0xa46247);
  if(!i){
   eye.scale.set(1.035,1.068,1);eye.rotation.z=f*.088;
   line(eye,'softLash'+f,[[.052*f,.103,.011],[.101*f,.079,.011],[.142*f,.106,.008]],.011,0x543034);
   line(eye,'outerLash'+f,[[.094*f,.072,.016],[.11*f,.058,.014],[.139*f,.064,.012]],.008,0x543034);
   orb(head,f*.312,-.152,.399,.088,.04,.018,0xff9088,14).rotation.y=f*.61;
   for(const j of [-1,1])orb(head,f*(.312+j*.022),-.147,.42-j*.014,.009,.016,.005,0xffc0a5).rotation.z=-.32
  }
  pack(e,d.key+e.name);pack(eye,d.key+eye.name)
 }
 orb(head,0,-.104,.507,.056,.035,.029,i?0x463752:0xbf6860,12);orb(head,-.013,-.096,.533,.015,.006,.004,0xffcead);
 const collar=node(body,'Keepsake',0,i?1.166:1.137,.006);
 collar.scale.set(.91,.94,.70);
 orb(collar,0,0,0,i?.45:.33,i?.112:.051,i?.46:.318,i?capeShade:d.collar,16);
 if(!i){
  for(const f of [-1,1]){
   orb(collar,f*.12,-.084,.38,.144,.081,.072,d.collar,14).rotation.z=f*.26;
   orb(collar,f*.122,-.081,.403,.097,.046,.059,0x17a087,12).rotation.z=f*.25;
   orb(collar,f*.079,-.158,.345,.054,.087,.055,sea,12).rotation.z=f*.56
  }
  orb(collar,0,-.089,.425,.065,.063,.059,d.collar);symbol(collar,0,-.09,.493,.039,gold)
 }else{
  const pendant=node(collar,'Brass_star',0,-.203,.504);
  line(collar,'necklace',[[-.39,0,.255],[0,-.087,.492],[.39,0,.255]],.02,gold);
  symbol(pendant,0,0,0,.144,surface(gold,true));symbol(pendant,0,.002,.034,.092,0xffedaf);
  symbol(head,0,.17,.465,.061,0xffdf87);symbol(head,-.083,.217,.439,.025,0xffedca);symbol(head,.077,.114,.481,.016,0xffedca);
  for(const f of [-1,1])orb(collar,.314*f,-.061,.159,.17,.11,.223,lavender).rotation.z=-f*.28;
  const cap=node(head,'Post_cap',.041,.425,-.011);cap.rotation.z=-.145;
  tube(cap,0,.026,0,.309,.302,.086,ink,.85);orb(cap,0,.073,0,.344,.117,.278,blue,20);orb(cap,0,.005,.215,.269,.034,.146,ink,16);symbol(cap,0,.078,.28,.056,gold);pack(cap,'Post_cap_fabric')
 }
 const tail=node(body,'Tail',0,.55,-.143);tail.scale.set(i?1.29:1.11,i?1.05:.78,i?1.08:.93);
 const path=new T.CatmullRomCurve3([[0,0,0],[.168,-.05,-.23],[.433,.085,-.36],[.571,.348,-.431],[.536,.57,-.51],[.407,.669,-.543]].map(([x,y,z])=>new T.Vector3(i?-x:x,y,z)));
 for(let j=0;j<8;j++){
  const r=(i?.077:.134)+.018*Math.sin(Math.PI*j/8),color=j===7?d.tip:!i&&j%2===0?d.mark:fur;
  line(tail,d.key+'-band-'+j,[0,.5,1].map(u=>path.getPoint((j+u)/8).toArray()),r,color);
  const a=path.getPoint(j/8);orb(tail,a.x,a.y,a.z,r,r,r,color,10)
 }
 const last=path.getPoint(1),tuft=i?.091:.145;orb(tail,last.x,last.y,last.z,tuft,tuft,tuft,d.tip,12);
 pack(tail,d.key+'Tail');pack(head,d.key+'Face');pack(collar,d.key+'Cloth');pack(body,d.key+'Body');
 function pose(t=0,walk=0,speed=0,air=false,mood='idle'){
  const wave=mood==='tap',rest=mood==='close',blink=rest?.04:1-.93*Math.pow(Math.max(0,Math.cos(t*1.75+i*2.8)),120);
  const phase=t%3,beat=wave?Math.exp(-Math.pow((phase-.48)/.12,2))+.77*Math.exp(-Math.pow((phase-.84)/.105,2)):0;
  const stride=Math.sin(walk)*speed,signal=Math.min(1,Math.max(0,Math.min(phase*5,(1.39-phase)*4)));
  const gesture=mood==='work'?.5-.5*Math.cos(t*2.1):0;
  head.rotation.set(-.086+.034*Math.sin(t*2.4)+.05*speed,rest?0:Math.sin(t*.93)*.064,rest?(i?.104:-.104):wave?.09:.012*Math.sin(t));
  head.position.y=height+.014*Math.sin(t*2.24+i);head.position.z=.045+(rest?.025:0);body.position.y=speed*.054*Math.abs(Math.sin(walk));
  body.rotation.y=.071*stride;body.rotation.x=(air?.035:speed*.06)+gesture*.06;head.rotation.x+=gesture*.19;
  collar.rotation.z=.04*stride;
  if(skirt){skirt.rotation.z=.101*stride;skirt.rotation.y=.143*stride+.018*Math.sin(t*2);skirt.rotation.x=air?-.092:0;skirt.scale.set(air?1.05:1,air?.91:1,air?1.17:1+.08*Math.abs(stride))}
  eyes.forEach(g=>g.scale.y=blink);tail.rotation.y=Math.cos(2.1*t+i)*.24;tail.rotation.x=.099*Math.cos(walk)+.087*Math.sin(2.5*t);
  ears.forEach((g,j)=>g.rotation.z=(j?1:-1)*(.1*Math.max(0,Math.sin(t*3.8+j))**10+(rest?.28:0)));
  for(let j=0;j<2;j++){
   const f=j?1:-1;
   legs[j].rotation.x=air?f*.56:f*.79*stride;boots[j].rotation.x=air?.17:-.27*f*stride;
   arms[j].rotation.set(-.05-.78*f*stride,0,f*(air?1.23:(i?.206:.344)+.038*Math.cos(t*2.5+j)));
   elbows[j].rotation.x=air?-.1:-.21-.33*speed;
   if(rest){arms[j].rotation.set(-.89,0,-f*.16);elbows[j].rotation.x=-.71}
   if(wave&&j===i){arms[j].rotation.set(-1.35*signal-beat*.38,0,f*.145);elbows[j].rotation.x=-.19-.8*signal+.45*beat}
   if(gesture&&j===1){arms[j].rotation.set(-.94*gesture,.28,-.48*gesture);elbows[j].rotation.x=-.35-1.47*gesture}
  }
  if(i)tail.rotation.z=.12*Math.cos(t*2.1);
 }
 return {rig,body,head,pose}
}
