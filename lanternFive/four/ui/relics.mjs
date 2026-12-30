// 证物采用同一套小幅套色版画。轮廓、材质和章印独立，随手账内嵌，无额外图片请求。
import {openings} from '../edition.mjs';
const rust='#c75236',teal='#258278',gold='#efb24d',cream='#fff5d4',blue='#85bac5',oak='#ab653c';
const inks=[rust,teal,'#337e9e','#985076','#587e46'];
const line=(d,fill='none',stroke='')=>`<path d="${d}" fill="${fill}" ${stroke?`stroke="${stroke}"`:''}/>`;
const coin=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const star=(x,y,c)=>`<g transform="translate(${x} ${y})">${line('M0 -8 2 -2 8 -2 3 2 5 8 0 4 -5 8 -3 2 -8 -2 -2 -2Z',c)}</g>`;
const streak=()=>line('M27 26h25M27 32h17M27 38h30M27 44h16','none','#ac8a57');
function paper(c,detail){
  const body=line('M15 17L61 13 73 24 75 55 19 59Z','#d5b774')+line('M14 13L58 10 70 20 73 51 17 55Z',cream);
  const fold=line('M58 10L58 22 70 20Z','#f1d29a');
  if(detail==='star')return body+fold+line('M27 40 38 30 47 33 57 21','none',teal)+star(27,40,rust)+star(55,25,gold);
  if(detail==='pins')return body+fold+line('M22 29H63M22 35H63M22 41H63','none','#cba875')+
    coin(29,35,5,gold)+coin(55,35,5,gold)+coin(29,35,1,oak)+coin(55,35,1,oak);
  return body+fold+streak()+coin(58,43,7,c)+line('M55 43h6m-3 -3v6','none',cream);
}
function chalk(c){
  return line('M17 47L59 13Q68 11 71 24L29 58Q20 54 17 47Z','#efe2bc')+
    line('M20 46L60 14Q66 14 68 19L24 53Z','#fffdf3','none')+
    line('M44 26L58 15L69 26L55 37Z',c)+line('M18 47Q25 47 29 58Q18 58 18 47Z',cream)+
    coin(14,58,1,cream)+coin(36,57,2,cream);
}
function scroll(c){
  return line('M14 21L59 12Q64 11 70 18L77 48 29 57Q18 60 18 51Z',cream)+
    line('M18 51Q32 58 28 43L73 34Q80 46 74 48L28 57Q18 59 18 51Z','#edc477')+
    line('M16 23Q11 13 25 15L60 9Q52 12 59 21L19 27Z','#f6d594')+
    line('M28 32L55 26M30 36L49 32','none',oak)+line('M37 16L47 11L58 51L48 53Z',c)+coin(48,34,6,gold);
}
function ring(c){
  return coin(44,37,24,oak)+coin(44,33,24,gold)+coin(44,33,16,cream)+coin(44,33,11,c)+
    line('M44 9V16M44 50V55M20 33H27M60 33H68M28 16L33 21M55 45L61 51')+coin(44,33,4,gold);
}
function spool(c){
  return line('M25 18H58V50H25Z',oak)+line('M20 13Q40 5 63 13V20Q40 26 20 20ZM20 47H63V54Q40 62 20 54Z',gold)+
    line('M26 22Q41 25 57 22V48Q38 53 26 47Z',c)+line('M27 26L57 33 27 40 57 44M27 30L57 38','none',cream)+
    line('M56 36Q71 31 67 48T78 54','none',c)+coin(42,14,3,oak);
}
function glass(c){
  return line('M46 39L56 33 75 52Q76 58 69 60Z',oak)+coin(36,30,22,gold)+coin(36,30,17,blue)+
    line('M25 31Q26 18 39 19M27 38L34 32','none',cream)+line('M53 46L61 38 66 42 56 51Z',c);
}
function feather(c){
  return line('M16 57Q44 52 54 43L47 41 60 37Q72 22 71 8Q47 9 37 20V30L31 24Q20 33 16 57Z',c)+
    line('M12 61L62 16M34 42L50 39M45 31L45 22M27 48L28 36','none',cream);
}
function tube(c){
  return line('M12 43L60 15 70 31 24 55Z',gold)+line('M11 41L24 33 33 50 21 57Z',c)+
    line('M29 32L54 18 64 34 39 47Z',blue)+line('M34 32L53 22','none',cream)+coin(66,22,10,gold)+coin(66,22,6,teal);
}
function fabric(c){
  return line('M14 21L45 10 76 26 67 53 37 59 13 47Z',oak)+line('M14 17L48 8 76 22 66 47 36 55 12 42Z',c)+
    line('M14 17L40 32 76 22M40 32L36 55')+line('M15 38L33 48M42 47L65 41','none',cream)+star(46,20,gold);
}
function clamp(c){
  return line('M16 43Q10 48 15 54L64 21 60 13Z',gold)+line('M16 45L23 53 73 28 66 20Z',oak)+
    line('M30 31L42 21 57 35 43 43Z',c)+coin(42,31,6,gold)+coin(42,31,2,teal);
}
function bottle(c){
  return line('M34 12H53V26Q68 31 67 50Q67 61 45 61T22 50Q21 33 34 26Z','#c2dfd5')+
    line('M26 41Q34 37 45 41T63 41V52Q47 64 26 52Z',c)+line('M32 13L31 6H55L54 14Z',oak)+
    line('M30 19H57V13H30Z',gold)+line('M29 45Q29 35 37 32','none',cream)+coin(52,33,3,cream);
}
function tab(c){
  return line('M10 26L66 10 80 46 27 59Z',gold)+line('M9 21L66 6 80 42 26 55Z',cream)+
    line('M19 26L63 14M29 46L72 34','none',c)+line('M53 11L65 46','none',oak)+star(38,31,c);
}
function note(c){
  return line('M9 18H79V56H9Z','#f3ce88')+line('M9 56L44 28 79 56Z',cream)+
    line('M9 18L44 42 79 18Z','#f9e6bb')+coin(44,39,11,c)+star(44,39,gold);
}
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const leaf=(c,art)=>line('M12 15L69 8 77 51 20 59Z',cream)+line('M13 18L70 11','none',c)+art;
const etch=d=>c=>leaf(c,line(d,'none',c));
const pins=c=>paper(c,'pins'),stars=c=>paper(c,'star');
const crescent=c=>leaf(c,line('M47 19Q21 26 35 46Q52 58 62 36Q45 48 41 34Q39 24 47 19Z',c));
const film=c=>line('M15 24L61 12 71 50 26 57Z',c)+line('M25 15H74V46H25Z',blue)+
  line('M31 32L44 20M32 41L54 20','none',cream)+coin(65,38,3,cream);
