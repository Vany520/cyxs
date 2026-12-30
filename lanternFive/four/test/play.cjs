const assert=require('node:assert/strict');
const {launch,pageFor,start,click,shot,pixels,save,portrait,desktop,assertLayout,args}=require('../../test/browser.cjs');
const errors=[],report={errors};
const small=args[2]==='touch';
async function main(browser){
  const page=await pageFor(browser,{viewport:small?portrait:desktop,hasTouch:small,isMobile:small,offline:true},errors);
  const press=s=>small?page.locator(s).tap():click(page,s);
  await start(page);await shot(page,'opening');
  assert.match(await page.title(),/遗失的来信/);
  assert.match(await page.locator('#arrival').innerText(),/明天.*|木销/);
  report.open=await pixels(page);await assertLayout(page);
  await press('[data-act=embark]');await press('#journal');
  await page.waitForSelector('#popup[data-kind=casebook]');await shot(page,'journal');
  assert.match(await page.locator('#content').innerText(),/木销/);
  await press('[data-tab=room]');await press('[data-walk=lamp]');
  await page.waitForSelector('#puzzle[data-site=lamp]');await shot(page,'lamp');
  await press('[data-option=take0]');await page.waitForSelector('#game[data-count="1"]');
  await shot(page,'discovery');await press('[data-act=bag]');
  await page.waitForSelector('[data-find="0"]');await shot(page,'bag');
  await assertLayout(page);await press('#dismiss');await press('#shut');
  report.exploring=await pixels(page);
  assert.deepEqual(errors,[]);save('play.json',report);console.log(report);
}
launch(main).catch(e=>{console.error(e);process.exitCode=1});
