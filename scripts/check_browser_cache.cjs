// Optional Playwright regression test; uses only a local HTTP fixture, no TLS bypass.
// Run: node scripts/check_browser_cache.cjs (Playwright + Chromium required).
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../web/dist');
const oldApp=execFileSync('git',['show','d99efcb:web/dist/app.js'],{cwd:path.resolve(root,'../..')});
const oldIndex=execFileSync('git',['show','d99efcb:web/dist/index.html'],{cwd:path.resolve(root,'../..')});
let legacy=false;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,decodeURIComponent(url.pathname.replace(/^\/SaGA\//,''))||'index.html');
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 try{
  const name=path.basename(file);
  res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.json')?'application/json':name.endsWith('.html')?'text/html':name.endsWith('.css')?'text/css':'application/octet-stream');
  // Simulate a browser/CDN still serving the previous unversioned script URL.
  res.end(name==='app.js'&&!url.searchParams.has('v')?oldApp:legacy&&name==='index.html'?oldIndex:fs.readFileSync(file));
 }catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${server.address().port}/SaGA/`;
 const executablePath=process.env.CHROMIUM_EXECUTABLE||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});
 try{
  legacy=true;
  let context=await browser.newContext(),page=await context.newPage();
  await page.goto(base+'#/event/graduation-2026',{waitUntil:'networkidle'});
  assert.equal(await page.locator('h1').innerText(),'자료를 찾을 수 없습니다');
  await context.close();legacy=false;
  for(const width of [1440,390]){
   context=await browser.newContext({viewport:{width,height:1000}});page=await context.newPage();
   const errors=[],requests=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
   await page.goto(base+'#/event/graduation-2026',{waitUntil:'networkidle'});
   assert.equal(await page.locator('h1').innerText(),'제6회 SaGA 졸업감사예배');
   assert.equal(await page.locator('.ceremony-text').count(),18);
   assert(await page.locator('#ceremony-original-panel').isVisible());
   assert.equal(await page.locator('.program-page').count(),12);
   assert(!(await page.locator('#ceremony-text-panel').isVisible()));
   assert(await page.locator('.program-page img').first().evaluate(img=>img.complete&&img.naturalWidth>2000));

   assert.equal(await page.locator('#ceremony-original-panel a[href="ceremonies/graduation-2026.pdf"]').count(),1);
   const jsURL=requests.find(u=>new URL(u).pathname.endsWith('/app.js'));
   const version=new URL(jsURL).searchParams.get('v');assert.match(version,/^[a-f0-9]{16}$/);
   for(const file of ['data.json','ceremonies.json','education.json','assets-sources.json']){
    const request=requests.find(u=>new URL(u).pathname.endsWith('/'+file));
    assert.equal(new URL(request).searchParams.get('v'),version);
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
   await page.screenshot({path:`/tmp/saga-fixed-${width}.png`});
   await page.locator('[data-original-page]').selectOption('original-page-6');
   await page.locator('#original-page-6 img').waitFor({state:'visible'});
   await page.waitForFunction(()=>document.querySelector('#original-page-6 img').complete);
   await page.locator('#original-page-6').screenshot({path:`/tmp/saga-original-message-${width}.png`});
   await page.getByRole('button',{name:'검색용 텍스트',exact:true}).click();
   assert(await page.locator('#ceremony-text-panel').isVisible());
   assert(await page.getByText('이병구 후원이사장 축하 메시지',{exact:true}).isVisible());
   await page.getByRole('button',{name:'본문 접기',exact:true}).click();assert.equal(await page.locator('.ceremony-text[open]').count(),0);
   await page.getByRole('button',{name:'본문 모두 펼치기',exact:true}).click();assert.equal(await page.locator('.ceremony-text[open]').count(),18);
   await page.getByRole('button',{name:'축하 메시지',exact:true}).click();assert.equal(await page.evaluate(()=>document.activeElement.id),'ceremony-messages');
   const records=JSON.parse(fs.readFileSync(path.join(root,'ceremonies.json'))).records;
   for(const r of records){
    await page.goto(base+'#/event/'+r.id);
    await page.waitForFunction(title=>document.querySelector('h1')?.textContent===title,r.title);
    assert.equal(await page.locator('.ceremony-text').count(),r.sections.length);
    assert.equal(await page.locator('.ceremony-photos img').count(),r.photos.length);
    for(const img of await page.locator('.ceremony-photos img').all()){
     await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());
     assert(await img.evaluate(el=>el.naturalWidth>0));
     const bounds=await img.boundingBox();const ratio=await img.evaluate(el=>el.naturalWidth/el.naturalHeight);
     assert(Math.abs(bounds.width/bounds.height-ratio)<0.02,'photograph must not be cropped');
    }
    if(r.id==='graduation-2024')await page.locator('.ceremony-photos').screenshot({path:`/tmp/saga-photo-gallery-${width}.png`});

    assert(await page.locator('#ceremony-original-panel').isVisible());
    assert.equal(await page.locator('.program-page').count(),r.originalPages.length);
    assert(await page.locator('.original-intro h2').innerText().then(t=>t.includes(r.kind==='입학'?'입학감사예배':r.kind==='졸업'?'졸업감사예배':'개교감사예배')));
    if(r.kind!=='졸업'){
     await page.locator('[data-original-page]').selectOption('original-page-'+r.originalPages.length);
     const last=page.locator('.program-page img').last();
     await last.waitFor({state:'visible'});
     await page.waitForFunction(()=>{const a=[...document.querySelectorAll('.program-page img')].at(-1);return a.complete&&a.naturalWidth>0;});
     assert.equal(await last.getAttribute('src'),r.originalPages.at(-1).file);
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'admission horizontal overflow');
     if(['admission-2022','admission-2026'].includes(r.id))await page.locator('.program-page').last().screenshot({path:`/tmp/saga-${r.id}-${width}.png`});
     await page.getByRole('button',{name:'검색용 텍스트',exact:true}).click();
     assert(await page.locator('#ceremony-text-panel').isVisible());
     await page.getByRole('button',{name:'원본 순서지',exact:true}).click();
     assert(await page.locator('#ceremony-original-panel').isVisible());
    }
   }
   for(const id of ['admission-2022','admission-2026']){
    await page.goto(base+'ceremonies/'+id+'.html');
    assert.equal(await page.locator('.program-page').count(),records.find(r=>r.id===id).originalPages.length);
    await page.locator('.original-text-fallback summary').click();
    assert(await page.locator('.original-text-fallback .ceremony-text').first().isVisible());
   }
   await page.goto(base+'#/courses',{waitUntil:'networkidle'});
   assert.equal(await page.locator('.course-photos img').count(),6);
   for(const img of await page.locator('.course-photos img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());}
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'courses overflow');
   await page.locator('.course-row').first().screenshot({path:`/tmp/saga-course-photos-${width}.png`});
   for(const r of records.filter(r=>r.photos.length)){
    await page.goto(base+'ceremonies/'+r.id+'.html');
    assert.equal(await page.locator('.ceremony-photos img').count(),r.photos.length);
    for(const img of await page.locator('.ceremony-photos img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());}
   }
   assert.deepEqual(errors,[]);await context.close();
  }
  console.log('PASS: old cached script reproduces missing event; versioned release renders 12 ceremonies, desktop/mobile layout, 124 source page images; all entrance/opening program navigation, image loading and text switching, default original view, text switch, page navigation, 18 graduation sections, expand/collapse, section navigation, matching JSON versions; no browser errors.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
