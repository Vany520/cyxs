import {collection,controls} from '../core/souvenirs.mjs';

const ink='#143e48',gold='#ffce60',green='#5cc5a1',red='#dd6744',milk='#fff1ce',blue='#82dbeb';
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const oval=([x,y,a,b],c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const dot=([x,y],r,c)=>oval([x,y,r,r],c);
const line=(d,c=milk,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const shape=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const tile=([x,y,w,h],c,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const group=(t,s)=>`<g transform="${t}">${s}</g>`;
const turn=([a,x,y],s)=>group(`rotate(${a} ${x} ${y})`,s);
const flash=(x,y)=>group(`translate(${x} ${y})`,shape('M0 -9L2 -2L8 0L2 2L0 9L-2 2L-8 0L-2 -2Z',gold));
function cloud(x,y){
  return oval([x,y,35,14],milk)+dot([x-10,y-9],14,milk)+dot([x+9,y-12],19,milk);
}
function face(x,y,c=ink){
  return dot([x,y],17,c)+dot([x-6,y-2],2,milk)+dot([x+6,y-2],2,milk)+line(`M${x-5} ${y+5}q5 5 10 0`,milk,2);
}
function flower(x,y,c){
  return many(7,i=>turn([i*360/7,x,y],oval([x,y-16,8,16],c)))+dot([x,y],9,gold);
}
function books({a,b}){
  const stack=many(3,i=>{
    const x=163+29*i;
    return turn([i<b?0:13,x,119],tile([x,42-i*6,25,78+i*6],[green,red,milk][i])+tile([x+4,52,17,5],gold));
  });
  const truck=tile([0,0,63,13],gold)+tile([49,-47,14,55],red)+dot([14,17],9,ink)+dot([50,17],9,ink);
  return line('M39 136H282',gold)+stack+group(`translate(${46+a*18} 110)`,truck);
}
function steps({a,b}){
  const tracks=many(a+(b?1:0),i=>{
    const big=i===a;
    const paw=oval([0,0,12,16],big?red:ink)+many(3,j=>dot([(j-1)*10,-19+Math.abs(j-1)*3],4,big?red:ink));
    return group(`translate(${75+i*52} ${i%2?102:79}) rotate(${i%2?34:12}) scale(${big?1.33:.82})`,paw);
  });
  return tile([40,25,240,116],milk)+line('M55 42H264M55 126H264',gold)+tracks;
}
function hourglass({a,b}){
  const glass=shape('M109 33H211Q206 66 168 82Q204 102 211 131H109Q118 101 152 82Q115 65 109 33',blue);
  const pile=shape(`M116 129L160 ${119-a*9}L204 129Z`,gold)+shape(`M130 ${56-a*4}H190L160 78Z`,milk);
  const grains=many(4,i=>dot([158+i%2*4,78+i*5],2,gold));
  return turn([b*180,160,82],glass+pile+grains+tile([94,22,132,11],red)+tile([94,131,132,11],red));
}
function type({a,b}){
  const print=shape('M-24 14V-5A24 24 0 0 1 24 -5V14H14V-5A14 14 0 0 0-14 -5V14Z',red);
  return tile([62,25,196,113],milk)+tile([126,17,68,24],gold)+
    group(`translate(${108+a*15} 87) rotate(${a*90-90})`,print)+
    group(`translate(${210-b*15} 89) rotate(${90-b*90})`,line('M-28 14H28M0 -15V14',ink,10));
}
function calendar({a,b}){
  const fan=many(4,i=>turn([i*90,108,76],shape('M108 76L84 23L108 32Z',i%2?milk:red)));
  const page=tile([177,39,91,85],milk)+tile([177,39,91,20],red)+many(12,i=>dot([193+(i%4)*19,72+Math.floor(i/4)*18],4,(i===a+4*b)?red:ink));
  return line('M108 72V135',gold,7)+turn([27+a*60-b*79,108,76],fan)+dot([108,76],9,gold)+page;
}
function paperLight({a,b}){
  return tile([95,19,130,124],red,19)+tile([104,32,112,98],a?gold:milk)+
    line('M160 32V130M104 81H215',red,6)+(b?face(184,104):'')+
    many(a,i=>line(`M${85-i*11} 54q-19 18 0 44`,gold))+(b?line('M238 54q21 18 0 44',milk):'');
}
function weather({a,b}){
  const sky=[blue,'#68bcca','#a58cb9','#f5a36f'][a];
  const disc=dot([160,82],65,gold)+dot([160,82],58,sky)+dot([143,64],24,milk);
  const reveal=b?face(147+b*8,101):'';
  return disc+(a===1?cloud(174,83):a===2?many(5,i=>line(`M${127+i*16} 82l-5 15`,milk)):flash(183,66))+reveal;
}
function screen({a,b}){
  return many(3,i=>{
    const x=52+i*73,y=i%2?23:36;
    const art=tile([x,y,70,100],gold)+tile([x+5,y+5,60,88],i<a?ink:'#aa473d')+flash(x+23,57);
    return art+(b===i+1?face(x+36,94,green):'');
  });
}
function dew({a,b}){
  const bubble=dot([160,80],61,blue)+oval([130,51,12,8],milk)+face(137,91)+(b?face(179,82,red):'');
  return oval([160,136,87,11],green)+turn([a*18+(b?180:0),160,80],bubble);
}
function boat({a,b}){
  const ship=shape('M86 83Q157 124 230 67Q217 132 130 119Z',green)+line('M116 101Q152 110 202 91',ink);
  const ripples=many(3,i=>line(`M${58+i*42} ${116+i*11}h105`,blue));
  return ripples+turn([a*6-7,160,101],ship+(b?flower(179,70,milk):''));
}
function twins({a,b}){
  const d=34-9*Math.min(a,b);
  const pair=flower(160-d,72,red)+flower(160+d,72,milk);
  return line(`M160 135L${160-d} 72M160 135L${160+d} 72`,green,6)+turn([(a-b)*17,160,72],pair);
}
function pouch({a,b}){
  return tile([76,41,168,96],gold,27)+tile([91,52,138,69],blue,17)+cloud(123+a*14,77)+
    shape('M75 76Q163 111 245 76V121Q160 166 75 121Z',red)+(b?dot([216,103],13,milk)+dot([216,103],4,red):'');
}
function fog({a,b}){
  const strokes=line(`M117 85Q132 ${29+a*6} 160 88`,milk,6)+(b?line(`M160 88Q186 ${28+b*7} 203 85`,milk,6):'');
  return tile([78,18,164,125],gold,43)+tile([88,28,144,105],blue,36)+strokes+(b?line('M139 102Q160 126 181 102',ink,4):'');
}
function sail({a,b}){
  const tip=126+a*14-(b?45:0);
  return line('M117 22V137M75 137H235',gold,6)+shape(`M122 26Q${tip+55} 42 ${tip+34} 106L122 123Z`,milk)+
    shape(`M122 72L${tip+24} 86L122 103Z`,red)+many(b?1:3,i=>line(`M40 ${53+i*19}h55`,blue));
}
function cup({a,b}){
  const contents=oval([160,65,51,12],blue)+tile([110,61,100,55],red,22)+oval([160,61,50,10],milk);
  return oval([160,130,98,12],blue)+group(`translate(0 ${a*4})`,contents+(b?flower(164,45,gold):''));
}
function buoy({a,b}){
  const y=72+18*a;
  return shape('M125 128L144 27H177L201 128Z',red)+line('M141 52H181M136 74H186',milk,7)+dot([160,26],11,gold)+
    shape(`M41 ${y}q20 -12 40 0t40 0t40 0t40 0t40 0t39 0V143H41Z`,blue)+(b?line('M55 103Q108 91 128 66Q149 55 190 65L259 85',red,6):'');
}
function crab({a,b}){
  const claw=d=>turn([(b?12:38)*d,0,0],oval([0,-12,7,17],red));
  const pair=many(2,i=>group(`translate(${i?51:-51} -10)`,claw(1)+claw(-1)+dot([0,0],10,red)));
  return turn([6,160,80],tile([58,50,204,79],milk)+line('M91 68H228M90 81H185',gold))+
    group(`translate(${98+a*39} ${b?100:74})`,pair+oval([0,0,46,28],red)+dot([-13,-10],6,ink)+dot([13,-10],6,ink));
}
function flask({a,b}){
  const glass=shape('M138 25H182V56Q246 97 198 137H122Q74 97 138 56Z',blue)+tile([130,24,60,12],milk);
  return glass+turn([a*68,160,97],line('M159 107c24 1 18 -33 -6 -22c-25 9 -4 46 21 31',ink,5))+
    (b?tile([144,15,32,16],gold):line('M183 14h61q19 1 8 13',milk));
}
function pool({a,b}){
  const r=39+a*17;
  return oval([160,90,126,54],gold)+oval([160,87,r,22+a*6],b?blue:'#cf8956')+
    (b?line('M166 88Q226 78 278 97',blue,15)+flash(133,79):'')+flash(209,119)+cloud(113,39);
}
function fort({a,b}){
  const y=104-a*20;
  return tile([93,118,134,17],milk)+many(a+1,i=>tile([108+i*6,100-i*20,104-12*i,20],i%2?milk:gold,2))+
    tile([145,102,30,32],ink,12)+(b?line(`M160 ${y-33}V${y}`,milk,4)+shape(`M160 ${y-34}l32 9 -32 9Z`,red):'');
}
function feather({a,b}){
  const sheet=many(4,i=>turn([(i-a)*8,160,131],tile([100,38,120,92],i<a?gold:milk)+line('M121 58H199M121 72H183',red)));
  return sheet+group(`translate(${b?159:246} ${b?56:76}) rotate(${b?23:8})`,oval([0,0,13,38],green)+line('M0 -24V51',ink));
}
function reel({a,b}){
  const turns=many(3,i=>dot([160,79],43-i*9,milk)+dot([160,79],39-i*9,red));
  return dot([160,79],61,gold)+turn([a*76,160,79],turns+dot([196,48],7,ink))+tile([245,87,16,52],red)+
    line(`M159 122Q214 ${150-a*9} ${b?253:216} 101`,milk,5)+(b?oval([253,99,20,6],gold):'');
}
function sixLights({a,b}){
  const lights=many(6,i=>dot([60+i*40,35],8,i<a+b?gold:ink));
  const hull=shape('M83 87H238L218 121H108Z',red)+tile([107,96,106,6],milk);
  return lights+line('M47 131H270',blue,5)+turn([(b-a)*5,160,99],hull+
    turn([a*14,116,90],line('M83 126L143 62',gold,8))+turn([-b*14,204,90],line('M237 126L177 62',gold,8)));
}
function shell({a,b}){
  return shape('M58 97Q59 44 112 44L174 30V129L111 111Z',gold)+oval([174,79,27,50],red)+oval([174,79,19,38],ink)+
    many(a,i=>line(`M${196+i*12} 59q18 20 0 39`,milk))+(b?line('M244 49c53 -32 51 55 14 63q-18 6 -8 -13l10 -19',blue,7):'');
}
function scale({a,b}){
  const stones=many(a,i=>dot([75+17*i,75],11,blue)),lamp=b?tile([211,53,30,29],red)+dot([226,66],10,gold):'';
  const arm=line('M55 84H264',gold,6)+tile([58,83,70,12],milk)+tile([193,83,70,12],milk);
  return shape('M120 139L160 75L200 139Z',green)+turn([b*10-a*5,160,84],arm+stones+lamp)+dot([160,84],11,red);
}
function ticket({a,b}){
  const stock=c=>tile([73,48,174,68],c,9)+tile([89,41,14,82],ink)+many(a,i=>starCut(126+45*i,82));
  const starCut=(x,y)=>group(`translate(${x} ${y}) scale(1.5)`,shape('M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z',ink));
  return turn([-16,160,82],stock(red))+turn([b?-9:15,160,82],stock(milk))+tile([62,61,22,42],gold);
}
function carousel({a,b}){
  const horse=(x,y,c)=>line(`M${x} 53V128`,gold,4)+oval([x,y,24,11],c)+oval([x+17,y-11,13,10],c)+
    line(`M${x-15} ${y+5}l-5 12m31 -12l8 11`,c,5)+dot([x+18,y-13],2,ink);
  return oval([160,131,106,11],red)+shape('M51 52L160 14L269 52Z',gold)+shape('M116 52L160 14L210 52Z',red)+
    tile([53,51,214,9],milk)+horse(93+14*a,84+b*7,milk)+horse(221-13*a,108-b*7,blue);
}
function floss({a,b}){
  return line('M160 73V142',gold,8)+dot([160,68],25,milk)+many(a,i=>dot([118+i*41,i===1?51:74],32,milk))+
    (b?line('M123 61Q137 100 165 67T196 82',red,8):'');
}
function lens({a,b}){
  const r=31+a*10;
  return line('M172 89L229 139',gold,12)+dot([151,75],r+6,milk)+dot([151,75],r,blue)+oval([139,57,11,6],milk)+
    (b?many(3,i=>turn([i*44,151,75],line('M151 17V129',i===1?red:gold))):'');
}
function wing({a,b}){
  const y=47+a*14;
  const paper=many(2,i=>turn([(i?1:-1)*(b?0:-41),160,y],shape(`M160 ${y}l${i?85:-85} -27l${i?-28:28} 41Z`,i?milk:blue)));
  return many(6,i=>oval([160,133-i*(133-y)/6,19,6],gold))+paper+dot([160,y],11,red);
}
function date({a,b}){
  return tile([69,28,179,107],milk)+line('M70 30L160 93L245 30',gold,4)+
    group(`translate(${b?0:39} ${b?0:-21})`,dot([163,85],39,red)+dot([163,85],32,milk)+many(a+1,i=>dot([140+i*14,85],5,red)));
}
function plane({a,b}){
  const x=b?225-41*a:84+44*a;
  const craft=shape('M-42 -33L52 -5L-26 28L-18 4Z',milk)+shape('M-18 4L52 -5L-33 12Z',gold);
  return line('M51 118C303 132 287 15 152 41Q89 56 99 92',green)+group(`translate(${x} ${b?63:99}) scale(${b?-1:1} 1)`,craft);
}
function crane({a,b}){
  const rig=line('M64 65H256M83 65V97M236 65V97',gold,5)+tile([60,89,46,23],red)+tile([213,89,46,23],b?milk:blue);
  return tile([151,38,18,99],green)+turn([a*8-11,160,65],rig+(b?line('M213 95Q235 140 259 95',gold,5):''))+dot([160,65],14,gold);
}
function parade({a,b}){
  const berry=dot([0,0],34,red)+many(6,i=>dot([i%3*15-15,Math.floor(i/3)*16-5],3,milk));
  const crown=shape('M-30 -20L-32 -43L-14 -32L0 -49L15 -32L33 -44L32 -20Z',green);
  return line('M44 139H275',gold)+group(`translate(${102+a*38} 73)`,berry+group(`translate(0 ${-b*13})`,crown)+
    tile([-58,24,116,21],gold)+dot([-39,52],13,ink)+dot([39,52],13,ink));
}
function ferris({a,b}){
  const cabins=many(8,i=>turn([i*45+a*31,160,81],line('M160 81V28',milk,2)+dot([160,28],10,i%2?red:blue)));
  return tile([71,13,178,138],gold,18)+tile([79,19,162,125],ink,18)+cabins+dot([160,81],13,gold)+
    (b?face(160,109):tile([81,104,158,40],red));
}
function hanger({a,b}){
  const width=57+19*a;
  const hook=line(`M143 34a17 17 0 1 1 17 17V55L${160-width} 94H${160+width}L160 55`,gold,7);
  return hook+(b?tile([119,85,79,54],milk)+line('M127 88V135M190 88V135',red):'');
}
function sleeve({a,b}){
  const f=43-a*7;
  return shape(`M67 49Q152 ${f} 247 61V111Q153 ${165-f} 67 117Z`,milk)+tile([56,48,27,72],blue)+
    dot([b?224:101+44*a,85],13,red)+(b?tile([229,63,32,45],gold,14):line('M249 76H281M252 91H272',blue));
}
function pins({a,b}){
  const clip=c=>tile([-14,-47,28,99],c,7)+tile([-4,12,8,40],ink)+dot([0,-3],11,gold)+dot([0,-3],5,ink);
  return line('M39 105H278',milk,6)+group(`translate(${68+a*28} 71) rotate(-14)`,clip(red))+
    group(`translate(${b?182:239} 77) rotate(${b?18:2})`,clip(blue));
}
function picture({a,b}){
  return tile([66,19,188,126],milk)+tile([75,27,170,93],blue)+dot([105+a*31,53],16,gold)+
    shape(`M75 107L${128+a*23} 71L245 105V120H75Z`,red)+(b?cloud(149,70):'');
}
function yarn({a,b}){
  const loops=many(4,i=>turn([i*45,122,78],line('M92 45Q165 78 92 113',milk,4)));
  const bow=line('M219 108C139 34 257 46 219 108C289 37 297 124 219 108',gold,6);
  return dot([122,78],56,red)+turn([31*a,122,78],loops)+line(`M116 131Q${170+a*8} 137 219 108L250 130`,gold,5)+(b?bow:'');
}
function fin({a,b}){
  const h=46-a*6;
  const tail=shape('M101 90L52 51L64 89L53 132Z',blue);
  const top=shape(`M124 72L${b?139:102} ${b?16:49}L185 68Z`,blue);
  return tail+top+oval([168,91,88,h],blue)+oval([178,91+h*.65,61,h*.43],milk)+dot([213,81],6,ink)+line('M225 94q9 6 18 0',ink);
}
function tent({a,b}){
  const y=79-a*19;
  return shape(`M52 130L140 ${y}L209 ${y}L274 130Z`,blue)+shape(`M52 130L140 ${y}L219 130Z`,milk)+
    shape(`M97 130L140 ${y+21}L181 130Z`,b?ink:red)+(b?tile([116,y+15,49,9],red):'')+line('M35 134H283',gold,5);
}
function basket({a,b}){
  const y=107-14*a;
  return line(`M78 131V47Q76 18 108 27H195V${y}`,milk,5)+dot([106,41],21,gold)+dot([106,41],8,ink)+
    group(`translate(195 ${y})`,line('M-43 2L0 -28L43 2',gold,4)+(b?flower(0,-8,red):'')+
    shape('M-49 0H49L32 34H-32Z',gold)+line('M-36 12H36M-32 22H32',red));
}
function sundial({a,b}){
  const sun=turn([a*42-67,160,124],dot([160,32],17,gold));
  return oval([160,113,108,29],milk)+many(9,i=>dot([80+i*20,107+Math.abs(i-4)*3],4,red))+sun+
    (b?line(`M160 118L${223-41*a} 100`,ink,6)+shape('M148 120L160 54L165 120Z',red):'');
}
function caseLight({a,b}){
  const window=dot([0,0],31,ink)+dot([0,0],26,gold)+dot([0,0],19,ink);
  const pockets=tile([-73,-12,146,44],gold,12)+tile([-49,-41,98,82],blue,8);
  return line('M48 132L238 117L285 136',gold,9)+group(`translate(${97+39*a} ${80-3*a})`,pockets+window+
    tile([-33,-33-12*b,66,b?10:66],red,6)+dot([57,5],7,milk)+dot([-57,5],7,milk));
}
const art={2:books,3:steps,5:hourglass,6:type,7:calendar,8:paperLight,9:weather,10:screen,11:dew,13:boat,14:twins,15:pouch,17:fog,18:sail,19:cup,
  21:buoy,22:crab,23:flask,24:pool,25:fort,26:feather,27:reel,28:sixLights,29:shell,30:scale,
  31:ticket,32:carousel,33:floss,34:lens,35:wing,36:date,37:plane,38:crane,39:parade,40:ferris,
  41:hanger,42:sleeve,43:pins,44:picture,45:yarn,46:fin,47:tent,48:basket,49:sundial,50:caseLight};
export function trinket(g,seat){
  const entry=collection[g.id],paired=g.a&&g.b;
  const line=paired?entry[6]:g.a||g.b?`${entry[g.last?4:2]}。${entry[5]}`:entry[5];
  const figure=art[g.id](g)+(paired?flash(42,40)+flash(277,112):'');
  return [`<g class="respond">${figure}</g>`,line,[controls(g.id,seat)]];
}
