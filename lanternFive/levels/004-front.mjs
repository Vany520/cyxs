import * as T from 'three';
import {blob,box,brass,cocoa,drum,flat,front,group,honey,ink,jade,lantern,milk,oak,prism,
  rod,sides,star,torus} from '../../lantern100/view/craft.js';

export function part(g,name,[pos,site,action]){
  const p=group(g,name,pos);
  p.userData={site,action};
  return p;
}

// 两面使用同一副缺角纸样；透过镂空可以看见磨砂幕本来的影子。
export function moon(x,r){
  const t=x*r;
  return [[0,r],[-.72*t,.68*r],[-t,0],[-.73*t,-.75*r],[0,-r],
    [.64*t,-.72*r],[.93*t,-.31*r],[.42*t,-.51*r],[-.16*t,-.33*r],[-.29*t,.21*r],[.18*t,.71*r]];
}

export function stencil(g,r){
  const p=new T.Shape();
  p.absarc(0,0,r*1.33,0,Math.PI*2,false);
  const hole=new T.Path(moon(1,r).map(([x,y])=>new T.Vector2(x,y)));
  hole.closePath();p.holes.push(hole);
  const geometry=new T.ExtrudeGeometry(p,{depth:.03,bevelEnabled:false,curveSegments:20});
  const paper=new T.MeshStandardMaterial({color:milk});paper.userData.local=true;
  g.add(new T.Mesh(geometry,paper));
  torus(g,honey,[[0,0,.032],r*1.28,.023]);
}

function bell(g,[x,y,z],tone){
  drum(g,tone,[[x,y,z],.127,.184,.24,16]);
  blob(g,tone,[[x,y+.106,z],[.126,.112,.121]]);
  torus(g,tone,[[x,y-.117,z],.19,.032,flat]);
  blob(g,tone,[[x,y-.181,z],[.052,.059,.054]]);
  torus(g,tone,[[x,y+.234,z],.041,.021]);
}

function drawing(g){
  const sketch=part(g,'撕角月画',[[-2.11,2.48,.51],'sketch']);
  box(sketch,oak,[[0,0,0],[1.58,1.68,.17],.052]);
  box(sketch,brass,[[0,0,.083],[1.49,1.57,.036],.015]);
  box(sketch,0x255171,[[0,0,.117],[1.4,1.49,.041]]);
  for(const d of sides)star(sketch,milk,[[.526*d,.588*d,.156],.102]);
  const tag=part(sketch,'缺角月纸圈',[[0,0,.162],'sketch','send']);
  stencil(tag,.456);
  prism(sketch,0x6fabc6,[moon(1,.446),.012,[0,0,.142]]);
  bell(sketch,[.11,.013,.226],brass);
  const light=part(g,'背灯',[[-2.58,.461,.734],'sketch','light']);
  box(light,oak,[[0,-.047,0],[.746,.125,.57],.042]);
  lantern(light,[0,0,0],jade);
  const lit=group(light,'灯芯');lantern(lit,[0,0,.013]);
  return s=>{tag.visible=!s.sent;lit.visible=s.light};
}

function order(g){
  const slot=part(g,'传物木缝',[[-1.73,.976,.596],'sketch']);
  box(slot,cocoa,[[0,0,0],[.914,.87,.147],.052]);
  box(slot,ink,[[0,.224,.082],[.811,.217,.036]]);
  box(slot,honey,[[0,-.31,.157],[.962,.116,.422],.032]);
  const pie=part(slot,'纸饼',[[0,-.137,.169],'sketch','pie']);
  drum(pie,milk,[[0,0,0],.206,.206,.06,22,front]);
  prism(pie,0xe57e39,[[[-.181,0],[-.14,.13],[0,.177],[.141,.121],[.177,0]],.031,[0,0,.042]]);
  const plate=part(slot,'碎屑盘',[[0,-.119,.17],'sketch','clear']);
  drum(plate,milk,[[0,0,0],.206,.206,.06,22,front]);
  for(const n of [-1,0,1])blob(plate,oak,[[n*.093,n%2*.06,.038],[.036,.025,.019]]);
  return s=>{pie.visible=!s.snack;plate.visible=s.snack===2};
}

function book(g,column){
  const x=(column-1)*1.105;
  const item=part(g,'浮雕书',[[x,0,0],'books',['star','leaf','bell'][column]]);
  const tone=[0xb03548,0x19766b,0x3e5289][column];
  box(item,tone,[[0,0,0],[1.007,.77,.512],.064]);
  box(item,0x5e3445,[[-.39,0,.253],[.093,.703,.046],.018]);
  for(const d of sides){
    box(item,brass,[[.025,d*.321,.265],[.876,.032,.026]]);
    box(item,honey,[[-.406,d*.173,.277],[.151,.049,.043]]);
  }
  if(!column)star(item,milk,[[.055,0,.279],.258,5]);
  if(column===1){
    blob(item,milk,[[.057,.017,.274],[.139,.249,.04],[0,0,-.75]]);
    rod(item,brass,[[-.167,-.233,.315],[.161,.124,.315],.023]);
  }
  if(column===2)bell(item,[.047,-.006,.283],milk);
  return item;
}

function row(g,index){
  const r=part(g,'书排',[[.789,2.816-index*.978,.416],'books']);
  const books=[0,1,2].map(i=>book(r,i));
  const tag=group(r,'红签',[-1.609,.02,.341]);
  const ids=['star','leaf','bell'];
  let last=0,recoil=0;
  prism(tag,0xf12836,[[[-.11,.4],[.11,.4],[.11,-.51],[0,-.36],[-.11,-.51]],.032,[0,0,0]]);
  star(tag,brass,[[0,.068,.071],.088,4]);
  return (s,time,dt)=>{
    const chosen=s.row===index+1;
    r.position.z=T.MathUtils.damp(r.position.z,chosen?.664:.416,13,dt);
    tag.visible=chosen && s.tag;
    tag.rotation.z=.084*Math.sin(time*3);
    if(last!==s.bump){last=s.bump;recoil=.34}
    recoil=Math.max(0,recoil-dt);
    books.forEach((b,i)=>{
      b.visible=!(chosen&&i===2&&s.book);
      b.userData.action=chosen&&s.tag?ids[i]:undefined;
      b.position.z=chosen&&Math.abs(s.bump)===i+1?.273*Math.sin(recoil*Math.PI/.34):0;
    });
  };
}

export function cabinetFront(g){
  const paper=drawing(g),pie=order(g);
  const shelves=part(g,'书格',[[.786,0,0],'books']);
  for(const h of [.36,1.345,2.323,3.302])box(shelves,honey,[[0,h,.434],[3.67,.107,.78],.028]);
  for(const d of sides)box(shelves,oak,[[d*1.847,1.81,.447],[.149,3.14,.782],.038]);
  const rows=[0,1,2].map(i=>row(g,i));
  const bolt=part(g,'伸出的暗闩',[[2.616,1.57,.95],'books','bolt']);
  box(bolt,brass,[[0,0,0],[.318,1.176,.238],.071]);
  torus(bolt,0xffdc86,[[0,-.149,.196],.224,.058]);
  return (s,time,dt)=>{
    paper(s);pie(s);bolt.visible=s.tongue&&!s.done;
    for(const update of rows)update(s,time,dt);
  };
}
