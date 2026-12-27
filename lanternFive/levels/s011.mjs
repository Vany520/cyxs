import {blob,bloom,brass,drum,flat,honey,jade,milk,oak,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {drip,green,handle,longLeaf,moving,rivet,setPiece} from './studio.mjs';
import {garden} from './garden.mjs';

function hooks(g){
  drum(g,green,[[0,.268,0],.608,.828,.536,12]);
  rod(g,oak,[[0,.476,-.137],[0,2.958,-.137],.12]);
  for(let i=0;i<3;i++){
    const y=.859+i*.798,d=i===1?1:-1;
    const h=handle(g,'hook'+i,[0,y,0]);
    longLeaf(h,i===1?0x96bb48:jade,[0,0,0,.999,d*-1.131]);
    thread(h,brass,[[[0,0,.05],[.724*d,.219,.155],[.913*d,.538,.124]],.068]);
    bloom(h,milk,[.296*d,.135,.164,.177,-.08]);
  }
  const tag=moving(g,'绳圈');
  torus(tag,honey,[[0,0,.118],.205,.06]);rod(tag,honey,[[0,-.138,.125],[0,-.45,.125],.043]);
  return s=>{tag.position.set(s.height===1?.621:-.621,1.075+s.height*.798,.141)};
}
function dew(g){
  const basket=moving(g,'兜口');
  torus(basket,oak,[[0,0,0],1.007,.064,flat]);
  for(let i=-3;i<=3;i++){
    const x=.264*i,z=Math.sqrt(1-x*x);
    for(const d of sides)thread(basket,milk,[[[x,0,-z],[x*.71,-.465*z,0],[x,0,z]],.027]).rotation.y=d*Math.PI/4;
  }
  const strings=sides.map(d=>{
    const h=handle(g,d<0?'left':'right',[d*.887,.079,.11]);
    longLeaf(h,jade,[0,0,0,.963,d*.338]);
    const end=moving(h,'须尖');
    thread(end,0xb6d76a,[[[0,0,.131],[-d*.208,.671,.233],[d*.203,.885,.346],[d*.38,.558,.352]],.063]);
    torus(end,brass,[[d*.28,.768,.413],.183,.051]);return end;
  });
  const tip=handle(g,'cup',[0,2.809,-.119]);
  longLeaf(tip,green,[-.889,0,0,1.868,-1.718]);
  const drop=moving(tip,'露珠');drip(drop,[0,0,0,.355]);
  return s=>{
    basket.position.y=.825+.636*s.height;basket.rotation.z=s.up?-.241:0;
    drop.position.y=s.bead?basket.position.y-2.917:-.594;
    strings[0].rotation.z=s.left?-1.066:0;strings[1].rotation.z=s.right?1.066:0;
  };
}
function tail(g){
  const pots=sides.map(d=>{
    const x=.618*d;
    rod(g,oak,[[x,0,-.144],[x,2.427,-.144],.094]);
    const pot=moving(g,'耳盆',[x,0,0]);
    drum(pot,0xcd6039,[[0,0,0],.519,.369,.681,16]);torus(pot,honey,[[0,.317,0],.524,.062,flat]);
    rivet(pot,brass,[0,.038,.47,.081]);
    const ear=moving(pot,'搭耳',[.43*d,.299,.026]);torus(ear,brass,[[.133*d,0,0],.173,.047]);
    const water=moving(pot,'水面');drum(water,0x61d5e7,[[0,.308,0],.455,.451,.043,16]);
    return {pot,ear,water};
  });
  const bar=handle(g,'raise drop',[0,.651,.724]);
  rod(bar,green,[[-.812,0,0],[.812,0,0],.127]);
  for(const d of sides)blob(bar,brass,[[d*.779,0,0],[.179,.179,.179]]);
  return s=>{
    bar.position.y=s.up?1.182:.674;
    pots.forEach(({pot,ear,water},i)=>{
      water.visible=s.cups>i;pot.position.y=1.462+.636*i-(water.visible?.418:0);
      ear.rotation.z=s.cups>=i?0:-1.638;
    });
  };
}
export const build=({level})=>setPiece(level,garden,{parts:{hooks,dew,tail}});
