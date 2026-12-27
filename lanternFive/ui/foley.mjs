import {shoe,texture} from './shoes.mjs';

const toys={1:'paper',2:'spool',3:'seal',4:'paper',5:'grains',6:'ratchet',7:'sail',8:'wood',9:'lens',10:'stitch',
  11:'splash',12:'rain',13:'splash',14:'wick',15:'cloth',16:'cloth',17:'lens',18:'sail',19:'rain',20:'wind',
  21:'splash',22:'clasp',23:'shell',24:'sand',25:'grains',26:'paper',27:'spool',28:'paddle',29:'shell',30:'wood',
  31:'clasp',32:'wheel',33:'spool',34:'bubble',35:'sail',36:'seal',37:'paper',38:'rope',39:'wheel',40:'ratchet',
  41:'wood',42:'wind',43:'clasp',44:'shutter',45:'stitch',46:'cloth',47:'linen',48:'rope',49:'lens',50:'clasp'};
const travel={
  21:{gauge:'wood',shoal:'splash',pontoon:'wheel',cleat:'rope'},22:{shell:'stone',rock:'stone',net:'rope',wedge:'dull'},
  23:{bottle:'shell',skiff:'paddle',stopper:'bubble',canvas:'sail'},24:{dunes:'sand',shellbed:'stone',dam:'sand',weir:'splash'},
  25:{pail:'grains',archway:'sand',beams:'wood',float:'clasp'},26:{awning:'linen',postbox:'clasp',canopy:'sail',chart:'paper'},
  27:{drum:'spool',bollards:'rope',stern:'rope',gangway:'wheel'},28:{port:'paddle',starboard:'paddle',channel:'splash',mailbag:'linen'},
  29:{horn:'shell',echo:'bubble',receiver:'shell',hatch:'gear'},30:{ballast:'stone',barge:'paddle',rails:'wheel',pier:'wood'},
  31:{ticket:'paper',turnstile:'ratchet',punch:'clasp',stub:'seal'},32:{drive:'gear',carousel:'wheel',clutch:'clasp',platform:'wood'},
  33:{fork:'dull',loom:'stitch',spool:'spool',zip:'sail'},34:{dish:'rain',bubbles:'bubble',basket:'rope',bag:'wind'},
  35:{wings:'paper',jumpboard:'sail',spring:'gear',landing:'rope'},36:{switch:'ratchet',belt:'wheel',pouch:'linen',returnway:'spool'},
  37:{wing:'paper',strip:'sail',vane:'wind',pin:'clasp'},38:{arm:'wheel',passenger:'clasp',hook:'dull',ropeway:'rope'},
  39:{crown:'cloth',float:'wheel',wheels:'gear',tailgate:'wood'},40:{coupler:'clasp',wheel:'wheel',mapcase:'paper',trim:'gear'},
  41:{bar:'wood',feet:'clasp',ridge:'stone',lines:'rope'},42:{sleeve:'wind',clips:'clasp',seam:'linen',loop:'rope'},
  43:{rail:'wheel',long:'clasp',short:'wood',cord:'rope'},44:{sheet:'linen',shutter:'shutter',mirror:'lens',frame:'wood'},
  45:{bobbin:'spool',tiles:'stone',thread:'stitch',cord:'rope'},46:{height:'rope',clips:'clasp',balance:'cloth',cradle:'stitch'},
  47:{lining:'stitch',screen:'linen',pleat:'cloth',board:'wood'},48:{windlass:'spool',shaft:'wheel',case:'clasp',hook:'gear'},
  49:{plate:'lens',tiles:'stone',latch:'clasp',glass:'lens'},50:{box:'clasp',bend:'gear',ramp:'wheel',eaves:'wood'}
};
const metal=g=>g.stuffed?'dull':'bell';
const places={fog:'cloth',paper:'paper',sketch:'paper',books:'paper',cord:'gear',
  stool:'spool',ladder:'rope',rings:'gear',brake:'ratchet',glint:'lens',tiles:'stone',rubbing:'paper',skylight:'gear',
  bags:'grains',shaft:'gear',scale:'ratchet',leftDie:'seal',rightDie:'seal',platen:'wood',hook:'dull',clock:'bell',
  reel:'spool',weight:'gear',stove:'wick',crease:'paper',roller:'seal',seal:'seal',nearLens:'lens',farLens:'lens',
  glass:'lens',slits:'ratchet',screenFoot:'paper',harbor:'wick',grip:'wood',trap:'dull',hooks:'rope',dew:'rain',tail:'splash',
  dock:'gear',pad:'splash',fork:'wood',outlet:'rain',canal:'rain',root:'splash',buds:'cloth',basin:'splash',
  pocket:'stitch',coat:'cloth',pegs:'wood',mirrors:'lens',nursery:'paper',handles:'ratchet',tray:'spool',vane:'wind',
  sails:'sail',bank:'cloth',drip:'rain',reed:'splash',axle:'spool',railHook:'rope',
  quilt:'stitch',press:'paper',type:'ratchet',boat:'splash',shade:'wood',kite:'spool',
  rail:'rain',path:'rain',spout:'rain',pig:'cloth',seam:'cloth',core:'cloth',winch:'gear'};
