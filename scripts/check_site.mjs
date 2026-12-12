// Render public routes and exercise meaningful catalogue edge cases without a browser.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'../web/dist');
const records=JSON.parse(fs.readFileSync(path.join(root,'data.json'),'utf8')).items;
const photoSources=JSON.parse(fs.readFileSync(path.join(root,'assets-sources.json'),'utf8'));
const source=fs.readFileSync(path.join(root,'app.js'),'utf8');
const stub={addEventListener(){},setAttribute(){},removeAttribute(){},classList:{remove(){},toggle(){}}};
const ctx=vm.createContext({document:{querySelector:()=>stub,addEventListener(){}},window:{},location:{hash:''},URLSearchParams,fetch:()=>new Promise(()=>{}),console});
vm.runInContext(source,ctx);
ctx.educationData=JSON.parse(fs.readFileSync(path.join(root,"education.json"),"utf8"));ctx.records=records;ctx.photoSources=photoSources;ctx.ceremonyData=JSON.parse(fs.readFileSync(path.join(root,"ceremonies.json"),"utf8"));
vm.runInContext('items=records;assets=photoSources;education=educationData;installCeremonies(ceremonyData)',ctx);
const evaluate=expression=>vm.runInContext(expression,ctx);
const render=expression=>{const h=evaluate(expression);assert(h.includes('<'));assert(!h.includes('undefined'));return h;};
for(const e of ['home()','about()','aboutSite()','overview(new URLSearchParams())','coursesPage()','peoplePage()','credits()','eventsPage(new URLSearchParams())','library(new URLSearchParams())','missing()'])render(e);
for(const id of records.map(x=>x.id)){ctx.recordId=id;render('resource(recordId)');}
for(const id of ['oh','lee','baek'])render(`personDetail('${id}')`);
for(const id of ['saga','sarang','nepes'])render(`organizationDetail('${id}')`);
for(const e of evaluate('events.map(e=>e.id)')){ctx.eventId=e;render('eventDetail(eventId)');}
assert(render("library(new URLSearchParams({q:'이병구'}))").includes('네패스'));
assert(render("library(new URLSearchParams({q:'존재하지않는자료zzz'}))").includes('조건에 맞는 자료가 없습니다'));
const combined=render("library(new URLSearchParams({type:'교회 뉴스룸',year:'2024',q:'입학'}))");
assert(combined.includes('church_3815'));assert(!combined.includes('church_3938'));
assert(render("library(new URLSearchParams({q:'<script>alert(1)</script>'}))").includes('&lt;script&gt;'));assert(!render("library(new URLSearchParams({q:'<script>alert(1)</script>'}))").includes('<script>'));
assert(render("eventsPage(new URLSearchParams({kind:'졸업',year:'2027'}))").includes('등록 행사가 없습니다'));
assert(render("library(new URLSearchParams({page:'999'}))").includes('aria-current="page"'));
const ids=new Set(records.map(r=>r.id));assert.equal(ids.size,185);
for(const p of evaluate('people'))for(const id of p.sources)assert(ids.has(id),id);
for(const e of evaluate('events'))for(const id of e.sources)assert(ids.has(id),id);
for(const r of records){assert(/^https?:\/\//.test(r.url));for(const n of r.people)assert(evaluate('people.map(p=>p.name)').includes(n));}
for(const a of photoSources){assert(fs.existsSync(path.join(root,a.file)));if(!a.source.startsWith('https://')){assert(a.source.startsWith('SaGA 제공 · '));assert(a.processing);assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,a.file))).digest('hex'),a.sha256);}}
const allHtml=['home()','about()','aboutSite()','coursesPage()','peoplePage()','credits()','eventsPage(new URLSearchParams())','eventDetail("graduation-2022")',...records.map(r=>`resource(${JSON.stringify(r.id)})`)].map(render).join('');
for(const match of allHtml.matchAll(/src="(assets\/[^"]+)"/g))assert(fs.existsSync(path.join(root,match[1])),match[1]);
assert(!allHtml.includes('내 서재'));assert(!allHtml.includes('한옥'));
assert.equal(evaluate('events.find(e=>e.id==="opening-2021").date'),'2021.03.06');
assert.equal(evaluate('events.find(e=>e.id==="admission-2026").dateLabel'),'행사일 · 순서지 기준');
// A matrix cell must lead to the same count in the filtered catalogue.
const matrix=evaluate('matrixData(items)');
assert.equal(matrix.total,records.length);
assert.equal(matrix.rows.reduce((n,r)=>n+r.total,0),records.length);
assert.equal(matrix.rows.at(-1).year,'미표시');
assert.equal(matrix.unclassified,records.filter(r=>!r.courses.length).length);
assert(render('home()').includes('연도 × 교육과정 자료 현황'));
assert(render('overview(new URLSearchParams())').includes('게시연도 미표시'));
for(const type of evaluate('kinds')) {
 ctx.matrixType=type;
 const html=render('matrixView(matrixType)');
 const expected=records.filter(r=>type==='전체'||evaluate(`shortKind(${JSON.stringify(r)})`)===type).length;
 assert.equal(evaluate('matrixData(items,matrixType).total'),expected);
 for(const match of html.matchAll(/class="matrix-count [^"]+" href="([^"]+)"[^>]*>(\d+)/g)) {
  ctx.matrixParams=new URLSearchParams(match[1].split('?')[1]);
  const result=render('library(matrixParams)');
  const count=Number(result.match(/검색 결과 <span>(\d+)<\/span>/)[1]);
  assert.equal(count,Number(match[2]),match[1]);
 }
}
ctx.fixture=[{id:'a',year:'2026',courses:['예배','제자훈련'],category:'SaGA 소식지'},{id:'b',year:'미표시',courses:[],category:'SaGA 영상 게시물'}];
const fixtureMatrix=evaluate('matrixData(fixture)');
assert.equal(fixtureMatrix.total,2);assert.equal(fixtureMatrix.counts[0],1);assert.equal(fixtureMatrix.counts[1],1);assert.equal(fixtureMatrix.unclassified,1);
assert.equal(evaluate('matrixData([...fixture,fixture[0]]).total'),2);
assert(render("overview(new URLSearchParams({type:'<script>'}))").includes('전체 자료 유형'));
assert(!render("matrixView('언론보도')").includes('aria-label="등록 자료 없음" href='));
const site=render('aboutSite()');
for(const text of ['AX Frontier','정지영 교학실장','앞으로의 발전 방향','운영 중','계획','mailto:saga@saga121.com','aria-current="page"']) assert(site.includes(text),text);
assert(!/\d+\s*명/.test(site),'site intro must not state unverified headcounts');
assert(render('library(new URLSearchParams())').includes('href="#/overview"'));
assert(render('peoplePage()').includes('href="#/events"'));
assert(render('home()').includes('href="#/about-site"'));
console.log('PASS: public pages, searches, source references and assets; matrix unique totals, missing years, multi-course memberships, all six type filters and every nonzero cell link match catalogue results.');

assert.equal(ctx.ceremonyData.records.length,12);
assert.equal(evaluate('events.length'),13);
assert(render('eventDetail("graduation-2026")').includes('제6기 졸업생 230명'));
assert(render('eventDetail("graduation-2026")').includes('찬양'));
assert(render('library(new URLSearchParams({q:"영적 사관학교"}))').includes('graduation-2026'));
assert(render('eventDetail("admission-2026")').includes('위탁의 기도'));
assert.equal(evaluate('events.find(e=>e.id==="admission-2026").date'),'2026.02.21');
for(const c of ctx.ceremonyData.records){
 assert(c.sections.some(s=>s.category==='program'));
 assert(c.sections.reduce((n,s)=>n+s.paragraphs.join('').length,0)>1000);
 assert(fs.existsSync(path.join(root,c.pdf.file)));
 for(const p of c.photos)assert(fs.existsSync(path.join(root,p.file)));
 for(const v of c.videos){assert(ids.has(v.sourceId));assert(/^https:\/\//.test(v.url));}
 const html=render(`eventDetail(${JSON.stringify(c.id)})`);
 assert(!html.includes('<video'));assert(!html.includes('<iframe'));
}
console.log('PASS: 12 ceremony HTML records, corrected event dates, full-text search, PDF/photo links, external-only video policy.');

assert(render("educationPage()").includes("교역자 교육 예정안"));
assert.equal(ctx.educationData.lectures.length,4);

assert(render("educationPage()").includes("교역자를 대상으로 AX 교육이 진행"));
assert(!render("educationPage()").includes("교역자·직원·성도 AX Frontier를 대상으로 교육이 진행"));

assert(!render("aboutSite()").includes("교역자와 직원, 성도 가운데"));
assert(render("aboutSite()").includes("직원·AX Frontier 교육은 아직 진행하지 않았습니다"));
assert(render("educationPage()").includes("aria-current=\"page\""));

// Script and data share a content-derived release URL, including JSON-only releases.
const indexHtml=fs.readFileSync(path.join(root,'index.html'),'utf8');
const releaseFiles=['app.js','styles.css','data.json','ceremonies.json','education.json','assets-sources.json'];
const digest=createHash('sha256');
releaseFiles.forEach((f,i)=>{if(i)digest.update(Buffer.from([0]));digest.update(fs.readFileSync(path.join(root,f)));});
const release=digest.digest('hex').slice(0,16);
assert(indexHtml.includes(`src="app.js?v=${release}" data-version="${release}"`));
assert(source.includes("{cache:'no-cache'}"));
assert(source.includes(".map(loadPublicJSON)"));
console.log('PASS: content-versioned entry point and revalidated public JSON.');

const originalRecords=ctx.ceremonyData.records.filter(c=>c.originalPages?.length);
assert.equal(originalRecords.length,12);
assert.equal(originalRecords.reduce((n,c)=>n+c.originalPages.length,0),124);
for(const c of originalRecords){
 assert.equal(c.originalPages.length,c.pdf.sourcePages.length);
 assert.equal(c.originalRendering.sourcePdfSha256,c.pdf.sha256);
 for(const p of c.originalPages){
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,p.file))).digest('hex'),p.sha256);
  assert.equal(p.sourcePage,c.pdf.sourcePages[p.page-1]);
 }
 const html=render(`eventDetail(${JSON.stringify(c.id)})`);
 assert(html.includes('data-reading-panel="text" hidden'));
 assert(html.includes(c.originalPages[0].file));
 const standalone=fs.readFileSync(path.join(root,'ceremonies',c.id+'.html'),'utf8');
 assert(standalone.includes(c.originalPages[0].file.replace('ceremonies/','')));
}
console.log('PASS: 12 original ceremony viewers, 124 source image hashes and page mappings, HTML fallback.');

