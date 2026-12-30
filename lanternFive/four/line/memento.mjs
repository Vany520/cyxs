const ink='#142d42',red='#dc4b39',gold='#ffc751',white='#fff1be',blue='#72d5d8',leaf='#37ab8e';
const draw=(d,c=white)=>`<path d="${d}" fill="${c}"/>`;
const pen=(d,c=gold,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const dot=([x,y],r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const put=(transform,art)=>`<g transform="${transform}">${art}</g>`;
const star=(x,y)=>put(`translate(${x} ${y})`,draw('M0 -11Q1 -2 9 0Q1 2 0 11Q-1 1 -9 0Q-1 -2 0 -11',gold));
const hands={
  rock:'M0 4H29Q37 -7 54 -6H65Q78 -4 73 6Q82 14 75 22Q80 33 68 35L43 37L25 30H0Z',
  paper:'M0 4H29L53 -17Q62 -22 60 -11L49 1L84 -6Q92 -4 86 3L64 10L92 8Q103 13 93 18L66 20L90 25Q96 33 85 34L61 30L74 39Q78 47 68 46L31 32H0Z',
  scissors:'M0 4H29L81 -20Q94 -22 88 -11L59 8L88 6Q101 11 92 18L66 23Q73 35 58 35L32 31H0Z'
};
function windowGame(g,seat){
  const arms=g.hands.map((h,i)=>h?put(`translate(${i?286:34} 67) scale(${i?-1:1} 1)`,draw(g.result?hands[h]:hands.rock,ink)):'');
  const frame=`<rect x="16" y="8" width="288" height="148" rx="21" fill="${red}"/>
    <rect x="34" y="23" width="252" height="98" rx="10" fill="${gold}" stroke="${ink}" stroke-width="4"/>`;
  const rail=pen('M16 137H304',white,5)+pen('M160 23V121',ink,6)+star(160,136);
  const line=g.result||(g.hands.some(Boolean)?'车窗里伸出一只手，另一个人还在想。':'末班车经过隧道。下一盏路灯下，咱俩一起出。');
  const ready=g.hands[seat]&&!g.result;
  return [frame+arms.join('')+rail,line,ready?[]:[['rock','石头'],['scissors','剪刀'],['paper','布']]];
}
function lilies({a,b},seat){
  const both=a&&a===b;
  const lights=[a,b].map((n,i)=>{
    const y=110-n*21,glass=draw('M-17 -33Q-33 0 0 0Q33 0 17 -33Z',n?gold:blue);
    const wires=pen('M-18 -33H18M-6 -34Q0 -51 6 -34M-21 -14H21',ink);
    const pad=draw('M-44 0Q-23 22 0 9Q23 22 44 0L0 3Z',leaf);
    return put(`translate(${i?226:94} ${y})`,pad+glass+wires+pen('M-48 16H48M-27 23H26',blue));
  });
  const line=both?'两朵灯并肩漂走。池底浮起两片牵手的叶子。':`左灯 ${a} 格，右灯 ${b} 格。水面还有一点斜。`;
  return [lights.join('')+(both?star(160,52)+star(145,84):''),line,[seat?['book','升右灯']:['roll','升左灯']]];
}
function flags({a,b},seat){
  const poles=pen('M60 133V34M260 133V34',white,5)+pen('M32 138H288',blue);
  const flag=(x,dir,tint)=>put(`translate(${x} 37) scale(${dir} 1)`,draw('M0 0L74 22L0 42Z',tint)+dot([15,21],7,white));
  const gusts=Array.from({length:a},(_,i)=>pen(`M86 ${91+13*i}h144q13 0 8 -9`,white)).join('');
  const line=a&&b?'两面风印迎面相认。最后那一拍，留给了咱们。':'有一面小旗背着风。';
  return [poles+flag(60,1,red)+flag(260,b?-1:.66,blue)+gusts+(a&&b?star(160,58):''),line,
    [seat?['heel','调转东旗']:['toe','吹一道风']]];
}
function stage(g,seat){
  const cloth=draw('M0 0H320V159L276 133L285 82Q226 88 160 31Q98 88 35 82L44 133L0 159Z','#b63234');
  const bell=draw('M107 109Q122 106 124 69A36 36 0 0 1 196 69Q198 106 213 109Z',gold);
  const damper=draw('M138 102L154 97L171 102L181 98L190 121L169 117L143 122Z');
  const sound=g.rang?pen('M105 55L89 41M99 77H76M215 55L231 41M221 77H244'):'';
  const prop=put(`rotate(${g.rang?-15:0} 160 31)`,bell+dot([160,112],9,red)+(g.stuffed?damper:'')+star(160,73));
  const line=g.stuffed?'纸团裹住了铃舌，台上静悄悄。':g.rang?'叮。两道影子一起鞠了躬。':`开场铃夹在手账的第 ${g.page} 页。`;
  return [cloth+pen('M160 0V39')+prop+sound,line,[seat?['paper',g.stuffed?'抽出纸团':'塞进纸团']:['ring','敲开场铃']]];
}
function van({a,b},seat){
  const rail=pen('M14 125H306M34 136H286',white)+star(279,42);
  const tyres=[-30,30].map(x=>dot([x,38],14,ink)+dot([x,38],7,gold)).join('');
  const body=draw('M-54 37V-17H13V-6H37L54 19V37Z',red)+draw('M-56 -22H15V-15H-56ZM19 0H34L44 16H19Z');
  const key=put(`rotate(${a*40} -18 -35)`,pen('M-18 -35C-53 -66 -53 -4 -18 -35C17 -66 17 -4 -18 -35',gold,5));
  const x=68+(b?a*60:0),post=draw('M-42 -1H-5V20H-42Z')+pen('M-42 -1L-23 11L-5 -1',red,2);
  const car=put(`translate(${x} 71)`,pen('M-18 -19V-35')+key+body+tyres+post);
  const line=b&&a?`邮车滑过 ${a} 条街，车尾掉下两颗星。`:`钥匙转了 ${a} 圈。车厢里夹着一封信。`;
  return [rail+car+(a&&b?star(31,66)+star(61,81):''),line,[seat?['invert',b?'收回邮车':'放开车闸']:['sand','拧一圈']]];
}
const toys=[windowGame,lilies,flags,stage,van];
export const memento=(g,seat)=>toys[g.id-1](g,seat);
