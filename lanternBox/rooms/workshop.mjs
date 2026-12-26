import {box,drum,group,rod,sides,brass,oak,honey,cocoa,ink,lantern,star,flat,prism,paint} from '../../lantern100/view/craft.js';

const planks={
  B:[0xcf8151,0xd68a57,0xdf955d,0xd48a50],
  C:[0xdda674,0xeca972,0xe1a36c,0xe2aa7b],
  D:[0xbc744c,0xca8453,0xc1794e,0xcf895c],
  E:[0xc35442,0xd57150,0xbc5348,0xd36443,0xcf614c]
};
const trim={B:0x22595b,C:0x3e4d7d,D:cocoa,E:0x297d83};

export function inlay(g,finish,shape){
  const mark=star(g,finish,shape);
  mark.rotation.x=flat[0];
  // 星形从局部 Z 轴挤出，纹样大小不应改变织物厚度。
  mark.scale.z=.012;
}

function stripe(g,[w,d],[y,h,finish]){
  box(g,finish,[[0,y,0],[w,h,d],Math.min(.12,h/3)]);
}

function plank(g,[x,z,w,d],[finish,pattern]){
  box(g,finish,[[x,-.059,z],[w-.017,.118,d-.018],.018]);
  const knot=x+(pattern%3-1)*w*.16;
  box(g,pattern%2?0xe69d63:0xb97247,[[knot,0,z+d*.22],[w*.43,.004,.017]]);
  for(const side of sides)drum(g,oak,[[x+side*(w/2-.12),0,z-d*.21],.024,.024,.005,6]);
}

function tiles(g,{w,d}){
  const count=Math.round(w/.973),rows=Math.round(d/.743),span=w/count,pace=d/rows;
  const lip=[[-.49,-.13],[-.469,-.229],[-.33,-.326],[0,-.385],[.33,-.326],[.469,-.229],[.49,-.13]];
  const shape=[[-.49,.611],...lip,[.49,.611]];
  const tile=prism(g,planks.E[0],[shape,.052,[0,0,0],flat,0]);
  const edge=prism(g,0xf18a61,[[...lip,...[...lip].reverse().map(([x,y])=>[x,y+.047])],.006,[0,0,0],flat,0]);
  g.remove(tile,edge);
  stripe(g,[w,d],[-.098,.141,0x8f3937]);
  for(let row=0;row<rows;row++){
    const z=-d/2+(row+.5)*pace;
    for(let j=0;j<count+row%2;j++){
      const a=Math.max(0,j-row%2*.5),b=Math.min(count,j+1-row%2*.5);
      const body=tile.clone(),rim=edge.clone();
      body.material=paint(planks.E[(row*3+j+Math.floor(j/3))%planks.E.length]);
      body.position.set((a+b-count)*span/2,-.05,z);
      body.scale.x=span*(b-a);
      body.rotation.x-=.049;
      rim.position.copy(body.position);
      rim.rotation.copy(body.rotation);
      rim.scale.copy(body.scale);
      rim.translateZ(.053);
      g.add(body,rim);
    }
  }
}

export function deck(g,id,{w,d}){
  stripe(g,[w+.19,d+.19],[-.61,.23,cocoa]);
  stripe(g,[w+.11,d+.11],[-.47,.085,brass]);
  stripe(g,[w+.04,d+.04],[-.308,.3,trim[id]]);
  stripe(g,[w,d],[-.11,.164,oak]);
  if(id==='E')return tiles(g,{w,d});
  const rows=Math.round(d/.75);
  const span=w/Math.round(w/4.15),depth=d/rows;
  for(let row=0;row<rows;row++){
    const z=-d/2+(row+.5)*depth;
    for(let j=0;j*span-(row%2)*span/2<w-.001;j++){
      const start=(j-(row%2)/2)*span,a=Math.max(0,start),b=Math.min(w,start+span);
      const tone=(row*3+j*7+Math.floor(row/3))%planks[id].length;
      plank(g,[(a+b-w)/2,z,b-a,depth],[planks[id][tone],tone]);
    }
  }
  for(const side of sides){
    box(g,honey,[[side*w/2,0,0],[.125,.09,d],.035]);
    box(g,honey,[[0,0,side*d/2],[w,.09,.125],.035]);
  }
}

export function ladder(g,[x,y,z],[width,height,rungs]){
  const frame=group(g,'木梯',[x,y,z]);
  for(const side of sides){
    const u=width*side/2;
    box(frame,oak,[[u,height/2,0],[.115,height,.16],.04]);
    drum(frame,brass,[[u,height-.075,0],.097,.097,.19,8]);
    drum(frame,ink,[[u,.083,0],.1,.1,.17,8]);
  }
  for(let i=0;i<rungs;i++){
    const h=height*(i+.5)/rungs;
    rod(frame,honey,[[-width/2,h,0],[width/2,h,0],.061]);
  }
  return frame;
}

export function atSite(root,layout,id){
  const {x,z}=layout.sites.find(site=>site.id===id);
  return group(root,`机关${id}`,[x,0,z]);
}

const clearance=1.55;
function spans(length,doors){
  const pieces=[];
  let start=-length/2;
  for(const door of [...doors.sort((a,b)=>a-b),length/2+clearance]){
    const end=door-clearance;
    if(end-start>.4)pieces.push([(start+end)/2,end-start]);
    start=door+clearance;
  }
  return pieces;
}

function panel(g,[w,h],finish){
  box(g,finish,[[0,h/2,0],[w,h,.26],.06]);
  const divisions=Math.ceil(w/.64);
  for(let i=1;i<divisions;i++){
    box(g,trim.B,[[w*(i/divisions-.5),h/2,.128],[.025,h,.028]]);
  }
  for(const y of [.11,h-.04])box(g,oak,[[0,y,0],[w+.06,.21,.42],.047]);
  box(g,honey,[[0,h+.072,0],[w+.09,.065,.47],.021]);
  for(const side of sides){
    const x=side*(w/2-.14);
    box(g,cocoa,[[x,h/2,0],[.28,h+.13,.44],.038]);
    box(g,brass,[[x,h-.2,0],[.31,.09,.46],.023]);
    if(h>2 && w>2.5)lantern(g,[x,h-.13,.04]);
  }
}

export function walls(root,{doors,w,d},[finish,height,sideHeight]){
  const rear=doors.filter(p=>p.z===-d/2).map(p=>p.x);
  for(const [x,width] of spans(w,rear)){
    panel(group(root,'背板',[x,0,-d/2-.17]),[width,height],finish);
  }
  for(const side of sides){
    const x=side*w/2,openings=doors.filter(p=>p.x===x).map(p=>p.z);
    for(const [z,width] of spans(d,openings)){
      const piece=group(root,'侧板',[x+.17*side,0,z]);
      piece.rotation.y=-side*Math.PI/2;
      panel(piece,[width,z<0?sideHeight:.4],finish);
    }
  }
}
