import {create,step,canPaw} from './adventure.mjs';
import {book} from './levels.mjs';
import {makeRiddle,puzzleStages,projectRiddle,answerValidShape,testAnswer} from './riddles.mjs';
export function restartRun(r,index,solo=false,seed=Math.floor(Math.random()*1000000000)){
 r.s=create(index);r.seed=seed;r.puzzle=r.savedPuzzle=null;
 const l=book(r.s.level);r.challenges=puzzleStages(l.index,l.stations.length);
 r.s.trial={solo,solved:0,total:r.challenges.length,offer:null,sideVersion:0};startStage(r.s)
}
function startStage(s){Object.assign(s.trial,{cue:0,charged:false,paw:null,order:null,finish:[0,0],buffer:0})}
// An offer is only a notification. The simulation freezes after mutual consent.
export function sideQuest(r,i,msg){
 const h=r.s.trial;
 if(r.s.won||msg.round!==r.round||msg.version!==h.sideVersion)return;
 if(msg.op==='backToTrail'&&r.puzzle){r.savedPuzzle=r.puzzle;r.puzzle=null;h.sideVersion++;return}
 if(r.puzzle||h.solved>=h.total)return;
 if(msg.op==='dismiss'){h.offer=null;h.sideVersion++;return}
 if(msg.op!=='quest')return;
 if(!h.solo&&h.offer!==1-i){h.offer=i;h.sideVersion++;return}
 h.offer=null;h.sideVersion++;
 r.puzzle=r.savedPuzzle||makeRiddle(r.s.level,r.challenges[h.solved],r.seed);r.savedPuzzle=null
}
export function riddleFor(r,i){return projectRiddle(r.puzzle,i)}
export function solve(r,seat,msg,emit=()=>{}){
 const q=r.puzzle,s=r.s,h=s.trial;
 if(!q||s.won||msg.round!==r.round||msg.stage!==q.stage||msg.revision!==q.revision)return;
 if(msg.op==='share'){q.shared[seat]=true;return}
 if(msg.op==='undoVote'){q.submitted[seat]=null;return}
 if(msg.op!=='solve'||q.submitted[seat]||!answerValidShape(q,msg.answer))return;
 q.drafts[seat]=msg.answer.slice();q.submitted[seat]=q.drafts[seat];
 if(!q.submitted.every(Boolean))return;
 const matches=q.submitted.map(a=>testAnswer(q,a));
 if(matches.every(Boolean)){
  r.puzzle=null;h.solved++;h.sideVersion++;emit('solved',0);return
 }
 for(let i=0;i<2;i++)if(!matches[i])q.submitted[i]=null;
 q.revision++
}
export function tickRun(r,axes,emit=()=>{}){
 const s=r.s,h=s.trial;
 if(r.puzzle||s.won)return;
 const prevStage=s.stage;
 step(s,axes,emit);
 if(h&&h.paw!==null&&!canPaw(s))h.paw=null;
 if(h&&s.stage!==prevStage)startStage(s)
}
