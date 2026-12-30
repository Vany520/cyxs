import {T,bake,box,brass,deep,envelope,group,handle,hot,star} from './parts.mjs';
import {ready} from '../../core/plates.mjs';
import {keepsake} from './objects.mjs';

function item(parent,id,[index,position,width]){
  const part=keepsake(id,index),g=handle(parent,index==null?'useKit':`take${index}`,position);
  part.scale.setScalar(width/Math.max(...part.userData.dimensions));g.add(part);
  return g;
}
function delivery(g,c,site){
  const slot=handle(g,'relay'),seat=site.operator;
  envelope(slot,[[0,0,.015],.75,-.13]);
  return ({file})=>{slot.visible=ready(file)&&!file.shared[seat]&&c.relays[seat].key===site.key};
}
function kit(g,id){
  const unit=item(g,id,[null,[0,0,.08],.53]);
  return ({file},occupied)=>{
    unit.visible=!occupied&&file.maker>=0&&file.used<0;
    return file.used>=0;
  };
}
function evidence(scene,site,[x,y,z,width=.625,tilt=0]){
  const {c,posts}=scene,i=c.finds.findIndex(f=>f.key===site.key);
  const g=group(posts[site.key],'物证夹',[x,y,z]);g.rotation.x=tilt;
  const part=item(g,c.id,[i,[0,0,.075],width]);
  const k=site.key===c.tool.key?kit(g,c.id):null;
  const give=c.relays[site.operator].key===site.key?delivery(g,c,site):null;
  const latch=group(g,'已接通');star(latch,hot,[[0,0,.042],.111,5]);
  box(g,deep,[[0,0,-.027],[width+.129,.459,.071],.032]);
  box(g,brass,[[0,-.204,.025],[width+.14,.051,.081],.023]);bake(g);
  return ({s})=>{
    g.visible=!(site.key==='car'&&s.arrived||site.key==='map'&&s.file.shared[0]);
    part.visible=s.file.found[i]<0;
    give?.(s);const used=k?.(s,part.visible);
    latch.visible=!!(give?s.file.shared[site.operator]:used);
  };
}
function extra(g,at){
  const letter=handle(g,'souvenir',at);
  envelope(letter,[[0,0,.021],.98,-.39]);
  return ({s})=>{letter.userData.action=s.saved?'postcard':'souvenir';letter.rotation.z=s.saved?.2:0};
}
export function workshop(level){
  const root=new T.Group(),c=level.story,posts={},motions=[];
  root.name=level.place;root.userData.gaze={};root.userData.line=true;
  for(const site of level.sites){
    const [x,,z]=site.focus,g=group(root,site.name,[x,0,z]);
    g.rotation.y=site.yaw;g.userData.site=site.key;posts[site.key]=g;
  }
  function complete(layout){
    for(const site of level.sites){
      const g=posts[site.key],at=layout[site.key];
      motions.push(site.extra?extra(g,at):evidence({c,posts},site,at));
      bake(g);
    }
    bake(root);
    return {root,update(frame){for(const fn of motions)fn(frame)}};
  }
  return {root,posts,complete,animate:(...items)=>motions.push(...items)};
}
