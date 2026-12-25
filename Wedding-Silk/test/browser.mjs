// Run `npm run build` first. Checks the built site in Chromium; pictures land in .qa/
// node test/browser.mjs [opening|guest|WxH ...]   no argument = everything
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
await mkdir('.qa',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:+(process.env.PORT??4199)}}),base=`http://127.0.0.1:${process.env.PORT??4199}/`
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),errors=[]
// OLD=1 pretends the browser has no scroll-driven CSS animation (older iPhones, Firefox).
const old=!!process.env.OLD,tag=old?'old-':''
const open=async(w,h,o={})=>{const p=await b.newPage({viewport:{width:w,height:h},...o});if(old)await p.addInitScript(()=>{const f=CSS.supports.bind(CSS);CSS.supports=(...a)=>!String(a[0]).includes('timeline')&&f(...a)});p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>r.status()>=400&&errors.push(r.url()));await p.goto(base);await p.locator('.opening.ready').waitFor();return p}
const shot=(p,n)=>p.screenshot({path:`.qa/${tag}${n}.png`})
const closed=p=>p.locator('.opening').waitFor({state:'detached'})
const lifted=p=>p.locator('.opening').evaluate(e=>e.classList.contains('lifted'))
async function opening(){
  const p=await open(390,844);await p.waitForTimeout(900)
  const pull=async d=>{await p.mouse.move(195,500);await p.mouse.down();await p.mouse.move(200,500+d,{steps:14});await p.waitForTimeout(150);await p.mouse.up()}
  await pull(70);await p.waitForTimeout(600);assert.equal(await lifted(p),false,'a small tug springs back')
  assert.equal(await p.locator('.sound').getAttribute('aria-pressed'),'true','music starts with the first touch')
  await p.locator('.sound').click();assert.equal(await p.locator('.sound').getAttribute('aria-pressed'),'false','music can be stopped')
  await pull(330);await p.waitForTimeout(100);assert.equal(await lifted(p),true,'a real pull opens');await closed(p)
  assert.equal(await p.evaluate(()=>document.activeElement.tagName),'H1');assert.equal(await p.locator('.sound').getAttribute('aria-pressed'),'false','stays muted')
  await p.reload();await p.waitForTimeout(700);assert.equal(await p.locator('.opening').count(),0,'does not repeat in one visit')
  await p.getByRole('button',{name:'Replay the opening'}).click();await p.locator('.opening.ready').waitFor();await p.keyboard.press('Enter');await p.locator('.opening.lifted').waitFor();await closed(p)
  await p.getByRole('button',{name:'Replay the opening'}).click();await p.locator('.opening.ready').waitFor();await p.waitForTimeout(400);await p.mouse.click(195,520);await p.locator('.opening.lifted').waitFor();await p.getByText('Skip').click();await closed(p)
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).overflow),'visible');await p.close();console.log('opening: tug, pull, music, focus, once per visit, Enter, tap, skip')
}
async function guest(){
  const p=await open(390,844);await p.getByText('Skip').click();await closed(p)
  await p.locator('.coins').scrollIntoViewIfNeeded();await p.waitForTimeout(300)
  for(const c of await p.locator('.coin').all()){const r=await c.boundingBox(),s=r.width;await p.mouse.move(r.x+4,r.y+6);await p.mouse.down();for(let i=0;i<8;i++)await p.mouse.move(r.x+(i%2?4:s-4),r.y+6+i*s/8,{steps:9});await p.mouse.up()}
  await p.locator('.found').waitFor();assert.match(await p.locator('.full').textContent(),/Tuesday, 26 January 2027/)
  await p.locator('.gallery').scrollIntoViewIfNeeded();const now=()=>p.locator('.gallery li.on figcaption').textContent(),first=await now()
  await p.getByRole('button',{name:'Next photo'}).click();await p.waitForTimeout(900);assert.notEqual(await now(),first);await p.locator('.gallery ul').focus();await p.keyboard.press('ArrowLeft');await p.waitForTimeout(900);assert.equal(await now(),first)
  assert.match(decodeURIComponent(await p.getByText('Get directions').getAttribute('href')),/Umaid Bhawan Palace, Circuit House Road, Jodhpur/)
  assert.equal(await p.locator('form,input').count(),0);assert.equal(await p.locator('h1').count(),1);await p.close()
  const q=await open(390,844,{reducedMotion:'reduce'});await q.keyboard.press('Enter');await closed(q);assert.equal(await q.locator('.full').isVisible(),true)
  await q.screenshot({path:'.qa/still.png',fullPage:true});await q.close();console.log('guest: scratch, gallery, map, no form, reduced motion')
}
async function size(w,h){
  const p=await open(w,h);await p.waitForTimeout(900);await shot(p,`${w}-1silk`);await p.getByText('Skip').click();await p.waitForTimeout(3300);await shot(p,`${w}-2hero`)
  await p.locator('.show').click();await p.waitForTimeout(1200);const total=await p.evaluate(()=>document.body.scrollHeight)
  for(let s=0;s<=total;s+=h*.5){await p.evaluate(s=>scrollTo(0,s),s);await p.waitForTimeout(50);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w} overflow`)}
  for(const [i,q] of [[3,'.card'],[4,'.found'],[5,'.gallery'],[6,'.venue'],[9,'.vows'],['9end','.events']]){await p.evaluate(q=>scrollTo(0,scrollY+document.querySelector(q.split('|')[0]).getBoundingClientRect().top-(q=='.events'?innerHeight:0)),q);await p.waitForTimeout(900);await shot(p,`${w}-${i}`)}
  // Each celebration's words must fit inside its own panel.
  for(let i=0;i<6;i++){await p.evaluate(i=>{const o=document.querySelector('.events ol'),l=o.children[0].offsetHeight;scrollTo(0,scrollY+o.getBoundingClientRect().top+i*l)},i);await p.waitForTimeout(i==1?1500:350);if(i==1)await shot(p,`${w}-7event`)
    const [t,a]=await p.evaluate(i=>{const l=document.querySelectorAll('.events li')[i];return [l.querySelector('.txt'),l.querySelector('article')].map(e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom,r.left,r.right]})},i);assert.ok(t[0]>=a[0]-1&&t[1]<=a[1]+1&&t[2]>=0&&t[3]<=w+1,`${w} event ${i} fits ${t} ${a}`)}
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(6500);await shot(p,`${w}-8end`)
  const [road,bye]=await p.evaluate(()=>[document.querySelector('.road').getBoundingClientRect().top,document.querySelector('.tap').getBoundingClientRect().bottom]);assert.ok(bye<road+(road-bye<0?40:0),`${w} baraat stays below the words ${bye} ${road}`)
  assert.ok(await p.locator('.venue a').evaluate(e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}),`${w} directions can be pressed`)
  assert.deepEqual(await p.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)),[]);await p.close();console.log('layout',w,h)
}
// The terrace painting already holds the couple; a second picture over it shows them twice when things move.
assert.equal((await import('node:fs')).readFileSync('src/view.ts','utf8').match(/scene tall.*?<\/div><\/div>/)[0].split('img(').length,2)
const want=process.argv.slice(2),jobs=want.length?want:['opening','guest','360x740','430x932','768x1024','1366x768','1920x1080','844x390']
try{const r=await Promise.allSettled(jobs.map(j=>j==='opening'?opening():j==='guest'?guest():size(...j.split('x').map(Number))));for(const x of r)if(x.reason){console.error(x.reason.message.slice(0,500));process.exitCode=1}assert.deepEqual(errors,[])}
finally{await b.close();await server.close()}
