const milliseconds=1000,maxSteps=2;

// 系统计时器的实际间隔不一定是 1/30 秒。只在房间运行时累计，暂停与重连不追赶。
export function paced(engine,clock=()=>performance.now()){
  const previous=new WeakMap();
  function tick(room,interval){
    const now=clock(),last=previous.get(room);
    previous.set(room,now);
    const delta=last==null?interval:Math.min((now-last)/milliseconds,interval*maxSteps);
    const steps=Math.ceil(delta/interval);
    for(let i=0;i<steps;i++)engine.tick(room,delta/steps);
  }
  function suspend(room){previous.delete(room);engine.suspend(room)}
  return {...engine,tick,suspend};
}
