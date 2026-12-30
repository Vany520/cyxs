// 同幕固定顺序，伙伴每次翻页、补齐一条证物都不会打乱已见过的物件。
const episodeStride=97,multiplier=1664525,increment=1013904223,discardBits=12;
export function shuffled(items,seed){
  const order=[...items];
  for(let i=order.length-1;i>0;i--){
    seed=(Math.imul(multiplier,seed)+increment)>>>0;
    const j=(seed>>>discardBits)%(i+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  return order;
}
export function contents(id,found){
  return shuffled(found.keys(),episodeStride*id).filter(i=>found[i]>=0);
}
export function offer(id,seat){
  return shuffled([2,3],episodeStride*id+(seat+1)*id*id);
}
