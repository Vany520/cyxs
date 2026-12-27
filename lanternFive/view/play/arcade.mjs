import {blob,box,brass,bloom,blue,button,cream,disc,drum,ease,flat,glow,group,hit,honey,hues,ice,ink,
  jade,leaf,milk,oak,pink,red,rod,shell,side,sides,sky,star,thread,torus,trio} from './kit.mjs';
import {plane} from '../../levels/midway.mjs';
import {echoLight,lane} from '../../core/play.mjs';

function chime(node,id,i){
  const c=hues[i];
  if(id===7){
    drum(node,brass,[[0,.47,0],.172,.32,.382,20]);torus(node,c,[[0,.294,0],.298,.054,flat]);
    torus(node,honey,[[0,.689,0],.092,.036]);blob(node,ink,[[0,.251,0],[.094,.112,.094]]);
  }else if(id===14){
    rod(node,leaf,[[0,.05,0],[0,.483,0],.039]);bloom(node,[pink,milk,brass][i],[0,.551,0,.327,-.43]);
    blob(node,leaf,[[-.11,.278,0],[.243,.068,.079],[0,0,-.4]]);
  }else if(id===29){
    const o=shell(node,[cream,pink,blue][i],[0,.142,0,.656]);o.scale.y=.72+i*.19;
  }else if(id===38){
    blob(node,[red,blue,brass][i],[[0,.519,0],[.353,.368,.353]]);
    torus(node,milk,[[0,.524,0],.351,.022,flat]);blob(node,glow,[[-.12,.73,.27],[.056,.061,.036]]);
  }else{
    for(const d of sides)box(node,[honey,jade,oak][i],[[d*.102,.504,0],[.157,.694,.183],.038,[0,0,d*.147]]);
    torus(node,brass,[[0,.47,.09],.107,.043]);
  }
}
export function echo(root,id){
  const notes=trio.map((d,i)=>{
    const n=hit(root,i,[d*.879,.11,.736]);disc(n,hues[i],[0,.033,0,.386]);chime(n,id,i);
    const rim=torus(n,glow,[[0,.148,0],.395,.039,flat]);return {n,rim};
  });
  return ({g,time,age,calm})=>{
    const show=echoLight(g,time);
    notes.forEach(({n,rim},i)=>{
      const on=show===i||g.last?.slot===i&&age<.41||g.done;
      n.position.y=on?.314:.105;rim.visible=on;
      n.rotation.z=on&&!calm?.118*Math.sin(time*14):0;
    });
  };
}
function goal(root,id){
  const target=group(root,'移动星标');
  if(id===9){
    star(target,brass,[[0,0,0],.226,5]);
    for(const d of sides)thread(target,cream,[[[0,d*.097,0],[-.214,d*.18,0],[-.384,d*.07,0]],.018]);
  }else if(id===11){
    blob(target,sky,[[0,-.05,0],[.174,.196,.18]]);
    drum(target,sky,[[0,.105,0],.02,.169,.223,14]);blob(target,ice,[[.064,.026,.152],[.055,.071,.044]]);
  }else if(id===34){
    blob(target,sky,[[0,0,0],[.213,.211,.21]]);torus(target,pink,[[0,0,0],.217,.019]);
    blob(target,milk,[[-.078,.064,.182],[.033,.063,.017],[0,0,-.38]]);
  }else torus(target,id===23?red:brass,[[0,0,0],.238,.049]);
  target.userData.slot=0;return target;
}
function receiver(root,id){
  const base=hit(root,0);
  if(id===23){
    drum(base,jade,[[0,.251,0],.141,.184,.478,14]);drum(base,leaf,[[0,.54,0],.079,.079,.304,14]);
    torus(base,cream,[[0,.671,0],.08,.028,flat]);
  }else if(id===49){
    rod(base,brass,[[0,.04,0],[0,.36,0],.036]);star(base,glow,[[0,.487,0],.165,8]);
  }else if(id===11)blob(base,leaf,[[0,.193,0],[.339,.096,.291],[.12,0,.064]]);
  else{
    rod(base,oak,[[0,.042,0],[0,.41,0],.043]);
    torus(base,brass,[[0,.526,0],.282,.042,[-.39,0,0]]);
  }
  return base;
}
export function aim(root,id){
  const target=goal(root,id),base=receiver(root,id);
  const pads=trio.map(d=>{const n=hit(root,0,[d*.823,.113,.847]);disc(n,ink,[0,0,0,.379]);
    return torus(n,glow,[[0,.065,0],.357,.033,flat])});
  return ({g,time,age,calm})=>{
    const index=g.done?g.last.slot:lane(g,time),pos=g.done?index:g.target;
    const fall=g.last?.hit?1-ease((age-.15)/.49):0;
    pads.forEach((n,i)=>n.visible=i===pos);
    base.position.set(trio[pos]*.823,.171,.85);
    target.position.set(trio[index]*.823,1.46-(g.done?.64:fall*.65),.931);
    target.rotation.z=calm?0:time*.66;
  };
}
function racer(g,id){
  const n=group(g,'出发');
  if(id===3)blob(n,sky,[[0,0,0],[.193,.193,.193]]);
  else if(id===37)plane(n,[0,0,0,.291]).rotation.y=Math.PI/2;
  else if(id===45){
    blob(n,red,[[0,0,0],[.236,.231,.233]]);
    for(let i=-1;i<2;i++)torus(n,pink,[[0,0,0],.234,.02,[i*.45,.68,0]]);
  }else{
    blob(n,id===19?leaf:oak,[[0,0,0],[.342,.113,.291]]);
    if(id===19)bloom(n,milk,[0,.201,0,.154]);
    else{rod(n,honey,[[0,0,0],[0,.51,0],.023]);box(n,cream,[[.089,.313,0],[.184,.219,.053],.012])}
  }
  return n;
}
export function race(root,id){
  const yacht=racer(root,id),obstacles=trio.map((d,i)=>{
    const n=hit(root,i,[d*.94,.104,.723]),c=id===19||id===28?sky:id===3?honey:cream;
    box(n,c,[[0,0,.12],[.861,.089,1.241],.037]);
    for(const s of sides)rod(n,jade,[[s*.37,.008,0],[s*.37,.75,0],.039]);
    rod(n,brass,[[-.37,.75,0],[.37,.75,0],.044]);
    const gate=group(n,'路障');
    for(const s of sides)box(gate,red,[[0,.39,.062],[.87,.104,.107],.034,[0,0,s*.68]]);
    return gate;
  });
  return ({g,age,calm})=>{
    obstacles.forEach((n,i)=>n.visible=!g.done&&i!==g.target);
    const move=g.last?.hit?1-ease(age/.86):0;
    yacht.position.set((g.last?.slot-1||0)*.94,.383+move*.128,1.219-move*.697);
    yacht.rotation.z=calm?0:move*1.08;
  };
}
