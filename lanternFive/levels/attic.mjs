import {blob,box,brass,drum,flat,front,glow,group,honey,jade,lantern,oak,pot,prism,red,rod,sides,star,stringLights,thread,torus} from '../../lantern100/view/craft.js';
import {arch,cog,dial,moving,navy,pearl,ruby,walnut} from './studio.mjs';
import {traces} from './traces.mjs';

function deck(g,id){
  const roof=id===3||id===9,stone=id===5||id===8;
  const color=roof?[0x577291,0x4d6586,0x506b8f]:stone?[0xc57855,0xc87d58,0xd7895e]:id===10?[0x88565b,0x915c61,0x8a565a]:[0xd9945c,0xd59361,0xe5a06a];
  box(g,roof?navy:walnut,[[0,-.38,0],[13.75,.58,10.62],.13]);
  const columns=roof?11:stone?8:4,rows=roof?13:stone?10:15,w=13.7/columns,d=10.5/rows;
  for(let row=0;row<rows;row++)for(let i=0;i<columns;i++){
    const x=(i+.5-columns/2)*w,z=(row+.5-rows/2)*d;
    box(g,color[(i+row*2)%3],[[x,-.05,z],[w-.016,.173,d-.013],.018]);
    if(roof)rod(g,0x627e9c,[[x-w*.5,.04,z-d*.5],[x-w*.5,.04,z+d*.5],.044]);
    else if(row%2===0)for(const u of sides)rivetFloor(g,x+u*(w*.5-.12),z);
  }
  for(const z of [4.53,4.72])box(g,brass,[[0,.042,z],[13.42,.018,.056]]);
  for(let i=-6;i<=6;i++)box(g,roof?0x2f4a79:oak,[[i*1.025,-.357,5.309],[.971,.345,.079],.029]);
}
function rivetFloor(g,x,z){drum(g,0x915439,[[x,.038,z],.027,.027,.012,7])}
function rail(g,[x,z,l,c=walnut]){
  box(g,c,[[x,.83,z],[l+.11,.132,.188],.052]);
  box(g,honey,[[x,.91,z],[l+.12,.055,.185],.015]);
  const count=Math.max(2,Math.round(l/.49));
  for(let i=0;i<=count;i++){
    const u=x-l/2+l*i/count,end=i===0||i===count;
    box(g,c,[[u,.46,z],[end?.17:.067,.91,end?.17:.067],.024]);
    if(end)blob(g,brass,[[u,.99,z],[.123,.135,.123],null,8]);
  }
}
function wings(g,id){
  for(const d of sides){
    const side=group(g,'护栏',[6.68*d,0,-.14]);side.rotation.y=Math.PI/2;
    rail(side,[0,0,9.82,id===9?navy:walnut]);
    for(const z of [-3.77,3.79]){
      const spot=[6.04*d,.03,z];
      if(id===10||id===2||id===6)pot(g,spot,d<0?0xffbe6a:0xfe8b83);
      else lantern(g,spot);
    }
  }
}
function windowPane(g,x,c){
  box(g,navy,[[x,2.27,-5.16],[2.52,4.5,.22],.05]);
  arch(g,[x,2.86,-4.98,1.13,honey]);
  box(g,c,[[x,1.72,-5],[2.1,2.4,.053]]);drum(g,c,[[x,2.84,-5],1.065,1.065,.056,26,front]);
  for(const d of [-1,0,1])box(g,oak,[[x+d*.62,2.12,-4.91],[.084,3.19,.08]]);
  for(const y of [1,2.05,2.98])box(g,walnut,[[x,y,-4.91],[2.18,.09,.135]]);
  box(g,honey,[[x,.55,-4.86],[2.48,.173,.33],.026]);
}
function hearth(g,id){
  const y=id===5?.1:0;
  box(g,id===5?0x3c4055:0x963d3a,[[0,2.5,-5.33],[13.8,5.07,.34]]);
  for(let row=0;row<10;row++)for(let col=-5;col<6;col++){
    const c=id===5?[0x655263,0x71475a,0x50425a]:[0xc55941,0xab453a,0xc47451];
    box(g,c[(col+row+6)%3],[[col*1.26+.52*(row%2),.25+.49*row,-5.13],[1.218,.447,.109],.029]);
  }
  for(const d of sides){
    windowPane(g,4.25*d,id===5?0x658d9d:0xffcc8b);
    box(g,walnut,[[d*6.42,2.6,-4.94],[.41,5.23,.46],.045]);
  }
  box(g,walnut,[[0,4.95,-5],[13.64,.29,.46],.058]);
  const x=id===8?-4.05:id===5?-2.38:3.9;
  const stove=group(g,'炉膛',[x,y,-4.49]);stove.scale.setScalar(id===5?.6:1);
  box(stove,walnut,[[0,1.34,0],[3.18,2.73,.66],.08]);
  box(stove,0x3e283a,[[0,1.05,.32],[2.43,1.92,.18],.13]);
  box(stove,honey,[[0,2.61,.07],[3.49,.23,1.12],.063]);
  for(const d of sides)for(let j=0;j<4;j++)box(stove,0xd98559,[[1.37*d,.35+j*.562,.375],[.39,.52,.51],.047]);
  for(let i=-3;i<=3;i++)box(stove,0xce7250,[[i*.365,2.18,.39],[.34,.44,.43],.037]);
  for(const d of sides)rod(stove,oak,[[-.75,.23,.49+d*.139],[.78,.46,.49-d*.139],.147]);
  const fire=moving(stove,'柴火',[0,.13,.52]);
  for(let i=-2;i<=2;i++){
    const x=i*.359,h=1.5-Math.abs(i)*.28;
    prism(fire,0xf46534,[[[-.37,0],[.31,0],[.28,h*.54],[.04,h],[-.34,h*.39]],.058,[x,0,0]]);
    blob(fire,glow,[[x,.29,.13],[.226,h*.42,.09],[0,0,i*.18],8]);
  }
  for(let i=0;i<6;i++){
    const j=i%2?.214:-.214;
    for(const d of sides){
      const width=.842+j*d;
      box(stove,i%2?0xa94c40:0xc36946,[[d*(.842-width*.5),2.96+i*.405,-.25],[width-.024,.385,.53],.029]);
    }
  }
  box(stove,walnut,[[0,5.196,-.251],[1.973,.159,.692],.034]);
  return (_,f)=>{fire.scale.y=.93+.1*Math.sin(f.time*6.3)+.03*Math.sin(f.time*13.7)};
}
function gallery(g){
  for(let i=0;i<9;i++){
    const x=-6.1+i*.382,y=.29+i*.303;
    box(g,oak,[[x,y/2,-4.15],[.385,y,1.74]]);
    box(g,honey,[[x,y,-4.15],[.46,.132,1.79],.044]);
    if(i%2===0)rod(g,brass,[[x,y,-3.5],[x,y+.86,-3.5],.065]);
  }
  rod(g,ruby,[[-6.19,1.09,-3.5],[-2.99,3.68,-3.5],.096]);
  box(g,oak,[[-.83,3.57,-4.28],[4.1,.282,1.38],.066]);
  rail(g,[-1.94,-3.76,1.72]);
  box(g,ruby,[[-.38,.055,2.25],[4.82,.04,4.02],.03]);
  for(const d of sides)box(g,pearl,[[d*2.14-.38,.084,2.25],[.05,.014,3.79]]);
  stringLights(g,[[-6.5,5.22,-4.2],[6.39,5.28,-4.45]],true);
}
function rooftop(g,id){
  rail(g,[0,-5,13.2,navy]);
  for(const d of sides){
    const x=d*(id===3?5.16:5.85),h=d>0&&id===3?3.52:2.18;
    for(let j=0;j<7;j++){
      box(g,j%2?0xad4940:0xc85d4d,[[x,h*(j+.5)/7,-4.38],[1.34,h/7-.017,1.06],.034]);
      box(g,0x95403b,[[x+.29*(j%2?1:-1),h*(j+.5)/7,-3.85],[.026,h/7,.027]]);
    }
    box(g,walnut,[[x,h,-4.38],[1.57,.23,1.25],.06]);
    for(const k of sides)drum(g,0xd5795b,[[x+k*.324,h+.37,-4.38],.28,.241,.65,10]);
  }
  for(const d of sides)for(let i=0;i<4;i++){
    const x=d*(8.41+i*.06),z=-4.02+i*2.52;
    box(g,0xb34b3d,[[x,-.63,z],[3.72,.24,2.61],0,[0,0,-d*.36]]);
    for(let j=0;j<6;j++)rod(g,0xe37555,[[x-1.8*d,-.01,z-1.15+j*.43],[x+1.73*d,-1.27,z-1.15+j*.43],.164]);
  }
  const flag=moving(g,'屋脊风旗',[-5.41,3.18,-4.51]);
  rod(g,brass,[[-5.41,1.87,-4.51],[-5.41,4.22,-4.51],.046]);
  prism(flag,red,[[[0,0],[1.66,.46],[0,.91]],.054,[0,0,0]]);
  star(flag,pearl,[[.47,.47,.057],.193,5]);
  return (_,f)=>{flag.rotation.y=.28*Math.sin(f.time*2.56)};
}
function shelves(g){
  box(g,walnut,[[0,2.78,-5.45],[13.88,5.55,.43]]);
  for(const d of sides)for(let i=0;i<5;i++){
    const y=i*.99+.27,x=d*3.82;
    box(g,oak,[[x,y,-4.93],[5.42,.174,.86],.046]);
    for(let j=0;j<14;j++){
      const u=x+(j-6.5)*.362,h=.67+.109*Math.sin(i+j*13.6);
      box(g,[jade,0xc96140,0x42578a,0x943552,honey,0x5d3769][(i*3+j)%6],[[u,y+h/2+.08,-4.96],[.337,h,.54],.03]);
      box(g,brass,[[u,y+.29,-4.681],[.236,.04,.02]]);
    }
  }
  for(const x of [-6.53,-1.18,1.18,6.53])box(g,honey,[[x,2.58,-4.65],[.18,5.22,.2],.034]);
  windowPane(g,0,0xfdb46a);
  stringLights(g,[[-6.3,5.56,-4.17],[6.3,5.56,-4.17]]);
}
function bells(g){
  box(g,0x254052,[[0,3,-5.46],[14,6.2,.47]]);
  for(const d of sides){
    for(const [x,y,r] of [[3.94,3.08,1.5],[5.8,1.27,1.12],[2.6,1.36,.68]]){
      cog(g,d<0?0xc48146:honey,[x*d,y,-4.98,r]);
    }
    arch(g,[d*3.83,3.08,-4.71,2.26,walnut]);
    for(const x of [2.24,5.53])rod(g,brass,[[d*x,.08,-4.68],[d*x,5.86,-4.68],.038]);
  }
  const wand=moving(g,'钟楼大摆',[0,5.88,-4.35]);
  rod(wand,brass,[[0,0,0],[0,-4.21,0],.086]);dial(wand,[0,-4.21,.17,.63]);
  return (s,f)=>{wand.rotation.z=s.done?.583*Math.sin(f.time*2):.39};
}
function night(g){
  box(g,0x274658,[[0,2.71,-5.34],[13.94,5.49,.37]]);
  for(const d of sides){
    windowPane(g,d*4.54,0x4775a2);
    for(let i=0;i<6;i++)thread(g,i%2?0x9e395e:0xc74b57,[[[d*(2.44+i*.17),5.22,-4.41],[d*3.22,2.04,-4.51],[d*(2.41+i*.19),.09,-4.44]],.14]);
  }
  arch(g,[0,2.39,-4.93,2.62,honey]);
  drum(g,0x263262,[[0,2.46,-5.06],2.54,2.54,.12,44,front]);
  for(let i=0;i<22;i++)star(g,glow,[[1.98*Math.cos(i*2.38),2.68+Math.sin(i*4.35)*1.28,-4.83],.04+.04*(i%3)]);
  drum(g,glow,[[-.8,4.05,-4.73],.46,.46,.07,32,front]);drum(g,0x263262,[[-.59,4.17,-4.63],.41,.41,.06,32,front]);
  for(const d of sides)rod(g,honey,[[d*.34,2.41,-4.47],[d*2.49,3.34,-4.47],.054]);
  box(g,ruby,[[0,.054,2.04],[4.98,.044,4.26],.021]);
  for(const r of [1.38,1.54])torus(g,honey,[[0,.079,2.05],r,.033,flat]);
  const sign=star(g,pearl,[[0,.085,2.05],1.25,8]);sign.rotation.x=-Math.PI/2;sign.scale.z=.044;
}
function background(g,id){
  if(id===3||id===9)return rooftop(g,id);
  if(id===7)return bells(g);
  if(id===6)return shelves(g);
  if(id===10)return night(g);
  if(id===2)gallery(g);
  return hearth(g,id);
}
export function attic(g,{id}){
  deck(g,id);wings(g,id);
  const set=background(g,id),draw=traces(g,id);
  return (s,f)=>{set?.(s,f);draw(s,f)};
}
