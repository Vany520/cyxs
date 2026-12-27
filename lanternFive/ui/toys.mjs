import {icon} from '../../lanternBox/ui/ink.mjs';
import {roles,number} from '../core/session.mjs';
import {names} from '../core/gifts.mjs';
import {portrait} from './images.mjs';
import {show,group} from './paper.mjs';
import {trinket} from './trinkets.mjs';

const ink='#153e48',gold='#ffcb5b',teal='#217870',red='#c54b36',milk='#fff1cc';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const ellipse=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const path=(d,color,line='none')=>`<path d="${d}" fill="${color}" stroke="${line}"/>`;
const trim=(x,y)=>`<g transform="translate(${x} ${y})">${path('M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8',gold)}</g>`;
const action=(id,label)=>`<button class="choice" data-act="toy" data-option="${id}">${label}</button>`;
const hands={
  rock:'M0 6 L32 6 Q35 -4 42 -3 L71 -3 Q81 -2 74 8 Q87 12 78 20 Q84 30 74 33 Q79 42 70 44 L48 44 L32 38 H0Z',
  paper:'M0 6 L36 6 L62 -15 Q72 -18 70 -9 L60 4 L96 -4 Q105 -4 102 4 L79 12 L109 11 Q117 16 110 21 L81 24 L103 28 Q110 33 103 38 L76 35 L94 43 Q96 51 87 51 L49 44 L32 38 H0Z',
  scissors:'M0 6 L35 6 L97 -18 Q109 -20 106 -9 L69 11 L111 8 Q121 13 113 20 L73 25 Q86 31 74 37 Q75 48 62 47 L36 39 H0Z'};
