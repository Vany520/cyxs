import {book,levels,chapters,num,description,locks,routes} from './levels.mjs';
import {count,starsFor} from './adventure.mjs';
import {placeName,placeId} from './places.mjs';
import cards from './scenery.json';
const saveKey='loft-journey-2';let profile={selected:1,won:{}};
try{const v=JSON.parse(localStorage.getItem(saveKey));if(v&&v.won&&Number.isInteger(v.selected)&&v.selected>0&&v.selected<=50)profile=v}catch{}
function store(){try{localStorage.setItem(saveKey,JSON.stringify(profile))}catch{}}
export const selectedLevel=()=>profile.selected;
export function select(n){profile.selected=book(n).index;store()}
export const clock=t=>`${Math.floor(t/7200)}:${String(Math.floor(t/120)%60).padStart(2,'0')}`;
export function marks(s){return Number(s.won)+Number(count(s)*2>=starsFor(s).length)+Number(count(s)===starsFor(s).length)}
export function finishLevel(s){if(!s.won)return;const old=profile.won[s.level]||{},n=count(s);profile.won[s.level]={time:Math.min(old.time||Infinity,s.t),stars:Math.max(old.stars||0,n),marks:Math.max(old.marks||0,marks(s))};select(s.level===50?50:s.level+1)}
export const record=()=>`${Object.keys(profile.won).length} / ${levels.length} 关　·　${Object.values(profile.won).reduce((total,w)=>total+w.marks,0)} / 150 枚星章`;
const bonusCard={1:15,13:16,6:17,23:18,24:19,34:20,45:21,27:22,30:23,38:24,40:25,42:26,47:27,48:28,50:29,7:30,15:31,28:32,39:33,46:34};
const shades=['#f9c87e','#83e1b8','#ff9f8e','#c5b8ff','#a4d7fc'];
export function atlasPage(level){const l=book(level),ch=chapters[l.ch],saved=profile.won[level];const list=levels.slice(l.ch*10,l.ch*10+10);const finished=list.filter(v=>profile.won[v.index]).length;
 return `<div class="mapPage" style="--ink:${shades[l.ch]}"><header><button type="button" data-op="home">‹ 大厅</button><div class="mapBrand">成影相随 · 旅行册</div><span>${record()}</span></header><div class="chapterRow">${chapters.map(({name},i)=>`<button data-browse="${10*i+1}" aria-pressed="${l.ch===i}"><b>${num(i+1)}</b><span>${name}</span></button>`).join('')}</div><div class="guideTop"><div><b>${ch.name}</b> <small>${finished} / 10 关</small></div><small>${ch.motto}</small></div>
 <div class="atlasCards">${list.map(v=>{const marks=profile.won[v.index]?.marks||0;return `<button data-browse="${v.index}" aria-pressed="${v.index===l.index}" class="${v.index%10?'':'climax'}"><img class="postcard" alt="" src="${cards[bonusCard[v.index]]||cards[placeId(v.index)]}"><small>${num(v.index)}${v.sky?'　3D':v.index%10?'':'　章末'}</small><b>${v.name}</b><span class="locale">${placeName(v.index)}</span><span>${'★'.repeat(marks)}<em>${'☆'.repeat(3-marks)}</em></span></button>`}).join('')}</div>
 <div class="description"><div class="descText"><b>${num(l.index)}　${l.name}</b><small>${l.story}</small><div class="routeList">${l.sky?l.sky.steps:l.index===13?'左右分桨 · 同拍加速 · 弯道穿灯门':l.index===1?description(l):l.stations.map(g=>`${locks[g.type]} · ${routes[g.route]}`).join('　/　')}</div><small>${saved?`最快 ${clock(saved.time)}　·　最多 ${saved.stars} ${l.index===13?'道灯门':'颗星光'}`:`${placeName(l.index)} · ${'◆'.repeat(Math.max(3,l.rating))}　·　${l.index===1?9:l.index===13?6:l.motes.length} ${l.index===13?'道灯门':'颗星光'}`}</small></div><button data-choose="${l.index}">选定第 ${num(l.index)} 关</button></div><div class="footnote">通关、收集至少一半、全部收集各得一枚星章。解谜支线在暂停菜单里。记录保存在此浏览器。</div></div>`
}
