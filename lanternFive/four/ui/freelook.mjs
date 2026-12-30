import {el,flash} from '../../../lanternBox/ui/ink.mjs';
import {popup} from '../../ui/paper.mjs';

const sensitivity=.51;
function available(){
  const game=el('game').classList;
  return game.contains('firstPerson')&&!game.contains('paired')&&!game.contains('entering')&&!game.contains('atPlay')&&!game.contains('examining')&&
    el('chat').hidden&&!popup().open&&!document.hidden&&(el('puzzle').hidden||game.contains('clearLens'));
}
export function mouseLook({run,rig}){
  const canvas=el('world'),button=el('mouseLook');
  const locked=()=>document.pointerLockElement===canvas;
  const exit=()=>{if(locked())document.exitPointerLock()};
  function denied(){flash('未开启鼠标跟随，仍可拖动转头。')}
  button.hidden=!canvas.requestPointerLock;
  rig.mouseLook=async()=>{
    if(locked())return exit();
    if(!available()||!canvas.requestPointerLock)return;
    try{await canvas.requestPointerLock()}catch{denied()}
  };
  document.addEventListener('pointerlockchange',()=>{
    el('game').classList.toggle('following',locked());
    button.setAttribute('aria-pressed',String(locked()));
  });
  document.addEventListener('mousemove',e=>{
    if(locked()&&available())rig.drag(e.movementX*sensitivity,e.movementY*sensitivity);
  });
  // 锁定时的绝对坐标仍是开启按钮的位置。只允许瞄准中心选取，防止同时触发旧画布拾取。
  canvas.addEventListener('pointerdown',e=>{
    if(!locked())return;
    e.stopImmediatePropagation();e.preventDefault();
    if(!available())return exit();
    if(e.button===0)run('interact');
    if(e.button===2)run('handheld');
  },true);
  canvas.addEventListener('contextmenu',e=>{if(locked())e.preventDefault()});
  window.addEventListener('keydown',e=>{
    if(!locked()||e.key!=='Escape')return;
    e.stopImmediatePropagation();exit();
  },true);
  window.addEventListener('blur',exit);
  return ()=>{if(locked()&&!available())exit()};
}