const parts={receive:'paper',slackPool:'gear',slackSea:'gear',press:'wood',
  flip:'cloth',slide:'sail',rub:'paper',tie:'rope',cross:'wood',dock:'dull',lever:'ratchet',palm:'seal',
  hold:'cloth',slip:'paper',impress:'seal',letGo:'bell',light:'wick',secure:'gear',cup:'splash',
  tip:'splash',ride:'splash',cuff:'dull',elbow:'dull',card:'paper',send:'spool',latch:'gear',drain:'splash',
  print:'seal',rotate:'ratchet',feed:'paper',lightUp:'wick',starKey:'dull',leafKey:'cloth',
  moonKey:'wood',launch:'sail',reprise:'paper',
  upperPetal:'wind',lowerPetal:'wind',bell:'dull',bolt:'gear',knock:'wood',leaf:'paper'};
export function cue(w,{name,data={},gift}){
  const g=w.gifts[4];
  if(name==='photo')return 'shutter';
  if(['journal','page','pin'].includes(name)){
    const page=name==='journal'?w.current:Number(data.id);
    return g?.page===page?metal(g):'paper';
  }
  if(name==='toy')return gift===4&&data.option==='ring'?metal(g):toys[gift];
  if(data.type==='wave')return 'cloth';
  if(name==='option'||data.type==='act'){
    const pastime=data.key?.startsWith('aside')&&toys[w.current];
    const action=data.option||data.action;
    if(action==='reprise')return 'paper';
    return travel[w.current]?.[data.key]||parts[action]||pastime||places[data.key]||'wood';
  }
  if(['canvas','sound','jump','rest','home','wave','interact'].includes(name))return '';
  return ['peek','album','chapter','depart','gift','postcard','backPage','roads'].includes(name)?'paper':'tap';
}

export function movementKey({type,floor,side},tone){
  if(tone==='off'&&type!=='step')return '';
  const sound=tone==='soft'?{lift:'push',land:'pad'}[type]:null;
  return `${sound||type}:${floor}:${side}`;
}