const frame=c=>line('M13 13H64L74 23V54H13ZM21 21V46H66V25L62 21Z',c)+
  line('M29 31V26H34M51 41H57V36','none',oak)+coin(17,17,2,gold);
const measure=n=>c=>line('M10 30L70 13 77 38 17 55Z',gold)+repeat(n,i=>{
  const x=17+i*47/(n-1),y=30-i*13/(n-1);
  return line(`M${x} ${y}l${i%2?2:4} ${i%2?7:13}`,'none',oak);
})+coin(69,29,3,c);
const cup=n=>c=>line('M21 13H64L59 57H26Z',blue)+line('M24 33H61L58 54H27Z',c)+
  line('M17 12H67V18H17Z',gold)+repeat(n,i=>line(`M30 ${25+i*9}h12`,'none',cream));
const footprint=c=>leaf(c,line('M23 26L39 23 41 36 28 41ZM29 44L42 40 43 46 32 49Z',c)+coin(58,33,8,oak));
const holes=n=>c=>leaf(c,repeat(n,i=>coin(26+i*36/(n-1),33+Math.cos(i*2)*6,4,c)));
const tide=etch('M24 29Q31 21 39 28T55 27T67 25M26 36Q33 28 41 35T57 34T69 32M28 43Q35 35 43 42T59 41T71 39');
const trail=etch('M22 26L52 21 48 34 65 39 51 48M26 31L43 28 41 38 56 42');
const level=etch('M22 32L65 26M25 43L68 37M28 22L33 48M58 18L63 44');
const hook=etch('M22 30H41M51 22V42Q51 53 62 43');
const cord=c=>line('M10 35Q17 9 51 23Q78 33 65 48Q56 59 42 46Q27 33 35 20Q46 6 58 16Q71 27 42 42Q19 54 15 44','none',c)+
  coin(37,32,6,gold)+coin(72,47,4,c);
const wire=c=>line('M12 45Q12 15 31 17Q48 20 48 36T65 44Q84 32 71 17Q49 5 40 39Q36 61 22 52','none',c)+
  coin(12,46,5,cream)+coin(22,52,5,gold);
const timbre=c=>leaf(c,repeat(7,i=>{
  const h=5+Math.round(Math.abs(Math.sin(i*2))*21);return line(`M${25+i*6} ${35-h/2}v${h}`,'none',c);
}));
const broken=c=>leaf(c,line('M62 32A16 16 0 1 0 58 43M57 32A11 11 0 1 0 54 40','none',oak));
const strips=c=>line('M11 24L66 10 76 27 20 43Z',blue)+line('M11 46L72 23 78 35 17 57Z',c)+
  line('M16 31L44 23M24 50L66 33','none',cream);
const fineNet=c=>line('M17 11L72 15 68 54 13 50Z',cream)+repeat(5,i=>line(`M${26+i*9} 15l-4 35M17 ${17+i*7}l51 4`,'none',c));
const bucket=c=>line('M16 15Q42 29 70 14L62 46 45 57 25 49Z',c)+line('M17 14Q26 3 69 13Q46 30 17 14Z',cream)+
  line('M24 23L35 42M53 27L47 49','none',cream);
