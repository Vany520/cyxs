// 三版的回归脚本从可行走的场景开始；四版需先由本席读完开场信。
const browser=require('../../test/browser.cjs');
async function read(page){
  const enter=page.locator('#arrival [data-act=embark]');
  if(await enter.isVisible())await enter.click();
}
for(const key of ['start','show']){
  const original=browser[key];
  browser[key]=async(page,...args)=>{
    await original(page,...args);await read(page);
  };
}
const duet=require('../../test/duet.cjs');
for(const key of ['make','ask']){
  const original=duet[key];
  duet[key]=async(pages,...args)=>{
    await original(pages,...args);await Promise.all(pages.map(read));
  };
}
