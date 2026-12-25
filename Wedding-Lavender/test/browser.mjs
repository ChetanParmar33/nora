// Run `npm run build` first. Checks the built site in Chromium; pictures land in .qa/
// node test/browser.mjs [opening|guest|WxH ...]   no argument = everything
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
await mkdir('.qa',{recursive:true})
const port=+(process.env.PORT??4399),server=await preview({preview:{host:'127.0.0.1',port}}),base=`http://127.0.0.1:${port}/`
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),errors=[]
// OLD=1 pretends the browser has no scroll-driven CSS animation (older iPhones, Firefox).
const old=!!process.env.OLD,tag=old?'old-':''
const open=async(w,h,o={},hash='')=>{const p=await b.newPage({viewport:{width:w,height:h},...o});if(old){await p.addInitScript(()=>{const f=CSS.supports.bind(CSS);CSS.supports=(...a)=>!String(a[0]).includes('timeline')&&f(...a)});await p.route('**/*.css',async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replaceAll('animation-timeline:','no-timeline:').replaceAll('view-timeline:','no-view:')})})}
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>r.status()>=400&&errors.push(r.url()));await p.goto(base+hash);await p.locator('[data-intro]').waitFor();await p.waitForTimeout(600);return p}
const shot=(p,n)=>p.screenshot({path:`.qa/${tag}${n}.jpg`,type:'jpeg',quality:85}),closed=p=>p.locator('[data-intro]').waitFor({state:'detached'}),pressed=p=>p.locator('.music').getAttribute('aria-pressed'),skip=async p=>{await p.getByText('Skip intro').click();await closed(p)}
async function opening(){
  const p=await open(390,844),r=await p.locator('[data-knot]').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2
  const pull=async d=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+d,{steps:10});await p.mouse.up()}
  await pull(20);await p.waitForTimeout(700);assert.equal(await pressed(p),'false','a small tug springs back');await pull(130);await p.waitForTimeout(200);assert.equal(await pressed(p),'true','music starts with the pull')
  await p.locator('.music').click();await closed(p);assert.equal(await pressed(p),'false','stays muted');await p.reload();await p.waitForTimeout(600);assert.equal(await p.locator('[data-intro]').count(),0,'once per visit')
  await p.getByRole('button',{name:'Replay invitation'}).click();await p.locator('[data-knot]').focus();await p.keyboard.press('Enter');await closed(p);await p.close()
  const n=await open(390,844,{},'#names='+encodeURIComponent('Asha<b>~रोहन'));await skip(n);assert.match(await n.title(),/^Ashab & रोहन/);assert.equal(await n.locator('h1 b').count(),1,'only the landscape ornament');await n.close();console.log('opening: tug, pull, music, once per visit, Enter, preview names')
}
async function guest(){
  const p=await open(390,844);await skip(p)
  const seat=p.locator('[data-seat]').first(),angle=()=>seat.evaluate(e=>Math.abs(new DOMMatrix(getComputedStyle(e).transform).b));await p.evaluate(()=>scrollTo(0,document.querySelector('#events').offsetTop+5));await p.waitForTimeout(5000)
  await seat.click();await p.waitForTimeout(400);assert.ok(await angle()>.03,'a push swings the seat');await p.waitForTimeout(11000);assert.ok(await angle()<.02,'and it settles')
  await p.locator('#gallery').scrollIntoViewIfNeeded();const top=()=>p.locator('#gallery figure[aria-hidden=false] figcaption').textContent(),first=await top();await p.getByRole('button',{name:'Next photo'}).click();const second=await top();assert.notEqual(second,first)
  const f=await p.locator('#gallery figure[aria-hidden=false]').boundingBox();await p.mouse.move(f.x+150,f.y+90);await p.mouse.down();await p.mouse.move(f.x+30,f.y+95,{steps:8});await p.mouse.up();assert.notEqual(await top(),second,'a flick moves on');await p.getByRole('button',{name:'Previous photo'}).click();assert.equal(await top(),second)
  assert.match(decodeURIComponent(await p.getByText('Get directions').getAttribute('href')),/Umaid Bhawan Palace, Circuit House Road, Jodhpur/);assert.equal(await p.locator('form,input').count(),0);await p.close()
  const q=await open(390,844,{reducedMotion:'reduce'});await skip(q);assert.equal(await q.locator('[data-seat]').count(),6);await q.screenshot({path:'.qa/still.jpg',fullPage:true,type:'jpeg'});await q.close();console.log('guest: swings, photo stack, map, no form, reduced motion')
}
async function size(w,h){
  const p=await open(w,h);await shot(p,`${w}-1`);await skip(p);await p.waitForTimeout(900);await shot(p,`${w}-2`)
  const total=await p.evaluate(()=>document.body.scrollHeight);for(let s=0;s<=total;s+=h*.6){await p.evaluate(s=>scrollTo(0,s),s);await p.waitForTimeout(40);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w} overflow`)}
  // The walk must end with the last swing in the middle.
  for(const [i,q,at] of [[3,'#date',0],[4,'#varmala',0],[5,'#events',0],[6,'#events',.4],[7,'#events',1],[8,'#couple',0],[9,'#gallery',0],['a','#venue',0],['b','#family',0],['c','#finale',1]]){await p.evaluate(([q,at])=>{const e=document.querySelector(q);scrollTo(0,scrollY+e.getBoundingClientRect().top+(e.offsetHeight-innerHeight)*at)},[q,at]);await p.waitForTimeout(q==='#events'?1500:900);await shot(p,`${w}-${i}`)
    if(i===7){const r=await p.locator('[data-seat]').last().boundingBox();assert.ok(Math.abs(r.x+r.width/2-w/2)<w*.12,`${w} last swing is centred ${r.x+r.width/2}`)}}
  assert.ok(await p.locator('#venue a').evaluate(e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}),`${w} directions can be pressed`)
  assert.deepEqual(await p.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)),[]);await p.close();console.log('layout',w,h)
}
const want=process.argv.slice(2),jobs=want.length?want:['opening','guest','360x740','390x844','430x932','768x1024','1366x768','1920x1080','844x390']
try{const r=await Promise.allSettled(jobs.map(j=>j==='opening'?opening():j==='guest'?guest():size(...j.split('x').map(Number))));for(const x of r)if(x.reason){console.error(x.reason.message.slice(0,500));process.exitCode=1}assert.deepEqual(errors,[])}
finally{await b.close();await server.close()}
