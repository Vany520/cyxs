// The room generates both scraps. Each phone receives only its own scrap until its partner shares.
export const symbols=['日','月','星','雨','花','羽'];
export const gemNames=['日','月','星','雨'];
export const types=['星座排位','月蚀灯阵','断桥寻路','星盘配重'];
const perms=new Map();
export function permutations(n){if(!perms.has(n)){const results=[];function grow(a){if(a.length===n){results.push(a);return}for(let i=0;i<n;i++)if(!a.includes(i))grow([...a,i])}grow([]);perms.set(n,results)}return perms.get(n)}
function randomizer(seed){let n=seed>>>0;return max=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n*max/4294967296)}}
function shuffle(a,pick){const out=a.slice();for(let j=out.length-1;j>0;j--){const q=pick(j+1);[out[j],out[q]]=[out[q],out[j]]}return out}
export function validRule(rule,a){const [kind,u,v,k]=rule,x=a.indexOf(u),y=a.indexOf(v);switch(kind){
 case 'before':return x<y;case 'gap':return Math.abs(x-y)===k;case 'apart':return Math.abs(x-y)!==1;
 case 'not':return x!==v;case 'odd':return x%2===v;case 'middle':return x>0&&x<a.length-1;case 'between':return (x-y)*(x-a.indexOf(k))<0;
 case 'sum':return a[u]+a[v]+2===k;case 'diff':return Math.abs(a[u]-a[v])===k;case 'more':return a[u]>a[v];case 'even':return a[u]%2===v;case 'except':return a[u]!==v;
 }}
export function describe(rule){const [kind,u,v,k]=rule,x=symbols[u],y=symbols[v],left='第'+(u+1)+'格',right='第'+(v+1)+'格';switch(kind){
 case 'before':return `${x} 在 ${y} 左边`;case 'gap':return k===1?`${x} 和 ${y} 相邻`:`${x} 与 ${y} 中间隔 ${k-1} 格`;case 'apart':return `${x} 与 ${y} 不相邻`;
 case 'not':return `${x} 不在第 ${v+1} 格`;case 'odd':return `${x} 在${v?'偶':'奇'}数位`;case 'middle':return `${x} 不在两端`;case 'between':return `${x} 在 ${y} 和 ${symbols[k]} 之间`;
 case 'sum':return `${left}与${right}的和为 ${k}`;case 'diff':return `${left}与${right}相差 ${k}`;case 'more':return `${left}大于${right}`;case 'even':return `${left}是${v?'偶':'奇'}数`;case 'except':return `${left}不是 ${v+1}`;
 }}
function tablePuzzle(n,kind,pick){const space=permutations(n);const ans=space[pick(space.length)],pool=[];
 for(let a=0;a<n;a++){
  if(kind===3)pool.push(['even',a,ans[a]%2]);else{pool.push(['odd',a,ans.indexOf(a)%2]);if(ans.indexOf(a)!==0&&ans.indexOf(a)!==n-1)pool.push(['middle',a])}
  for(let b=0;b<n;b++){
   if(kind===3){if(ans[a]!==b)pool.push(['except',a,b]);if(ans[a]>ans[b])pool.push(['more',a,b]);if(a<b)pool.push(['sum',a,b,ans[a]+ans[b]+2],['diff',a,b,Math.abs(ans[a]-ans[b])])}
   else{const x=ans.indexOf(a),y=ans.indexOf(b);if(x!==b)pool.push(['not',a,b]);if(x<y)pool.push(['before',a,b]);if(a<b){if(Math.abs(x-y)!==1)pool.push(['apart',a,b]);pool.push(['gap',a,b,Math.abs(x-y)])}for(let k=b+1;k<n;k++)if((x-y)*(x-ans.indexOf(k))<0)pool.push(['between',a,b,k])}
  }
 }
 for(let trial=0;trial<80;trial++){
  let candidates=space,sides=[[],[]];for(const rule of shuffle(pool,pick)){
   const valid=candidates.filter(a=>validRule(rule,a));if(valid.length===candidates.length||!valid.length)continue;
   const i=Number(sides[0].length>sides[1].length);sides[i].push(rule);candidates=valid;
   if(candidates.length===1||sides[0].length+sides[1].length>=8)break
  }
  if(candidates.length===1&&sides[1].length>=2&&sides.every(list=>space.filter(a=>list.every(r=>validRule(r,a))).length>=3))return {kind,n,answer:ans.slice(),sides}
 }
 // Two disjoint ordered subsequences interlocked by adjacency constraints.
 const sides=[[],[]];for(let j=1;j<n;j++){const u=kind===3?ans.indexOf(j):ans[j-1],v=kind===3?ans.indexOf(j-1):ans[j];sides[j%2].push([kind===3?'more':'before',u,v])}return {kind,n,answer:ans.slice(),sides}
}
export function flip(bits,index){const r=Math.floor(index/3),c=index%3;return bits.map((v,i)=>Math.abs(Math.floor(i/3)-r)+Math.abs(i%3-c)<2?1-v:v)}
function lights(pick){const answer=shuffle([0,1,2,3,4,5,6,7,8],pick).slice(0,4+pick(3)).sort((a,b)=>a-b);const cells=answer.reduce(flip,Array(9).fill(1)),a=shuffle([0,1,2,3,4,5,6,7,8],pick).slice(0,4);
 return {kind:1,n:9,answer,sides:[0,1].map(id=>cells.map((v,j)=>a.includes(j)===!!id?v:-1))}}
