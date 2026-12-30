import {T,aqua,bake,box,brass,place,copper,cream,deep,drum,front,group,hot,jade,milk,navy,
  red,rod,scarlet,sides,star,teal,thread,torus,wallText} from './parts.mjs';
import {dossiers} from '../cases.mjs';

const inks=[scarlet,teal,0x29608e,0x944462,0xa5582c];
const marks=[['昨','○ ● ○'],['8 › 5 › 3','＝ ＝'],['● ━ ○','Ⅰ Ⅱ ○ Ⅳ'],['◐　⊙','Ⅰ Ⅱ ▲'],['邮　路','北 ↑']];
function ticket(g,id,i){
  const dye=inks[id-1];
  box(g,cream,[[0,0,0],[.89,.55,.076],.032]);
  for(const sign of sides){
    box(g,dye,[[0,sign*.214,.04],[.84,.042,.02]]);
    for(let n=-1;n<2;n++)box(g,copper,[[sign*.382,n*.114,.048],[.022,.052,.015]]);
  }
  if(id===5&&i===2){
    [scarlet,teal,0x2776b2,0xf39315].forEach((c,k)=>{
      const x=(k-1.5)*.19;drum(g,c,[[x,0,.053],.081,.081,.034,12,front]);star(g,milk,[[x,0,.076],.052]);
    });
  }else wallText(g,marks[id-1][i-2],[[0,0,.054],.667,.247,'#2e3541','#fcecbc']);
  for(let n=0;n<4;n++)box(g,copper,[[-.08,n*.067-.12,-.04],[.465,.015,.01]]);
  star(g,dye,[[.259,.03,-.052],.095,5]);
}
function film(g){
  box(g,jade,[[0,0,0],[.814,.43,.052],.02]);
  for(const x of [-.244,0,.244]){
    box(g,aqua,[[x,0,.025],[.183,.222,.038],.012]);
    rod(g,milk,[[x-.064,-.046,.049],[x+.03,.073,.049],.012]);
  }
  for(const d of sides)box(g,brass,[[0,d*.19,.03],[.784,.041,.04]]);
}
function holder(g){
  for(const d of sides){
    box(g,navy,[[0,d*.25,0],[.947,.094,.146],.045]);
    box(g,brass,[[d*.435,0,0],[.082,.462,.127],.028]);
  }
  box(g,scarlet,[[0,-.282,0],[.3,.16,.192],.046]);
  star(g,hot,[[0,-.285,.1],.064]);
}
function cork(g){
  drum(g,0xe6a052,[[0,0,0],.278,.272,.129,24,front]);
  torus(g,teal,[[0,0,.054],.211,.025]);
  drum(g,deep,[[0,0,.02],.049,.049,.147,16,front]);
  for(let i=-2;i<=2;i++)box(g,copper,[[i*.047,.118,.067],[.013,.047,.008]]);
}
function plumb(g){
  thread(g,scarlet,[[[0,.121,0],[-.18,.291,0],[0,.467,0],[.179,.3,0],[0,.141,0],[0,-.219,0]],.024,25]);
  drum(g,navy,[[0,-.216,0],.074,.151,.167,10]);
  drum(g,brass,[[0,-.376,0],.151,.015,.167,10]);
}
function reed(g){
  rod(g,brass,[[-.376,0,0],[.382,0,0],.107,16]);
  for(const d of sides){
    rod(g,scarlet,[[d*.189,0,0],[d*.257,0,0],.119,14]);
    thread(g,red,[[[d*.25,0,0],[d*.287,-.18,0],[d*.195,-.282,.071],[d*.213,-.354,.13]],.023]);
  }
  box(g,navy,[[.037,.031,.1],[.092,.042,.022]]);
}
function tongue(g){
  box(g,copper,[[0,0,0],[.68,.15,.046],.02]);
  for(const x of [-.25,-.16,.21])drum(g,brass,[[x,0,.024],.034,.034,.036,12,front]);
}
function mirror(g){
  drum(g,0x176ebe,[[0,0,0],.299,.299,.06,32,front]);
  for(const x of [-.1,0])rod(g,aqua,[[x-.047,-.075,.035],[x+.138,.131,.035],.019]);
}
function mount(g){
  torus(g,brass,[[0,0,0],.316,.048]);
  for(const d of sides)box(g,copper,[[d*.312,0,0],[.118,.177,.121],.025]);
  rod(g,navy,[[0,-.33,0],[0,-.536,0],.051]);
}
function strip(g){
  box(g,milk,[[0,0,0],[1,.304,.07],.027]);
  for(let i=-4;i<=4;i++)box(g,teal,[[i*.1,0,.04],[.078,.109,.027]]);
  for(const d of sides)rod(g,brass,[[d*.475,-.182,0],[d*.475,.182,0],.061,12]);
}
function ratchet(g){place(g,'cog',{size:.007});torus(g,copper,[[0,0,0],.256,.025])}
const pieces=[[film,holder],[cork,plumb],[reed,tongue],[mount,mirror],[strip,ratchet]];
function tool(g,id){
  const [a,b]=pieces[id-1];
  const second=group(g,'扣合部');a(g);b(second);
  if(id===2){second.position.set(0,-.348,-.016);second.scale.setScalar(.78)}
  if(id===3){second.position.set(-.04,0,.071);second.scale.setScalar(.61)}
  if(id===5){second.position.set(0,-.133,-.077);second.scale.setScalar(.77)}
  bake(second);
}
export function keepsake(id,i){
  const story=dossiers[id-1],name=i==null?story.tool.name:story.finds[i].name;
  const root=new T.Group(),part=group(root,name);
  if(i==null)tool(part,id);
  else if(i<2)pieces[id-1][i](part);
  else ticket(part,id,i);
  bake(part);
  const bounds=new T.Box3().setFromObject(part,true);
  part.position.sub(bounds.getCenter(new T.Vector3()));root.name=name;
  root.userData.dimensions=bounds.getSize(new T.Vector3()).toArray();
  root.userData.pattern=`line${id}-${i??'kit'}`;
  return root;
}