function blind(g){
  const result=!!g.result;
  const arms=g.hands.map((key,i)=>{
    const shape=key?(result?hands[key]:hands.rock):'';
    return shape?`<g transform="translate(${i?304:16} 67) scale(${i?-1:1} 1)">${path(shape,ink)}</g>`:'';
  }).join('');
  const strips=repeat(5,i=>`<rect class="slat" x="14" y="${16+i*27}" width="292" height="${result?4:20}" fill="${i%2?'#33847a':'#296a65'}"/>`);
  return `<rect x="12" y="12" width="296" height="140" rx="9" fill="${gold}" stroke="${red}" stroke-width="5"/>${arms}${strips}
    ${g.hands.map((hand,i)=>hand?trim(i?264:54,90):'').join('')}`;
}
function theatre(g,seat){
  const ready=g.hands[seat]&&!g.result;
  const caption=g.result||(g.hands.some(Boolean)?'百叶后藏好了一只手。':'纸百叶在晚霞里轻轻晃动。');
  const choices=ready?[]:[['rock','石头'],['paper','布'],['scissors','剪刀']];
  return [blind(g),caption,choices];
}
function bell(g,seat){
  const swing=g.action==='ring'&&!g.stuffed?'ring':'still';
  const pages=repeat(3,i=>path(`M30 ${34+i*6} Q90 13 160 44 Q228 13 290 ${34+i*6} V144 Q220 127 160 153 Q94 127 30 144Z`,milk,'#bd894f'));
  const paper=g.stuffed?path('M131 113 L146 98 164 101 178 96 193 112 186 124 164 119 149 126Z','#f9e4b5','#b3773a'):'';
  const art=`${pages}<path d="M161 45 V149" stroke="#b47343" stroke-dasharray="3 4"/>
    <g class="${swing}"><circle cx="160" cy="39" r="12" fill="none" stroke="${red}" stroke-width="7"/>
    ${path('M116 111 Q127 99 129 74 A31 33 0 0 1 191 74 Q193 99 204 111Z',gold,'#b06831')}
    ${ellipse(160,110,44,11,'#713d30')}${ellipse(160,116,9,9,gold)}${trim(160,75)}${paper}</g>
    ${trim(87,76)}${trim(232,97)}`;
  const line=`第 ${number(g.page)} 页。`+(g.stuffed?'一团纸裹着铃舌，声音闷闷的。':g.rang?'叮。余声从纸缝里溜走了。':'铜铃夹在书脊旁。');
  return [art,line,seat?[['paper',g.stuffed?'抽掉纸团':'塞进纸团']]:[['ring','拨一下铃']]];
}
function rain(g,seat){
  const tilt=g.stream==='left'?-11:g.stream==='right'?11:0;
  const drops=repeat(14,i=>`<path class="drop" style="animation-delay:-${i*.13}s" d="M${24+21*i} 0 l-4 11" stroke="#97dfed" stroke-width="4"/>`);
  const stream=g.stream?`<path class="stream" d="M${tilt>0?260:60} 99 v65" stroke="#9ef5f8" stroke-dasharray="4 6" stroke-width="7"/>`:'';
  const canopy=path('M54 82 C70 0 250 0 266 82 Q235 61 214 82 Q188 61 160 82 Q132 61 106 82 Q80 61 54 82',red)+
    path('M106 82 Q113 27 160 21 V82 Q132 61 106 82 M214 82 Q209 27 160 21 Q216 28 266 82 Q235 61 214 82',gold);
  const art=`${drops}${stream}<g transform="rotate(${tilt} 160 82)"><path d="M160 14 V128 C160 159 128 153 128 132" stroke="${milk}" stroke-width="7" fill="none"/>
    <g transform="translate(160 0) scale(${g.spread?1:.14} ${g.spread?1:1.38}) translate(-160 0)">${canopy}</g></g>`;
  const line=g.stream?`积水沿${tilt>0?'右':'左'}边的伞骨，淌成一帘小瀑布。`:g.spread?'一捧水积在伞面上。':'伞尖上挂着雨珠。';
  const rib=g.spread?[['left','拨左伞骨'],['right','拨右伞骨']]:[];
  return [art,line,seat?rib:[['open',g.spread?'收起伞':'撑开伞']]];
}
function pillow(g,seat){
  const hill=g.shape==='hill',printed=g.shape==='print';
  const marks=ellipse(157,92,23,21,'#bc7144')+repeat(4,i=>ellipse(130+i*18,58+Math.abs(i-1.5)*6,7,9,'#bc7144'));
  const cloth=path(`M61 30 Q88 38 114 32 ${hill?'Q160 -25 203 31':'Q160 25 203 31'} Q235 40 263 29 Q245 72 263 132 Q165 121 59 135 Q78 85 61 30Z`,gold,'#bd6945');
  const trim=repeat(12,i=>`<path d="M${83+13*i} 117l5 -1" stroke="${milk}" stroke-width="3"/>`);
  const art=`${ellipse(160,133,109,13,'#19464b')}${cloth}${trim}${printed?marks:''}
    ${hill?path('M116 65 Q153 -6 207 66 L155 52Z','#ffecac'):''}`;
  const line=hill?'掌心翻过来，鼓成了一座小山。':printed?'荞麦壳里陷着一只小手印。':'风一吹，枕头里沙沙地响。';
  const options=seat?(printed?[['lift','从背面顶一下']]:[]):[['press','按下手印']];
  if(g.shape!=='flat')options.push(['flat','拍平小枕']);
  return [art,line,options];
}
function flower(g,seat){
  const petals=repeat(8,i=>`<g transform="rotate(${i*45} 160 76)"><g class="petal" style="animation-delay:${i*.045}s">
    ${ellipse(160,g.bloom?42:57,16,g.bloom?31:22,[red,milk,gold,'#7ed6b0'][i%4])}</g></g>`);
  const turn=g.action==='release'?'spiral':'';
  const art=`<path d="M160 0 V140" stroke="${milk}" stroke-width="3"/>${petals}${ellipse(160,76,20,20,teal)}
    <g class="${turn}"><path d="M160 75 V134" stroke="#ffd678" stroke-width="4"/>${ellipse(160,138,9,12,gold)}</g>${trim(92,55)}${trim(227,102)}`;
  const line=g.bloom?'花瓣一片片张开，第二根绳在轻颤。':g.spins?'铃舌绕过花心，又停在窗边。':'一朵花垂在拱窗下。';
  return [art,line,seat?(g.bloom?[['release','松开另一根绳']]:[]):[['pull','拉绳开花']]];
}
const scenes={1:theatre,4:bell,12:rain,16:pillow,20:flower};
export function toy({world:w,seat},id){
  const g=w.gifts[id];
  if(!g)return;
  const [art,line,options]=(scenes[id]||trinket)(g,seat);
  const alt=w.online?`${icon('hand')}招手`:`${icon('repeat-2')}换为${roles[1-seat]}`;
  const label=`<div class="rail"><button data-act="journal">${icon('book-open')}手账</button>
    <div class="row who">${portrait(seat)}${roles[seat]}</div><button data-act="swap">${alt}</button></div>`;
  const moves=options.length?group(...options.map(a=>action(...a))):'';
  show(names[id],`<section class="toy" data-id="${id}" data-count="${g.turns.join(',')}">
    <svg viewBox="0 0 320 164" aria-label="${names[id]}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${art}</svg>
    <div><p aria-live="polite">${line}</p>${moves}${label}</div></section>`,'toy');
}
