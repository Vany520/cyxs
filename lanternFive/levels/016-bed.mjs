import {bake,blob,bloom,box,brass,drum,flat,group,honey,milk,oak,prism,sides,thread,torus} from '../../lantern100/view/craft.js';
import {berry,sage,cedar,pink} from './016-room.mjs';

export function mark(n,site,action){
  Object.assign(n.userData,{site,action});
  return n;
}

function carving(g,[z,y],height){
  const edge=[[-1.94,y],[-1.42,y+.056],[-.72,y+.33],[0,y+.42],[.74,y+.33],[1.4,y+.056],[1.94,y]];
  prism(g,cedar,[[[-1.94,y-height],...edge,[1.94,y-height]],.135,[0,0,z],undefined,.03]);
  thread(g,honey,[edge.map(([x,h])=>[x,h,z+.104]),.049]);
  bloom(g,milk,[0,y+.112,z+.193,.228,-.12]);
  for(const d of sides){
    const line=[[d*.28,y+.076,z+.189],[d*.75,y-.038,z+.189],[d*1.47,y-.106,z+.189]];
    thread(g,0x809350,[line,.023]);
    for(let i=0;i<5;i++){
      const above=i%2?1:-1;
      blob(g,0xa9b765,[[d*(.42+i*.212),y+.046-.031*i+above*.074,z+.196],
        [.129,.05,.031],[0,0,d*above*.654],7]);
    }
  }
}

function frame(root){
  const g=group(root,'雕花晒架');
  for(const d of sides){
    box(g,oak,[[d*1.88,.48,-.24],[.188,.38,4.13],.068]);
    box(g,honey,[[d*1.89,.63,-.24],[.203,.057,4.13],.024]);
    for(const z of [-2.295,1.711]){
      const h=z<0?1.978:1.196;
      drum(g,cedar,[[d*1.976,h/2,z],.131,.144,h,12]);
      for(const y of [.207,h-.162])torus(g,oak,[[d*1.976,y,z],.146,.041,flat]);
      blob(g,0xcd7448,[[d*1.976,h,z],[.187,.174,.182]]);
      drum(g,brass,[[d*1.976,h+.168,z],.069,.109,.116]);
    }
  }
  box(g,milk,[[0,.768,-.268],[3.864,.46,4.018],.193]);
  carving(g,[-2.428,1.799],1.32);
  carving(g,[1.715,.786],.428);
  box(g,berry,[[-.893,1.342,-1.571],[1.653,.624,1.089],.277,[.326,0,.018]]);
  bloom(g,0xf7c19a,[-.893,1.64,-1.35,.218,-1.05]);
  bake(g);
}

function stitching(g,[x,y,z],tone){
  for(let i=-2;i<=2;i++){
    const u=i*.145;
    box(g,tone,[[x+u,y,z+.283],[.091,.01,.014]]);
    box(g,tone,[[x+.397,y,z+u*.84],[.014,.01,.074]]);
  }
}

function patch(g,[x,z],pattern){
  const palette=[0x84c29b,0xa3ceb1,0xc94e62,0xffdda9,0xffecc9,0x75b396];
  const colors=[1,4,0,2,3,0,2,5,2,1,4,0,0,3,5,4];
  const finish=palette[colors[pattern]];
  box(g,finish,[[x,1.08,z],[.948,.244,.729],.101]);
  stitching(g,[x,1.206,z],finish===palette[2]?0xf3a191:0xe9d3a8);
  if([1,4,10,13,15].includes(pattern)){
    bloom(g,pattern%2?berry:milk,[x,1.222,z,.186,-Math.PI/2]);
    for(const d of sides)blob(g,sage,[[x+d*.215,1.215,z-.062],[.106,.029,.058],[0,d*.66,0],6]);
  }
  if(finish===palette[2]){
    for(const d of sides)box(g,0xe87781,[[x,1.206,z],[.681,.008,.018],0,[0,d*.692,0]]);
  }
}