export function paths(n,blocked){const walls=new Set(blocked),out=[];function walk(x,y,path){if(x>=n||y>=n||walls.has(y*n+x))return;if(x===n-1&&y===n-1){out.push(path);return}walk(x+1,y,[...path,0]);walk(x,y+1,[...path,1])}walk(0,0,[]);return out}
function maze(n,pick){const all=paths(n,[]);for(let trial=0;trial<180;trial++){
 const answer=all[pick(all.length)];if(answer.filter((v,j)=>j&&v!==answer[j-1]).length<3)continue;
 let cursor=0;const trail=[0,...answer.map(v=>cursor+=v?n:1)];const pool=shuffle(Array.from({length:n*n},(_,j)=>j).filter(j=>!trail.includes(j)),pick);
 const sides=[[],[]];for(const wall of pool){const j=Number(sides[0].length>sides[1].length);sides[j].push(wall);if(paths(n,sides[j]).length<3){sides[j].pop();continue}if(paths(n,sides.flat()).length===1)return {kind:2,n,sides,answer}}
 }return tablePuzzle(5,0,pick)}
export function puzzleStages(level,amount){if(level===1)return [0];if(amount<=3)return [0,1];if(amount===4)return [0,2];return [0,2,amount-1]}
export function makeRiddle(id,stage,seed){const pick=randomizer((seed+id*31337+stage*23003)>>>0),ch=Math.floor((id-1)/10);
 const kind=id===23?(stage===0?1:0):(id+stage+(stage===2?1:0))%4;
 let q=kind===1?lights(pick):kind===2?maze(ch>=3?6:5,pick):tablePuzzle(id===23&&stage===1?4:ch>=2?6:5,kind,pick);
 if(id===23&&stage===1){const options=[[0,1,3,2],[1,0,2,3],[2,3,1,0],[3,2,0,1]];const order=options[pick(4)];const [a,b,c,d]=order;
 q={kind:0,n:4,answer:order,sides:[[['before',a,b],['gap',a,c,2]],[['before',c,d],['before',b,c]]],gem:true}}
 return {...q,stage,shared:[false,false],submitted:[null,null],drafts:[null,null],revision:0}
}
export function projectRiddle(q,seat){if(!q)return null;return {kind:q.kind,n:q.n,stage:q.stage,gem:q.gem,shared:q.shared,revision:q.revision,draft:q.drafts[seat],submitted:q.submitted.map(Boolean),sides:q.sides.map((c,i)=>i===seat||q.shared[i]?c:null)}}
export function testAnswer(q,answer){if(!Array.isArray(answer)||answer.some(n=>!Number.isInteger(n))||answer.length>12)return false;const a=q.kind===1?answer.slice().sort((x,y)=>x-y):answer;return q.answer.length===a.length&&a.every((v,j)=>v===q.answer[j])}
export function answerValidShape(q,a){return Array.isArray(a)&&a.every(v=>Number.isInteger(v)&&v>=0&&v<(q.kind===2?2:q.n))&&(q.kind===2?a.length===q.n*2-2:q.kind===1?a.length>0&&a.length<=9&&new Set(a).size===a.length:a.length===q.n&&new Set(a).size===q.n)}
