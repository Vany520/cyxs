import {bake,blob,box,brass,coal,copper,cream,deep,drum,envelope,front,group,handle,hot,layer,milk,
  moveTo,navy,oak,place,plaque,rod,scarlet,sides,star,torus,white} from './parts.mjs';
import {posting} from '../../view/mailbox.mjs';

function passenger(g,x){
  box(g,navy,[[x,1.94,-.052],[1.355,1.375,.154],.072]);
  box(g,hot,[[x,1.95,.024],[1.235,1.218,.033],.016]);
  for(const d of sides){
    const edge=x+d*.557;
    box(g,copper,[[edge,1.931,.075],[.142,1.233,.082],.037]);
    rod(g,brass,[[edge,2.448,.126],[edge,1.381,.126],.021]);
    box(g,deep,[[x+d*.254,1.47,.082],[.415,.314,.062],.031]);
    box(g,brass,[[x+d*.254,1.603,.113],[.407,.036,.022]]);
  }
  box(g,navy,[[x,2.261,.058],[1.163,.061,.051]]);
  rod(g,coal,[[x,2.26,.068],[x,2.092,.068],.021]);
  torus(g,copper,[[x,2.027,.073],.08,.018]);
  box(g,brass,[[x,1.297,.083],[1.388,.063,.131],.031]);
}
function ends(g,d){
  const x=d*5.01;
  box(g,deep,[[x,1.6,-1.36],[.428,2.61,2.43],.19]);
  box(g,scarlet,[[x,1.47,-1.272],[.521,2.127,2.175],.23]);
  box(g,white,[[x,2.023,-.155],[.283,.831,.078],.038]);
  box(g,coal,[[x,.416,-1.11],[.664,.24,2.555],.118]);
  place(g,'porthole',{at:[x,.903,.058],size:.0047});
  blob(g,hot,[[x,.903,.094],[.145,.145,.067]]);
  for(const x0 of [d*3.956,d*2.766]){
    drum(g,navy,[[x0,.142,-.261],.517,.517,.281,22,front]);
    drum(g,copper,[[x0,.142,-.087],.241,.241,.086,18,front]);
  }
}
function body(root){
  const g=layer(root,'north');g.name='末班邮车';g.position.set(0,0,-3.07);g.userData.site='car';
  box(g,scarlet,[[0,1.55,-1.293],[10.01,2.862,2.512],.294]);
  box(g,cream,[[0,2.007,-.196],[9.77,1.683,.217],.109]);
  box(g,navy,[[0,2.989,-1.243],[10.629,.522,2.76],.25]);
  for(const y of [.397,1.1,2.787])box(g,brass,[[0,y,-.018],[10.203,.078,.148],.031]);
  for(const x of [-4.094,-2.537,-.98,3.68])passenger(g,x);
  for(const d of sides)ends(g,d);
  plaque(g,'港 灯   03',[[-1.93,.765,.057],2.118,.424,'#ffedb6','#8a1824']);
  for(const d of sides){
    rod(g,brass,[[d*1.38,3.204,-1.28],[d*.71,3.977,-1.28],.057]);
    box(g,navy,[[d*2.847,3.332,-1.38],[1.594,.302,1.092],.11]);
    for(let j=0;j<7;j++)box(g,copper,[[d*(2.214+j*.202),3.341,-.814],[.058,.196,.035]]);
  }
  box(g,navy,[[0,3.98,-1.28],[2.052,.088,.204],.034]);
  bake(g);
}
function door(g,d){
  const side=group(g,'车门');
  side.position.x=d*.526;
  box(side,scarlet,[[0,1.436,.046],[1.031,2.563,.133],.064]);
  box(side,brass,[[0,1.965,.124],[.782,1.183,.06],.026]);
  box(side,hot,[[0,1.966,.162],[.656,1.072,.036],.015]);
  box(side,navy,[[0,.754,.122],[.75,.758,.061],.026]);
  star(side,brass,[[0,.754,.174],.207,5]);
  place(side,'grabrail',{at:[-d*.412,1.282,.15],rot:[0,0,Math.PI/2],size:.0035});
  bake(side);return side;
}
function letterbox(parent){
  const g=group(parent,'昨天',[0,-.13,.114]);
  box(g,navy,[[0,1.474,.022],[1.417,1.216,.492],.089]);
  box(g,scarlet,[[0,1.466,.251],[1.318,1.107,.131],.059]);
  plaque(g,'昨 天',[[0,1.392,.326],.871,.31]);
  box(g,brass,[[0,1.755,.331],[1.124,.192,.056],.025]);
  box(g,coal,[[0,1.755,.37],[1.008,.099,.035],.014]);
  const note=envelope(g,[[0,1.808,.512],1.092,-.637]);
  const stamps=sides.map(d=>star(g,white,[[d*.266,1.112,.354],.09,5]));
  const animate=posting(g,note,stamps);
  return ctx=>{g.visible=ctx.s.file.ending||ctx.s.done;g.userData.action='postcard';animate(ctx)};
}
export function carriage(root,g){
  body(root);
  box(g,deep,[[0,1.42,-.179],[2.209,2.65,.148],.053]);
  box(g,brass,[[0,.114,.131],[2.37,.17,.536],.062]);
  const doors=sides.map(d=>door(g,d));
  const bag=handle(g,'unseal',[0,1,.019]);
  blob(bag,oak,[[0,0,.065],[.75,.553,.338]]);
  box(bag,copper,[[0,.314,.151],[1.313,.316,.336],.131]);
  envelope(bag,[[0,.045,.413],.982,-.143]);bake(bag);
  const post=letterbox(g);
  return frame=>{
    const {s}=frame;
    doors.forEach((n,i)=>{n.position.x=moveTo(n.position.x,sides[i]*(s.arrived?1.584:.526),frame)});
    bag.visible=s.arrived&&!s.file.ending&&!s.done;
    bag.position.y=moveTo(bag.position.y,s.arrived?1.277:2.298,frame);
    post(frame);
  };
}
