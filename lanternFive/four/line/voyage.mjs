import * as prior from '../../core/voyage.mjs';
export {chapter,perChapter,memories} from '../../core/voyage.mjs';
export const chapters=['末班邮车',...prior.chapters.slice(1)];
export const titleFor=id=>chapters[prior.chapter(id)];
export const optional=prior.optional.filter(id=>id>5);
export const shortcuts=Object.fromEntries(Object.entries(prior.shortcuts).filter(([id])=>Number(id)>5));
export const available=(id,done)=>id>=2&&id<=7?done(id-1):prior.available(id,done);
export function paths(w){
  const done=prior.memories(w);
  const next=[1,2,3,4,5,6].find(n=>!done(n));
  return next?[next]:prior.paths(w).filter(id=>id>6);
}
export const nearRoutes=w=>w.current<=5?[]:prior.nearRoutes(w).filter(id=>id>5);
export function echo(w,id){
  if(id===1&&w.gifts[10])return '昨夜车窗敲了两下。这次，站台那头终于回了三声。';
  if(id===1)return w.gifts[3]?'空座上有一卷风纸，空白那一格还在等回音。':'';
  return prior.echo(w,id);
}