function quilt(root){
  const fixed=mark(group(root,'拼花被'),'pig','middle');
  const flap=mark(group(root,'卷边',[.94,1.017,0]),'seam','head');
  const left=mark(group(root,'左夹子'),'pig','left');
  const right=mark(group(root,'右脚角',[.94,1.017,0]),'pig','right');
  for(let i=0;i<16;i++){
    const col=i%4,row=Math.floor(i/4);
    const x=(col-1.5)*.948,z=(row-1.5)*.729+.266;
    const g=col===3?flap:fixed;
    patch(g,[x,z],i);
  }
  for(const d of sides){
    const g=d<0?fixed:flap;
    box(g,sage,[[d*1.915,.955,.234],[.122,.44,2.941],.06]);
    for(let i=0;i<22;i++)torus(g,milk,[[d*1.948,.73,-1.142+i*.132],.066,.022,[0,Math.PI/2,0]]);
  }
  for(const d of sides){
    const g=d<0?left:right;
    box(g,d<0?honey:0xe38280,[[d*1.55,1.229,1.411],[.335,.119,.61],.049,[0,-d*.289,.08]]);
    for(const s of sides)box(g,brass,[[d*1.55+s*.087,1.3,1.42],[.037,.047,.272],.018]);
  }
  for(const item of [left,right,fixed,flap])bake(item);
  // 让整列拼布绕缝线旋转，凸起时不会穿过床架。
  flap.children[0].position.set(-.94,-1.017,0);
  right.children[0].position.copy(flap.children[0].position);
  return {flap,right};
}

function pillow(root){
  const g=mark(group(root,'花枕套',[.964,1.14,-1.582]),'seam','ask');
  box(g,milk,[[0,.245,0],[1.762,.497,1.098],.228]);
  for(const d of sides){
    box(g,0xf4c89a,[[d*.525,.493,0],[.037,.016,.844]]);
    for(let i=-4;i<=4;i++)blob(g,0xffd4a6,[[d*.861,.228,i*.119],[.094,.084,.079],null,6]);
  }
  bake(g);
  const slit=mark(group(g,'排气缝',[.91,.24,.002]),'seam','outer');
  box(slit,berry,[[0,0,0],[.088,.079,.677],.032]);
  box(slit,pink,[[.026,.061,0],[.089,.082,.759],.036]);bake(slit);
  const hem=mark(group(g,'枕套内口',[-.867,.24,0]),'seam','inner');
  box(hem,0x833943,[[0,0,0],[.199,.254,.922],.092]);
  for(const d of sides)box(hem,0xf4c99c,[[0,d*.112,0],[.22,.089,.959],.043]);
  bake(hem);
  const parts=sides.map(d=>{
    const f=mark(group(g,'半朵绣花',[0,.518,0]),'seam',d>0?'vent':'inward');
    for(let i=-1;i<=1;i++){
      const a=i*.984;
      blob(f,berry,[[d*.139*Math.cos(a),0,.139*Math.sin(a)],[.127,.034,.065],[0,-d*a,0],10]);
    }
    blob(f,brass,[[d*.036,.033,0],[.049,.036,.082]]);
    blob(f,sage,[[d*.317,0,.099],[.111,.042,.062],[0,-d*.481,0]]);
    return bake(f);
  });
  return {g,slit,hem,parts};
}

function rudder(root){
  const g=mark(group(root,'风舵',[1.576,.267,.598]),'wood','slide');
  box(g,cedar,[[0,0,.821],[.195,.186,2.083],.078]);
  box(g,honey,[[0,.017,.174],[.551,.124,1.037],.047]);
  for(const z of [-.161,.506,1.509])box(g,brass,[[0,.029,z],[z>1?.214:.571,.152,.131],.052]);
  bake(g);
  mark(blob(g,honey,[[0,0,1.91],[.156,.159,.18]]),'wood','up');
  return g;
}

export function bed(root){
  frame(root);
  const {flap,right}=quilt(root),{g,slit,hem,parts}=pillow(root),wood=rudder(root);
  return ({s,key,time:t},lerp)=>{
    const curl=s.flat?0:.543;
    flap.rotation.z=lerp(flap.rotation.z,curl);
    flap.userData.site=key==='pig'?'pig':'seam';
    flap.userData.action=key==='pig'?'right':s.flat?'foot':'head';
    right.rotation.z=flap.rotation.z;
    g.rotation.x=.219;
    g.scale.y=lerp(g.scale.y,s.vented?.92:1.28+.057*Math.sin(t*3));
    hem.scale.y=lerp(hem.scale.y,s.flat&&!s.filled?1:.22);
    hem.userData.action=s.filled?'remove':'inner';
    g.userData.action=s.core&&!s.filled?'inner':'ask';
    slit.userData.action=s.filled?'vent':'outer';
    parts.forEach((p,i)=>{
      p.position.x=lerp(p.position.x,s.vented?0:(i-.5)*.406);
      p.userData.action=s.filled?(i?'vent':'inward'):g.userData.action;
    });
    wood.position.z=lerp(wood.position.z,s.free?2.164:.598);
    wood.rotation.y=lerp(wood.rotation.y,s.free?.41:0);
  };
}