// 一次触碰只占一个播放声部，层内的延迟按采样点计算。
const layers={
  sand:[['step:sand:0',0,1.18],['cloth',.006,.61],['step:sand:1',.122,.76]],
  paddle:[['step:boards:0',0,.62],['land:water:1',.035,.81],['step:water:0',.196,.69],['wind',.033,.21]],
  shell:[['wind',0,.64],['dull',.064,.43],['dull',.201,.17],['dull',.338,.084]],
  bubble:[['step:water:1',0,.56],['pop',.04,.86],['pop',.152,.35]],
  wheel:[['step:tile:0',0,.63],['gear',.018,.43],['step:tile:1',.141,.96],['cloth',.037,.41]],
  clasp:[['tap',0,.73],['wood',.025,.67],['step:tile:0',.062,.64]],
  shutter:[['step:tile:0',0,.89],['paper',.009,.22],['tap',.052,.91],['wood',.124,.46]],
  linen:[['cloth',0,.71],['paper',.071,.29],['wind',.03,.43]],
  lens:[['dull',0,.62],['tap',.027,.56],['bell',.01,.158]],
  grains:[['cloth',0,.85],['paper',.062,.52],['step:stone:0',.159,.63]],
  rope:[['cloth',0,.63],['step:boards:1',.021,.84],['wind',.028,.37]],
  stone:[['land:stone:0',0,.81],['step:stone:1',.051,.87]],
  stitch:[['cloth',0,.65],['step:rug:1',.047,.91]],
  seal:[['land:boards:0',0,.86],['paper',.086,.55]],
  ratchet:[['wood',0,.52],['step:boards:1',.068,1],['tap',.127,.79]],
  splash:[['land:water:1',0,.64],['rain',.022,.52]],
  wick:[['tap',0,.79],['wind',.024,.74]],
  spool:[['step:boards:1',0,.9],['cloth',.019,.7],['step:boards:0',.093,1.1]],
  sail:[['paper',0,.5],['wind',.022,1],['cloth',.179,.72]],
  letter:[['cloth',.046,.51],['paper',.127,.73],['pad:boards:0',.244,.79]]
};
function layer(parts,rate){
  const pieces=parts.map(([name,delay,gain])=>({data:sample(name,rate),start:Math.round(rate*delay),gain}));
  const data=new Float32Array(Math.max(...pieces.map(p=>p.start+p.data.length)));
  for(const part of pieces)for(let i=0;i<part.data.length;i++)data[part.start+i]+=part.data[i]*part.gain;
  return data;
}

// 单次碰撞的非谐波余振，或缓慢起落的摩擦噪声。所有音色都只在触碰后生成。
const profiles={tap:[.085,.082,341],wood:[.17,.18,289],bell:[.97,.13,1264],dull:[.13,.135,471],pop:[.108,.121,427],
  gear:[.22,.159,414],rain:[.46,.125,1810],paper:[.21,.126,2180],cloth:[.31,.088,1090],wind:[.63,.089,464]};
function strike(t,f,duration){
  const a=t*Math.PI*2*f,r=t/duration;
  return Math.exp(-5*r)*(Math.sin(a)+.57*Math.sin(a*2.71)+.42*Math.sin(a*4.13)*Math.exp(-22*r));
}
function noise(low,t,name){
  if(name==='paper')return low*(.64+.36*Math.cos(t*131));
  if(name==='rain'){
    const age=t%.081;
    return low*.55+Math.sin((3890+t*2180)*age)*Math.exp(-68*age)*(1-Math.exp(-410*age))*.69;
  }
  return low;
}
export function sample(name,rate){
  if(name.includes(':'))return shoe(name,rate);
  if(layers[name])return layer(layers[name],rate);
  const [length,gain,f]=profiles[name],data=new Float32Array(Math.round(length*rate));
  const rub=['paper','rain','wind','cloth'].includes(name)?texture(rate,f,413):null;
  for(let i=0;i<data.length;i++){
    const t=i/rate,n=t/length;
    if(rub){
      data[i]=gain*noise(rub(),t,name)*Math.sin(Math.PI*n);
    }else{
      const age=name==='gear'&&t>.068?t-.068:t;
      const onset=Math.min(1,age/.0017),fade=Math.min(1,(length-t)/.012);
      const freq=name==='pop'?f*(1+n*.77):f;
      data[i]=gain*onset*fade*strike(age,freq,Math.min(length,name==='gear'?.07:1));
    }
  }
  return data;
}
