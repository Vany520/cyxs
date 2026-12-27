import {blob,box,brass,drum,flat,honey,milk,oak,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,pearl,rivet,setPiece} from './studio.mjs';
import {coral,flag,pool,sand,scallop} from './marina.mjs';
import {transfer} from './travel.mjs';
import {quay} from './quay.mjs';

function bucket(g){
  drum(g,coral,[[0,.414,0],.446,.319,.801,14]);torus(g,pearl,[[0,.79,0],.464,.044,flat]);
  drum(g,0x953b3e,[[0,.804,0],.404,.408,.055,14]);torus(g,brass,[[0,.63,0],.493,.031,null,Math.PI]);
  scallop(g,[0,.217,.398,.446,pearl]);
}
function pail(g){
  for(const d of sides)box(g,oak,[[0,.227,d*.33],[2.429,.155,.179],.051]);
  const can=handle(g,'slide out',[0,.32,0]);bucket(can);
  const pedal=handle(g,'lift lower',[0,.184,.634]);
  rod(pedal,green,[[-.525,0,0],[.475,.136,0],.078]);box(pedal,brass,[[.421,.129,0],[.507,.15,.42],.032]);
  box(g,sand,[[0,1.28,-.562],[2.433,2.27,.627],.178]);
  thread(g,oak,[[[-.17,2.438,-.225],[.043,2.091,-.204],[-.118,1.939,-.207],[.06,1.743,-.201]],.039]);
  const shift=transfer(.368),lift=transfer(.362);
  return (s,f)=>{
    can.position.set(shift((s.bay-1)*.796,f),.347+lift(s.up?.517:0,f),.036);can.visible=!s.removed;
    pedal.rotation.z=s.up?-.387:.236;
  };
}
function beams(g){
  bench(g,[2.281,.469,1.465]);
  const list=['thin','wide'].map((key,i)=>{
    const plank=handle(g,key,[0,.85+.667*i,0]),w=i?.47:.266;
    box(plank,oak,[[0,0,0],[2.163,w,.403],.051]);
    for(const d of sides)box(plank,honey,[[d*1.015,0,0],[.435,w*.758,.558],.035]);
    for(let j=0;j<=i;j++)box(plank,honey,[[0,j*.156-i*.075,.21],[1.314,.042,.032]]);
    return plank;
  });
  for(const d of sides)box(g,green,[[d*.774,1.14,-.407],[.135,1.726,.24],.036]);
  return s=>list.forEach((p,i)=>{p.position.z=s.side===i+1?.347:0;p.visible=!(i&&s.beam)});
}
function archway(g){
  const opening=handle(g,'slot pass');
  for(const d of sides)box(opening,sand,[[d*1.426,1.021,0],[.781,2.128,1.441],.146]);
  for(let j=0;j<=10;j++){
    const a=j*Math.PI/10;
    box(opening,j%2?sand:0xffd18f,[[1.414*Math.cos(a),2.137+1.414*Math.sin(a),0],[.789,.443,1.436],.079,[0,0,a]]);
  }
  const frame=handle(g,'settle',[0,2.036,.638]);
  box(frame,oak,[[0,0,0],[3.07,.431,.488],.062]);
  const pegs=sides.map(d=>{
    const peg=handle(g,d<0?'tap1':'tap2',[d*1.253,2.011,.913]);
    box(peg,honey,[[0,0,0],[.333,.342,.434],.032]);rivet(peg,brass,[0,0,.237,.113]);return peg;
  });
  const can=moving(g,'撑住拱门的桶',[0,.083,.211]);bucket(can);can.scale.set(1.323,2.133,1.299);
  const grit=moving(g,'漏砂');
  for(let i=0;i<12;i++)blob(grit,honey,[[.09*Math.sin(i*9),.26*i,.469],[.051,.095,.064],null,6]);
  return (s,f)=>{
    can.visible=s.up&&!s.removed;grit.visible=!s.beam;grit.position.y=.315-(f.time%1)*.213;
    frame.visible=s.beam;frame.rotation.z=s.peg===1?-.067:s.peg===2?.067:0;
    pegs.forEach((peg,i)=>{peg.visible=s.beam;peg.position.z=s.peg&1<<i?.887:1.295});
  };
}
function float(g){
  pool(g,[2.047,1.527,.377]);
  const tag=handle(g,'raise');box(tag,green,[[0,0,0],[1.629,.883,.143],.064]);
  for(const d of sides)for(let j=-1;j<=1;j++){
    torus(tag,brass,[[.462*j,d*.202,.076],.139,.029]);rivet(tag,navy,[.462*j,d*.202,.066,.121]);
  }
  return (s,f)=>{tag.position.y=(s.plate?1.134:.579)+.044*Math.sin(f.time*2);tag.rotation.x=s.plate?-.17:-1.168};
}
function set(g){
  for(const d of sides){
    const x=d*4.679;
    drum(g,sand,[[x,1.667,-4.794],1.213,1.471,3.61,14]);
    drum(g,0xffd291,[[x,3.211,-4.794],1.349,1.302,.453,14]);
    for(let j=0;j<9;j++){
      const a=j*Math.PI*2/9;
      box(g,sand,[[x+1.135*Math.cos(a),3.359,-4.794+1.135*Math.sin(a)],[.455,.898,.465],.087,[0,-a,0]]);
    }
    box(g,sand,[[d*2.874,1.236,-4.242],[2.954,2.48,.991],.127]);
    flag(g,[x,5.153,-4.737,1.256,d<0?green:red]);
    scallop(g,[x,2.196,-3.51,.756,milk]);
  }
}
export const build=({level})=>setPiece(level,quay,{parts:{pail,beams,archway,float},set});
