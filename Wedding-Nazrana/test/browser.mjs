// Run `npm run build` first. Checks the built site in Chromium; pictures land in .qa/
// node test/browser.mjs [opening|guest|smooth|WxH ...]   no argument = everything
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
await mkdir('.qa',{recursive:true})
const port=+(process.env.PORT??4298),server=await preview({preview:{host:'127.0.0.1',port}}),base=`http://127.0.0.1:${port}/`
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),errors=[]
const open=async(w,h,o={},hash='')=>{const p=await b.newPage({viewport:{width:w,height:h},...o});p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>r.status()>=400&&errors.push(r.url()));await p.goto(base+hash);if(!hash.includes('skip'))await p.locator('.opening.ready').waitFor();return p}
const shot=(p,n)=>p.screenshot({path:`.qa/${n}.jpg`,type:'jpeg',quality:85}),closed=p=>p.locator('.opening').waitFor({state:'detached'}),pressed=p=>p.locator('.sound').getAttribute('aria-pressed')
async function opening(){
  const p=await open(390,844),c=await p.locator('.opening .casket').boundingBox(),x=c.x+c.width/2,y=c.y+c.height*.5
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-40,{steps:4});await p.mouse.up();await p.waitForTimeout(500);assert.equal(await p.locator('.opening.lift').count(),0,'a small lift falls shut again')
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-170,{steps:8});await p.mouse.up();await p.locator('.opening.lift').waitFor();assert.equal(await pressed(p),'true','music starts with the lid');await p.locator('.opening.through').waitFor();await closed(p)
  assert.equal(await p.evaluate(()=>document.activeElement.tagName),'H1');await p.locator('.sound').click();assert.equal(await pressed(p),'false','music can be stopped')
  await p.reload();await p.waitForTimeout(700);assert.equal(await p.locator('.opening').count(),0,'does not repeat in one visit')
  await p.getByRole('button',{name:'Replay the opening'}).click();await p.locator('.opening.ready').waitFor();await p.keyboard.press('Enter');await p.locator('.opening.lit').waitFor();await p.getByText('Skip').click();await closed(p);await p.waitForTimeout(3000)
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).overflow),'visible');assert.equal(await p.evaluate(()=>document.querySelector('main').inert),false);await p.close()
  const n=await open(390,844,{},'#names='+encodeURIComponent('Asha<b>~रोहन'));await n.locator('.opening .casket').click();await closed(n);assert.equal(await n.title(),'Ashab & रोहन are getting married');assert.equal(await n.locator('h1 b').count(),0);await n.close();console.log('opening: drag, small drag, tap, Enter, skip, music, focus, once per visit, names')
}
async function guest(){
  const p=await open(390,844,{hasTouch:true,isMobile:true},'#skip'),put=(q)=>p.evaluate(q=>document.querySelector(q).scrollIntoView({block:'center'}),q)
  await put('.bangles');const k=await p.locator('.bangle').first().boundingBox();await p.mouse.move(200,k.y+40);await p.mouse.down();await p.mouse.move(320,k.y+40,{steps:5});await p.mouse.up();await p.locator('.bangle.set').waitFor();await p.locator('.date.done').waitFor() // the other two turn by themselves
  const seen=await p.locator('.bangle').evaluateAll(l=>l.map(e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll('b')].find(b=>{const q=b.getBoundingClientRect();return Math.abs(q.left+q.width/2-r.left-r.width/2)<6}).textContent}));assert.deepEqual(seen,['26','Jan','2027']);assert.match(await p.locator('.full').textContent(),/Tuesday, 26 January 2027/)
  await put('.events li');await p.locator('.box.in').first().waitFor();await p.locator('.box').first().click();assert.equal(await p.locator('.box.shut').count(),1);await p.locator('.box').first().click();assert.equal(await p.locator('.box.shut').count(),0)
  await put('.locket');await p.locator('.locket.in').first().waitFor()
  await put('.deck');await p.waitForTimeout(300);const at=()=>p.locator('.photo').evaluateAll(l=>l.findIndex(e=>e.style.getPropertyValue('--n')==='0'));await p.locator('.deck').click();await p.waitForTimeout(900);assert.equal(await at(),1);const d=await p.locator('.deck').boundingBox();await p.mouse.move(200,d.y+150);await p.mouse.down();await p.mouse.move(80,d.y+150,{steps:5});await p.mouse.up();await p.waitForTimeout(900);assert.equal(await at(),2,'one swipe, one photograph')
  assert.match(decodeURIComponent(await p.getByText('Get directions').getAttribute('href')),/Umaid Bhawan Palace, Circuit House Road, Jodhpur/);assert.equal(await p.locator('form,input').count(),0);assert.equal(await p.locator('h1').count(),1)
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(500);await p.locator('.last').click();await p.waitForTimeout(400);await p.close()
  const q=await open(390,844,{reducedMotion:'reduce'});await q.keyboard.press('Enter');await closed(q);await q.evaluate(()=>document.querySelector('.bangles').scrollIntoView({block:'center'}));await q.locator('.date.done').waitFor();await q.screenshot({path:'.qa/still.jpg',fullPage:true,type:'jpeg'});await q.close();console.log('guest: bangles, boxes, lockets, deck, map, no form, reduced motion')
}
// A finger flicking down the page on a phone four times slower than this computer.
async function smooth(){
  const p=await open(390,844,{hasTouch:true,isMobile:true,deviceScaleFactor:2},'#skip'),c=await p.context().newCDPSession(p);await p.waitForTimeout(4000);await c.send('Emulation.setCPUThrottlingRate',{rate:4})
  const total=await p.evaluate(()=>{window.gaps=[];let l=performance.now();const f=t=>{gaps.push([t-l,scrollY]);l=t;requestAnimationFrame(f)};requestAnimationFrame(f);return document.body.scrollHeight})
  for(let y=0;y<total;y+=560)await c.send('Input.synthesizeScrollGesture',{x:195,y:600,yDistance:-560,speed:1500,gestureSourceType:'touch'})
  const g=await p.evaluate(()=>gaps),late=g.filter(([d])=>d>25);console.log(`smooth: ${g.length} frames, ${(late.length/g.length*100).toFixed(1)}% late, worst ${Math.max(...g.map(x=>x[0])).toFixed(0)}ms, at`,late.slice(0,12).map(([d,y])=>`${y|0}:${d|0}`).join(' '));assert.ok(late.length/g.length<.05);await p.close()
}
async function size(w,h){
  const p=await open(w,h);await p.waitForTimeout(1500);await shot(p,`${w}-1`);await p.locator('.opening .casket').click();await p.locator('.opening.door').waitFor();await p.waitForTimeout(800);await shot(p,`${w}-2`);await closed(p);await p.waitForTimeout(2600);await shot(p,`${w}-3`)
  const total=await p.evaluate(()=>document.body.scrollHeight);for(let s=0;s<=total;s+=h*.6){await p.evaluate(s=>scrollTo(0,s),s);await p.waitForTimeout(40);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w} overflow`)}
  for(const k of await p.locator('.bangle').all())await k.click();await p.waitForTimeout(1800)
  for(const [i,q,d] of [[4,'.letter',0],[5,'.date',0],[6,'.events',h*.5],[7,'.couple',0],[8,'.gallery',0],[9,'.venue',0],['a','.family',0],['b','.finale',h]]){await p.evaluate(([q,d])=>scrollTo(0,scrollY+document.querySelector(q).getBoundingClientRect().top+d),[q,d]);await p.waitForTimeout(1500);await shot(p,`${w}-${i}`)}
  assert.ok(await p.locator('.venue a').evaluate(e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}),`${w} directions can be pressed`)
  assert.deepEqual(await p.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)),[]);await p.close();console.log('layout',w,h)
}
const want=process.argv.slice(2),jobs=want.length?want:['opening','guest','smooth','320x568','360x740','390x844','430x932','768x1024','1366x768','1920x1080','844x390']
try{const r=await Promise.allSettled(jobs.map(j=>j==='opening'?opening():j==='guest'?guest():j==='smooth'?smooth():size(...j.split('x').map(Number))));for(const x of r)if(x.reason){console.error(x.reason.message.slice(0,500));process.exitCode=1}assert.deepEqual(errors,[])}
finally{await b.close();await server.close()}
