import {T,bake,blob,box,brass,drum,flat,front,group,paint,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {place} from '../atelier/castings.mjs';
import {parquet,rug,skyDome} from './textiles.mjs';

const walnut=0x542b30,mid=0x26354c,oak=0x84412c,brassEdge=0xcb793f,lit=paint(0xffdf92,true);
const walls={east:[6.54,0,0,-Math.PI/2],west:[-6.54,0,0,Math.PI/2],south:[0,0,5.25,Math.PI]};
function section(root,name,at){
  const part=group(root,name,at);part.userData.wall=name;return part;
}
function textile(g,geo,material,at){
  const m=new T.Mesh(geo,material);m.position.fromArray(at);m.receiveShadow=true;g.add(m);return m;
}
function floor(root){
  const ground=group(root,'拼接木地板');
  box(ground,walnut,[[0,-.168,0],[13.29,.29,10.57],.07]);
  textile(ground,new T.PlaneGeometry(13.19,10.54),parquet(),[0,.003,0]).rotation.x=-Math.PI/2;
  const mat=group(root,'黄铜星盘毯',[0,0,1.04]);
  drum(mat,0x391c32,[[0,.02,0],3.22,3.22,.042,88]);
  textile(mat,new T.CircleGeometry(3.206,96),rug(),[0,.043,0]).rotation.x=-Math.PI/2;
  for(const d of sides){
    box(ground,brassEdge,[[d*6.06,.011,0],[.047,.012,9.51]]);
    box(ground,brassEdge,[[0,.011,d*4.74],[12.15,.012,.047]]);
  }
  bake(ground);
}
function sconce(g,x,y){
  const lamp=group(g,'壁灯',[x,y,.36]);
  place(lamp,'globe',{size:.006});
  rod(lamp,brass,[[0,.572,0],[0,.82,0],.028]);
  rod(lamp,brass,[[0,.8,0],[0,.8,-.54],.049]);
  torus(lamp,brass,[[0,.81,-.32],.216,.03,[0,Math.PI/2,0]]);bake(lamp);
}
function wainscot(g,span){
  for(const y of [.11,1.57,4.65,5.1]){
    box(g,walnut,[[0,y,0],[span,.18,.25],.036]);
    box(g,brassEdge,[[0,y+.087,.12],[span,.033,.066]]);
  }
  for(let x=-span/2+.14;x<span/2;x+=1.14){
    box(g,0x18303d,[[x+.51,.831,.036],[1.026,1.21,.08],.046]);
    box(g,oak,[[x,.81,.079],[.078,1.41,.122],.023]);
    box(g,0x354d66,[[x,3.15,.051],[.032,2.848,.059]]);
    box(g,brassEdge,[[x,3.16,.084],[.129,.129,.032],0,[0,0,.785]]);
  }
}
function books(g,[x,y,z],n){
  const colors=[0xb35441,0x267881,0xd09243,0x68374b,0x285278];
  box(g,walnut,[[x,y,z],[n*.171+.2,.096,.61],.021]);
  for(let i=0;i<n;i++){
    const h=.345+.27*Math.abs(Math.sin(i*7.3+x)),u=x+.17*(i-(n-1)/2);
    box(g,colors[i%colors.length],[[u,y+h/2+.048,z],[.157,h,.43],.015]);
    for(const d of sides)box(g,brass,[[u,y+h*(.54+.28*d),z+.22],[.137,.017,.012]]);
  }
}
function sidesOfRoom(root){
  for(const [name,[x,y,z,a]] of Object.entries(walls)){
    const g=section(root,name,[x,y,z]),width=x?10.6:13.34;g.rotation.y=a;
    box(g,mid,[[0,3.56,-.092],[width,7.38,.24]]);wainscot(g,width);
    for(const d of sides){
      const p=d*(width/2-1.21);
      sconce(g,p,3.05);
      place(g,'baluster',{at:[p-.53*d,0,.12],size:[.014,.05,.014]});
      books(g,[d*2.18,2.19,.19],9);books(g,[d*2.18,2.99,.19],10);
    }
    torus(g,brassEdge,[[0,3,.104],.982,.075]);
    drum(g,0x133346,[[0,3,.12],.94,.94,.113,52,front]);
    place(g,'cog',{at:[0,3,.243],size:.016});star(g,lit,[[0,3,.39],.292]);bake(g);
  }
  const roof=section(root,'ceiling',[0,5.865,0]);
  box(roof,0x24213a,[[0,.02,0],[13.3,.19,10.64]]);
  for(let i=-2;i<=2;i++)box(roof,walnut,[[0,-.13,i*2.39],[13.3,.32,.27],.056]);
  torus(roof,brass,[[0,-.32,0],1.621,.054,flat]);bake(roof);
}
function firmament(root){
  const g=section(root,'north',[-.81,0,-5.17]);
  place(g,'rosewindow',{at:[0,2.85,0],size:.01});
  const sky=textile(g,new T.PlaneGeometry(14.8,9.6),skyDome(),[0,2.33,-3.75]);
  sky.receiveShadow=false;sky.raycast=()=>{};
  box(g,mid,[[4.418,-.098,-1.6],[4,.19,3.68]]);
  for(const d of sides)box(g,walnut,[[4.418+d*1.88,2,-1.6],[.19,4,3.6]]);
  box(g,mid,[[4.418,4.14,-1.6],[4,.21,3.6]]);
  for(const d of sides){
    place(g,'valance',{at:[d*2.351,.141,.488],size:[d*.011,.013,.0107]});
    place(g,'baluster',{at:[d*2.618,0,.242],size:[.013,.046,.013]});
    star(g,brass,[[d*2.351,1.721,.72],.159]);
  }
  for(let i=0;i<12;i++){
    const a=(i+.5)*Math.PI/12,x=2.007*Math.cos(a),y=2.85+2.007*Math.sin(a);
    star(g,lit,[[x,y,.228],i%3===1?.11:.056]);
  }
  box(g,walnut,[[0,.736,.17],[5.64,.17,.443],.043]);
  for(const x of [-3.87,6.76])sconce(g,x,3.25);
  for(let i=-2;i<=2;i++){
    const h=4.99-.118*Math.cos(i*2);
    rod(g,brass,[[i*.68,h,.445],[i*.68,5.85,.445],.011]);
    star(g,lit,[[i*.68,h,.45],.106]);
  }
  for(const y of [5.81,6.34,8.56]){
    box(g,walnut,[[0,y,0],[15.93,.289,.27],.055]);
    box(g,brassEdge,[[0,y-.115,.158],[15.91,.048,.061]]);
  }
  for(let j=-5;j<=5;j++){
    const x=1.423*j;
    box(g,mid,[[x,7.49,.054],[1.38,1.86,.129],.057]);
    torus(g,brassEdge,[[x,7.43,.134],.411,.039]);star(g,j%2?lit:brass,[[x,7.43,.144],.251]);
  }
  bake(g);g.traverse(n=>{n.castShadow=false});
}
function bed(root){
  const g=group(root,'星孔被褥',[-4.81,0,-3.04]);g.userData.site='quilt';
  box(g,walnut,[[0,.436,0],[2.67,.57,3.24],.11]);
  box(g,0xffdda6,[[0,.798,0],[2.487,.42,3.191],.194]);
  box(g,0x327883,[[0,1.016,.377],[2.605,.29,2.464],.134]);
  for(const d of sides){
    blob(g,0xffe3bf,[[d*.536,1.108,-1.04],[.573,.209,.47],[-.33,-d*.08,0],22]);
    place(g,'baluster',{at:[d*1.235,0,-1.583],size:[.01,.028,.01]});
    place(g,'baluster',{at:[d*1.235,0,1.488],size:[.01,.012,.01]});
    box(g,0xebb259,[[d*1.044,1.166,.405],[.058,.025,2.23],.01]);
  }
  box(g,walnut,[[0,.935,-1.671],[2.469,1.64,.166],.062]);
  box(g,brassEdge,[[0,.455,1.618],[2.302,.065,.061]]);
  for(let i=0;i<5;i++)star(g,0xffcc68,[[(i-2)*.444,.46,1.672],.116]);
  thread(g,brass,[[[-1.27,2.51,-1.51],[0,2.197,-1.51],[1.27,2.51,-1.51]],.019]);
  for(let i=-3;i<=3;i++)star(g,lit,[[i*.363,2.13+.025*i*i,-1.502],.093]);bake(g);
}
export function nightRoom(root){
  floor(root);firmament(root);bed(root);sidesOfRoom(root);
  const vault=group(root,'港灯收藏',[5.461,0,3.557]);
  place(vault,'baluster',{size:[.023,.011,.023]});place(vault,'globe',{at:[0,1.61,0],size:.008});
  const shelf=group(root,'旧书箱',[-5.47,0,3.57]);
  box(shelf,walnut,[[0,.45,0],[1.51,.88,1.47],.088]);books(shelf,[0,.936,0],7);bake(shelf);
  const lamp=new T.PointLight(0xffa247,6.6,5.7,1.6),warm=lamp.clone();
  lamp.position.set(-4.57,2.85,-3.75);warm.position.set(5.53,2.9,-3.8);root.add(lamp,warm);
  const distant=new T.MeshBasicMaterial({color:0x141b32,side:T.BackSide});
  distant.userData.local=true;
  const horizon=new T.Mesh(new T.SphereGeometry(82,32,16),distant);
  horizon.raycast=()=>{};horizon.name='午夜';root.add(horizon);
  const lampLight=new T.PointLight(0xffb044,0,4,1.6);
  // 灯具没摆上灯案时模型会隐藏，光源留在案上，保持同一套材质程序。
  const source=root.getObjectByName('背灯'),wick=new T.Vector3(0,.54,.27);
  source.parent.add(lampLight);
  return ({s,time,calm})=>{
    lampLight.position.copy(source.position).add(wick);
    lampLight.intensity=s.lamp?4.8+(calm?0:.23*Math.sin(time*4.3)):0;
  };
}
