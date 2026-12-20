import QRCode from 'qrcode';
import {story,prologue,storyIntro,apart,echoOnly,canKnock} from './story.mjs';
import scenes from './art/catfolk/story-art.json';
import {roomChat} from './chat.js';
import {tossStage,tossLabel} from './toss.mjs';
import {varietyStage,varietyLabel} from './variety.mjs';
import {viewport,setupDisplay,screenOptions} from './display.js';
import {trialUi,puzzleScreen} from './expert-ui.js';
import {placeName} from './places.mjs';
import {createWorld} from './world.js';
import {guide,names,clamp,starsFor,create,count,current,canCount,canPaw,canDive} from './adventure.mjs';
import {levels,book,chapters,description,num,locks,routes} from './levels.mjs';
import {journey} from './journey-view.js';
import {practice} from './practice.js';
import {thumbControls} from './thumb.js';
import {createMotion,cameraControls} from './motion.js';
const offlineFile=location.protocol==='file:'||document.querySelector('meta[name="mobile-entry"]').content==='offline';
const solo=()=>session?.room==='practice';
import {atlasPage,record,selectedLevel,select,finishLevel,clock,marks} from './atlas.js';
let selected=selectedLevel();
const requestedLevel=Number(new URLSearchParams(location.search).get('level'));
if(Number.isInteger(requestedLevel)&&requestedLevel>=1&&requestedLevel<=levels.length)selected=requestedLevel;
import {request,live} from './phone-link.js';
const $=id=>document.getElementById(id),canvas=document.querySelector('body>canvas'),panel=$('panel'),home=$('home');
const advertised=document.querySelector('meta[name="mobile-entry"]').content;
const net=advertised.length>0, url=advertised||new URL('/',location.href).href, params=new URLSearchParams(location.search),invitation=params.get('room')||'';
const gameKey='loft-seat-v3',test=location.hash==='#test';
const trialDisplay=trialUi();
const sendSide=op=>link?.send(op,{round,version:state.trial.sideVersion});
const riddle=puzzleScreen(panel,(op,body)=>link?.send(op,body),()=>sendSide('backToTrail'));
const offer=document.createElement('aside');offer.id='questInvite';offer.hidden=true;document.querySelector('main').append(offer);
const mission=document.querySelector('main .goal');
function placeOffer(){if(!offer.hidden)offer.style.top=(mission.offsetTop+mission.offsetHeight+8)+'px'}
const offerLayout=new ResizeObserver(placeOffer);offerLayout.observe(mission);offerLayout.observe(document.querySelector('main'));offerLayout.observe(offer);
offer.onclick=e=>{if(e.target.dataset.side)sendSide(e.target.dataset.side)};
function updateOffer(){const h=state.trial,received=h.offer===1-role;offer.hidden=phase!=='play'||h.offer==null;
 if(offer.hidden||offer.dataset.status===String(received))return;
 placeOffer();offer.dataset.status=String(received);offer.innerHTML=received?'<button data-side="quest">一起解谜</button><button data-side="dismiss">稍后</button>':'<button data-side="dismiss">已邀请 · 取消</button>'
}
const suggestedView=params.get('view')==='3d';
const launchURL=()=>url+'?level='+selected+(suggestedView?'&view=3d':'');
const errors={badcode:'房间码应为六位数字。',missing:'没找到这个房间，请确认号码或让怡怡重新建房。',expired:'原房间已经结束，请重新建房。',left:'搭档已退出房间，可以重新组队。',replaced:'这份席位已在另一个页面恢复。',absent:'请等怡怡回到房间后再加入。',full:'两位搭档都到齐了，这个房间已满。',busy:'当前房间太多，请稍后再试。',rate:'操作太频繁，请稍后再试。',origin:'请在浏览器中打开完整的游戏地址。'};
home.addEventListener('click',e=>{const browse=e.target.closest('[data-browse]'),choose=e.target.closest('[data-choose]');if(browse)atlas(+browse.dataset.browse);if(choose){select(+choose.dataset.choose);selected=selectedLevel();lobby()}});
let session,link,state=create(),lastView=null,rendered=null,role=0,world,phase='home',viewKey='',transport='live',eventNo=0,round=0,modal='',busy=false,lastToast=0,lite=matchMedia('(prefers-reduced-motion: reduce)').matches,context,audio=true,lastFrame=0,time=0,joinedAt=0;
import {riverUI} from './river-ui.js';
const oars=riverUI({allowed:()=>allowed(),solo,state:()=>state,role:()=>role,tone,mark:dir=>link.send('fork',{dir,round}),stroke:id=>solo()?link.send('row',{id}):link.move(0,0,false,'row')});
const seatName=()=>names[role];
const title='<div class="kicker">成影相随　·　两声回家</div>';
const quick=()=>`<div class="featured">${[[38,'离别站台'],[39,'两列夜车'],[40,'借影寻路'],[48,'两声回响'],[50,'一起回家'],[24,'抓钩接人']].map(([n,label])=>`<button type="button" data-choose="${n}" aria-pressed="${selected===n}"><i>${num(n)}</i>${label}</button>`).join('')}</div>`;
const btn=(op,text,cl='')=>`<button type="button" class="${cl}" data-op="${op}">${text}</button>`;
const copy={start:'一个人建房，另一个人输入房间码。',local:'两部手机请连接同一个局域网',online:'两部手机打开同一游戏链接'};
const help=net?copy.local:copy.online;
function store(v){try{if(v)sessionStorage.setItem(gameKey,JSON.stringify(v));else sessionStorage.removeItem(gameKey)}catch{}}
function getSeat(){try{return JSON.parse(sessionStorage.getItem(gameKey))}catch{return null}}
function setText(el,t){if(el.textContent!==t)el.textContent=t}
function soundOn(){if(!audio||!window.AudioContext)return;try{context??=new AudioContext();if(context.state==='suspended')context.resume().catch(()=>{})}catch{audio=false}}
function tone(f,d=.16){if(!audio||context?.state!=='running')return;const o=context.createOscillator(),g=context.createGain(),t=context.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.052,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(context.destination);o.start(t);o.stop(t+d+.02)}
function toast(msg,ms=1450){clearTimeout(lastToast);$('toast').style.opacity=msg?1:0;$('toast').textContent=msg;lastToast=setTimeout(()=>$('toast').style.opacity=0,ms)}
function qr(text,description,cls=''){return `<div class="qr ${cls}"><canvas id="qr" role="img" aria-label="${text}"></canvas><div class="note">${description}</div></div>`}
function paintQR(value){const el=$('qr');if(!el)return;QRCode.toCanvas(el,value,{width:440,margin:3,errorCorrectionLevel:'M',color:{dark:'#18152eff',light:'#ffffffff'}}).catch(()=>{el.hidden=true})}
function atlas(n=selected){home.classList.add('atlas');home.innerHTML=atlasPage(n);home.scrollTop=0;viewKey='atlas'}
function display(id,html,compact=true){home.classList.remove('atlas');document.body.classList.add('waiting','phoneCampaign');home.hidden=false;viewKey=id;closeModal();home.innerHTML=`<div class="shell ${compact?'compact':''}"><div class="picture" role="img" aria-label="成影相随，修灯师怡怡和送信人月月在阁楼相聚"></div><div class="details">${html}</div></div>`;home.scrollTop=0}
function lobby(message=''){phase='home';riddle.clear();if(offlineFile){display('home',`${title}<h1>50 关 · 自由试跑</h1><div class="modeText">${placeName(selected)}　·　${book(selected).sky?'3D 双人跑酷':selected===13?'双人划船':'双人冒险'}　·　随时再试</div>${screenOptions()}${quick()}${btn('atlas',`第 ${num(selected)} 关　${book(selected).name}<span>选关 ›</span>`,'chooseLevel')}<p>${book(selected).story}</p>${btn('practice','开始试关','gold')}<p class="error">${message}</p><small>${selected===13?'点左右桨或按 A、D，两只手配合划船。':'轻触换人或按 Q，轮流操控两位猫人。'}</small><div class="practiceLinks">${selected===13?'':btn('rowNow','去划船','minor')}${btn('tune','操作设置','minor')}${btn('help','玩法','minor')}${btn('album','背景与故事','minor')}</div>`);return}display('home',`${title}<h1>灯港的两位搭档</h1><div class="modeText">${placeName(selected)}　·　${book(selected).sky?'3D 双人跑酷':selected===13?'双人划船':'双人冒险'}　·　随时再试</div><small class="progress">${record()}</small>${screenOptions()}${quick()}${btn('atlas',`第 ${num(selected)} 关　${book(selected).name}<span>选关 ›</span>`,'chooseLevel')}<p class="guideLine">${copy.start}</p>${btn('create','创建房间 <span>·　修灯师怡怡</span>','gold')}${btn('join','加入房间 <span>·　送信人月月</span>')}<p class="error">${message}</p>${qr(launchURL(),`<b>手机扫码进入</b>${net?'与电脑连接同一路由器<br>电脑保持开启':'把游戏分享给搭档'}`,'desktopQr')}<small>${help}　·　横屏更舒适</small><div class="practiceLinks">${btn('practice','单人试关','minor')}${btn('tune','操作设置','minor')}${btn('help','玩法','minor')}${btn('album','背景与故事','minor')}</div>`,false);paintQR(launchURL())}
function joinForm(code='',message=''){phase='home';display('join',`${title}<h1>月月来赴约</h1><p>输入怡怡的六位房间码</p><form class="codefield" id="entry"><input id="code" aria-label="六位房间码" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="000000" value="${/^\d{6}$/.test(code)?code:''}"><p class="error" id="reason">${message}</p><button class="gold" type="submit" id="enter">加入房间</button></form>${btn('home','回到大厅','minor')}`);$('entry').onsubmit=e=>{e.preventDefault();const room=$('code').value.trim();if(!/^\d{6}$/.test(room)){$('reason').textContent=errors.badcode;return}start('join',{room})};$('code').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'');if(!code)$('code').focus()}
function invitationUrl(){return url+'?room='+session.room}
function invite(){const u=invitationUrl();display('invite',`${title}<h1>怡怡，等月月来</h1><small>第 ${num(state.level)} 关　${book(state.level).name} · ${placeName(state.level)}</small><div class="roomcode" id="roomCode">${session.room}</div>${qr(u,`<b>月月扫码加入</b>也可以在大厅输入<br>上面的六位房间码`)}<span class="route" id="route">${u}</span><div class="invite">${btn('copy','复制邀请链接','gold')}${navigator.share?btn('share','发送邀请'):''}</div><small id="copyHint">${help}</small>${btn('exit','解散房间','minor')}`);paintQR(u)}
async function copyInvite(share){const u=invitationUrl();if(share&&navigator.share){try{await navigator.share({title:'成影相随 · 两声回家',text:`一起来闯关，房间码 ${session.room}`,url:u});return}catch(err){if(err.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(u);$('copyHint').textContent='已复制，把链接发给月月。'}catch{const sel=getSelection(),r=document.createRange();r.selectNodeContents($('route'));sel.removeAllRanges();sel.addRange(r);let ok=false;try{ok=document.execCommand('copy')}catch{}$('copyHint').textContent=ok?'已复制，把链接发给月月。':'长按上面的链接即可复制。'}}
function helpPanel(){pop('help','一起点亮阁楼',`<p>怡怡建房，月月扫码或输码加入。进入关卡就能行动。想解谜时打开暂停菜单，邀请搭档加入支线，随时能返回主线。</p><p>跳起来后再按一次跳跃，可以蹬空转向。普通跑跳时，二段跳后可以按「下砸」或 E 快速落地。第 7、15、28、39、46 关可以全角度转镜头，双击空白处回正，第一跳也能直接下砸。第 46 关按住第二跳能滑翔。</p><p>第 24 关先捡道具，两人进圈后由搭档按「投掷」或 E。携带道具的人上下调整落点，落地走到机关，等搭档站好再按情境键接回。单人投掷后自动换人。</p><p>第 13 关两人各划一桨。左桨快，船向右转。右桨快，船向左转。同时划会加速。单人试划时可用左右两键，或键盘 A 和 D。</p><p>踩空时会回到安全落脚点。桥上的红杆能把你弹起来。两人靠近时，试试互相碰爪。单人试关可以换人操作。</p><p>轻推摇杆慢走，推到底奔跑。长按跳得高，拇指从跳跃滑到冲刺可以接空中冲刺。空中绿圈表示预计能落地，红叉提示可能落空。</p><p>到达合跳点时，点「约跳」让两边一起倒数，看到「跳」各自起跳。右上角可切换 3D 视角。拖动场景转镜头，双击空白处回正。操作设置中可以交换左右手。</p><p>建房前可以选择任意一关。金色属于怡怡，蓝色属于月月。看上方的目标，各自完成动作。两人都到达星环才算过关。</p>${btn('close','知道了','gold')}`)}
function storyCard(n,full=false){
 const page=story[n];if(!page)return '';
 return `<section class="memoryCard">${page.art!==undefined?`<img alt="${page.title}" src="${scenes[page.art]}">`:''}<div><b>${full?num(n)+'　':''}${page.title}</b><p>${page.text}</p>${page.dialogue.map((line,i)=>`<p><strong>${names[i]}</strong>　${line}</p>`).join('')}</div></section>`
}
function album(n=1){
 const pages=Object.keys(story).map(Number),i=pages.indexOf(n);
 pop('album'+n,'两声回家',`<div class="folio"><details class="lampLore"><summary>灯港的故事 · 为什么会有两个时刻？</summary>${prologue.map(([h,t])=>`<h3>${h}</h3><p>${t}</p>`).join('')}</details><nav>${pages.map(k=>`<button data-memory="${k}" aria-pressed="${k===n}">${num(k)}</button>`).join('')}</nav>${storyCard(n,true)}<footer>${i?`<button data-memory="${pages[i-1]}">上一页</button>`:''}${btn('close','合上')}${i+1<pages.length?`<button class="gold" data-memory="${pages[i+1]}">下一页</button>`:''}</footer></div>`);panel.scrollTop=0
}
panel.addEventListener('click',e=>{const el=e.target.closest('[data-memory]');if(el)album(+el.dataset.memory)});
function closeModal(){if(panel.open)panel.close();panel.classList.remove('caseFile');modal=''}
function pop(id,t,html){if(modal===id)return;modal=id;panel.classList.remove('caseFile');panel.innerHTML=`<h2>${t}</h2>${html}`;if(!panel.open)panel.showModal();panel.scrollTop=0}
function exitDialog(){if(solo()){end();return}pop('exit','结束这次冒险？',`<p>退出后两人的房间和当前进度都会关闭。</p>${btn('stay','继续等待','gold')}${btn('quit','确定退出')}`)}
function muteToggle(){audio=!audio;$('mute').toggleAttribute('hidden',audio);if(audio){soundOn();tone(620)}toast(audio?'音效已开启':'音效已关闭',700)}
function end(message=''){chat.clear();oars.enable(false);if(displayPicker.open)displayPicker.close();if($('tuning').open)$('tuning').close();link?.stop();link=null;reset();session=null;store(null);state=create();round=eventNo=0;lastView=rendered=null;transport='live';lobby(errors[message]||message)}
async function start(op,credentials={}){if(busy)return;busy=true;soundOn();display('busy',`${title}<div class="spinning"></div><h1>${op==='create'?'点亮阁楼中':op==='join'?'寻找怡怡':'正在回到房间'}</h1><small>${help}</small>`);
 try{if(!world){try{world=createWorld(canvas,journey);world.renderer.setAnimationLoop(draw)}catch(e){console.error(e);lobby('需要支持 WebGL 2 的浏览器，请尝试系统浏览器并检查硬件加速。');return}}
  if(op==='practice'){role=0;session={room:'practice'};lastView=null;rendered=null;eventNo=round=0;world.reset();link=practice(selected,receive);link.begin();return}
  const result=await request({op,...credentials});role=result.id;session={key:result.key,room:result.room};store(session);lastView=null;rendered=null;round=0;eventNo=0;joinedAt=performance.now();world.reset();
  if(location.search)history.replaceState(null,'',location.pathname+location.hash);
  link=live(session,receive,notify,finish);link.visibility(document.hidden);receive(result.view);
 }catch(e){const msg=errors[e.message]||'没连上房间服务，请检查网络后重试。';if(op==='resume'&&errors[e.message])store(null);if(op==='join')joinForm(credentials.room,msg);else if(op==='resume'&&!errors[e.message])display('resume',`${title}<h1>暂时掉线了</h1><p>${msg}</p>${btn('resume','重连房间','gold')}${btn('forget','回到大厅','minor')}`);else lobby(msg)}finally{busy=false}}
function finish(reason){end(errors[reason]?reason:'expired')}
function notify(t){if(t===transport)return;transport=t;document.body.dataset.link=t==='lost'?'lost':t==='live'?'ok':'poor';if(t==='lost'&&phase!=='home'){chat.close();reset();pop('lost','网络不太稳定',`<p>正在尝试重连，暂时保留房间席位。</p>${btn('reconnect','重新连接','gold')}${btn('exit','退出房间')}`)}else if(t!=='lost'&&modal==='lost'){closeModal();viewKey=''}}
function events(ev,i){
 if(ev==='knock'){
  tone(552,.18);setTimeout(()=>tone(467,.22),320);
  toast(i===role?(solo()?'敲了两下 · 换人去另一边':'我在，听得见吗？'):`${names[i]}敲了两下。你的车灯亮了。`,1750);return
 }
 if(state.level===50&&ev==='open'&&state.stage===0){tone(830,.48);toast('站近一点，停一停。让我看看你。',2250);return}
 if(['flip','flower','thread','ascend','plunge'].includes(ev)){
  if(i===role||ev==='flower')tone(({flip:790,flower:1175,thread:1240,ascend:920,plunge:328})[ev],.17);
  if(!lite)world.dust.puff(state.cats[i],i,ev==='flower'?17:6);
  if(ev==='flower')toast(i===role?'已给搭档充能':state.level===28?'蹦床已充气！':'花开了，可以继续跳了',900);
  if(ev==='thread'&&i===role)toast('穿环成功！',720);
  return
 }
 if(ev==='exchange'){tone(940,.25);toast('位置互换，去另一头拿钥匙！');return}
 if(ev==='toss'){tone(740,.29);if(solo()&&role===i)swap();return}
 if(ev==='pull'){tone(955,.3);toast('拉紧绳索，一起登岸！',860);return}
 if(ev==='missToss'){toast('偏了一点，道具还在，再投一次');if(solo()&&role===i)swap();return}
 if(ev==='pinPage'){tone(780,.22);toast('书页已固定 · '+state.gate.seq+'/2',920);return}if(ev==='illuminate'){tone(520,.19);return}if(ev==='launchCat'){tone(705,.3);if(solo()&&role!==i)swap();return}if(ev==='catch'){tone(980,.32);if(!state.gate.fixed)toast('接住了！现在交换位置',1100);return}if(ev==='chime'){tone(1160,.42);if(solo()&&role===i)swap();return}if(ev==='aimAgain'){toast('靠近铃铛的方向，再弹一次');return}if(ev==='cushion'){tone(485,.11);return}if(ev==='forked'){toast(state.boat.fork<0?'进入荷花湾':'进入星鱼溪');return}if(ev==='prize'){tone(1108,.37);toast(state.boat.fork<0?'收到一盏荷花灯':'星鱼跳上船啦');return}if(ev==='duet'){tone(554,.2);tone(830,.25);return}if(ev==='lantern'){tone(1046,.36);toast('点亮第 '+(i+1)+' 道灯门',800);return}if(ev==='solved'){tone(990,.4);return}const p=state.cats[i];const gate=current(state);if(ev==='syncJump'){tone(760,.22);return}if(ev==='impact'){tone(830);return}if(ev==='paw'){tone(620,.18);toast(names[i]+'伸出了爪子，'+names[1-i]+'来碰一下！');return}if(ev==='highFive'){tone(660,.32);tone(990,.46);if(!lite)state.cats.forEach((cat,j)=>world.dust.puff(cat,j,12));toast('啪！两只爪子碰到啦',1050);return}if(ev==='bounce'){tone(880,.2);if(!lite)world.dust.puff(p,i,9);return}if(ev==='wrongOrder'){const next=state.trial.order?.[state.gate.seq];if(next!=null)toast('接下来点亮「'+['日','月','星','雨'][next]+'」，轮到'+names[next%2]+'啦');return}if(ev==='open'){tone(820,.4);toast('道路开启，'+(gate?routes[gate.route]:'一起出发')+'！');return}if(ev==='note'){tone(i?830:620,.27);world.dust.puff(p,i,7);return}if(ev==='checkpoint'){tone(725,.26);toast(placeName(state.level,state.stage)+(gate?' · '+locks[gate.type]:' · 星环合跳'));return}if(ev==='retryPair'){toast('差一点，再一起跳一次');return}if(ev==='wrong'){toast(`继续盖第 ${state.gate.seq+1} 枚邮戳，前面的都留着`);return}if(ev==='code'){toast('邮编已传递 · '+(gate?.notes.join(' ')||''));tone(600,.32);return}if(ev==='bridge'&&state.level>1){toast(names[1-i]+'出发，搭档留在原地');return}if(ev==='close'&&state.level>1){toast(names[i]+'回到踏板上，等搭档锁桥');return}if(['jump','land','dash'].includes(ev)){if(!lite)world.dust.puff(p,i,6);tone(ev==='jump'?466+i*80:ev==='dash'?690:166,.11)}else if(ev==='pick'){tone(790,.26);world.dust.puff(p,i,6)}else if(ev==='call'){tone(645);toast(names[i]+'说，来我这里！')}else if(ev==='bell'){tone(i?820:610,.65);toast(state.hit.every(Boolean)?'浮书出现了，一起跳过去！':names[i]+'敲响了铃铛！')}else if(ev==='bridge'){tone(660,.32);toast('光桥亮了，月月可以过桥啦！')}else if(ev==='close')toast('怡怡要站在太阳上保持光桥');else if(ev==='lock'){tone(880,.4);toast('光桥已固定，怡怡快过来！')}else if(ev==='fall'){tone(550,.18);if(!lite)world.dust.puff(p,i,8);toast(names[i]+'被星光接住啦',960)}else if(ev==='win')tone(788,.66)}
function receive(v){if(!session||v.room!==session.room)return;if(!solo())chat.receive(v,role);const first=!lastView||round!==v.round;state=v.s;
 if(first){riddle.clear();eventNo=v.events.at(-1)?.[0]||0;round=v.round;world.reset();rendered=null;if(!lastView||!!state.sky!==!!lastView.s.sky)camera.initial(suggestedView||!!state.sky&&params.get('view')!=='flat')}
 for(const [n,e,i] of v.events)if(n>eventNo){events(e,i);eventNo=n}
 const changed=phase!==v.mode||first;lastView=v;phase=v.mode;updateOffer();
 if(changed){reset();syncRole()}if(!solo())motion.sync(v.seq?.[role]||0);
 if(phase==='waiting'){if(viewKey!=='invite')invite();return}
 if(document.body.classList.contains('waiting')){document.body.classList.remove('waiting');home.hidden=true;home.innerHTML='';window.dispatchEvent(new Event('resize'));$('tag0').classList.toggle('selected',role===0);$('tag1').classList.toggle('selected',role===1);setText($('keys'),'WASD / 方向键移动　空格跳跃　Shift 冲刺　'+(solo()?'Q 换人':'E 呼唤'));setText($('swap'),solo()?'切换到月月':`${seatName()} · 房间 ${session.room}`)}
 if(modal==='exit'||modal==='lost')return;
 const puzzleKey=v.puzzle?[v.puzzle.revision,v.puzzle.stage,...v.puzzle.shared,...v.puzzle.submitted].join(':'):'';
 const status=phase+v.present.join('')+v.pause.join('')+v.votes.join('')+round+puzzleKey;if(viewKey===status)return;viewKey=status;
 if(phase==='riddle'){modal='riddle';riddle.show(v,role,solo());return}
 closeModal();
 if(phase==='play'){if(state.trial?.buffer)motion.clear();if(!chat.opened())canvas.focus({preventScroll:true});if(changed&&first&&storyIntro(state,role))toast(storyIntro(state,role),2450);else if(changed)toast(state.boat?'':state.sky&&first?'空中再按一次跳跃 · 双击回正':camera.view.depth&&first?'3D 视角 · 拖动观察，双击回正':first||state.t<250?`第 ${num(state.level)} 关 · 你控制${seatName()}`:'继续出发！',1400)}
 if(phase==='away')pop('away','等搭档回来',`<p>${v.present[role]?names[1-role]+'暂时离开了。':'正在恢复你的游戏。'}<br>冒险已暂停，房间保留两分钟。<br>房间码 ${session.room}</p>${btn('exit','退出房间')}`);
 if(phase==='pause'){const mine=v.pause[role];pop('pause',mine?'稍作休息':names[1-role]+'暂停了游戏',`<p>${seatName()}　·　${solo()?'单人试关':'房间 '+session.room}</p><small>${book(state.level).story}</small><p>${guide(state,role).place}</p>${mine?btn('continue','继续冒险','gold')+(state.trial.solved<state.trial.total?btn('quest',`${solo()?'支线解谜':state.trial.offer===1-role?'接受解谜邀请':state.trial.offer===role?'已邀请 · 继续游玩':'邀请搭档解谜'}　${state.trial.solved}/${state.trial.total}`):'<small>支线谜题已全部解开</small>')+(state.boat?'':btn('tune','操作设置')+btn('rescue','回到最近的落脚点'))+btn('reduce',lite?'恢复镜头动效':'减少镜头动效'):'<p>等待搭档继续，进度会保留。</p>'}${btn('exit','退出房间')}`)}
 if(phase==='won'){
  if(!solo()){finishLevel(state);selected=selectedLevel()}else{selected=Math.min(50,state.level+1);select(selected)}const l=book(state.level),last=l.index===50,vote=v.votes[role],other=v.votes[1-role];
  const word=v=>v==='again'?'再玩一次':'下一关';
  const message=solo()?'单人试关完成':vote&&other&&vote!==other?`搭档想选「${word(other)}」，两人选同一项即可继续。`:vote?'等搭档选择「'+word(vote)+'」。':other?'搭档已准备，想选「'+word(other)+'」。':'两人选择同一项，就可以继续。';
  pop('won',last?'两个人的星空 · 终章':`${num(l.index)}　${l.name} · 过关`, `${storyCard(l.index)}<div class="medals">${'★'.repeat(marks(state))}${'☆'.repeat(3-marks(state))}</div><div class="endStats"><span>${clock(state.t)}</span><span>${state.boat?'灯门':'星光'} ${count(state)} / ${starsFor(state).length}</span>${state.boat?`<span>${state.boat.fork<0?'荷花湾':'星鱼溪'} · 同拍 ${state.boat.sync} 次${state.boat.prize?(state.boat.fork<0?' · 荷花灯':' · 星鱼'):''}</span>`:state.trial.solved?`<span>支线解谜 ${state.trial.solved} 道</span>`:''}</div><p>${last?record()+'<br>':''}${message}</p>${last?'':btn('next',(vote==='next'?'已选择 ':'')+'下一关 · '+book(l.index+1).name,vote==='again'?'':'gold')}${btn('again',vote==='again'?'已选择再玩一次':'再玩一次',vote==='again'||last?'gold':'')}${btn('exit','回到大厅')}`)
 }
}
function operate(op){soundOn();switch(op){case 'album':album();break;case 'rowNow':selected=13;start('practice');break;case 'quest':sendSide('quest');break;case 'practice':start('practice');break;case 'create':start('create',{level:selected});break;case 'atlas':atlas();break;case 'join':joinForm();break;case 'home':if(location.search)history.replaceState(null,'',location.pathname+location.hash);lobby();break;case 'help':helpPanel();break;case 'close':closeModal();break;case 'copy':case 'share':copyInvite(op==='share');break;case 'next':case 'again':link?.send(op);break;case 'continue':link?.send('pause',{value:false});break;case 'rescue':link?.send('pause',{value:false});link?.move(0,0,false,'rescue');break;case 'reduce':lite=!lite;viewKey='';receive(lastView);break;case 'exit':exitDialog();break;case 'stay':closeModal();viewKey='';receive(lastView);break;case 'quit':link?.leave();end();break;case 'reconnect':link?.stop();link=null;start('resume',session);break;case 'forget':end();break;case 'resume':start('resume',getSeat());break}}
for(const el of [home,panel])el.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(b)operate(b.dataset.op)});
panel.addEventListener('cancel',e=>{e.preventDefault();if(modal==='exit')operate('stay');else if(modal==='help'||modal.startsWith('album'))closeModal();else if(modal==='pause'&&lastView.pause[role])operate('continue')});
const keys=new Set(),motion=createMotion();
const chat=roomChat(panel,reset,text=>link?.send('chat',{text}));
const allowed=()=>!chat.opened()&&phase==='play'&&!state.trial?.buffer&&link&&!panel.open&&!document.hidden&&!touch.opened()&&!displayPicker.open;
const touch=thumbControls({allowed,input,sound:soundOn,resetKeys:reset});
const camera=cameraControls(canvas,allowed,toast,()=>state.level);
const displayPicker=setupDisplay(()=>{reset();camera.cancelDrag()},()=>world?.resize());
const seatPill=document.createElement('span');seatPill.id='seatPill';document.querySelector('.score').append(seatPill);
const k=key=>Number(keys.has(key));
function input(act=''){
 if(!allowed()||state.boat)return;
 const u=touch.axes,rx=u.x+k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft'),rz=u.z+k('KeyS')+k('ArrowDown')-k('KeyW')-k('ArrowUp'),d=Math.max(1,Math.hypot(rx,rz));
 const [x,z]=state.gate.phase==='flight'&&role!==current(state)?.lead?[0,rz/d]:camera.relative(rx/d,rz/d),held=keys.has('Space')||u.held;
 const seq=link.move(x,z,held,act);motion.record(x,z,held,act,seq)
}
function reset(){keys.clear();touch.clear();motion.clear();if(link)link.move(0,0,false)}
function pause(){if(!allowed())return;reset();link.send('pause',{value:true})}
function swap(){if(state.boat)return;if(!solo())return pause();if(!allowed())return;reset();role=link.swap();syncRole();world.reset();for(let j=0;j<2;j++)$('tag'+j).classList.toggle('selected',j===role);setText($('swap'),'切换到'+names[1-role]);toast('现在控制'+seatName(),680)}
$('menu').onclick=pause;$('switch').onclick=swap;$('audio').onclick=muteToggle;$('call').onclick=()=>input('call');
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const tuningButton=()=>touch.show();
document.body.addEventListener('click',e=>{if(e.target.closest('[data-op="tune"]'))tuningButton()});
function syncRole(){oars.enable(!!state.boat);document.body.classList.toggle('climbing',!!state.sky);document.body.dataset.cat=String(role);document.body.classList.toggle('practiceMode',!!solo());setText(seatPill,names[role]+(apart(state)?(role?' · 夜':' · 暮'):''))}
window.addEventListener('pagehide',()=>camera.clear());
window.addEventListener('keydown',e=>{if(e.code==='KeyQ'&&allowed()&&solo()&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();swap();return}if(!allowed()||e.ctrlKey||e.metaKey||e.altKey||!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','ShiftLeft','ShiftRight','Space','KeyE','KeyP','Escape'].includes(e.code))return;e.preventDefault();if(e.repeat)return;keys.add(e.code);soundOn();if(['KeyP','Escape'].includes(e.code))return pause();input(e.code==='Space'?'jump':e.code.startsWith('Shift')?'dash':e.code==='KeyE'?'call':'')});
window.addEventListener('keyup',e=>{if(keys.delete(e.code))input()});window.addEventListener('blur',reset);
document.addEventListener('visibilitychange',()=>{reset();link?.visibility(document.hidden);lastFrame=0});window.addEventListener('pagehide',()=>link?.visibility(true));window.addEventListener('pageshow',e=>{if(e.persisted)link?.visibility(false)});
function label(el,[x,y],title,lift){const edge=x<30||x>viewport.width-30;el.classList.toggle('edge',edge);setText(el,(edge&&x<30?'‹ ':'')+title+(edge&&x>30?' ›':''));let gap=el.offsetWidth*.5+8;const minY=viewport.width<670&&viewport.height>viewport.width?130:78;x=clamp(x,gap,viewport.width-gap);y=clamp(y-lift,minY,viewport.height-48);el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;el.style.opacity=1}
function updateHud(){trialDisplay(state,phase==='play');const g=guide(state,role),l=book(state.level),gate=current(state);setText($('chapter'),l.index===1?'01　窗台初见 · '+g.l.slice(3):g.l);setText($('score'),count(state)+' / '+starsFor(state).length);setText($('tip'),g.place);setText(document.querySelector('.brand div'),placeName(state.level,state.stage)+'　·　'+num(l.index)+' / 50');
 const code=gate&&'MN'.includes(gate.type)&&gate.lead===role&&!state.gate.fixed;
 const self=rendered.cats[role];
 const plunge=canDive(rendered,role)||!!self.slam&&!self.on;
 const jumpText=self.gliding?'滑翔':!self.on&&self.extra?'再跳':'跳跃';
 setText($('jump').querySelector('span'),jumpText);$('jump').classList.toggle('extra',jumpText==='再跳');
 $('dash').classList.toggle('aimDash',g.what==='冲刺！'&&!self.cool);
 const actionName=canKnock(state,role)?'敲窗':plunge?'下砸':varietyStage(gate)&&!state.gate.fixed?varietyLabel(state,gate,role):tossStage(gate)?tossLabel(state,gate,role):code?'传码':canCount(state)?'约跳':canPaw(state)?(state.trial.paw===1-role?'回应':'碰爪'):'呼唤';if($('call').lastChild.nodeValue!==actionName)$('call').lastChild.nodeValue=actionName;
 const spots=rendered.cats.map(p=>world.project(p.x,p.y+1.99,p.z)),overlap=Math.abs(spots[0][0]-spots[1][0])<74&&Math.abs(spots[0][1]-spots[1][1])<35;
 const spring=state.level===23&&state.stage===0;
 spots.forEach((xy,i)=>{
  const tag=$('tag'+i),cat=rendered.cats[i];
  const onSpring=spring&&i===1&&Math.hypot(cat.x-gate.pads[1][0],cat.z-gate.pads[1][1])<1.5;
  const side=onSpring&&viewport.width>viewport.height&&!state.gate.flight;tag.hidden=(apart(state)&&i!==role)||(state.sky&&i===role&&!state.ring[i])||(spring&&!state.gate.fixed&&!state.ring[i]&&i===role)||(tossStage(gate)&&i!==gate.lead&&!!state.gate.phase);
  tag.classList.toggle('noArrow',side);
  label(tag,side?[xy[0]+(state.ring[i]?96:62),xy[1]+38]:xy,names[i]+(i!==role&&echoOnly(state)?'的影子':'')+(state.ring[i]?' · 在这里':''),side?0:overlap&&i===0?43:9);
 });
 if(state.level===1&&!state.locked&&!state.lit&&role===1){g.at=[5.2,1.2];g.what='桥头'}
 let xy=world.project(g.at[0],g.y,g.at[1]);
 if(state.sky){
  const ox=g.at[0]-self.x,oz=g.at[1]-self.z,a=camera.view.depth?camera.view.yaw:0;
  const lateral=Math.cos(a)*ox-Math.sin(a)*oz,forward=-Math.sin(a)*ox-Math.cos(a)*oz;
  if(forward<-.65)xy=[viewport.width*.5+clamp(lateral*36,-viewport.width*.28,viewport.width*.28),viewport.height*.78];
  if(Math.hypot(ox,oz)>1.5)g.what=['↑','↗','→','↘','↓','↙','←','↖'][(8+Math.round(Math.atan2(lateral,forward)*4/Math.PI))%8]+' '+g.what
 }
 const close=spots.some(([x,y])=>Math.abs(x-xy[0])<78&&Math.abs(y-xy[1]+30)<45);label($('target'),xy,g.what,state.sky?19:close?80:23);$('target').hidden=state.won||!!state.sky&&Math.hypot(g.at[0]-self.x,g.at[1]-self.z)<1.42;$('dash').classList.toggle('spent',!!state.cats[role].cool)
}
function draw(ms){if(!session||!lastView||phase==='waiting'||phase==='home'||document.hidden)return;if(phase!=='play'&&ms-lastFrame<100)return;const dt=Math.min(.10,(ms-lastFrame)/1000)||.016;lastFrame=ms;time+=dt;
 if(state.boat){if(solo()&&phase==='play')link.tick(dt);world.draw(state,role,time,dt,false,lite);oars.update(state);return}
 camera.update(dt);input();if(solo())link.tick(dt);
 const previous=rendered,now=performance.now();
 rendered={...state,cats:state.cats.map((raw,i)=>{
  const mine=role===i,p=mine&&!solo()&&allowed()?motion.predict(state,i,now):raw;
  const old=previous?.cats[i],result={...p};
  if(old&&Math.hypot(old.x-p.x,old.y-p.y,old.z-p.z)<2.7){
   const blend=1-Math.exp(-dt*(mine?93:36));for(const key of ['x','z','y','angle'])result[key]=old[key]+(p[key]-old[key])*blend
  }return result
 })};
 camera.view.landing=touch.prefs.landing&&phase==='play'&&!['flight','pull'].includes(state.gate.phase)?motion.landing(rendered,role,now):null;
 world.draw(rendered,role,time,dt,false,lite,camera.view);updateHud();touch.update(rendered.cats[role])
}
if(test)window.phoneRead=()=>JSON.parse(JSON.stringify({role,transport,phase,state,viewport,room:session?.room,round,ready:!!world,modal,view:camera.view,controls:touch.axes,player:rendered?.cats[role]}));
const saved=getSeat();if(offlineFile)lobby();else if(saved?.key&&(!invitation||invitation===saved.room))start('resume',saved);else if(/^\d{6}$/.test(invitation))joinForm(invitation);else lobby();
