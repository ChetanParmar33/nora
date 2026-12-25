// Run `npm run site` first. Checks the shop together with the designs; pictures land in .qa/
// node test/browser.mjs [first|demo|find|WxH ...]   no argument = everything
import assert from 'node:assert/strict'
import { mkdir, readdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
await mkdir('.qa',{recursive:true})
const port=+(process.env.PORT??4599),server=await preview({configFile:false,build:{outDir:'site'},preview:{host:'127.0.0.1',port}}),base=`http://127.0.0.1:${port}/`,b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),errors=[]
const open=async(w,h,at='index.html',{first,...o}={})=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<900,isMobile:w<900,...o}),p=await c.newPage();if(!first)await c.addInitScript(()=>{try{sessionStorage.nora='1'}catch{}});c.on('page',q=>q.on('pageerror',e=>errors.push(e.message)));p.on('pageerror',e=>/ViewTransition opt-in/.test(e.message)||errors.push(e.message));c.on('response',r=>r.status()>=400&&errors.push(r.url()));await p.goto(base+at);return p}
const shot=(p,n)=>p.screenshot({path:`.qa/${n}.jpg`,type:'jpeg',quality:85})
async function first(){
  const p=await open(390,844,'index.html',{first:true}),shut=()=>p.evaluate(()=>document.documentElement.className);await p.waitForTimeout(700);assert.match(await shut(),/arrive shut/);assert.ok(await p.locator('.curtain').isVisible());const y=await p.locator('.top').evaluate(e=>e.getBoundingClientRect().top);assert.equal(y,0,'nothing jumps when the curtain goes')
  await p.locator('.curtain').waitFor({state:'detached',timeout:9000});assert.equal(await shut(),'');assert.ok(await p.locator('h1').isVisible());await p.reload();await p.waitForTimeout(300);assert.ok(!await p.locator('.curtain').isVisible(),'once per visit');await p.context().close()
  const q=await open(390,844,'index.html',{first:true});await q.waitForTimeout(300);await q.locator('.curtain').click();await q.locator('.curtain').waitFor({state:'detached',timeout:3500});await q.context().close()
  const r=await open(390,844,'index.html',{first:true,reducedMotion:'reduce'});assert.ok(!await r.locator('.curtain').isVisible());await r.context().close()
  const n=await open(390,844,'index.html',{first:true,javaScriptEnabled:false});assert.ok(await n.locator('h1').isVisible()&&!await n.locator('.curtain').isVisible(),'works without scripts');await n.context().close();console.log('first: curtain, once per visit, tap to skip, reduced motion, no script')
}
async function demo(){
  const p=await open(1366,768);await p.locator('.names .on [data-demo]').click();const f=p.frameLocator('.viewer iframe');await f.locator('.opening.ready').waitFor();await p.waitForTimeout(900);await shot(p,'demo');await f.locator('.seal').dispatchEvent('click');await f.locator('.opening').waitFor({state:'detached'});await p.waitForTimeout(900);await shot(p,'demo-open')
  assert.match(decodeURIComponent(await p.locator('[data-buy]').getAttribute('href')),/the Mithaas invitation/);await p.keyboard.press('Escape');await p.locator('.viewer').waitFor({state:'hidden',timeout:3000});await p.waitForTimeout(100);assert.equal(await p.locator('.viewer iframe').getAttribute('src'),'about:blank','music stops with the demo')
  for(const [n,q] of [['Panchhi','.opening .him'],['Gathbandhan','.opening .needle'],['Nazrana','.opening'],['Jheel','.opening'],['Resham','.opening'],['Lavender','[data-intro]']]){await p.locator('.card',{hasText:n}).locator('[data-demo]').click();await f.locator(q).waitFor();await p.locator('.close').click()}await p.context().close()
  const m=await open(390,844),[q]=await Promise.all([m.context().waitForEvent('page'),m.locator('.names .on [data-demo]').click()]);await q.locator('.opening').waitFor();assert.match(await q.title(),/Neha/);await m.context().close();console.log('demo: opens in a phone here, stops on close, opens directly on a phone')
}
async function find(){
  const p=await open(390,844,'designs.html'),n=()=>p.locator('.card:not(.own):visible').count();assert.equal(await n(),7);await p.fill('#search','green');assert.equal(await n(),1);await p.fill('#search','zzz');assert.equal(await n(),0);assert.match(await p.locator('.count').textContent(),/Tell us/);await p.fill('#search','');await p.getByRole('button',{name:'Garden'}).click();assert.equal(await n(),1);assert.equal(await p.locator('.count').textContent(),'1 design')
  await p.locator('.burger').click();await p.waitForTimeout(200);assert.ok(await p.locator('#menu').isVisible());await shot(p,'menu');await p.locator('#menu').getByText('Resham').click();await p.waitForURL('**/design-silk.html');await p.context().close()
  const h=await open(390,844);await h.locator('.names [data-go="1"]').click();assert.equal(await h.locator('.names .on h2').textContent(),'Panchhi');await h.waitForTimeout(1500);assert.equal(await h.locator('.stage video').evaluateAll(v=>v.filter(x=>!x.paused).length),1,'only the front film plays');await h.context().close()
  const d=await open(1366,768);await d.locator('.drop').hover();await d.waitForTimeout(400);assert.ok(await d.locator('.panel').isVisible());await shot(d,'dropdown');await d.locator('.inside li').nth(3).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await d.waitForTimeout(700);assert.equal(await d.locator('.hold img.on').evaluate(e=>[...e.parentElement.children].indexOf(e)),3,'the phone follows the list');await d.context().close()
  const c=await open(1200,800,'how-it-works.html',{permissions:['clipboard-write','clipboard-read']});await c.locator('[data-copy]').click();await c.locator('[data-copy]').getByText('Copied').or(c.locator('[data-copy]',{hasText:/^Copied$/})).waitFor({timeout:4000});assert.match(await c.evaluate(()=>navigator.clipboard.readText()),/Six photos/);await c.context().close();console.log('find: search, filters, menu, carousel, copy list')
}
async function size(w,h){
  for(const n of (await readdir('site')).filter(f=>f.endsWith('.html'))){const p=await open(w,h,n);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w} ${n} overflow`);await p.waitForTimeout(500);await shot(p,`${w}-${n.slice(0,-5)}`)
    assert.ok(await p.locator('.card').evaluateAll(l=>l.every(e=>e.getBoundingClientRect().right<=innerWidth)),`${w} ${n} cards fit`)
    assert.equal(await p.locator('h1').count(),1,n);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('a.btn,button,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<44||r.left<0||(r.right>innerWidth+1&&!e.closest('ol,ul')))}).map(e=>e.textContent)),[],`${w} ${n} buttons`)
    if(n==='index.html'){let i=1;for(const s of await p.locator('main>section').all()){await s.evaluate(e=>scrollTo({top:e.offsetTop-64,behavior:'instant'}));await p.waitForTimeout(500);await shot(p,`${w}-home-${i++}`)}}await p.context().close()}
  console.log('layout',w,h)
}
const want=process.argv.slice(2),jobs=want.length?want:['first','demo','find','360x740','768x1024','1024x768','844x390','1366x768','1920x1080']
try{const r=await Promise.allSettled(jobs.map(j=>j==='first'?first():j==='demo'?demo():j==='find'?find():size(...j.split('x').map(Number))));for(const x of r)if(x.reason){console.error(x.reason.message.slice(0,600));process.exitCode=1}assert.deepEqual(errors,[])}finally{await b.close();await server.close()}