const wing=c=>line('M10 39L78 12 53 56 37 43 25 53 23 42Z',cream)+line('M24 42L78 12 37 43 25 53Z',c)+star(53,37,gold);
const spindle=c=>line('M12 39L65 15 78 28 20 54Z',gold)+line('M25 35L46 26 58 37 34 47Z',c)+coin(65,26,4,oak);
const pin=c=>line('M25 46L61 12Q74 7 73 21L37 54Q23 64 16 55Q8 44 21 35L50 13','none',oak)+
  line('M52 10L65 20 58 30 44 20Z',c)+coin(26,45,4,gold);
const brush=c=>line('M14 48L49 19 58 30 23 58Z',oak)+line('M39 21L60 6 78 23 55 43Z',c)+
  line('M42 22L56 37M51 23L64 12M56 29L70 17','none',cream);
const bell=c=>leaf(c,line('M27 43Q33 36 33 28Q40 15 49 22Q55 26 56 34L63 39Z',c)+coin(46,45,4,gold));
const seal=c=>coin(44,35,22,c)+coin(44,35,17,gold)+star(35,33,rust)+star(51,38,teal);
const grain=c=>line('M12 52Q36 4 57 28L75 52Z',gold)+repeat(9,i=>coin(28+i*4,31+17*Math.abs(Math.sin(i*3.9)),2.8,c));
const indicator=c=>line('M16 52Q42 38 42 12Q67 41 54 52L41 59Z',c)+line('M33 49Q41 45 43 30','none',cream);
// 每幕按调查物编号登记；同一幕不能只靠颜色来分辨两份痕迹。
const engravings=[null,
  [chalk,paper,stars,pins],[spindle,cord,broken,trail],[strips,grain,footprint,spindle],[crescent,film,bell,cord],
  [pin,wire,measure(4),holes(3)],[strips,ring,crescent,paper],[cord,measure(3),paper,ring],[seal,clamp,level,footprint],
  [film,clamp,hook,crescent],[crescent,wire,level,ring],
  [ring,fineNet,tide,strips],[paper,ring,broken,strips],[spindle,feather,ring,trail],[spindle,measure(5),cup(3),cup(2)],
  [spool,ring,holes(2),level],[feather,spindle,timbre,fabric],[film,frame,footprint,level],[tube,spool,crescent,holes(4)],
  [bucket,tube,cord,measure(3)],[measure(6),tube,level,tab],
  [film,wire,spindle,level],[grain,fineNet,trail,footprint],[ring,strips,wing,broken],[grain,frame,tide,holes(2)],
  [frame,cord,crescent,spindle],[feather,tube,trail,holes(3)],[bottle,brush,cord,level],[seal,fabric,scroll,paper],
  [wire,ring,tide,level],[spindle,clamp,measure(7),measure(6)],
  [stars,frame,crescent,ring],[spindle,ring,broken,tab],[spindle,scroll,grain,hook],[ring,bottle,feather,timbre],
  [wing,seal,trail,footprint],[pin,spindle,scroll,cord],[wing,clamp,measure(4),tide],[fabric,pins,footprint,strips],
  [chalk,paper,level,holes(4)],[ring,spindle,cord,measure(3)],
  [spool,indicator,level,cord],[strips,clamp,trail,pins],[measure(6),spindle,footprint,level],[film,frame,holes(3),ring],
  [spindle,spool,measure(4),hook],[bucket,ring,level,footprint],[cord,holes(5),paper,clamp],[paper,cord,pins,ring],
  [film,paper,tab,frame],[seal,note,hook,trail]
];
const sprocket=c=>coin(44,34,24,c)+coin(44,34,20,gold)+coin(44,34,7,oak)+repeat(6,i=>
  coin(44+14*Math.cos(Math.PI*i/3),34+14*Math.sin(Math.PI*i/3),3.8,c));
const notches=c=>leaf(c,repeat(4,i=>coin(24+i*13,32,5,[rust,teal,blue,gold][i])));
const stationArt=[null,[film,frame,tab,holes(3),clamp],[seal,cord,measure(8),level,indicator],
  [spindle,pin,timbre,holes(4),tube],[ring,film,crescent,trail,glass],[measure(9),sprocket,notches,trail,scroll]];
export function relic(id,name,n=0){
  const drawings=openings[id-1]?stationArt:engravings;
  const draw=['信封','信笺'].includes(name)?note:drawings[id]?.[n]??glass;
  const c=inks[(Math.floor((id-1)/10)+n)%inks.length];
  return `<svg class="relic" aria-hidden="true" viewBox="0 0 88 68"><ellipse cx="45" cy="57" rx="28" ry="5" fill="#6a40291a"/>
    <g stroke="#633d2d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${n%2?-6:5} 44 34)">${draw(c)}</g></svg>`;
}
