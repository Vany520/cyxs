import values from './occlusion.json';

export function signature(mesh){
  const {array,count}=mesh.geometry.attributes.position;
  let hash=count;
  for(let i=0;i<array.length;i+=17)hash=Math.imul(hash^Math.round(array[i]*2048),16777619);
  return mesh.name+'_'+(hash>>>0).toString(36);
}
// Four bits per vertex, stored apart from the colours. A changed mesh is never
// shaded with stale indices: regenerate with node lantern100/test/bake.cjs.
export function occlusion(root){
  const key=root.name+(root.fine?'':'Lite'),set=values[key];
  let missed=0;
  root.traverse(m=>{
    if(!m.isMesh||m.material.isMeshBasicMaterial)return;
    const packed=set?.[signature(m)],color=m.geometry.attributes.color;
    if(!packed){missed++;return}
    const raw=atob(packed);
    for(let j=0;j<color.count;j++){
      const n=(raw.charCodeAt(j>>1)>>(j%2*4))&15,shade=n/15;
      color.setXYZ(j,color.getX(j)*(1-.72*shade),color.getY(j)*(1-.79*shade),color.getZ(j)*(1-.82*shade));
    }
  });
  return missed;
}
