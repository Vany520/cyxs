import {texture} from './shoes.mjs';

// 低采样率的单声道底纹，首个手势后才生成。两层摩擦声分别模拟远处气流和近处细节。
const settings={
  1:{length:10,wind:248,detail:1050,volume:.015},
  4:{length:13,wind:159,detail:1360,volume:.012},
  12:{length:9,wind:614,detail:2460,volume:.022},
  16:{length:12,wind:184,detail:770,volume:.014},
  20:{length:11,wind:283,detail:1550,volume:.024}
};
const tau=Math.PI*2;
function gust(x,at,width){return Math.max(0,1-Math.abs(x-at)/width)**2}
const layer={
  1:(x,a,b)=>a*(.36+gust(x,.41,.32))+b*gust(x,.69,.22)*.46,
  4:(x,a,b)=>a*.31+b*(gust(x,.31,.027)+gust(x,.345,.016)*.65+gust(x,.73,.024)),
  12:(x,a,b)=>a*.36+b*(.41+.08*Math.sin(x*tau*4)),
  16:(x,a,b)=>a*(.37+.17*Math.cos(x*tau*3))+b*gust(x,.64,.28)*.5,
  20:(x,a,b)=>a*(.54+.34*Math.sin(x*tau*2))+b*(gust(x,.23,.18)+gust(x,.78,.22))*.65
};
function crackle(x,a,b){
  const shutter=x*31%1;
  return a*(.38+gust(x,.62,.32)*.43)+b*gust(shutter,.16,.132)*(.59+.43*Math.cos(x*229));
}
function tick(x,a,b){
  const beat=x*12%1;
  return a*.36+b*(gust(beat,.12,.048)+.7*gust(beat,.619,.062));
}
function reeds(x,a,b){
  return a*(.4+.19*Math.sin(x*tau*2))+b*(.1+.49*gust(x,.43,.331)+.36*gust(x,.839,.102));
}
function surf(x,a,b){
  const wash=gust(x,.237,.233)+gust(x,.671,.307)*.87;
  const foam=gust(x,.38,.188)+gust(x,.81,.204)*.69;
  return a*(.29+.72*wash)+b*(.09+.54*foam);
}
function planks(x,a,b){
  const roll=gust(x,.37,.26)+gust(x,.843,.16);
  return a*(.49+roll*.36)+b*(.11+gust(x,.43,.018)+gust(x,.538,.027)*.46);
}
function midway(x,a,b){
  const axle=x*8%1;
  return a*(.43+.18*Math.cos(x*tau*2))+b*(.078+gust(axle,.14,.049)*.57+gust(axle,.265,.06)*.21);
}
function linen(x,a,b){
  const billow=gust(x,.32,.193)+.85*gust(x,.776,.245);
  const fold=gust(x,.279,.043)+gust(x,.356,.078)+gust(x,.84,.069);
  return a*(.32+.51*billow)+b*(.053+fold*.54);
}
const weather={
  2:[11,226,2380,.019,crackle],3:[9,334,1493,.018,layer[1]],5:[9,136,752,.015,crackle],
  6:[12,193,1867,.014,layer[4]],7:[12,126,1458,.019,tick],8:[10,312,3150,.017,crackle],
  9:[12,396,1621,.018,layer[20]],10:[13,171,723,.014,layer[16]],11:[11,563,1978,.016,reeds],
  13:[10,611,1791,.017,layer[12]],14:[12,773,2054,.015,reeds],15:[10,491,1718,.016,layer[1]],
  17:[11,309,1115,.014,reeds],18:[10,376,1337,.022,reeds],19:[9,485,2036,.017,layer[20]],
  21:[12,266,1713,.023,surf],22:[9,386,2035,.019,surf],23:[11,389,1008,.022,planks],
  24:[10,531,2471,.023,surf],25:[13,277,1888,.018,surf],26:[10,367,1468,.02,linen],
  27:[12,218,951,.023,planks],28:[9,213,1512,.022,surf],29:[13,126,829,.022,layer[16]],30:[11,159,956,.019,planks],
  31:[13,287,1462,.014,midway],32:[10,192,953,.018,midway],33:[9,303,1826,.016,linen],
  34:[12,371,1467,.015,reeds],35:[9,262,1827,.019,layer[1]],36:[11,151,1242,.015,midway],
  37:[13,317,1533,.019,layer[20]],38:[12,202,997,.014,planks],39:[12,195,1321,.017,midway],40:[13,226,1377,.017,layer[1]],
  41:[11,335,1531,.019,linen],42:[9,439,1261,.021,linen],43:[12,232,1493,.015,planks],
  44:[11,383,1125,.016,layer[1]],45:[10,319,1275,.015,reeds],46:[13,233,778,.015,linen],
  47:[12,343,1063,.019,linen],48:[11,218,1331,.015,planks],49:[13,279,1768,.014,layer[16]],50:[12,204,1241,.02,linen]
};
for(const [id,[length,wind,detail,volume,scene]] of Object.entries(weather)){
  settings[id]={length,wind,detail,volume};layer[id]=scene;
}
function eaves(data,rate){
  const gaps=[.42,.61,.93,2.2,2.37,3.51,4.02,4.76,5.11,5.23,6.46,7.98,8.13];
  for(const [i,t] of gaps.entries()){
    const start=Math.round(t*rate),pitch=597+311*Math.sin(i*23);
    for(let j=0;j<rate*.09;j++){
      const age=j/rate;
      const body=Math.sin(tau*age*(pitch+age*970));
      data[start+j]+=.043*body*Math.exp(-age*61)*(1-Math.exp(-age*800));
    }
  }
}
const batch=4096;
export function* atmosphere(id,rate){
  const {length,wind,detail,volume}=settings[id];
  const data=new Float32Array(rate*length),a=texture(rate,wind,173+id),b=texture(rate,detail,37*id);
  const scene=layer[id];
  for(let start=0;start<data.length;start+=batch){
    const end=Math.min(data.length,start+batch);
    for(let i=start;i<end;i++){
      const x=i/(data.length-1),fade=Math.min(1,x*34,(1-x)*34);
      data[i]=volume*scene(x,a(),b())*fade;
    }
    if(end<data.length)yield;
  }
  if([3,11,12,15,19,22,29].includes(id))eaves(data,rate);
  return data;
}
export function ambience(id,rate){
  const render=atmosphere(id,rate);
  let result;
  do{result=render.next()}while(!result.done);
  return result.value;
}
