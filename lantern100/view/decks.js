import {bake,box,blob,drum,torus,rod,star,group,radial,flat,sides,board,bloom,brass,ink,milk,
  jade,oak,cocoa,honey,rust,mint,rose,violet,sky,glow,ice,leaf,red} from './craft.js';
import {seats} from '../core/book.mjs';
import {wagon,depart} from './train.js';
import {surfaces} from './surfaces.js';
import {direction} from './direction.js';

function desk(g,{w,d}){
  box(g,oak,[[0,-.358,0],[w,.7,d],.14]);
  box(g,honey,[[0,-.135,0],[w+.04,.175,d+.04],.072]);
  board(g,'oak',[w,d]);
  for(const i of sides)for(const j of sides){
    const x=i*(w*.5-.39),z=j*(d*.5-.37);
    drum(g,oak,[[x,-1.94,z],.38,.222,2.83,12]);
    drum(g,brass,[[x,-.922,z],.371,.381,.113,12]);
    drum(g,brass,[[x,.011,z],.074,.074,.02,10]);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*(w-.84)/3;
    box(g,0x99543b,[[x,-.672,d*.5-.072],[(w-1)/3,.65,.196],.056]);
    torus(g,brass,[[x,-.651,d*.5+.116],.132,.032]);
  }
}
function book(g,{w,d},k){
  for(let j=0;j<3;j++){
    const y=-.238-j*.49,c=[jade,red,ink,violet][(k+j)%4],r=[0,j*.058,0];
    box(g,c,[[0,y,0],[w,.48,d],.081,r]);box(g,milk,[[0,y,0],[w+.017,.285,d+.015],.021,r]);
    box(g,c,[[-w*.48,y,.08*j],[.245,.473,d],.079,r]);
  }
  for(const d1 of sides){
    box(g,brass,[[0,.008,d1*(d*.5-.24)],[w-.422,.012,.037]]);
    box(g,brass,[[d1*(w*.5-.225),.008,0],[.038,.013,d-.44]]);
  }
  star(g,brass,[[0,.021,.05],.44,5]).rotation.x=-Math.PI/2;
}
function bed(g,{w,d}){
  box(g,oak,[[0,-.535,0],[w,.541,d],.189]);
  box(g,milk,[[0,-.283,0],[w-.24,.49,d-.18],.186]);
  const dx=(w-.315)/8,dz=(d-.202)/5;
  for(let j=0;j<8;j++)for(let i=0;i<5;i++){
    const x=(j-3.5)*dx,z=(i-2)*dz,c=[mint,0xfde4be,0xfbbaa7,0x76bca6][(i+j)%4];
    box(g,c,[[x,-.065,z],[dx-.01,.168,dz-.01],.083]);
    if((i*3+j)%5===0)bloom(g,milk,[x,.012,z,.217,-Math.PI/2]);
  }
  for(const d1 of sides)for(const d2 of sides){
    const x=d1*(w*.5-.146),z=d2*(d*.5-.151);
    drum(g,oak,[[x,-.546,z],.141,.193,1.861,12]);blob(g,honey,[[x,.399,z],[.212,.234,.212]]);
  }
}
function stool(g,{w}){
  const r=w*.523;
  drum(g,oak,[[0,-.406,0],r,r*.937,.424,40]);
  drum(g,ink,[[0,-.137,0],r*.994,r,.281,40]);
  torus(g,brass,[[0,-.216,0],r,.038,flat]);
  torus(g,honey,[[0,.016,0],r*.87,.019,flat]);
  radial(18,(x,z)=>blob(g,brass,[[x*r,-.37,z*r],[.047,.061,.047],null,7]));
  radial(4,(x,z)=>{
    rod(g,oak,[[x*1.629,-3.409,z*1.629],[x*1.271,-.573,z*1.271],.242]);
    drum(g,brass,[[x*1.37,-1.29,z*1.37],.292,.297,.143]);
  });
}
function sand(g,{w,d}){
  box(g,0xeba960,[[0,-.44,0],[w,.86,d],.381]);board(g,'sand',[w-.36,d-.3]);
  for(let j=0;j<22;j++){
    const a=j*4.261,x=Math.cos(a)*(w*.5-.27),z=Math.sin(a)*(d*.5-.27);
    blob(g,j%3?0xf4c581:0xffd69c,[[x,-.195,z],[.525,.205,.51],null,8]);
  }
  for(let k=0;k<48;k++){
    const a=k*5.8,x=Math.sin(a)*(w*.47),z=Math.cos(k*8.78)*d*.458;
    blob(g,k%2?honey:milk,[[x,.012,z],[.034,.02,.051],null,5]);
  }
}
function podium(g,{w,d},k){
  const r=Math.min(w,d)*.495,redTop=k?ink:0xc63856;
  drum(g,ink,[[0,-1.84,0],r*.87,r*.67,3.55,24]);drum(g,brass,[[0,-.18,0],r,r,.298,40]);
  drum(g,redTop,[[0,-.046,0],r-.102,r-.09,.092,40]);
  for(const r1 of [.52,.77,.969])torus(g,brass,[[0,.006,0],r*r1,.036,flat]);
  radial(14,(x,z,a,j)=>{
    star(g,j%2?brass:milk,[[x*r*.86,.023,z*r*.86],r*.055,5]).rotation.x=-Math.PI/2;
    blob(g,glow,[[x*r,-.158,z*r],[.077,.08,.077],null,7]);
    rod(g,brass,[[x*r*.795,-1.81,z*r*.795],[x*r*.88,-.283,z*r*.88],.074]);
  });
  star(g,brass,[[0,.013,0],r*.392,5]).rotation.x=-Math.PI/2;
}
function rooftop(g,{w,d},k,style='tile'){
  box(g,style==='slate'?ink:rust,[[0,-1.695,0],[w-.22,3.29,d-.21],.133]);
  box(g,style==='slate'?violet:0xf4ae7f,[[0,-.159,0],[w,.306,d],.082]);board(g,style,[w,d]);
  for(let i=0;i<Math.floor(w/1.42);i++){
    const x=(i-(Math.floor(w/1.42)-1)/2)*1.42;
    box(g,oak,[[x,-1.426,d*.5-.07],[.811,1.27,.166],.056]);
    box(g,glow,[[x,-1.402,d*.5+.01],[.681,1.139,.112],.054]);
    box(g,oak,[[x,-1.4,d*.5+.083],[.077,1.113,.08]]);
  }
}
function leaves(g,{w,d},k){
  box(g,leaf,[[0,-.279,0],[w,.548,d],.261]);
  box(g,k%2?0x79ba91:mint,[[0,-.083,0],[w-.166,.184,d-.138],.082]);
  for(const j of sides)for(const i of sides)bloom(g,milk,[i*(w*.5-.33),.049,j*(d*.5-.36),.241,-1.38]);
}
function piano(g,{w,d},k){
  const n=Math.ceil(w/1.153),dx=w/n;
  box(g,ink,[[0,-.424,0],[w,.705,d],.111]);
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*dx;
    box(g,milk,[[x,-.171,0],[dx-.027,.342,d],.05]);
    if(j<n-1&&(j+k)%4!==1)box(g,ink,[[x+dx/2,.088,-d*.28],[dx*.52,.204,d*.425],.052]);
  }
  box(g,brass,[[0,-.461,d/2],[w,.117,.109],.04]);
}
function stars(g,{w,d},k){
  const c=k%2?ice:glow;
  box(g,0x424778,[[0,-.554,0],[w,1.044,d],.39]);
  box(g,0x7377b2,[[0,-.081,0],[w-.112,.158,d-.106],.079]);
  for(const j of sides){
    box(g,c,[[0,-.203,j*(d*.5-.031)],[w-.48,.047,.088]]);
    box(g,c,[[j*(w*.5-.03),-.203,0],[.09,.047,d-.49]]);
  }
  torus(g,brass,[[0,.011,0],1.238,.022,flat]);star(g,c,[[0,.013,0],.697]).rotation.x=-Math.PI/2;
}
const builders={desk,book,bed,sand,circus:podium,tile:rooftop,leaf:leaves,piano,stars,wagon,
  slate:(g,node,k)=>rooftop(g,node,k,'slate')};
const defaults=['desk','leaf','sand','circus','tile','piano','slate','wagon','stars','stars'];
export function deckKind(l,k){
  if(!k&&direction(l).deck)return direction(l).deck;
  if(l.ground==='desk'&&k)return 'book';
  if(l.ground==='bed'&&k)return 'bed';
  return l.ground||defaults[l.ch];
}
export function floors(root,l){
  const moving=[];
  l.rows.forEach((c,k)=>{
    const kind=deckKind(l,k),split=k>0||l.plane!=='together';
    const bases=split?l.nodes[k]:[{...c,w:10.39,d:5.66}];
    bases.forEach((a,j)=>{
      const g=group(root,`${kind}_${k}_${j}`,[a.x,c.y,a.z]);
      if(l.event==='farewell'&&k)moving.push(s=>{g.position.z=a.z+depart(s,j)});
      if(kind==='circus'&&!k&&!split)box(g,0x973d56,[[0,-.392,0],[a.w,.741,5.61],.325]);
      if(surfaces[kind])surfaces[kind](g,a,kind);
      else if(l.event==='window'&&k&&j)stool(g,a);
      else builders[kind](g,a,k+j);
      bake(g);
    });
  });
  return s=>moving.forEach(move=>move(s));
}
