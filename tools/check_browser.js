// Real browser checks on a project-subpath server, matching GitHub Pages routing.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root=path.join(__dirname,'..'), prefix='/Eidovalues/';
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
  const refreshed=page.locator('img[src="icons/culture/conservatism.svg?v=nbv-content-1"]');
  await refreshed.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>[...document.images].some(img=>img.getAttribute('src')==='icons/culture/conservatism.svg?v=nbv-content-1'&&img.complete&&img.naturalWidth>0));
  const iconResponse=await page.request.get(base+'icons/culture/conservatism.svg?v=nbv-content-1');
  assert.strictEqual(iconResponse.status(),200);
  const bytes=await iconResponse.body();
  const sha=require('crypto').createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  assert.strictEqual(sha,'7226b3f3f0f2fd8d7cc0cf8d0ce11cd3f0d37223');
  for(const [id,expected] of Object.entries({"territorial_organization/patchwork":"bc272f7d1092bf944ddb50d1e989068e09a0a616","resource_management/circulus":"1bcdb2ba2f516f12f6adc06ee6c86797c3dc7e66","foreign/neo_colonialism":"c0af69550b955de02348181544c005fa581a0a03","authority/presidential_democracy":"d109fd56c0335c299243da507f95ed919af8895b","authority/semi_presidential_democracy":"90a411176b45bc6db0c2f5977238c77d98aa6e81","authority/parliamentary_democracy":"2970859cd6a87653ec69dc51cc7909a6930006e9","state_theory/minarchism":"bba18ba0bd7ec315f66722ad1c61198a008d0583","culture/paleoconservatism":"5bca6b6fb85f26e746889728a41ec189cad4329c","culture/conservatism":"7226b3f3f0f2fd8d7cc0cf8d0ce11cd3f0d37223","economics/cybernetic_socialism":"bbb3740426f2b4aa6f22a0bb299fe373674adafe","economics/ghent_system":"6c82f269399070a144d7e7a5d2ce52e1be07ffc1"})){
    const src='icons/'+id+'.svg?v=nbv-content-1';
    const response=await page.request.get(base+src);assert.strictEqual(response.status(),200,src);
    const data=await response.body();assert.strictEqual(require('crypto').createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),expected,src);
    await page.locator(`img[src="${src}"]`).scrollIntoViewIfNeeded();
    await page.waitForFunction(src=>[...document.images].some(img=>img.getAttribute('src')===src&&img.complete&&img.naturalWidth>0),src);
  }
  const raster = 'icons/ethical_values/hedonism.png?v=nbv-content-1';
  await page.waitForFunction(src => [...document.images].some(img =>
    img.getAttribute('src') === src && img.complete && img.naturalWidth > 0), raster);
  await visit(page,'description.html?id=hedonism&cat=ethical_values');
  await page.waitForFunction(src => [...document.images].some(img =>
    img.getAttribute('src') === src && img.complete && img.naturalWidth > 0), raster);
  await visit(page,'values.html');
  for (const heading of ['Philosophical Values', 'Ethical Values', 'Praxis Ideologies', 'State Theory', 'Justice System', 'Theories of Justice', 'Constitutional Values', 'Governance Principles', 'Church–State Relations']) {
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
  }
  const philosophySections = page.locator('#values-container [data-philosophy-subcategory]');
  assert.strictEqual(await philosophySections.count(),8);
  assert.strictEqual(await philosophySections.locator('a.result-item').count(),57);
  await visit(page,'pick.html?cat=philosophy&mode=custom');
  assert.strictEqual(await page.locator('#pick-list [data-philosophy-subcategory]').count(),8);
  assert.strictEqual(await page.locator('#pick-list a.result-item').count(),57);
  await visit(page,'description.html?id=stirnerism&cat=philosophy');
  await page.getByRole('heading',{name:/^Egoism$/i}).waitFor();
  await visit(page,'description.html?id=hegelianism&cat=philosophy');
  await page.getByRole('heading',{name:/^Absolute Idealism$/i}).waitFor();
  await visit(page,'description.html?id=german_idealism&cat=philosophy');
  await page.getByRole('heading',{name:/^Idealism$/i}).waitFor();
  for (const category of ['philosophy', 'ethical_values', 'praxis_ideologies', 'state_theory', 'justice_system', 'theories_of_justice', 'constitutional_values', 'governance_principles', 'church_state_relations']) {
    await visit(page,'quiz.html?cat='+category+'&mode=quiz');
    for (let step=0; step<8 && page.url().includes('quiz.html'); step++) {
      await page.locator('#buttons .answer-card, #buttons .quiz-rate').first().press('Enter');
    }
    await page.waitForURL(/results\.html/);
    assert(await page.evaluate(cat => HV.loadAnswers().hasOwnProperty(cat), category));
  }
  assert.strictEqual(await page.locator('[data-image-wip]:visible').count(),0);
  await visit(page,'description.html?id=sufficientarianism&cat=theories_of_justice');
  assert.match(await page.locator('#ideology-icon').getAttribute('src'),/icons\/theories_of_justice\/sufficientarianism\.png/);
  assert.strictEqual(await page.locator('#ideology-icon').evaluate(async img=>{await img.decode();return img.naturalWidth;}),320);
  await visit(page,'description.html?id=retributivism&cat=social_control');
  assert.match(await page.locator('#ideology-icon').getAttribute('src'),/icons\/justice_system\/retributivism\.svg/);
  await visit(page,'quiz.html?cat=state_theory&mode=quiz');
  await page.getByRole('button',{name:'Yes, the state should exist',exact:true}).press('Enter');
  await page.getByRole('button',{name:'Yes — Instrumental Statism',exact:true}).press('Enter');
  await page.getByRole('button',{name:/Give a common sovereign final authority/}).press('Enter');
  await page.getByRole('heading',{name:'Leviathan Statism',exact:true}).waitFor();
  await page.locator('#quiz-repeat-constitutional').check();
  await page.getByRole('button',{name:'Matches',exact:true}).press('Enter');
  await page.getByRole('button',{name:'Yes, the state should exist',exact:true}).press('Enter');
  await page.getByRole('button',{name:'No — Non-Instrumental Statism',exact:true}).press('Enter');
  await page.getByRole('button',{name:"Use education to help society eventually live by ethical principles without state coercion",exact:true}).press('Enter');
  await page.getByRole('heading',{name:'Pedagogical Statism',exact:true}).waitFor();
  await page.getByRole('button',{name:'Leans Match',exact:true}).press('Enter');
  await page.waitForURL(/results\.html/);
  const stateRatings = await page.evaluate(() => HV.loadAnswers().state_theory);
  assert(stateRatings.some(item => item.value === 'leviathan_statism' && item.agree === 1));
  assert(stateRatings.some(item => item.value === 'moral_statism' && item.agree === 0.33));
  await visit(page,'quiz.html?cat=state_theory&mode=quiz');
  await page.getByRole('button',{name:'No, society should organize without a sovereign state',exact:true}).press('Enter');
  await page.getByRole('button',{name:/Abolish the state/}).press('Enter');
  await page.getByRole('heading',{name:'Anarchism',exact:true}).waitFor();
  for (const [choice, title, id] of [
    [/Make equal freedom legally possible/, 'Juridical Statism', 'fichtean_instrumental_state'],
    [/Use working-class political power/, 'Transitional Statism', 'marxist_transitional_state'],
    [/Bind government to constitutional limits/, 'Constitutional Statism', 'liberal_constitutional_state'],
    [/Use state institutions to impose a racial hierarchy/, 'Instrumental Racial Statism', 'nazi_racial_state']
  ]) {
    await visit(page,'quiz.html?cat=state_theory&mode=quiz');
    await page.getByRole('button',{name:'Yes, the state should exist',exact:true}).press('Enter');
    await page.getByRole('button',{name:'Yes — Instrumental Statism',exact:true}).press('Enter');
    await page.getByRole('button',{name:choice}).press('Enter');
    await page.getByRole('heading',{name:title,exact:true}).waitFor();
    const icon = page.locator('#quiz-value-icon');
    assert((await icon.getAttribute('src')).startsWith('icons/state_theory/' + id + '.png?'));
    assert.strictEqual(await icon.evaluate(async img => { await img.decode(); return img.naturalWidth; }), 320);
  }
  await visit(page,'quiz.html?cat=theories_of_justice&mode=quiz');
  await page.locator('#buttons .answer-card').first().click();
  await page.locator('#buttons .answer-card').first().click();
  await page.locator('#quiz-value-icon').waitFor({state:'visible'});
  assert.strictEqual(await page.locator('#quiz-value-icon').evaluate(async img=>{await img.decode();return img.naturalWidth;}),320);
  await page.locator('#quiz-repeat-constitutional').check();
  await page.locator('#buttons .quiz-rate').first().click();
  await page.locator('#buttons .answer-card').first().waitFor();
  assert(await page.evaluate(()=>HV.loadAnswers().theories_of_justice.some(x=>x.value==='sufficientarianism')));
  await visit(page,'description.html?id=constitutional_dictatorship&cat=constitutional_values');
  assert.match(await page.locator('#ideology-icon').getAttribute('src'),/icons\/authority\/constitutional_dictatorship\.png/);
  assert.strictEqual(await page.locator('#ideology-icon').evaluate(async img=>{await img.decode();return img.naturalWidth;}),320);
  await visit(page,'quiz.html?cat=authority&mode=quiz');
  await page.getByRole('button',{name:'Emergency or dictatorial rule',exact:true}).press('Enter');
  await page.getByRole('button',{name:/Temporary extraordinary powers/}).press('Enter');
  await page.locator('#quiz-value-icon').waitFor({state:'visible'});
  assert.strictEqual(await page.locator('#quiz-value-icon').evaluate(async img=>{await img.decode();return img.naturalWidth;}),320);
  await page.locator('#quiz-repeat-constitutional').check();
  await page.locator('#buttons .quiz-rate').first().click();
  await page.locator('#buttons .answer-card').first().waitFor();
  assert(await page.evaluate(()=>HV.loadAnswers().authority.some(x=>x.value==='constitutional_dictatorship')));
  await visit(page,'description.html?id=herrenvolk_democracy&cat=governance_principles');
  assert.match(await page.locator('#ideology-title').innerText(),/ETHNOCRACY/i);
  await visit(page,'quiz.html?cat=constitutional_values&mode=quiz');
  await page.getByRole('button',{name:/Authority flows from a supreme leader/}).press('Enter');
  await page.getByRole('heading',{name:'Führerprinzip',exact:true}).waitFor();
  await visit(page,'quiz.html?cat=state_theory&mode=quiz');
  await page.getByRole('button',{name:'Yes, the state should exist',exact:true}).press('Enter');
  await page.getByRole('button',{name:'No — Non-Instrumental Statism',exact:true}).press('Enter');
  await page.getByRole('button',{name:/Organize the state as a living community/}).press('Enter');
  await page.getByRole('button',{name:/A common descent or racialized ancestry/}).press('Enter');
  await page.getByRole('heading',{name:'Ethnoracial Organic Statism',exact:true}).waitFor();

  await visit(page,'description.html?id=meritocracy&cat=authority');
  assert.match(await page.locator('#ideology-icon').getAttribute('src'),/icons\/governance_principles\/meritocracy\.svg/);
  await visit(page,'description.html?id=organic_statism&cat=authority');
  assert.match(await page.locator('#ideology-icon').getAttribute('src'),/icons\/state_theory\/organic_statism\.svg/);
  await visit(page,'description.html?id=theocracy&cat=authority');
  assert.match(await page.locator('#ideology-title').innerText(),/THEOCRACY/);
  assert.match(await page.locator('#ideology-icon').getAttribute('src'),/icons\/church_state_relations\/theocracy\.svg/);
  await page.evaluate(() => HV.saveAnswers({}));
  await visit(page,'Instruction.html');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.waitForURL(/quiz\.html\?mode=quiz/);
  await page.getByText('Category 1 of 18',{exact:true}).waitFor();
  await page.locator('#buttons .answer-card').first().click();
  const subquestion = await page.locator('#question').innerText();
  await page.reload();
  await page.getByRole('heading',{name:subquestion,exact:true}).waitFor();
  await page.getByRole('link',{name:'View results',exact:true}).click();
  await page.getByText('No rated values yet.').waitFor();
  await page.getByRole('link',{name:'Continue quiz',exact:true}).click();
  await page.getByRole('heading',{name:subquestion,exact:true}).waitFor();
  await page.getByRole('button',{name:'Skip category',exact:true}).click();
  await page.getByText('Category 2 of 18',{exact:true}).waitFor();
  assert.strictEqual(await page.evaluate(()=>HV.loadAnswers().economics),undefined);
  await page.getByLabel('Quiz category').selectOption('church_state_relations');
  await page.getByText('Category 18 of 18',{exact:true}).waitFor();
  await page.locator('#buttons .answer-card').first().click();
  while (await page.locator('#buttons .answer-card').count()) {
    await page.locator('#buttons .answer-card').first().click();
  }
  await page.getByRole('button',{name:'Skip',exact:true}).click();
  await page.waitForURL(/results\.html/);
  assert.strictEqual(await page.evaluate(()=>HV.loadAnswers().church_state_relations),undefined);
  await visit(page,'index.html');
  assert.strictEqual(await page.locator('#hv-language option').count(),7,'Main quiz language options changed');
  const release = await page.locator('[data-release-version]').innerText();
  assert.match(release,/^v\d+\.\d+\.\d+$/);
  await visit(page,'changelog.html');
  assert.strictEqual(await page.locator('[data-release-version]').innerText(),release);
  assert.strictEqual(await page.getByRole('heading',{name:'Previous releases',exact:true}).count(),1);
  await visit(page,'index.html');
  assert.strictEqual(await page.locator('.classic-advanced').count(),0);
  assert.deepStrictEqual((await page.locator('.classic-home-menu button').allTextContents()).slice(0,2),
    ['Start','Custom results']);
  assert.strictEqual(await page.getByRole('button',{name:'Classic multilingual version',exact:true}).count(),0);
  await page.locator('.hv-search').click();
  await page.locator('.hv-palette-input').fill('classic multilingual');
  assert.strictEqual(await page.locator('.hv-palette-list').getByText('Classic multilingual version',{exact:true}).count(),0);
  await page.keyboard.press('Escape');
  assert.strictEqual(await page.getByRole('button',{name:'Contact',exact:true}).count(),0);
  assert.strictEqual(await page.getByRole('button',{name:'Other tests',exact:true}).count(),0);
  assert.strictEqual(await page.getByRole('link',{name:'Support Ukraine',exact:true}).count(),0);
  await page.locator('.hv-search').click();
  for (const name of ['Contact','Support Ukraine']) {
    await page.locator('.hv-palette-input').fill(name);
    assert.strictEqual(await page.locator('.hv-palette-list').getByText(name,{exact:true}).count(),0);
  }
  await page.keyboard.press('Escape');
  assert.strictEqual(await page.locator('h1').textContent(),'Eidovalues');
  await page.waitForFunction(()=>getComputedStyle(document.body).backgroundColor==='rgb(242, 238, 228)');
  assert.strictEqual(await page.locator('#buttons').evaluate(el=>getComputedStyle(el).maxWidth),'480px');
  await page.locator('.theme-toggle-corner').click({position:{x:65,y:12}});
  await page.waitForFunction(()=>getComputedStyle(document.body).backgroundColor==='rgb(32, 32, 30)');
  await page.locator('.theme-toggle-corner').click({position:{x:65,y:12}});
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
  await page.locator('.hv-search').click();await page.locator('.hv-palette-input').fill('Legionarism');
  await page.locator('.hv-palette-list').getByText('Legionarism',{exact:true}).waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Custom results',exact:true}).click();
  await page.waitForURL(/Instruction\.html\?mode=custom/);
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.waitForURL(/results\.html\?mode=custom/);
  await page.locator('#cat-territorial_organization a').last().click();await page.waitForURL(/pick\.html/);
  await page.locator('a.result-item').filter({has:page.locator('img[src="icons/territorial_organization/regionalism.svg?v=nbv-content-1"]')}).click();
  await page.waitForURL(/results\.html/);
  assert.strictEqual(await page.evaluate(()=>HV.getMode()),'custom');
  assert.strictEqual(await page.locator('[data-release-version]').innerText(),release);
  assert.strictEqual(await page.evaluate(()=>HV.loadAnswers().territorial_organization[0].value),'regionalism');
  await page.locator('#profile-name').fill('Browser test');await page.locator('#save-profile').click();
  assert((await page.locator('#saved-profiles-list').innerText()).includes('Browser test'));
  const second=await context.newPage();watch(second);await visit(second,'results.html?mode=quiz');
  assert.strictEqual(await second.evaluate(()=>HV.getMode()),'quiz');assert.strictEqual(await page.evaluate(()=>HV.getMode()),'custom');
  assert.strictEqual(await second.evaluate(()=>HV.loadAnswers().territorial_organization),undefined);
  await page.evaluate(() => {
    const answers = HV.loadAnswers();
    answers.territorial_organization[0].agree = 0.7;
    HV.saveAnswers(answers);
  });
  await page.locator('#cat-territorial_organization a').filter({has:page.locator('img[src="icons/territorial_organization/regionalism.svg?v=nbv-content-1"]')}).click();
  const rating = page.getByRole('group', {name:'How much does this value match you?'});
  await rating.getByText('Saved rating Matches Highly').waitFor();
  const savedRating = () => page.evaluate(() => HV.loadAnswers().territorial_organization[0].agree);
  assert.strictEqual(await savedRating(), 0.7);
  assert.strictEqual(await rating.locator(':checked').count(), 0);
  await rating.getByRole('radio', {name:'Opposite',exact:true}).check();
  assert.strictEqual(await savedRating(), -1);
  await rating.getByRole('radio', {name:'Opposite',exact:true}).press('ArrowRight');
  assert.strictEqual(await savedRating(), -0.67);
  assert(await rating.getByRole('radio', {name:'Highly Opposite',exact:true}).isChecked());
  await page.reload();
  assert(await rating.getByRole('radio', {name:'Highly Opposite',exact:true}).isChecked());
  await rating.getByRole('radio', {name:'Matches',exact:true}).check();
  assert.strictEqual(await savedRating(), 1);
  assert(!(await rating.getByText('Saved rating').isVisible()));
  await visit(page,'description.html?id=Legionarism&type=ideology');
  const legionarismDescription = await page.locator('#ideology-description').innerText();
  assert.match(legionarismDescription,/fascist and antisemitic/);
  assert(!legionarismDescription.includes('custom stance profile'));
  assert.strictEqual(await page.locator('#stance-filter').inputValue(),'stated');
  assert(await page.locator('a[data-basis="S"]').count()>0);assert.strictEqual(await page.locator('a[data-basis="E"]').count(),0);
  await page.locator('#stance-filter').selectOption('all');assert.strictEqual(await page.locator('a[data-basis]').count(),379);
  const central=page.locator('a[data-basis="N"]').filter({has:page.locator('img[src="icons/territorial_organization/centralism.svg?v=nbv-content-1"]')});
  assert.strictEqual(await central.count(),1);
  assert.strictEqual(await central.locator('.hv-basis').innerText(),'Unassigned');
  assert.strictEqual(await central.locator('.result-agree').innerText(),'');
  assert.match(await page.locator('a[data-basis="S"] .result-agree').first().innerText(),/^(Matches Highly|Matches|Leans Match|Neutral\/Ambivalent)$/);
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
  await page.getByText('Use sales taxes or import tariffs',{exact:true}).click();
  await page.getByRole('heading',{name:'What role should sales taxes and tariffs play?',exact:true}).waitFor();
  await page.getByText('Protect domestic industries and producers through tariffs, import restrictions, subsidies and other trade barriers',{exact:true}).click();
  for (const name of ['Opposite', 'Highly Opposite', 'Leans Opposite', 'Neutral/Ambivalent', 'Leans Match', 'Matches Highly', 'Matches']) {
    await page.getByRole('button',{name,exact:true}).waitFor();
  }
  await page.getByRole('button',{name:'Leans Match',exact:true}).click();
  await page.waitForURL(/results\.html/);assert.strictEqual(await page.evaluate(()=>HV.loadAnswers().resource_management[0].value),'protectionism');
  assert.strictEqual(await page.evaluate(()=>HV.loadAnswers().resource_management[0].agree),0.33);
  await visit(page,'quiz.html?cat=resource_management&mode=quiz');
  await page.getByText('Taxing or sharing wealth and public assets more directly',{exact:true}).click();
  await page.getByText('An annual tax on large accumulated wealth',{exact:true}).click();
  await page.getByRole('button',{name:'Neutral/Ambivalent',exact:true}).click();
  await page.waitForURL(/results\.html/);
  assert(await page.evaluate(()=>HV.loadAnswers().resource_management.some(item=>item.value==='wealth_tax'&&item.agree===0)));
  await page.getByLabel('Edit rating for Wealth Tax').click();
  const inline = page.locator('.result-rating-card').filter({has:page.getByLabel('Edit rating for Wealth Tax')});
  await inline.getByRole('radio',{name:'Matches',exact:true}).check();
  assert(await page.evaluate(()=>HV.loadAnswers().resource_management.some(item=>item.value==='wealth_tax'&&item.agree===1)));
  await page.getByRole('heading',{name:/Shared support/}).waitFor();
  await page.getByText(/The profile lists \d+ stated positions across \d+ categories/).waitFor();
  await inline.getByRole('button',{name:'Leave unanswered'}).click();
  assert(!(await page.evaluate(()=>HV.loadAnswers().resource_management.some(item=>item.value==='wealth_tax'))));
  await visit(page,'description.html?id=Network%20State&type=ideology');
  assert.match(await page.locator('#ideology-title').innerText(),/NETWORK STATE/);
  assert(await page.locator('a[data-basis="S"]').count());
  await second.close();
  const nationContext = await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  await nationContext.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
  const nationPage = await nationContext.newPage();
  watch(nationPage);
  const select = name => nationPage.getByRole('button', { name, exact: typeof name === 'string' }).press('Enter');
  const currentNation = () => nationPage.evaluate(() => HV.loadAnswers().nation);
  await visit(nationPage,'quiz.html?cat=nation&mode=quiz');
  await select(/^The nation is a legitimate/);
  await select(/^Shared citizenship, political values/);
  await select('Matches Highly');
  assert.equal(await currentNation(), undefined, 'Nation drafts must not commit before confirmation');
  await nationPage.reload();
  await nationPage.getByRole('heading', { name: /additional foundations/ }).waitFor();
  await select('Previous Question');
  await nationPage.getByRole('heading', {name:'Civic Nationalism',exact:true}).waitFor();
  await select('Leans Match');
  await select(/^Yes. More than one characteristic/);
  await select('I prefer not to assess this position.');
  await select(/^Yes. A shared religious faith/);
  await select('Matches');
  await select('I prefer not to assess this position.');
  await select('I prefer not to assess this position.');
  await select(/^I do not possess|^I prefer not to assess this position/);
  await select(/^I do not have a definite position|^I prefer not to assess this position/);
  await select('My existing characteristic values sufficiently express my position.');
  await select('I do not consider cultural integration policy a defining feature of my position.');
  await select(/^Shared civic membership is sufficient/);
  await select('Retain current primary · Civic Nationalism');
  await select('Save Nation result');
  await nationPage.waitForURL(/results\.html/);
  assert.deepEqual(await currentNation(), [
    {value:'civic_nationalism',agree:0.33,role:'primary'},
    {value:'religious_nationalism',agree:1,role:'secondary'}
  ]);
  assert.equal(await nationPage.locator('.nation-primary strong').textContent(),'Civic Nationalism');
  const nationIconWidths = await nationPage.locator('.nation-hierarchy img').evaluateAll(imgs => imgs.map(img => img.offsetWidth));
  const standardIconWidth = await nationPage.locator('#cat-resource_management .add-icon').evaluate(icon => icon.offsetWidth);
  assert.equal(nationIconWidths[0], standardIconWidth);
  assert(nationIconWidths[0] > nationIconWidths[1]);
  assert.equal(await nationPage.locator('.nation-feature-branch > li').count(), 1);
  assert.equal(await nationPage.locator('.nation-feature-branch .nation-add-value').count(), 0);
  const exports = await nationPage.evaluate(() => {
    const answers = HV.loadAnswers();
    const ranked = HV.closestIdeologies(answers, null, 1 + HV.CLOSEST_COUNT);
    const branchColor = getComputedStyle(document.body).getPropertyValue('--poster-red').trim();
    return Object.entries(HVImage.SIZES).map(([kind, {w,h}]) => {
      const tiles = [];
      const rules = [];
      function makeCanvas(width, height) {
        const canvas = Object.assign(document.createElement('canvas'), {width, height});
        const ctx = canvas.getContext('2d');
        const fillText = ctx.fillText.bind(ctx), fillRect = ctx.fillRect.bind(ctx);
        ctx.fillText = (label, x, y, ...rest) => {
          if (/Civic Nationalism|Religious Nationalism/.test(label)) tiles.push({label, x, y});
          fillText(label, x, y, ...rest);
        };
        ctx.fillRect = (x, y, rw, rh) => {
          if (ctx.fillStyle === branchColor && rh > rw) rules.push({x,y,h:rh});
          fillRect(x, y, rw, rh);
        };
        return canvas;
      }
      const canvas = HVImage.draw(kind, answers, ranked, {}, makeCanvas);
      return {width: canvas.width, height: canvas.height, w, h, tiles, rules};
    });
  });
  for (const {width,height,w,h,tiles,rules} of exports) {
    assert.deepEqual([width,height], [w,h]);
    const primary = tiles.find(tile => tile.label.includes('Civic Nationalism'));
    const secondary = tiles.find(tile => tile.label.includes('Religious Nationalism'));
    assert(primary && secondary && primary.y < secondary.y && primary.x < secondary.x);
    assert(rules.some(rule => rule.x < secondary.x && rule.y <= secondary.y && secondary.y < rule.y + rule.h));
  }
  const share = await nationPage.evaluate(() => HVShare.encode(HV.loadAnswers()));
  await visit(nationPage,'shared.html#r='+share);
  assert.equal(await nationPage.locator('.nation-primary strong').textContent(),'Civic Nationalism');
  assert.equal(await nationPage.locator('.nation-feature-branch > li').count(), 1);
  await nationPage.setViewportSize({width:375,height:812});
  await visit(nationPage,'results.html?mode=quiz#cat-nation');
  assert(await nationPage.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+3));
  assert.equal(await nationPage.locator('#cat-nation').getByText('Edit rating',{exact:true}).count(),0);
  await nationPage.locator('[data-nation-value="religious_nationalism"] a').press('Enter');
  await nationPage.getByRole('button',{name:'Make Primary',exact:true}).press('Enter');
  assert.equal((await currentNation()).find(row=>row.value==='religious_nationalism').role,'primary');
  await nationPage.getByRole('radio',{name:'Opposite',exact:true}).press('Space');
  await select('Done');
  await nationPage.waitForURL(/results\.html/);
  assert.equal(await nationPage.locator('.nation-primary-value').count(),0);
  assert.equal(await nationPage.locator('.nation-feature-branch').count(),0);
  assert.equal((await currentNation()).find(row=>row.value==='religious_nationalism').role,'assessed');
  await visit(nationPage,'results.html?mode=custom#cat-nation');
  await nationPage.getByRole('link',{name:'Add Primary Value',exact:true}).press('Enter');
  await nationPage.getByTitle('Localism',{exact:true}).press('Enter');
  await nationPage.waitForURL(/results\.html.*mode=custom/);
  assert.deepEqual(await currentNation(),[{value:'localism',agree:1,role:'primary'}]);
  await nationPage.getByRole('link',{name:'Add Secondary Value',exact:true}).press('Enter');
  assert.equal(await nationPage.getByTitle('Localism',{exact:true}).count(),0);
  await nationPage.getByTitle('Communitarianism',{exact:true}).press('Enter');
  await nationPage.waitForURL(/results\.html.*mode=custom/);
  assert.deepEqual(await currentNation(),[
    {value:'localism',agree:1,role:'primary'},
    {value:'communitarianism',agree:1,role:'secondary'}
  ]);
  assert(await nationPage.locator('#cat-nation img').evaluateAll(imgs =>
    imgs.every(img => getComputedStyle(img).borderRadius === '50%')));
  await nationContext.close();

  await page.setViewportSize({width:375,height:812});
  await visit(page,'quiz.html?mode=quiz');
  for (let category=1; category<=18; category++) {
    await page.getByText('Category '+category+' of 18',{exact:true}).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+3));
    await page.getByRole('button',{name:'Skip category',exact:true}).click();
  }
  await page.waitForURL(/results\.html\?mode=quiz/);
  await visit(page,'description.html?id=regionalism&cat=territorial_organization&edit=1&mode=custom');
  const dimensions = await page.getByRole('radio').evaluateAll(options =>
    options.map(option => ({ width: option.offsetWidth, height: option.offsetHeight })));
  assert(dimensions.length === 7 && dimensions.every(({ width, height }) => width >= 44 && height >= 44));
  for(const file of ['index.html','results.html?mode=custom','values.html','compare.html#m=i','axes.html','description.html?id=Legionarism&type=ideology']){
    await visit(page,file);
    const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,header:[...document.querySelectorAll('.classic-tools .hv-search,.hv-language-control,.theme-toggle-corner')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right]})}));
    assert(geometry.scroll<=geometry.width+3,file+' has horizontal overflow '+JSON.stringify(geometry));
    assert(geometry.header.every(([l,r])=>l>=-1&&r<=geometry.width+1),file+' toolbar overflows '+JSON.stringify(geometry));
  }
  assert.deepStrictEqual(errors,[],'Browser errors or broken local assets');
  console.log('Chromium: navigation, custom editor, saved profiles, independent tabs, stance filters, share links, languages and mobile widths passed.');
  await context.close();
 }finally{await browser.close();server.close();}
}
run().catch(err=>{console.error(err);server.close();process.exitCode=1;});
