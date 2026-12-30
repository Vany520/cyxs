import {blob,box,brass,drum,flat,honey,ink,jade,milk,oak,prism,radial,rod,sides,star,torus} from '../../../lantern100/view/craft.js';
import {symbol} from '../../levels/lettercraft.mjs';
import {berry,cobalt,disk,flax,pine,sheet,steel,wings} from './tool-parts.mjs';

function tickets(g){
  for(const d of sides){
    box(g,milk,[[d*.224,0,0],[.438,.411,.054],.027]);
    star(g,d<0?berry:cobalt,[[d*.222,0,.038],.141,5]);
    for(let i=-1;i<=1;i++)disk(g,oak,[d*.402,i*.119,.028,.021,.017]);
  }
}
function shaft(g){
  rod(g,brass,[[-.176,0,0],[.326,0,0],.083]);
  box(g,oak,[[-.234,0,0],[.237,.278,.25],.045]);
  box(g,milk,[[-.229,0,.126],[.12,.153,.019],.008]);
}
function sugar(g){
  box(g,flax,[[0,0,0],[.853,.164,.076],.033]);
  for(let i=0;i<3;i++)rod(g,i===1?berry:milk,[[-.331+.078*i,-.082,.038],[-.28+.078*i,.082,.038],.031]);
}
function bubbleRing(g){
  torus(g,brass,[[0,0,0],.228,.045]);torus(g,0x35ccde,[[0,0,.026],.192,.022]);
  rod(g,pine,[[0,-.229,0],[0,-.485,0],.049]);
  blob(g,steel,[[.062,-.201,.053],[.066,.058,.04]]);
}
function nose(g){
  torus(g,brass,[[0,.04,0],.175,.056,[0,0,.86],Math.PI*1.589]);
  box(g,brass,[[-.046,-.232,0],[.122,.215,.094],.027]);
  disk(g,oak,[-.046,-.258,.051,.035,.025]);
}
function paperPoint(g){
  for(const d of sides){
    prism(g,d<0?milk:flax,[[[.48,0],[-.27,d*.247],[-.185,0]],.038,[0,0,.009],[.233*d,0,0]]);
    rod(g,d<0?berry:cobalt,[[-.244,d*.223,.111],[.446,0,.047],.016]);
  }
}
function sash(g){
  box(g,pine,[[0,0,0],[.837,.32,.052],.014]);
  for(const d of sides){
    box(g,milk,[[0,d*.081,.032],[.83,.032,.018]]);
    box(g,brass,[[d*.39,0,.029],[.055,.318,.063],.013]);
  }
}
function graphite(g){
  rod(g,ink,[[-.318,0,0],[.338,0,0],.099,7]);
  rod(g,steel,[[-.331,0,0],[-.252,0,0],.105,7]);
  for(const x of [.179,.278])rod(g,flax,[[x,0,0],[x+.03,0,0],.103]);
}
function rim(g){
  torus(g,flax,[[0,0,0],.263,.046]);torus(g,brass,[[0,0,0],.069,.025]);
  radial(8,(x,y,a,i)=>rod(g,i%4?cobalt:berry,[[x*.067,y*.067,0],[x*.268,y*.268,0],.029]));
}
function weight(g){
  drum(g,milk,[[0,.079,0],.053,.162,.179,13]);
  drum(g,milk,[[0,-.121,0],.162,.018,.23,13]);
  torus(g,cobalt,[[0,-.013,0],.148,.027,flat]);
  torus(g,brass,[[0,.186,0],.081,.034]);
}
function tongue(g){
  sheet(g,milk,[.374,.632,.09]);
  box(g,berry,[[0,.206,.048],[.362,.082,.03]]);
}
function notch(g){
  const edge=[[-.418,-.128],[.43,-.128],[.43,-.041],[.318,-.041],[.318,.042],[.43,.042],[.43,.124],
    [.033,.124],[.033,-.022],[-.223,-.022],[-.223,.124],[-.418,.124]];
  prism(g,honey,[edge,.073,[0,0,-.035]]);
  disk(g,oak,[-.313,0,.053,.047,.021]);
}
function photo(g){
  sheet(g,cobalt,[.474,.589,.117]);
  box(g,milk,[[-.177,0,.037],[.055,.591,.02]]);
  for(const y of [-.171,-.064,.043,.15])disk(g,cobalt,[-.177,y,.055,.02,.014]);
}
function dowel(g){
  box(g,honey,[[0,0,0],[.664,.172,.172],.018]);
  box(g,oak,[[0,0,.081],[.587,.072,.016]]);
  for(const d of sides)box(g,flax,[[.328,d*.063,0],[.151,.047,.173],.009]);
}
function hook(g){
  torus(g,brass,[[0,0,0],.221,.054,[0,0,.357],Math.PI*1.762]);
  for(const d of sides)box(g,pine,[[d*.082,-.21,.011],[.058,.134,.106],.019]);
}
function cotton(g){
  rod(g,flax,[[-.521,0,0],[.519,0,0],.032]);
  for(let i=-2;i<=2;i++){
    torus(g,i===0?berry:cobalt,[[i*.201,.016,.017],.059,.032]);
    rod(g,milk,[[i*.201-.029,-.065,.045],[i*.201+.029,.059,.045],.023]);
  }
}
function lining(g){
  sheet(g,milk,[.573,.511,.071]);
  torus(g,oak,[[0,0,.048],.171,.021]);
  for(const d of sides)for(const h of sides)box(g,flax,[[d*.218,h*.187,.052],[.083,.094,.055],.017]);
  torus(g,brass,[[.301,.013,0],.075,.026]);
}
function letter(g){
  prism(g,milk,[[[-.287,-.213],[.287,-.213],[.287,.05],[.14,.05],[.14,.213],[-.287,.213]],.033,[0,0,0]]);
  prism(g,steel,[[[0,0],[0,.244],[.202,0]],.017,[-.289,-.211,.049]]);
  rod(g,cobalt,[[-.157,.107,.046],[.058,.107,.046],.012]);
}
function twoSeals(g){
  for(const d of sides){
    const half=Array.from({length:19},(_,i)=>[d*.321*Math.sin(i*Math.PI/18),.321*Math.cos(i*Math.PI/18)]);
    prism(g,d<0?berry:pine,[half,.067,[.016*d,0,0]]);
    symbol(g,d<0?'star':'moon',[d*.167,0,.085,.12,flax]);
  }
}

