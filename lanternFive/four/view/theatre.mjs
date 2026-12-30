const sides={east:(p,w)=>p.x<w,west:(p,w)=>p.x>-w,south:(p,w,d)=>p.z<d,north:(p,w,d)=>p.z>-d,ceiling:p=>p.y<5.57};
const sets=new WeakMap();
const visited=new WeakMap();
const warmups=new WeakMap();
function install(scene){
  const before=scene.onBeforeRender,state={prepared:new WeakSet()};
  scene.onBeforeRender=function(renderer,target,camera){
    before.apply(this,arguments);
    const {root,radius,prepared}=state;
    // 天球已经完整遮住平面底图，不再为底图额外创建一套着色程序。
    if(radius&&camera.position.length()+radius<camera.far)target.background=null;
    if(prepared.has(root))return;
    // 在首个绘制指令前一起送交驱动，包括另一席、身后和机关开启后才可见的网格。
    renderer.compile(target,camera);prepared.add(root);
  };
  warmups.set(scene,state);return state;
}
export function prepareRoom(root){
  const state=warmups.get(root.parent)||install(root.parent);
  if(state.root===root)return;
  const dome=root.getObjectByName('天际')||root.getObjectByName('午夜');
  state.root=root;state.radius=dome?.geometry?.parameters?.radius;
}
function lights(scene,id){
  if(visited.get(scene)===id)return;
  visited.set(scene,id);
  const [sky,sun,rim,fill]=scene.children.filter(n=>n.isHemisphereLight||n.isDirectionalLight);
  const night=id===1;
  sky.color.setHex(night?0xafcaff:0xfff7ee);sky.groundColor.setHex(night?0xd69891:0xffcdb8);
  if(night){sky.intensity=1.18;sun.color.setHex(0xffce92);rim.color.setHex(0x86caff)}
  sun.intensity=night?1.61:2.15;rim.intensity=night?2.18:1.08;fill.intensity=night?.55:.71;
}
const back=new Set(['书廊背墙','月季门外','晒在窗边的袖口','船坞水门','院外荷塘','后院花树']);
function survey(root,level){
  const parts=[],sites=[];
  root.traverse(n=>{
    if(back.has(n.name))n.userData.wall='north';
    if(n.name==='侧廊')n.userData.wall=n.position.x>0?'east':'west';
    if(n.userData.wall)parts.push(n);
  });
  for(const n of root.children)if(level.sites.some(s=>s.base&&n.userData.site===s.key&&n.name===s.name))sites.push(n);
  const cabinet=['活动书柜','柜前','柜背','低剖面'].map(name=>root.getObjectByName(name));
  return {parts,sites,cabinet};
}
function library(ctx,cam,[body,front,rear,low]){
  if(ctx.firstPerson){
    body.visible=front.visible=rear.visible=true;low.visible=false;return;
  }
  if(ctx.p.item||ctx.pair)return;
  const behind=cam.position.z<0;
  const obscured=!ctx.s.done&&(behind?ctx.p.z:-ctx.p.z)>.9&&Math.abs(ctx.p.x)<3.5&&Math.abs(cam.position.x)<6;
  body.visible=!obscured;low.visible=obscured;
  front.visible=!behind;rear.visible=behind;
}
export function cutaway(ctx,camera){
  const {root,level,firstPerson}=ctx,[w,d]=level.size;
  lights(root.parent,level.id);
  if(!sets.has(root))sets.set(root,survey(root,level));
  const {parts,sites,cabinet}=sets.get(root);
  for(const node of parts){
    const wall=sides[node.userData.wall];
    node.visible=firstPerson||wall(camera.position,w/2-.12,d/2+.07);
  }
  if(firstPerson)for(const s of sites)s.visible=true;
  if(level.id===4&&!level.story?.field)library(ctx,camera,cabinet);
}
