import {bake,blob,bloom,box,brass,drum,flat,front,group,honey,leaf,milk,prism,radial,rod,sides,torus} from '../../lantern100/view/craft.js';
import {tide} from './020-tide.mjs';

export const sea=0x287abd,pool=0x29a679,trim=0x175765,berry=0xdc4765,rope=0x995322;
const coral=0xff7461,foam=0xb2f5ee;
export function part(root,name,[at,site,action]){
  const g=group(root,name,at);
  if(site)g.userData.site=site;
  if(action)g.userData.action=action;
  return g;
}

function bay(root){
  const water=group(root,'浅湾',[0,-1.16,0]);
  for(const [x,z] of [[-9,-10],[8,-8],[3,-14]]){
    rod(water,rope,[[x,0,z],[x,2.1,z],.037]);
    prism(water,milk,[[[0,0],[1,0],[0,1.54]],.035,[x,.39,z]]);
    prism(water,coral,[[[0,0],[-.72,0],[0,1.13]],.035,[x-.11,.39,z]]);
    blob(water,trim,[[x,.16,z],[1.12,.2,.32]]);
    blob(water,0x328da5,[[x,.045,z],[1.45,.03,.51]]);
    for(const side of sides)blob(water,foam,[[x-.67,.073,z+side*.32],[.84,.012,.05],[0,side*-.14,0]]);
  }
  bake(water);
}

function bank(g,x,z){
  drum(g,trim,[[x,.22,z],.68,.55,.51,10]);
  torus(g,brass,[[x,.48,z],.66,.056,flat]);
  radial(7,(u,v,a,i)=>{
    blob(g,i%2?leaf:pool,[[x+u*.4,.59,z+v*.4],[.55,.13,.22],[0,-a,.56],8]);
    const y=.9+.21*Math.sin(2*i);
    bloom(g,[milk,coral,berry,brass][i%4],[x+u*.54,y,z+v*.48,.26,-.72]);
  });
}

function terrace(root){
  const g=group(root,'盐花石台');
  box(g,trim,[[0,-.56,0],[14.35,.98,9.35],.12]);
  box(g,brass,[[0,-.23,0],[14.4,.1,9.42]]);
  for(let i=0;i<14;i++)for(let j=0;j<9;j++){
    const c=[0xe0b888,0xefd09e,0xe3c298,0xf2cfa3][(i+3*j+i*j)%4];
    box(g,c,[[i-6.5,-.071,j-4],[.99,.14,.99],.024]);
  }
  for(const side of sides){
    for(const x of [6.91,6.69])box(g,x>6.8?trim:pool,[[side*x,.007,0],[.14,.02,9.1]]);
    for(const z of [-4.4,-2.3,0,2,4.35]){
      drum(g,trim,[[side*7,.29,z],.097,.12,.84,10]);
      drum(g,brass,[[side*7,.72,z],.135,.135,.11,10]);
    }
    rod(g,milk,[[side*7,.59,-4.4],[side*7,.59,4.35],.049]);
    for(const z of [-3.47,-.66,3.64])bank(g,side*7.08,z);
  }
  for(const z of [3.83,4.32])box(g,trim,[[0,.009,z],[13.7,.018,.073]]);
  for(let i=-11;i<=11;i++)box(g,i%2?pool:sea,[[i*.57,.012,4.07],[.26,.025,.26],0,[0,.785,0]]);
  radial(12,(u,v,a,i)=>blob(g,i%2?0xf2b472:0xf7bd76,[[u*.73,.001,1.48+v*.73],[.82,.018,.195],[0,-a,0],8]));
  bake(g);
}

function mill(root){
  const g=group(root,'海风塔',[-4.3,0,-3.72]);
  drum(g,milk,[[0,2,0],.94,1.44,4,16]);
  for(const [h,r,c] of [[.14,1.5,trim],[2.75,1.16,pool],[3.97,1.26,trim],[4.14,1.3,brass]]){
    drum(g,c,[[0,h,0],r,r,.17,16]);
  }
  drum(g,0x1f949d,[[0,4.74,0],.18,1.43,1.11,16]);
  blob(g,brass,[[0,5.4,0],[.22,.29,.22]]);
  for(const x of [-.62,.62]){
    box(g,trim,[[x,3.46,.78],[.42,.67,.24],.08]);
    box(g,foam,[[x,3.47,.92],[.26,.47,.04]]);
  }
  const rotor=group(g,'花帆',[0,4.15,1.41]);
  radial(5,(x,y,a,i)=>{
    const wing=group(rotor,'翼');wing.rotation.z=a;
    prism(wing,milk,[[[.32,0],[1.69,.4],[2.33,.23],[2.31,-.29],[1.11,-.18]],.06,[0,0,0]]);
    prism(wing,i%2?berry:coral,[[[1.88,.33],[2.34,.23],[2.33,-.3],[1.88,-.26]],.04,[0,0,.07]]);
    rod(wing,rope,[[.2,0,.09],[2.34,-.23,.09],.052]);
    for(const d of [.86,1.29,1.73])rod(wing,honey,[[d,-.16,.082],[d,d*.21,.082],.025]);
    bake(wing);
  });
  drum(rotor,trim,[[0,0,.15],.43,.43,.3,20,front]);
  bloom(rotor,brass,[0,0,.32,.43]);
  bake(g);bake(rotor);
  return rotor;
}

export function coast(root){
  bay(root);terrace(root);
  const sails=mill(root),flow=tide(root);
  return time=>{sails.rotation.z=.38-time*.32;flow(time)};
}
