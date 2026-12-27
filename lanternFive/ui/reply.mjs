import {icon} from '../../lanternBox/ui/ink.mjs';
import {story,isLetter} from '../levels/letters.mjs';
import {chapter,chapters} from '../core/voyage.mjs';
import {show} from './paper.mjs';

export function letterStamp(id){
  const card=story(id);
  return `<button class="letter-stamp" data-act="postcard"><span>${icon(card.icon)}</span>
    <b>${card.title}</b>${icon('chevron-right')}</button>`;
}
const ink='#163e4f',pine='#166664',cream='#fff2c5',gold='#ffcc69',red='#d94c3e',blue='#80d8e9',green='#84cd76';
const circle=([x,y],r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const shape=(d,c=cream)=>`<path d="${d}" fill="${c}"/>`;
const pen=(d,c=cream,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
function house(){
  const windows=Array.from({length:3},(_,i)=>shape(`M${373+i*14} 86h8v16h-8z`,gold)).join('');
  return shape('M355 122V81L392 51L427 81V123Z','#efac71')+shape('M344 83L391 43L437 83H423L392 58L358 83Z',red)+
    shape('M381 122V110Q392 94 403 110V122Z',ink)+windows+circle([392,74],6,gold)+pen('M392 64v15m-7 -5h14',pine);
}
function details(seen){
  const cloud=(x,y)=>circle([x,y],8,cream)+circle([x+13,y-5],11,cream)+circle([x+27,y],7,cream)+shape(`M${x} ${y}h27v7h-27z`);
  const leaf=(x,y)=>shape(`M${x} ${y}q18 -18 38 -3q-14 13 -38 3`,pine)+pen(`M${x+9} ${y-2}l12 -3`,gold,1);
  const flower=(x,y)=>circle([x,y],6,red)+circle([x+7,y],5,cream)+circle([x+3,y-4],5,gold);
  const parts={
    2:pen('M26 100V72H55V100M40 72V99',gold,3)+circle([33,84],4,cream)+circle([48,84],4,cream),
    3:cloud(108,40)+pen('M136 40q30 3 14 -11',cream),
    5:circle([182,25],2,gold)+circle([179,41],3,gold)+circle([194,36],2,gold),
    6:pen('M78 84a8 8 0 1 1 -.1 0m18 0a8 8 0 1 1 -.1 0M86 88h3',cream),
    7:pen('M211 63q30 -16 24 -3M216 71h32M209 78q24 -4 23 3'),
    8:circle([298,55],11,gold)+pen('M291 54l5 -5 3 4 6 -4',red),
    9:shape('M443 115V62H462V115Z',red)+cloud(437,49),
    10:shape('M255 94q14 -34 32 0Z',red)+pen('M271 92v13q1 7 5 2',cream),
    11:circle([80,139],13,blue)+circle([75,136],3,cream)+circle([84,136],3,cream)+pen('M76 143q4 4 8 0'),
    13:leaf(191,142)+flower(206,134),14:pen('M300 131q9 -23 17 -23t17 17',green)+flower(300,119)+flower(329,109),
    15:cloud(307,18),17:pen('M239 124a10 10 0 1 1 -.1 0m-5 9q6 6 11 0',gold)+circle([236,130],1,cream)+circle([243,130],1,cream),
    18:shape('M347 82q-14 -6 -24 0l-18 -4q13 19 42 9Z',red),
    19:leaf(397,146)+circle([415,135],6,blue)+circle([413,133],2,cream)
  };
  return Object.entries(parts).filter(([id])=>seen(+id)).map(([,art])=>art).join('');
}
function drawing(ids){
  const seen=id=>ids.includes(id);
  const stars=[[151,18,1.6],[262,39,.8],[103,53,.7],[343,26,1],[197,63,1.35],[423,19,.82]]
    .map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${shape('M0 -8L2 -2L6 0L2 2L0 8L-2 2L-6 0L-2 -2Z',gold)}</g>`).join('');
  const moon=circle([58,43],23,cream)+circle([68,33],21,ink);
  const sail=shape('M107 121L128 141H177L198 121L155 131Z')+shape('M126 126L160 90L177 125Z',gold)+
    shape('M160 90L156 129L142 128Z',red)+pen('M117 147h47m10 -3h13');
  const kite=pen('M399 86C361 14 296 122 266 33')+shape('M244 27L261 8L286 19L269 52Z',gold)+
    shape('M261 8L269 52L286 19Z',red)+pen('M244 27L286 19M261 8L269 52',cream,1.4);
  return `<svg class="mail-art" role="img" aria-label="港湾回信" viewBox="0 0 480 158">
    ${shape('M0 0H480V158H0Z',ink)}${seen(4)?moon:''}${seen(1)?stars:''}
    ${shape('M0 82Q56 59 137 90T273 83T480 72V158H0Z','#30677b')}
    ${shape('M0 102C105 91 249 114 480 93V158H0Z','#3b959a')}
    ${shape('M480 66Q422 52 331 107L249 132L480 142Z',pine)}
    ${pen('M16 122h51m-39 -12h69m195 36h58m-24 -5h58M2 147h62M174 112h41m13 8h38','#8bdbcf')}
    ${details(seen)}${seen(16)?house():''}${seen(20)?kite:''}${seen(12)?sail:''}</svg>`;
}
function coast(notes){
  const boats=notes.map(({id})=>{
    const x=27+(id-21)*47,y=98+16*Math.sin(id*1.021),c=[cream,red,gold][id%3];
    return `<g transform="translate(${x} ${y})">${shape('M-21 0H21L11 11H-12Z',cream)}${shape('M-16 -4L1 -34V-4Z',c)}
      ${shape('M4 -29L18 -4H4Z',id%2?pine:cream)}${pen('M-14 17H8M-5 21H13',blue)}</g>`;
  });
  return shape('M0 0H480V158H0Z','#78d6e1')+circle([126,51],31,cream)+
    shape('M0 62Q81 21 133 64Q186 36 256 60Q399 5 480 51V158H0Z','#4c9e96')+
    shape('M0 68Q195 53 303 69T480 56V158H0Z','#176d82')+pen('M22 81h36m240 -5h45M244 126h45m88 3h52',blue)+
    shape('M382 63L386 18H405L411 63Z')+shape('M379 20L395 7L413 20ZM384 38H408V48H384Z',red)+boats.join('');
}
function fair(notes){
  const turns=Array.from({length:10},(_,i)=>{
    const id=31+i,has=notes.some(note=>note.id===id),c=[gold,red,blue,green][i%4];
    const gondola=has?`<g transform="translate(0 -54) rotate(${-36*i})">${shape('M-10 -4Q0 -17 10 -4V8H-10Z',c)}
      ${shape('M-6 -3H6V3H-6Z',ink)}${circle([0,6],1.3,cream)}</g>`:circle([0,-54],4,pine);
    return `<g transform="translate(322 70) rotate(${36*i})">${pen('M0 0V-54',gold,1.6)}${gondola}</g>`;
  });
  return shape('M0 0H480V158H0Z','#354362')+circle([85,35],19,cream)+circle([93,27],18,'#354362')+
    shape('M0 107L109 81L252 114L382 102L480 81V158H0Z',pine)+shape('M35 134V96L127 44L218 96V134Z')+
    shape('M35 96L127 44L69 96V134H35ZM103 96L127 44L151 96V134H103ZM185 96L127 44L218 96V134H185Z',red)+
    pen('M34 97H219M127 49V18M280 144L322 70L364 144',gold,4)+shape('M128 18L163 26L128 36Z',red)+
    circle([322,70],56,cream)+circle([322,70],53,ink)+turns.join('')+circle([322,70],10,red)+circle([322,70],5,gold);
}
function terrace(notes){
  const flags=notes.map(({id})=>{
    const x=42*(id-41)+51,y=68-(x-240)**2/1420,c=[cream,blue,gold,green,red][id%5];
    const cut=id%2?'M-17 0H17L0 32Z':'M-18 0H18V27H-18Z';
    return `<g transform="translate(${x} ${y}) rotate(${x*.07-16})">${shape(cut,c)}${pen('M0 -4V3',ink,3)}</g>`;
  });
  return shape('M0 0H480V158H0Z','#fac086')+circle([316,80],44,cream)+shape('M0 109L70 80L168 125L288 93L409 115L480 88V158H0Z','#ce7261')+
    shape('M0 128L94 99L138 129L239 95L310 136L434 100L480 118V158H0Z',ink)+
    pen('M18 119V16M462 116V16M18 33Q240 103 462 33',pine,4)+pen('M47 133h33m139 -9h48m7 10h21m103 2h41',gold,7)+flags.join('');
}
const illustrators=[null,null,coast,fair,terrace];
function sheet(notes,index){
  const lines=notes.map(({id,text})=>`<p data-id="${id}">${icon(story(id).icon)}<span><b>${story(id).title}</b>${text}</span></p>`).join('');
  const paint=illustrators[index],label=chapters[index];
  const image=paint?`<svg class="mail-art" role="img" aria-label="${label}回信" viewBox="0 0 480 158">${paint(notes)}</svg>`:
    drawing(notes.map(n=>n.id));
  return `<section class="mail-sheet"><h3>${index<2?'灯港和花园':label}<small>${notes.length} / ${index<2?20:10}</small></h3>${image}${lines}</section>`;
}
export function postcard(w,selected=w.current){
  const notes=w.notes.filter(isLetter).sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||a.id-b.id);
  const groups=new Map();
  for(const note of notes){
    const index=Math.max(1,chapter(note.id));
    if(!groups.has(index))groups.set(index,[]);
    groups.get(index).push(note);
  }
  const paper=`<article class="reply">${[...groups].map(([index,list])=>sheet(list,index)).join('')}</article>`;
  show('从明天寄来的信',`<button class="back-page" data-act="backPage">${icon('arrow-left')}手账</button>`+paper,'postcard');
}
