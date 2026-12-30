import {icon} from '../../../lanternBox/ui/ink.mjs';
import {toy as prior} from '../../ui/toys.mjs';
import {group,show} from '../../ui/paper.mjs';
import {portrait} from '../../ui/images.mjs';
import {roles} from '../core/session.mjs';
import {names} from './gifts.mjs';
import {memento} from './memento.mjs';

export function toy(session,id){
  if(id>5)return prior(session,id);
  const {world,seat}=session,g=world.gifts[id];
  if(!g)return;
  const [art,line,options]=memento(g,seat);
  const buttons=options.map(([key,text])=>`<button class="choice" data-act="toy" data-option="${key}">${text}</button>`);
  const alt=world.online?`${icon('hand')}招手`:`${icon('repeat-2')}换为${roles[1-seat]}`;
  show(names[id],`<section class="toy" data-id="${id}" data-count="${g.turns.join(',')}">
    <svg viewBox="0 0 320 164" role="img" aria-label="${names[id]}" stroke-linecap="round" stroke-linejoin="round">
    <g class="respond">${art}</g></svg><div><p aria-live="polite">${line}</p>${buttons.length?group(...buttons):''}
    <div class="rail"><button data-act="journal">${icon('book-open')}手账</button>
    <div class="row who">${portrait(seat)}${roles[seat]}</div><button data-act="swap">${alt}</button></div></div></section>`,'toy');
}
