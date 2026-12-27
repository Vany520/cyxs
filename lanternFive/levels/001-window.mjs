import * as T from 'three';
import {blob,box,brass,drum,flat,front,group,honey,ice,ink,jade,lantern,oak,
  paint,prism,red,rod,sides,star,torus,thread} from '../../lantern100/view/craft.js';

const edge=0x563138,dark=0x16424c,parchment=0xffe9b9;
const pitches={near:3,middle:2,far:1};
function target(root,name,[pos,site,action]){
  const g=group(root,name,pos);
  g.userData={site,action};
  return g;
}

function letter(desk){
  const mail=group(desk,'明天的来信',[.46,1.35,.19]);
  mail.rotation.set(-.68,.1,0);
  const shape=[[-.66,-.4],[.66,-.4],[.66,.2],[.46,.4],[-.66,.4]];
  prism(mail,parchment,[shape,.038,[0,0,0]]);
  for(const d of sides){
    rod(mail,honey,[[d*.62,.2,.05],[0,-.1,.05],.02]);
    drum(mail,edge,[[d*.29,.26,.05],.052,.052,.022,12,front]);
  }
  drum(mail,red,[[0,-.091,.062],.15,.15,.04,14,front]);
  star(mail,brass,[[0,-.09,.093],.11,5]);
  return mail;
}

function lampTable(root){
  const g=target(root,'灯案',[[-.87,0,-3.75],'lamp']);
  for(const d of sides){
    for(const e of sides)box(g,edge,[[d*1.81,.5,e*.52],[.23,.99,.24],.05]);
    box(g,oak,[[d*.97,.76,0],[1.93,.33,1.28],.055]);
    drum(g,brass,[[d*.97,.77,.67],.085,.085,.08,16,front]);
  }
  box(g,honey,[[0,1,0],[4.13,.17,1.54],.05]);
  const mail=letter(g);
  const wells={far:[-1.69,1.095,.41],middle:[-1.08,1.095,.07],near:[-.47,1.095,-.24]};
  for(const [id,pos] of Object.entries(wells)){
    const hole=target(g,'铜灯窝',[pos,'lamp',id]);
    drum(hole,dark,[[0,0,0],.282,.28,.041,24]);
    torus(hole,brass,[[0,.027,0],.264,.034,flat]);
  }
  const lamp=group(g,'背灯');
  lantern(lamp,[0,0,0]);
  torus(lamp,oak,[[0,1.02,0],.149,.029]);
  for(const d of sides)rod(lamp,edge,[[d*.18,.082,0],[d*.25,.67,0],.025]);
  return (s,time)=>{
    mail.visible=!s.done;
    mail.userData.site=s.mail?'lamp':'steps';
    mail.userData.action=s.mail?undefined:'receive';
    if(s.mail){
      mail.position.set(.46,1.35,.19);mail.rotation.set(-.68,.1,0);
    }else{
      mail.position.set(4.39,.235,0);mail.rotation.set(-1.14+.065*Math.sin(time*4),-.043,.098);
    }
    lamp.visible=Boolean(s.lamp);
    if(s.lamp)lamp.position.fromArray(wells[s.lamp]);
  };
}

function sheet(g){
  const paper=target(g,'薄描图纸',[[0,0,.085],'paper','flip']);
  const upright=[[-.94,-.55],[.94,-.55],[.94,.29],[.68,.55],[-.94,.55]];
  const sheet=group(paper,'描图纸面');
  prism(sheet,parchment,[upright,.019,[0,0,0]]);
  for(let i=-2;i<=2;i++)box(sheet,0xdca870,[[i*.42,0,.026],[.019,.54,.012]]);
  const latch=target(paper,'两半窗扣',[[0,0,.066],'paper','open']);
  drum(latch,brass,[[0,0,.014],.104,.104,.05,16,front]);
  star(latch,edge,[[0,0,.048],.08,4]);
  const halves=sides.map(d=>{
    const half=group(latch,'半只窗扣',[0,0,0]);
    torus(half,oak,[[0,0,0],.242,.06,[0,0,-Math.PI/2*d],Math.PI]);
    rod(half,brass,[[d*.25,0,0],[d*.43,0,0],.047]);
    return half;
  });
  for(const d of sides){
    drum(paper,edge,[[d*.42,0,.06],.119,.119,.05,16,front]);
    torus(paper,brass,[[d*.42,0,.096],.093,.027]);
  }
  return s=>{
    paper.visible=Boolean(s.paper);
    const reversed=s.paper==='reverse';
    sheet.scale.y=reversed?-1:1;
    halves[1].position.y=reversed?.172:0;
    halves[0].position.x=s.mail&&s.lamp==='middle'?0:-.121;
  };
}

