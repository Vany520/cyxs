import {T,blob,bloom,box,brass,drum,flat,group,honey,jade,milk,oak,prism,red,rod,sides,stringLights,thread,torus} from '../../lantern100/view/craft.js';
import {arch,green,leafPad,moving,pearl,walnut} from './studio.mjs';
import {orchard,pond} from './outskirts.mjs';
import {tide} from './020-tide.mjs';
import {terraces} from './terraces.mjs';

const stone=[0xf4d29c,0xe9ca96,0xf8deaa],cedar=[0xc98055,0xd58d55,0xd69461],grass=[0x89be6c,0x79af74,0x8fc472];
function ground(g,id){
  const dock=[13,15,19].includes(id),lawn=[11,14].includes(id);
  const tones=lawn?grass:dock?cedar:stone;
  box(g,dock?walnut:0x457461,[[0,-.423,0],[13.89,.672,10.637],.123]);
  const rows=dock?15:9,cols=dock?4:9;
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const x=((j+.5)/cols-.5)*13.8,z=((i+.5)/rows-.5)*10.519;
    const paving=lawn&&(id===11?Math.abs(x+1.1*Math.sin(z*.813))<1.44:Math.abs(z+.67*Math.cos(x))<1.4);
    const c=paving?stone:tones;
    box(g,c[(i*2+j)%3],[[x,-.059,z],[13.81/cols-.019,.198,10.51/rows-.01],dock?.024:.063]);
  }
  for(const d of sides)for(let i=0;i<7;i++){
    const z=i*1.64-4.96,x=6.747*d;
    drum(g,oak,[[x,-.182,z],.151,.228,2.082,9]);
    drum(g,brass,[[x,.854,z],.191,.195,.132,9]);
    if(i>0)thread(g,dock?pearl:green,[[[x,.719,z-1.64],[x,.368,z-.82],[x,.719,z]],.043]);
  }
  for(let j=-4;j<=4;j++)box(g,honey,[[1.546*j,-.333,5.311],[1.512,.45,.096],.033]);
}
function hedge(g,[x,z,l]){
  box(g,green,[[x,.228,z],[l,.47,.927],.146]);
  const count=Math.floor(l/.46);
  for(let i=0;i<count;i++){
    const u=x+l*((i+.5)/count-.5),y=.62+.128*Math.sin(i*13.624);
    blob(g,i%2?0x358968:0x65a664,[[u,y,z],[.452,.5,.44],null,8]);
    bloom(g,[0xff8968,milk,0xffb334][i%3],[u,y+.345,z+.29,.198,-.522]);
  }
}
function gate(g){
  for(const d of sides)hedge(g,[4.332*d,-4.763,4.642]);
  for(const r of [1.928,2.21])arch(g,[0,2.802,-4.703,r,green]);
  for(let j=0;j<=18;j++){
    const a=Math.PI*j/18,x=2.1*Math.cos(a),y=2.801+2.1*Math.sin(a);
    blob(g,j%2?jade:0x96bf45,[[x,y,-4.64],[.361,.247,.217],[0,0,a],8]);
    bloom(g,[milk,0xff7081,0xffb527][j%3],[x,y,-4.391,.27,-.332]);
  }
  const doors=sides.map(d=>{
    const leaf=moving(g,'花门',[d*1.943,0,-4.749]);
    for(let j=0;j<6;j++){
      const h=2.65-.32*Math.cos(j*.662);
      box(leaf,honey,[[-d*(.161+.322*j),h/2,0],[.287,h,.155],.062]);
    }
    for(const y of [.45,2.142])box(leaf,walnut,[[-d*.954,y,.109],[1.884,.149,.133],.016]);
    return leaf;
  });
  return s=>doors.forEach((h,i)=>{h.rotation.y=s.cups>i?-sides[i]*1.35:0});
}
function marsh(g,id){
  const r=id===19?2.376:2.125;
  drum(g,0x166471,[[0,.051,-2.844],r+.162,r+.166,.135,42]);
  drum(g,0x42bec1,[[0,.132,-2.844],r,r,.063,42]);
  torus(g,0x83dacc,[[0,.16,-2.844],r,.056,flat]);
  for(const d of sides)for(let i=0;i<5;i++){
    const x=d*(2.414+i*.884),z=-4.154+Math.sin(i)*.174;
    leafPad(g,i%2?jade:0x78ad5f,[x,.29,z,.548]);bloom(g,i%2?milk:0xff7882,[x,.621,z,.322,-.73]);
    rod(g,green,[[x,.138,z-.339],[x+.226,1.115+i*.123,z-.338],.048]);
  }
}
function glasshouse(g){
  const pane=new T.MeshStandardMaterial({color:0x9ae3e2,opacity:.48,transparent:true,roughness:.24,depthWrite:false});
  pane.userData.local=true;
  for(let j=-4;j<=4;j++){
    const x=1.604*j,h=5.765-Math.abs(j)*.478;
    box(g,green,[[x,h*.5,-4.907],[.16,h,.209],.03]);
    if(j===4)break;
    box(g,pane,[[x+.803,1.862,-4.967],[1.52,3.58,.095]]);
    const y=h+(j<0?.478:-.478);
    prism(g,pane,[[[0,3.65],[1.596,3.65],[1.596,y],[0,h]],.042,[x,0,-4.956]]);
    rod(g,honey,[[x,h,-4.924],[x+1.606,y,-4.924],.111]);
    rod(g,pearl,[[x,.077,-4.837],[x+1.597,3.642,-4.837],.036]);
  }
  for(const y of [.616,3.662])box(g,green,[[0,y,-4.796],[13.138,.137,.137],.026]);
  hedge(g,[0,-4.416,12.981]);
}
function eaves(g){
  for(const d of sides){
    box(g,walnut,[[d*5.926,2.068,-4.493],[.379,4.162,.409],.053]);
    for(let j=0;j<4;j++){
      const x=d*(2.062+j*.933);
      box(g,j%2?0xffcd51:0x60b6bd,[[x,3.078,-4.553],[.748,1.278,.096],.043,[0,0,.076*d]]);
      box(g,pearl,[[x,2.675,-4.465],[.656,.119,.021]]);
      for(const k of sides)box(g,oak,[[x+k*.253,3.704,-4.467],[.068,.279,.084]]);
    }
  }
  box(g,oak,[[0,4.156,-4.485],[13.83,.284,1.611],.054]);
  for(let i=-14;i<=14;i++)rod(g,i%2?0x2f6976:0x305564,[[i*.473,4.686,-5.353],[i*.473,4.274,-3.562],.236]);
  rod(g,honey,[[-6.048,3.684,-4.609],[6.022,3.684,-4.609],.041]);
}
function mill(g,x){
  const wind=group(g,'水塔',[x,-.45,-6.146]);wind.scale.setScalar(x?.91:.806);
  drum(wind,0xffe7b7,[[0,2.514,0],.738,1.158,4.964,12]);
  drum(wind,red,[[0,5.319,0],.043,1.188,1.254,12]);
  for(const y of [.686,2.116,3.294,4.824])torus(wind,oak,[[0,y,0],1.137-y*.072,.058,flat]);
  box(wind,green,[[0,1.156,1.124],[.699,1.653,.237],.09]);
  const propeller=moving(wind,'远堤的风轮',[0,4.093,1.052]);
  for(let i=0;i<4;i++){
    const blade=group(propeller,'帆');blade.rotation.z=Math.PI*.5*i;
    rod(blade,oak,[[0,0,0],[0,1.963,0],.054]);
    prism(blade,i%2?honey:milk,[[[0,.385],[.486,.698],[.352,1.871],[0,1.928]],.083,[0,0,.012]]);
  }
  blob(propeller,brass,[[0,0,.064],[.283,.283,.287]]);
  return (_,f)=>{propeller.rotation.z=.28+f.time*.564};
}
function bank(g){
  for(const d of sides){
    for(let j=0;j<4;j++)for(let k=0;k<4;k++){
      const x=d*(2.125+1.263*j+.268*(k%2));
      box(g,k%2?0xa7a698:0x969d8b,[[x,.186+.412*k,-4.808],[1.224,.39,.691],.065]);
    }
    for(let j=0;j<21;j++){
      const x=d*(1.737+j*.247),y=1.969+.286*Math.sin(j*3.22);
      rod(g,green,[[x,1.473,-4.644],[x+.219,y,-4.531],.032]);
      blob(g,brass,[[x+.219,y,-4.531],[.065,.212,.066],[0,0,-.342],7]);
    }
  }
  for(const d of sides)stringLights(g,[[6.207*d,3.347,-4.866],[3.251*d,3.938,-4.873]],true);
  return mill(g,5.036);
}
function flowerSteps(g){
  for(const d of sides)hedge(g,[d*4.257,-4.784,4.59]);
  const petals=moving(g,'一阶一瓣',[0,.154,-4.454]);
  for(let i=0;i<9;i++){
    const a=i*.765,x=1.327*Math.cos(a),z=.76*Math.sin(a),y=.399*i;
    rod(petals,green,[[0,y*.69,0],[x,y,z],.073]);
    blob(petals,[0xff8291,0xffcc68,pearl][i%3],[[x,y,z],[.899,.151,.436],[0,-a,0]]);
  }
  return s=>{petals.scale.y=s.done?1:s.west?.749:s.east?.353:.032};
}
function fixtures(g,id){
  if(id===11)return gate(g);
  if(id===14)return flowerSteps(g);
  if(id===17)return glasshouse(g);
  if(id===18)return bank(g);
  if(id===15)return eaves(g);
  marsh(g,id);
  if(id===13)return mill(g,0);
  for(const d of sides)arch(g,[d*4.07,2.934,-4.708,1.992,green]);
  stringLights(g,[[-5.984,4.33,-4.208],[5.984,4.33,-4.208]]);
}
export function garden(g,{id}){
  ground(g,id);
  const detail=fixtures(g,id),traces=terraces(g,id);
  const outdoor=group(g,'院外');
  const flow=id===18?tide(outdoor):[11,14,17].includes(id)?orchard(outdoor):pond(outdoor,false);
  outdoor.traverse(h=>{if(h.isGroup)h.userData.baked=true});
  return (s,f)=>{flow(f.time);detail?.(s,f);traces(s,f)};
}
