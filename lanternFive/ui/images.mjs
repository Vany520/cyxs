import {el} from '../../lanternBox/ui/ink.mjs';
import {roles} from '../core/session.mjs';

export const plates=JSON.parse(el('plates').textContent);
export function portrait(seat){
  return `<img alt="${roles[seat]}" data-seat="${seat}" src="${PORTRAITS[seat]}">`;
}
