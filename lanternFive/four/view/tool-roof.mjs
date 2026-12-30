import {blob,box,brass,drum,honey,jade,milk,oak,prism,red,rod,sides,sky,star,thread,torus} from '../../../lantern100/view/craft.js';
import {berry,cobalt,disk,flax,frame,hoop,lens,pine,print,rivet,shaft,sheet,shuttle,steel} from './tool-parts.mjs';

function line(g){
  shaft(g,cobalt,[-.319,.678,0,1.982,.113]);
  for(let i=0;i<9;i++)torus(g,milk,[[-.8+i*.088,.678,0],.177,.047,[0,Math.PI/2,0]]);
  thread(g,milk,[[[-.1,.592,.15],[.44,.946,.054],[.83,.478,.047],[.838,-.302,.045]],.032,25]);
  drum(g,jade,[[.838,-.415,0],.114,.304,.424]);drum(g,flax,[[.838,-.772,0],.304,.037,.293]);
  torus(g,brass,[[.838,-.627,0],.312,.04,[Math.PI/2,0,0]]);
  star(g,brass,[[.838,-.488,.25],.111]);
}
function whistle(g){
  shaft(g,flax,[-.4,0,0,2.137,.219]);
  for(const d of sides){
    box(g,honey,[[.159,.188*d,0],[1.489,.125,.35],.033,[0,0,d*.11]]);
    rod(g,berry,[[-.834,0,0],[-.628,0,0],.236,22]);
  }
  prism(g,milk,[[[.509,.051],[1.428,.153],[1.664,.021],[1.437,-.096],[.509,-.041]],.106,[0,0,-.052]]);
  rivet(g,[.223,0,.217],.102);box(g,cobalt,[[1.283,.022,.058],[.035,.197,.016]]);
}
function gauge(g){
  for(const d of sides){
    const c=d>0?pine:berry;
    box(g,c,[[0,d*.53,0],[2.896,.242,.269],.052]);
    for(const x of [-1.011,-.493,.493,1.011]){
      const h=d===1?.491:.299;
      box(g,d===1?flax:honey,[[x,d*(.426-h*.5),0],[.277,h,.176],.027]);
      rivet(g,[x,.536*d,.139]);
    }
  }
  for(const d of sides)box(g,brass,[[1.352*d,0,0],[.121,1.12,.131]]);
}
function photo(g){
  frame(g,oak,[2.339,1.49]);sheet(g,cobalt,[2.24,1.39,.104]);
  for(const d of sides){
    const x=d*.34;
    drum(g,milk,[[x,-.193,.174],.235,.18,.444]);
    torus(g,milk,[[x+.215*d,-.174,.177],.116,.035]);
    disk(g,flax,[x,.292,-.096,.148,.059]);
  }
  box(g,honey,[[0,-.419,.254],[1.683,.073,.421],.032]);
  for(let i=0;i<3;i++)disk(g,brass,[-.725+i*.735,.472,.093,.04,.093]);
}
function sling(g){
  shaft(g,pine,[0,.481,0,2.504,.128]);hoop(g,brass,[0,.284,.048]);
  for(const d of sides)rod(g,honey,[[d*1.14,.438,0],[d*.731,-.367,0],.043]);
  thread(g,cobalt,[[[-.729,-.364,0],[-.413,-.727,.063],[0,-.793,.031],[.418,-.727,.063],[.727,-.365,0]],.118]);
  for(let i=-4;i<=4;i++){
    const x=i*.142;
    rod(g,jade,[[x,-.438,.011],[x*.91,-.767+x*x*.46,.035],.061]);
  }
  rod(g,brass,[[-.738,-.379,0],[.738,-.379,0],.06]);
}
function fold(g){
  frame(g,pine,[2.52,1.283]);sheet(g,flax,[2.432,1.171,0]);
  thread(g,berry,[[[-1.268,-.118,.099],[-.223,.105,.093],[1.257,.146,.114]],.026]);
  for(let i=-2;i<=2;i++){
    const x=i*.439,y=.114+.094*i;
    disk(g,cobalt,[x,y,0,.108,.129]);torus(g,milk,[[x,y,.121],.078,.029]);
    star(g,brass,[[x,y,-.109],.086]);
  }
  for(const x of [-.231,.238])box(g,honey,[[x,0,0],[.036,1.184,.121]]);
}
function tape(g){
  disk(g,honey,[0,0,0,.842,.232]);hoop(g,cobalt,[0,.833,.07]);
  disk(g,milk,[0,0,.071,.716,.142]);hoop(g,berry,[0,.476,.03]);
  torus(g,pine,[[0,0,.168],.563,.049]);
  for(let i=0;i<9;i++){
    const a=i*.661;
    disk(g,berry,[.561*Math.sin(a),.561*Math.cos(a),.222,.067,.103]);
  }
  box(g,pine,[[.732,-.67,.059],[1.655,.132,.142],.046]);
  torus(g,brass,[[1.662,-.67,.071],.137,.048]);
  print(g,berry,[0,0,.162,.311]);
}
function silver(g){
  sheet(g,cobalt,[2.178,1.514,.443]);
  box(g,steel,[[-.26,.014,.107],[1.35,1.243,.119],.047]);
  prism(g,milk,[[[-.889,.43],[-.873,-.23],[.211,.498]],.017,[0,0,.175]]);
  prism(g,honey,[[[.49,.142],[.49,.567],[.929,.122]],.073,[0,0,.059]]);
  box(g,oak,[[.742,-.323,.112],[.381,.415,.073],.029]);rivet(g,[.751,-.337,.148],.097);
  star(g,brass,[[-.762,-.459,-.102],.17]);
}
function letter(g){
  box(g,flax,[[0,0,0],[2.712,1.584,.14],.065]);
  prism(g,milk,[[[-1.32,.757],[1.32,.757],[0,-.138]],.057,[0,0,.083]]);
  for(const d of sides){
    rod(g,honey,[[1.296*d,-.735,.079],[.328*d,.038,.079],.027]);
    print(g,d===1?pine:berry,[.314*d,-.109,.17,.279]);
    star(g,d===1?pine:berry,[[d*.32,-.031,-.129],.241,5]);
  }
  for(const x of [-.243,0,.243])box(g,oak,[[x,.49,-.072],[.041,.141,.022]]);
}
export const roofTools=[line,whistle,gauge,photo,g=>shuttle(g,15,red),sling,fold,tape,silver,letter];
