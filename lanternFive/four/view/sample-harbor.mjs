import {blob,box,brass,drum,flat,honey,milk,oak,prism,rod,sides,thread,torus} from '../../../lantern100/view/craft.js';
import {berry,cobalt,disk,flax,lens,pine,steel} from './tool-parts.mjs';

function slide(g){
  box(g,lens,[[0,0,0],[.388,.829,.045],.019]);
  for(const d of sides){
    box(g,steel,[[d*.192,0,.021],[.041,.835,.047]]);
    box(g,0xb6f6fb,[[0,.144*d,.036],[.273,.037,.014]]);
    box(g,pine,[[0,.413*d,.024],[.412,.075,.083],.022]);
  }
}
function net(g,bamboo=false){
  const fiber=bamboo?flax:milk;
  for(const d of sides){
    rod(g,bamboo?pine:berry,[[d*.339,-.275,0],[d*.339,.275,0],.032]);
    rod(g,bamboo?honey:pine,[[-.354,d*.247,0],[.354,d*.247,0],.039]);
  }
  for(let i=-2;i<=2;i++){
    rod(g,fiber,[[i*.113,-.246,0],[i*.113,.246,0],.016]);
    rod(g,fiber,[[-.339,i*.081,0],[.339,i*.081,0],.012]);
  }
  if(!bamboo)prism(g,flax,[[[0,0],[.23,0],[0,.25]],.03,[-.318,-.234,.015]]);
}
function wax(g){
  torus(g,berry,[[0,0,0],.307,.067]);
  torus(g,0xe36546,[[0,0,.047],.322,.028]);
  blob(g,berry,[[.053,-.319,0],[.083,.117,.067]]);
}
function coil(g){
  for(let i=0;i<3;i++)torus(g,i===1?milk:flax,[[0,0,i*.043],.237-i*.027,.034]);
  box(g,berry,[[-.223,.008,.051],[.141,.108,.165],.022]);
  thread(g,flax,[[[.146,-.122,.085],[.252,-.155,.046],[.361,-.027,.008],[.442,-.139,-.023]],.032]);
}
function feather(g){
  for(const d of sides){
    for(let i=0;i<5;i++){
      const x=i*.105-.21,w=.124-Math.abs(i-2)*.014;
      blob(g,milk,[[x,d*.073,0],[w,.047,.027],[0,0,d*.782],9]);
    }
  }
  rod(g,flax,[[-.485,0,.023],[.329,0,.023],.023]);
  rod(g,cobalt,[[-.485,0,.023],[-.389,0,.023],.031]);
}
function oil(g){
  drum(g,pine,[[0,-.058,0],.174,.166,.341,14]);
  drum(g,pine,[[0,.157,0],.082,.174,.106,14]);
  drum(g,honey,[[0,.25,0],.11,.091,.109,11]);
  torus(g,brass,[[0,.196,0],.099,.028,flat]);
  disk(g,flax,[0,-.047,.165,.126,.021]);
  blob(g,0xde6713,[[0,-.056,.186],[.056,.071,.021]]);
  prism(g,0xde6713,[[[0,.087],[.042,0],[-.042,0]],.019,[0,-.014,.175]]);
}
function flake(g){
  prism(g,0xd95832,[[[-.202,.062],[-.119,.171],[.152,.201],[.248,-.087],[.043,-.206],[-.221,-.11]],.056,[0,0,0]]);
  for(const x of [-.103,.014,.131])rod(g,flax,[[x,-.069,.063],[x-.039,.101,.063],.015]);
}
function echo(g){
  torus(g,milk,[[0,0,0],.257,.046]);torus(g,0xffab82,[[0,0,.018],.161,.045]);
  for(const d of sides)box(g,pine,[[0,d*.205,.019],[.079,.182,.089],.031]);
}
function blade(g){
  prism(g,steel,[[[-.472,0],[-.298,.093],[.389,.093],[.389,-.09],[-.296,-.09]],.056,[0,0,-.026]]);
  rod(g,milk,[[-.342,0,.034],[.211,0,.034],.013]);
  disk(g,oak,[.297,0,.034,.047,.019]);
}
const laid=-Math.PI/2;
export const harbor={
  21:[0,[-.242,1.831,.59],-.031,-.076,slide],
  22:[1,[.686,1.674,.214],0,.137,net],
  23:[0,[-.401,2.566,.013],laid,0,wax],
  24:[1,[.09,.266,.739],-.072,-.041,g=>net(g,true)],
  25:[1,[-.481,.484,.616],laid,-.31,coil],
  26:[0,[-.682,1.511,.942],-.613,1.184,feather],
  27:[0,[.918,.696,.483],0,0,oil],
  28:[0,[0,1.311,.326],0,-.125,flake],
  29:[1,[.751,.701,.477],laid,.22,echo],
  30:[0,[-.612,.741,.579],laid,.091,blade]
};