function fixture(root){
  const g=target(root,'透光窗格',[[-.06,2.45,-4.14],'paper']);
  box(g,edge,[[0,0,0],[2.34,1.49,.077],.031]);
  box(g,jade,[[0,0,.04],[2.2,1.37,.031],.016]);
  for(let i=-2;i<=2;i++)box(g,dark,[[i*.42,0,.066],[.022,1.34,.024]]);
  const pins=sides.map((d,i)=>{
    const id=i?'front':'reverse',y=d*.483;
    const clip=target(g,'斜角纸夹',[[d*.681,y,.089],'paper',id]);
    prism(clip,parchment,[[[-.358,-.176],[.354,-.176],[.354,.012],[.17,.176],[-.358,.176]],.027,[0,0,.018]]).scale.y=d;
    box(clip,red,[[-.18,0,.086],[.127,.275,.089],.032]);
    drum(clip,brass,[[.012,0,.068],.057,.057,.043,10,front]);
    return clip;
  });
  const draw=sheet(g);
  const dots=group(g,'两处针眼');
  const points=sides.map(()=>{
    const point=group(dots,'光点',[0,0,.216]);
    drum(point,paint(0xffb735,true),[[0,0,0],.075,.075,.025,16,front]);
    drum(point,paint(0xfffff7,true),[[0,0,.014],.052,.052,.021,16,front]);
    return point;
  });
  return s=>{
    g.visible=!s.open;
    pins.forEach(p=>{p.visible=!s.paper});
    draw(s);
    dots.visible=Boolean(s.mail&&s.lamp);
    points[0].position.x=-.42;
    points[1].position.x=-.42+(pitches[s.lamp]||0)*.42;
  };
}

function slat(root,upper){
  const y=upper?3.31:1.78;
  const g=target(root,upper?'上扇百叶':'下扇百叶',[[-.06,y,-4.27],'paper',upper?'upper':'lower']);
  const xs=upper?[-.45,.45]:[0];
  const profile=[[-1.16,.43],[-1.16,-.39]];
  for(const x of xs)profile.push([x-.14,-.39],[x-.14,-.141],[x+.14,-.141],[x+.14,-.39]);
  profile.push([1.16,-.39],[1.16,.43]);
  prism(g,0x145e60,[profile,.121,[0,0,-.07]]);
  for(const v of [.327,.094])box(g,0x46a192,[[0,v,.073],[2.25,.134,.12],.031]);
  for(const d of sides)drum(g,brass,[[d*1.17,0,.04],.119,.119,.18,12,[0,0,Math.PI/2]]);
  for(const x of xs)box(g,honey,[[x,-.148,.068],[.27,.04,.035]]);
  return s=>{
    const n=upper?s.upper:s.lower;
    g.rotation.x=[0,-.54,-1.15][n];
    g.position.y=s.open?(upper?3.08:2.08):y;
  };
}

function condensation(g){
  const frost=new T.MeshBasicMaterial({color:0xa2d7df,transparent:true,opacity:.79,depthWrite:false});
  frost.userData.local=true;
  box(g,frost,[[0,0,.062],[1.21,1.43,.021]]);
  for(const d of sides){
    box(g,edge,[[d*.629,0,0],[.088,1.59,.137],.028]);
    box(g,oak,[[0,d*.741,0],[1.32,.111,.147],.032]);
    box(g,honey,[[d*.594,0,.086],[.029,1.426,.024]]);
    box(g,brass,[[d*.628,.443,.096],[.115,.236,.055],.023]);
    drum(g,edge,[[d*.628,.472,.134],.031,.032,.023,10,front]);
  }
  const glint=paint(0xe2ffff,true);
  for(const k of [0,.117]){
    const line=[[-.53,.301-k,.092],[-.395,.451-k,.092],[-.24,.593-k,.092]];
    thread(g,glint,[line,k?.012:.031,7]);
  }
  thread(g,glint,[[[.333,-.584,.092],[.428,-.529,.092],[.515,-.439,.092]],.015,6]);
  const drops=[[-.49,-.319,.66],[.422,.438,1],[.489,.554,.49]].map(([x,y,r])=>{
    const bead=group(g,'凝露',[x,y,.114]);
    bead.scale.setScalar(r);
    blob(bead,0x308b9c,[[0,0,0],[.074,.108,.048]]);
    blob(bead,glint,[[-.018,.035,.039],[.021,.031,.018]]);
    blob(bead,ice,[[.008,-.052,.03],[.044,.023,.019]]);
    return bead;
  });
  return time=>{drops[1].position.y=.481-.13*(1-Math.cos(time*.59))};
}

function fog(root){
  const g=target(root,'雾玻璃',[[-2.34,2.37,-4.39],'fog','circle']);
  const drip=condensation(g);
  const circle=target(g,'呵气画的圆',[[0,-.08,.109],'fog','ears']);
  torus(circle,ice,[[0,0,0],.391,.031]);
  const ears=target(g,'耳朵',[[0,.15,.131],'fog','wipe']);
  for(const d of sides){
    rod(ears,ice,[[.1*d,.154,0],[.339*d,.371,0],.024]);
    rod(ears,ice,[[.339*d,.371,0],[.337*d,-.018,0],.024]);
    blob(ears,ink,[[.122*d,-.239,0],[.032,.066,.035]]);
  }
  return (s,time)=>{drip(time);circle.visible=!!s.fog;ears.visible=s.fog==='ears'};
}

export function windowSet(root){
  const parts=[lampTable(root),fixture(root),slat(root,false),slat(root,true),fog(root)];
  return (s,time)=>{for(const update of parts)update(s,time)};
}