// Reviewed photos must reach their real event/course, and static pages must resolve nested paths.
const addedPhotos=photoSources.filter(p=>p.sourceFilename);
assert.equal(addedPhotos.length,17);
assert.equal(new Set(addedPhotos.map(p=>p.file)).size,17);
for(const p of addedPhotos){
 assert(p.publicationBasis);assert(p.width>0&&p.height>0);
 if(p.eventId){
  const c=ctx.ceremonyData.records.find(c=>c.id===p.eventId);
  assert(c.photos.some(x=>x.file===p.file));
  const html=render(`eventDetail(${JSON.stringify(p.eventId)})`);
  assert(html.indexOf('class="ceremony-photos"')<html.indexOf('id="ceremony-original-panel"'));
  const standalone=fs.readFileSync(path.join(root,'ceremonies',p.eventId+'.html'),'utf8');
  assert(standalone.includes('../'+p.file));
 }else{assert(p.courseId);assert(render('coursesPage()').includes(p.file));}
}
for(const p of addedPhotos.filter(p=>p.sourceFilename.startsWith('KakaoTalk_20240219'))){assert.equal(p.eventId,'admission-2023');assert(p.note.includes('2023'));}
assert(!render('credits()').includes('href="SaGA 제공'));
console.log('PASS: 17 reviewed photographs, year correction, event/course placement, SHA-256 and static image links.');
