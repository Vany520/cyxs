import assert from 'node:assert/strict';

export function playRoom({level,route},steps=0){
  const s=level.initial();
  function use(key,action,actor){
    const seat=actor??level.sites.find(site=>site.key===key).seat;
    const text=level.apply(s,{seat,key,action});
    assert.ok(text,`${level.id} ${seat} ${key}:${action} ${JSON.stringify(s)}`);
    return text;
  }
  function reject(key,action,seat){
    const before={...s};
    assert.equal(level.apply(s,{seat,key,action}),'');assert.deepEqual(s,before);
  }
  function travel(start,end){
    for(const [seat,key,action] of route.slice(start,end))use(key,action,seat);
  }
  travel(0,steps);
  return {s,use,reject,travel};
}
