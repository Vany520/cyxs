import {bake,box,brass,drum,front,group,honey,milk,oak,prism,red,rod,sides,star} from '../../lantern100/view/craft.js';
import {chapter} from '../core/voyage.mjs';

const colors=[0x235754,0x398459,0x237f94,0xbf3645,0x2c548f];
export function mailSpot(id,seat){
  const rear=id===4&&seat===1;
  return [0,.458,rear?-4.22:id===20?3.75:4.312];
}
function letter(g,color){
  const note=group(g,'回程火漆');note.rotation.x=-.524;
  box(note,milk,[[0,0,0],[1.231,.739,.131],.038]);
  for(const d of sides){
    rod(note,honey,[[d*.595,.337,.076],[0,-.041,.076],.022]);
    rod(note,honey,[[d*.576,-.338,.076],[d*.141,.051,.076],.016]);
  }
  drum(note,red,[[0,-.079,.118],.174,.178,.079,18,front]);
  star(note,brass,[[0,-.078,.163],.122,5]);
  for(let j=0;j<7;j++)box(note,j%2?color:red,[[(j-3)*.158,-.307,.081],[.061,.097,.011],0,[0,0,-.626]]);
  bake(note);
}
function cradle(g,index){
  const c=colors[index];
  const rim=[[-.897,.066],[-.618,-.252],[.64,-.252],[.889,.066],[.527,-.036],[-.527,-.036]];
  if(index===2)prism(g,c,[rim,.803,[0,-.197,-.358]]);
  else box(g,c,[[0,-.329,.014],[1.639,.221,.84],.081]);
  for(const d of sides){
    box(g,brass,[[d*.537,-.315,.023],[.089,.226,.854],.035]);
    rod(g,oak,[[d*.566,-.284,-.084],[d*.73,.166,-.186],.043]);
    if(index===1)prism(g,c,[[[0,0],[d*.268,.22],[0,.224]],.06,[d*.715,-.012,-.125]]);
    else star(g,index===4?red:brass,[[d*.737,.191,-.172],.126,index===3?6:4]);
  }
  bake(g);letter(g,c);
}
export function postRoad(root,id){
  const mail=group(root,'沿途来信');mail.userData.postRoad=true;mail.visible=false;
  let made=false;
  return ({s,seat,key,gifts})=>{
    mail.visible=Boolean(!key&&s.done&&gifts?.[id]);
    if(!mail.visible)return;
    if(!made){cradle(mail,chapter(id));made=true}
    mail.position.fromArray(mailSpot(id,seat));mail.rotation.y=id===4&&seat?Math.PI:0;
  };
}
