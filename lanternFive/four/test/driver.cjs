const assert=require('node:assert/strict');
const {shot,assertLayout}=require('../../test/browser.cjs');
const {caseAt}=require('../story/index.mjs');
const {gather,solveRow,routeOf,closeCase,exchange}=require('./walk.mjs');

const selector=(attr,value)=>`[data-${attr}="${value}"]`;
const duration=15000;
const wait=(p,query)=>p.locator(query).first().waitFor({timeout:duration});
const button=act=>`#popup[open] ${selector('act',act)}`;
const book='#popup[open][data-kind="casebook"]';
const isBook=page=>page.isVisible(book);
const signing=action=>action.startsWith('~sign')||action==='~post';
async function reveal(page,tab){
  if(!await isBook(page))await page.locator('#journal').click();
  await wait(page,book);
  const current=await page.locator(book).getAttribute('data-tab');
  if(tab&&current!==tab)await page.locator(`${book} button${selector('tab',tab)}`).click();
  if(tab)await wait(page,`${book}${selector('tab',tab)}`);
}
async function switchSeat(page,seat){
  const state=`#game${selector('seat',seat)}`;
  if(await page.isVisible(state))return;
  if(await isBook(page)&&!await page.isVisible(button('turnOver')))await page.locator('#dismiss').click();
  const site=await page.isVisible('#puzzle');
  const swap=await isBook(page)?button('turnOver'):site?'#puzzle [data-act=swap]':'#swap';
  await page.locator(swap).click();await wait(page,state);
}
async function walk(page,key){
  const panel=`#puzzle${selector('site',key)}`;
  if(await page.isVisible(panel)){
    if(await isBook(page))await page.locator('#dismiss').click();
    return;
  }
  await reveal(page,'room');await page.locator(`${book} ${selector('walk',key)}`).click();
  await page.locator(`${panel}:not([hidden])`).waitFor({state:'attached',timeout:duration});
  if(await page.isVisible('#game.clearLens'))await page.locator('#clearLens').click();
  await wait(page,panel);
}
async function ready(page,action){
  if(action==='~make01'){
    await reveal(page,'bag');
    for(const i of [0,1])await page.locator(`${book} ${selector('find',i)}`).click();
    return;
  }
  if(signing(action))await wait(page,`${book}[data-tab=letter]`);
  else await reveal(page,'press');
}
async function collect(page){
  if(await isBook(page))return;
  const take='#game.firstPerson #liftTrace[data-letter=true]';
  if(await page.isVisible(take))await page.locator(take).click();
  await wait(page,`${book}[data-tab=letter]`);
}
async function execute(page,move,rev){
  const [seat,key,action]=move;
  await wait(page,`#game${selector('rev',rev)}`);
  if(signing(action))await collect(page);
  await switchSeat(page,seat);
  if(key)await walk(page,key);else await ready(page,action);
  const query=key?`#puzzle ${selector('option',action)}`:`${book} ${selector('record',action)}`;
  await page.locator(query).click();
  await wait(page,`#game${selector('rev',rev+1)}`);
}
async function route(id){
  const c=caseAt(id),side=seat=>solveRow(c.jig,seat).map(action=>[seat,null,action]);
  return [...gather(c),[1,null,'~make01'],[1,c.tool.key,'useKit'],...exchange(c),...side(0),...side(1),
    ...await routeOf(id),...closeCase(id,id===50?[1,0]:[0,0])];
}
async function witness(page,prefix){
  await shot(page,prefix);await assertLayout(page);
}
async function finished(page,id){
  const c=caseAt(id);
  await wait(page,`${book} .finished`);
  const text=await page.locator(`${book} .finished`).innerText();
  assert.ok(text.includes(c.truth)&&text.includes(c.after),`${id} 结尾文字: ${text}`);
  const ids=await page.locator('#game').getAttribute('data-done');
  assert.ok(ids.split(',').includes(String(id)),`第 ${id} 幕没有登记`);
  await assertLayout(page);
}
module.exports={wait,button,selector,book,isBook,reveal,switchSeat,walk,execute,route,witness,finished};
