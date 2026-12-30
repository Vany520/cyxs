// 每封长信上沿各有一张套色风景邮票。邮票上的两条线只在最后的渡口相遇。
const pine='#144b4a',gold='#f5bd54',ivory='#fff4d3',red='#b53828',jade='#76b9a3',dusk='#865777';
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const slab=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const stroke=(d,c=ivory,width=2)=>`<path d="${d}" stroke="${c}" stroke-width="${width}" fill="none"/>`;
const shift=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
const roof=(x,y,c)=>shift(x,y,slab('M-18 2V-20L0 -32 18 -20V2Z',c)+slab('M-23 -18L0 -36 23 -18H15L0 -28 -15 -18Z',red)+
  stroke('M-8 -14V-6M0 -14V-6M8 -14V-6',gold,4));
function skyline(c){
  return Array.from({length:10},(_,i)=>roof(i*37,81+(i*19)%23,i%3?c:pine)).join('');
}
function lamp(){
  const cage=slab('M-23 22L-28 -27H28L23 22Z',gold)+stroke('M-14 -26V21M14 -26V21',pine,3);
  const caps=slab('M-33 -25L-22 -36H22L33 -25ZM-29 21H29L33 31H-33Z',red);
  return slab('M0 0H324V108H0Z',pine)+dot(253,27,17,ivory)+skyline('#286965')+
    stroke('M0 17Q74 38 151 5M164 6Q205 43 324 13',ivory)+
    shift(156,56,stroke('M-15 -34Q0 -65 15 -34',gold,5)+cage+caps+slab('M0 -18L6 -5 20 0 6 4 0 16 -7 4 -20 0 -7 -5Z',ivory))+
    stroke('M39 17V28M33 23H45M265 52V64M259 58H271',gold,3);
}
function garden(){
  const rain=Array.from({length:30},(_,i)=>stroke(`M${i*11} ${(i*37)%66}l-4 11`,ivory,1.6)).join('');
  const roof=slab('M54 57C62 2 186 2 194 57Q176 44 159 57Q124 44 89 57Q71 44 54 57',red);
  const panels=slab('M89 57Q93 18 124 16Q154 20 159 57Q124 44 89 57',gold);
  return slab('M0 0H324V108H0Z',jade)+rain+slab('M0 77Q80 55 186 75T324 69V108H0Z',pine)+
    stroke('M124 12V72q0 20 -15 12',ivory,4)+roof+panels+
    slab('M184 69L222 76 266 62 243 87H204Z',ivory)+slab('M198 72L220 50 239 71 222 76Z',gold)+
    stroke('M28 84H81M90 96H158M175 91H219M237 94H290',jade,2);
}
function boat(x,y){
  const body=slab('M-48 -17H49L34 0H-33Z',red)+slab('M-29 -39H30V-17H-29Z',ivory);
  return shift(x,y,slab('M-23 -53H-10V-39H-23Z',pine)+body+stroke('M-21 -29h4m10 0h4m10 0h4m10 0h2',pine,6)+
    stroke('M-41 -13H42',gold,3)+stroke('M-33 -40H33',red,4));
}
function tide(){
  return slab('M0 0H324V108H0Z','#77b9cd')+dot(246,38,23,gold)+slab('M0 47L53 36 141 59H0Z',jade)+
    slab('M0 49Q70 61 154 54T324 56V108H0Z',pine)+boat(134,73)+
    stroke('M8 72H68M27 87H103M122 78H181M203 65H270M243 80H310',ivory,2)+
    stroke('M55 17Q73 9 81 22C87 10 99 13 107 15',ivory,5)+
    stroke('M25 83Q118 61 186 88T300 57',gold,2);
}
function wheel(){
  const spokes=Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5,x=211+42*Math.cos(a),y=50+42*Math.sin(a);
    return stroke(`M211 50L${x} ${y}`,ivory,1.6)+dot(x,y+3,6,i%2?red:pine);
  });
  return slab('M0 0H324V108H0Z','#ed9663')+dot(76,42,23,gold)+skyline(dusk)+
    stroke('M0 108L211 50L324 91',red,3)+stroke('M182 106L211 49 236 107',pine,7)+
    `<circle cx="211" cy="50" r="42" stroke="${ivory}" stroke-width="4" fill="none"/>`+spokes.join('')+dot(211,50,10,gold)+dot(211,50,4,pine);
}
function sunrise(){
  return slab('M0 0H324V108H0Z','#ffcb77')+dot(178,55,40,ivory)+skyline('#cc7350')+
    slab('M0 66H324V108H0Z',jade)+boat(222,94)+slab('M0 83H125V92H0Z',pine)+
    stroke('M9 106V91M46 106V91M83 106V91M115 106V91',pine,6)+
    stroke('M13 78Q103 53 160 84L178 88M213 88H178',red,2)+
    stroke('M90 70Q145 53 169 82L178 88',ivory,2)+dot(178,88,4,gold)+
    stroke('M71 27L81 33 93 26M99 15L108 19 115 13',pine,2);
}
export function stamp(index){
  const label=['星纹港灯','伞下纸船','邮船返航','轮上的双绳','清晨渡口'][index];
  return `<svg class="woodcut" viewBox="0 0 324 108" role="img" aria-label="${label}" stroke-linecap="round" stroke-linejoin="round">
    ${[lamp,garden,tide,wheel,sunrise][index]()}<rect x="3" y="3" width="318" height="102" stroke="${ivory}" stroke-dasharray="3 4" fill="none"/></svg>`;
}
