const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core');
const {levels,num}=require('../core/book.mjs');
const {out}=require('./browser.cjs');
async function draw({records,cols,title}){
  const w=384,h=216,step=h+44,canvas=document.createElement('canvas'),g=canvas.getContext('2d');
  canvas.width=cols*w;canvas.height=Math.ceil(records.length/cols)*step+58;
  g.fillStyle='#171829';g.fillRect(0,0,canvas.width,canvas.height);
  g.font='600 26px Microsoft YaHei';g.fillStyle='#ffe29c';g.fillText(title,19,38);
  for(const [j,{label,data}] of records.entries()){
    const image=new Image();image.src='data:image/webp;base64,'+data;await image.decode();
    const x=j%cols*w,y=58+Math.floor(j/cols)*step;
    g.drawImage(image,x+4,y,w-8,h-4);g.fillStyle='#fff4d9';g.font='17px Microsoft YaHei';g.fillText(label,x+15,y+h+23);
  }
  return canvas.toDataURL('image/jpeg',.926).split(',')[1];
}
async function run(){
  const browser=await chromium.launch({channel:'chrome'}),end=process.argv.includes('--end')?'-end':'';
  try{
    const page=await browser.newPage();
    for(let j=0;j<levels.length;j+=20){
      const records=levels.slice(j,j+20).map(l=>({label:num(l.index)+'　'+l.name+'　/　'+l.kind,
        data:fs.readFileSync(path.join(out,'stills',num(l.index)+end+'.webp'),'base64')}));
      const title=`成影相随   /   百关归途     ${num(j+1)} – ${num(j+records.length)}     ${end?'归途':'启程'}`;
      const encoded=await page.evaluate(draw,{records,cols:4,title});
      fs.writeFileSync(path.join(out,'sheet-'+num(j+1)+end+'.jpg'),Buffer.from(encoded,'base64'));
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