const laid=-Math.PI/2;
export const night={
  31:[0,[.431,.932,.751],laid,.069,tickets],
  32:[0,[0,1.399,.533],-.05,.393,shaft],
  33:[0,[.084,.993,.077],-.083,.238,sugar],
  34:[0,[.34,.752,.807],-.18,.407,bubbleRing],
  35:[0,[-.067,1.414,.491],-.159,-.211,g=>{g.scale.setScalar(.28);wings(g,[1.05,berry])}],
  36:[0,[.132,1.144,.881],0,-.348,nose],
  37:[0,[.349,.727,.552],laid,.318,paperPoint],
  38:[0,[.03,-.11,.241],-.044,.148,sash,'strap'],
  39:[0,[-.263,.523,.557],laid,.148,graphite],
  40:[0,[.401,.848,.342],-1.214,.157,rim],
  41:[1,[-.636,1.014,0],-.453,.526,weight],
  42:[0,[.356,.127,1.146],0,-.265,tongue,'turn release'],
  43:[0,[-.145,.491,.478],-.158,.149,notch],
  44:[0,[.791,1.627,.574],-.034,-.113,photo],
  45:[0,[-.052,.786,.466],laid,.171,dowel],
  46:[1,[-.59,1.643,.053],0,.298,hook],
  47:[0,[-.199,-1.117,.136],0,-1.669,cotton,'inner'],
  48:[0,[0,1.274,.653],-.054,.202,lining],
  49:[1,[.486,.09,.106],0,-.191,letter,'lift right'],
  50:[0,[0,1.382,.601],0,-.12,twoSeals]
};
