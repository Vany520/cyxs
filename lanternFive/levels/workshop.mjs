// 原点在实物底部；通行边界、近景中心和手柄命中都使用同一组坐标。
const width=13.6,depth=10.4;
export function prop(key,name,[seat,x,z,y=1.52,range=5.6,pitch=.45]){
  return {key,name,seat,base:[x,0,z],at:[x,z+1.83],focus:[x,y,z+.15],range,pitch};
}
export function page(text,clue,moves=[]){return {text,clue,moves:moves.filter(Boolean)}}
export const fail=(id,label,text)=>[id,label,{},text];
export const win=(id,label,text)=>[id,label,{done:true},text];
export const pick=(moves,id)=>moves.find(([action])=>action===id);
export function workshop(info,state,panels){
  const {sites,ending}=info,lookup=new Map(sites.map(t=>[t.key,t]));
  function panel(s,key,seat){
    const site=lookup.get(key);
    if(!site||![0,1].includes(seat)||(site.seat!=null&&site.seat!==seat))return page('隔了一层，只摸得到边沿。','');
    if(s.done)return page(ending,ending);
    return panels[key](s,seat);
  }
  function inspect(s,key,seat){
    const {text,clue,moves}=panel(s,key,seat);
    return {text,clue,choices:moves.map(([id,label])=>[id,label])};
  }
  function apply(s,{key,action,seat}){
    const move=pick(panel(s,key,seat).moves,action);
    if(!move)return '';
    Object.assign(s,move[2]);return move[3];
  }
  return {size:[width,depth],spawn:[[-1.12,2.2],[1.12,2.2]],
    blocks:sites.map(({base:[x,,z]})=>[x,z,2.55,1.98]),...info,
    initial:()=>({...state,done:false}),inspect,apply};
}
