const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
for(const width of [1280,390]){
 const p=await browser.newPage({viewport:{width,height:width===390?844:800},hasTouch:width===390});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.setDefaultTimeout(5000);
 await p.goto(require('url').pathToFileURL('index.html').href);
 await p.click('#atelier');const shot=async i=>{await p.waitForTimeout(250);await p.screenshot({path:`node_modules/a${width}-${i}.jpg`})};await shot(9);
 for(let i=0;i<8;i++){
 await p.locator('#workshop .list button').nth(i).click();
 if(i===0)await p.click('.controls button:last-child');
 if(i===1){await p.selectOption('.settings select:first-of-type >> nth=0','#fec067');await p.fill('.settings input','ВАСЯ');await p.waitForTimeout(360);if(width===1280){const file=p.waitForEvent('download');await p.click('.controls .primary');const png=require('fs').readFileSync(await (await file).path());assert.equal(png.readUInt32BE(16),3840);assert.equal(png.readUInt32BE(20),2160)}}
 if(i===2||i===3)await p.locator('.controls input').fill('50');
 if(i===4){await p.click('.controls .primary');await p.click('.controls button:last-child')}
 if(i===6)await p.mouse.move(300,400);
 await shot(i);await p.locator('.bar button').nth(1).click();
 }
 await p.click('.bar button:last-child');await p.waitForSelector('#story h1');
 const shared=require('url').pathToFileURL('index.html');shared.searchParams.set('custom',JSON.stringify({text:'Время',face:0,color:'#dc2545',band:'rubber'}));shared.hash='ombra';
 await p.goto(shared.href);await p.waitForSelector('.settings');
 assert.equal(await p.inputValue('.settings input'),'Время');assert.equal(await p.textContent('.copy h2'),'Ombra');
  await p.click('.bar button:last-child');await p.waitForSelector('article');
 if(width===1280){
   await p.click('#atelier');await p.getByText('Сквозь механизм').click();
   await p.waitForFunction(()=>document.querySelector('.copy small').textContent==='Ombra → Rosso');
   await p.click('.controls button');
   await p.waitForFunction(()=>document.querySelector('.copy small').textContent==='Rosso → Oceano',null,{timeout:15000});
   await p.mouse.move(560,360);await p.mouse.wheel(0,-120);
   await p.waitForFunction(()=>document.querySelector('.copy small').textContent==='Ombra → Rosso');
   await p.getByRole('button',{name:'Ателье',exact:true}).click();
   const eco=p.getByText('Лёгкий режим');await eco.click();
   const enabled=await eco.getAttribute('aria-pressed');
   await p.reload();await p.click('#atelier');assert.equal(await eco.getAttribute('aria-pressed'),enabled);
 }
 assert.deepEqual(errors,[]);await p.close();console.log(width,'OK');
}
}finally{await browser.close()}
})();
