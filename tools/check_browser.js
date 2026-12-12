// Real browser checks on a project-subpath server, matching GitHub Pages routing.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root=path.join(__dirname,'..'), prefix='/HyperValuesForked/';
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.md':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch(e){res.writeHead(400).end();return;}
 if(!pathname.startsWith(prefix)){res.writeHead(404).end();return;}
 const file=path.resolve(root,pathname.slice(prefix.length)||'index.html');
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port, base=origin+prefix;
 const browser=await chromium.launch({headless:true});
 const errors=[];
 try{
  const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  function watch(page){page.on('pageerror',err=>errors.push(page.url()+': '+err.message));page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.status()+' '+r.url());});page.on('dialog',d=>d.accept());}
  const page=await context.newPage();watch(page);
  async function visit(p,file){await p.goto(base+file,{waitUntil:'domcontentloaded'});await p.locator('.classic-tools').waitFor({state:'visible'});}
  await visit(page,'values.html');
  const restored=page.locator('img[src="icons/culture/conservatism.svg?v=nv40-047c9ea"]');
  await restored.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>[...document.images].some(img=>img.getAttribute('src')==='icons/culture/conservatism.svg?v=nv40-047c9ea'&&img.complete&&img.naturalWidth>0));
  const iconResponse=await page.request.get(base+'icons/culture/conservatism.svg?v=nv40-047c9ea');
  assert.strictEqual(iconResponse.status(),200);
  const bytes=await iconResponse.body();
  const sha=require('crypto').createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  assert.strictEqual(sha,'6fd8424b6e1db8b7fff867e740eb8ac742df6748');
  await visit(page,'index.html');
  assert(await page.locator('#hv-language').count(),'Language control missing');
  assert.strictEqual(await page.locator('h1').innerText(),'HyperValuesForked');
  await page.waitForFunction(()=>getComputedStyle(document.body).backgroundColor==='rgb(24, 24, 27)');
  assert.strictEqual(await page.locator('#buttons').evaluate(el=>getComputedStyle(el).maxWidth),'480px');
  await page.locator('.theme-toggle-corner').click({position:{x:65,y:12}});
  await page.waitForFunction(()=>getComputedStyle(document.body).backgroundColor==='rgb(244, 244, 246)');
  await page.locator('.theme-toggle-corner').click({position:{x:65,y:12}});
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  await page.locator('.hv-search').click();await page.locator('.hv-palette-input').fill('Legionarism');
  await page.locator('.hv-palette-list').getByText('Legionarism',{exact:true}).waitFor();
  await page.keyboard.press('Escape');
  await visit(page,'Instruction.html?mode=custom');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.waitForURL(/results\.html\?mode=custom/);
  await page.locator('#cat-territorial_organization a').last().click();await page.waitForURL(/pick\.html/);
  await page.locator('a.result-item').filter({has:page.locator('img[src="icons/territorial_organization/regionalism.svg?v=nv40-047c9ea"]')}).click();
  await page.waitForURL(/results\.html/);
  assert.strictEqual(await page.evaluate(()=>HV.getMode()),'custom');
  assert.strictEqual(await page.evaluate(()=>HV.loadAnswers().territorial_organization[0].value),'regionalism');
  await page.locator('#profile-name').fill('Browser test');await page.locator('#save-profile').click();
  assert((await page.locator('#saved-profiles-list').innerText()).includes('Browser test'));
  const second=await context.newPage();watch(second);await visit(second,'results.html?mode=quiz');
  assert.strictEqual(await second.evaluate(()=>HV.getMode()),'quiz');assert.strictEqual(await page.evaluate(()=>HV.getMode()),'custom');
  assert.strictEqual(await second.evaluate(()=>HV.loadAnswers().territorial_organization),undefined);
  await page.locator('#cat-territorial_organization a').filter({has:page.locator('img[src="icons/territorial_organization/regionalism.svg?v=nv40-047c9ea"]')}).click();
  await page.locator('input[type=range]').waitFor();await page.locator('input[type=range]').evaluate(el=>{el.value='70';el.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.strictEqual(await page.evaluate(()=>HV.loadAnswers().territorial_organization[0].agree),.7);
  await visit(page,'description.html?id=Legionarism&type=ideology');
  assert.strictEqual(await page.locator('#stance-filter').inputValue(),'stated');
  assert(await page.locator('a[data-basis="S"]').count()>0);assert.strictEqual(await page.locator('a[data-basis="E"]').count(),0);
  await page.locator('#stance-filter').selectOption('all');assert.strictEqual(await page.locator('a[data-basis]').count(),204);
  const central=page.locator('a[data-basis="N"]').filter({has:page.locator('img[src="icons/territorial_organization/centralism.svg?v=nv40-047c9ea"]')});
  assert.strictEqual(await central.count(),1);
  await visit(page,'results.html?mode=custom');
  const shared=await page.evaluate(()=>HVShare.link('shared.html',HV.loadAnswers()));await page.goto(shared,{waitUntil:'domcontentloaded'});await page.locator('.classic-tools').waitFor();
  for(const file of ['compare.html#m=i','tensions.html','axes.html','values.html','ideologies.html','licpage.html','changelog.html'])await visit(page,file);
  await page.locator('#hv-language').selectOption('de');await page.waitForFunction(()=>document.documentElement.lang==='de');
  await visit(page,'values.html');assert.strictEqual(await page.locator('#hv-language').inputValue(),'de');
  await page.locator('#hv-language').selectOption('en');await page.waitForFunction(()=>document.documentElement.lang==='en');
  await page.locator('#hv-language').selectOption('fi');await page.waitForFunction(()=>document.documentElement.lang==='fi');
  await visit(page,'quiz.html?cat=economics&mode=quiz');await page.locator('#question').getByText('Mikä tulisi olla talouden perusta?',{exact:true}).waitFor();
  await page.locator('#hv-language').selectOption('sq');await page.waitForFunction(()=>document.documentElement.lang==='sq');
  await visit(page,'quiz.html?cat=economics&mode=quiz');await page.locator('#question').getByText('Cili duhet të jetë themeli i ekonomisë?',{exact:true}).waitFor();
  await page.locator('#hv-language').selectOption('en');await page.waitForFunction(()=>document.documentElement.lang==='en');
  await visit(page,'quiz.html?cat=resource_management&mode=quiz');await page.locator('#buttons .answer-card').first().waitFor();
  await page.locator('#buttons .answer-card').nth(1).click();await page.getByText('Protect domestic industries and producers through tariffs, import restrictions, subsidies and other trade barriers',{exact:true}).click();
  await page.waitForURL(/results\.html/);assert.strictEqual(await page.evaluate(()=>HV.loadAnswers().resource_management[0].value),'protectionism');
  await second.close();
  await page.setViewportSize({width:375,height:812});
  for(const file of ['index.html','results.html?mode=custom','values.html','compare.html#m=i','axes.html','description.html?id=Legionarism&type=ideology']){
    await visit(page,file);
    const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,header:[...document.querySelectorAll('.classic-tools .hv-search,.hv-language-control,.theme-toggle-corner')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right]})}));
    assert(geometry.scroll<=geometry.width+3,file+' has horizontal overflow '+JSON.stringify(geometry));
    assert(geometry.header.every(([l,r])=>l>=-1&&r<=geometry.width+1),file+' toolbar overflows '+JSON.stringify(geometry));
  }
  await visit(page,'index.html');await page.locator('.classic-advanced summary').click();await page.getByRole('button',{name:'Custom axes',exact:true}).waitFor({state:'visible'});
  assert.deepStrictEqual(errors,[],'Browser errors or broken local assets');
  console.log('Chromium: navigation, custom editor, saved profiles, independent tabs, stance filters, share links, languages and mobile widths passed.');
  await context.close();
 }finally{await browser.close();server.close();}
}
run().catch(err=>{console.error(err);server.close();process.exitCode=1;});
