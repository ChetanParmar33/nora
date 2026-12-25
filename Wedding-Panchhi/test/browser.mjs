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
const seat=async(p,q)=>{const r=await p.locator(q).boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
async function opening(){
  const p=await open(390,844),[x,y]=await seat(p,'.him'),[hx,hy]=await seat(p,'.her')
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+30,y-20,{steps:4});await p.mouse.up();await p.waitForTimeout(1000);assert.equal(await p.locator('.opening.met').count(),0,'a small drag brings him back')
  await p.mouse.move(...await seat(p,'.him'));await p.mouse.down();await p.mouse.move(hx-90,hy+10,{steps:12});await p.locator('.opening.met').waitFor();await p.mouse.up();assert.equal(await pressed(p),'true','music starts when they meet');await p.locator('.opening.bloomed').waitFor();await closed(p)
  assert.equal(await p.evaluate(()=>document.activeElement.tagName),'H1');await p.locator('.sound').click();assert.equal(await pressed(p),'false','music can be stopped')
  await p.reload();await p.waitForTimeout(700);assert.equal(await p.locator('.opening').count(),0,'does not repeat in one visit')
  await p.getByRole('button',{name:'Replay the opening'}).click();await p.locator('.opening.ready').waitFor();await p.keyboard.press('Enter');await p.locator('.opening.met').waitFor();await p.getByText('Skip').click();await closed(p);await p.waitForTimeout(4000)
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).overflow),'visible');assert.equal(await p.evaluate(()=>document.querySelector('main').inert),false);await p.close()
  const n=await open(390,844,{},'#names='+encodeURIComponent('Asha<b>~रोहन'));await shot(n,'hindi-1');await n.locator('.him').dispatchEvent('click');await closed(n);assert.equal(await n.title(),'Ashab & रोहन are getting married');assert.equal(await n.locator('h1 b').count(),0);await n.waitForTimeout(2500);await shot(n,'hindi-2');await n.close();console.log('opening: drag, small drag, Enter, skip, music, focus, once per visit, names')
}
async function guest(){
  const p=await open(390,844,{hasTouch:true,isMobile:true},'#skip'),put=(q)=>p.evaluate(q=>document.querySelector(q).scrollIntoView({block:'center'}),q),spin=()=>p.locator('.wheel ul').evaluate(e=>parseFloat(e.style.getPropertyValue('--r'))||0)
  await put('.row');await p.locator('.date.done').waitFor();assert.deepEqual(await p.locator('.house b').allTextContents(),['26','Jan','2027'],'the doors open by themselves');assert.match(await p.locator('.full').textContent(),/Tuesday, 26 January 2027/)
  await put('.events li');await p.locator('.fan.in').first().waitFor();await p.waitForTimeout(1500);await p.locator('.fan').first().dispatchEvent('click');assert.equal(await p.locator('.fan.shut').count(),1,'a fan closes when touched')
  const a=await p.locator('.guide').evaluate(e=>e.style.transform);await p.evaluate(()=>scrollBy(0,500));await p.waitForTimeout(300);assert.notEqual(await p.locator('.guide').evaluate(e=>e.style.transform),a,'the bird follows the guest')
  await put('.person');await p.locator('.person.in').first().waitFor()
  await put('.wheel');await p.waitForTimeout(900);const [x,y]=await seat(p,'.wheel'),r=await spin();await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-150,y,{steps:6});await p.mouse.up();assert.ok(await spin()<r-30,'photographs turn with the finger')
  assert.match(decodeURIComponent(await p.getByText('Get directions').getAttribute('href')),/Umaid Bhawan Palace, Circuit House Road, Jodhpur/);assert.equal(await p.locator('form,input').count(),0);assert.equal(await p.locator('h1').count(),1)
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(500);await p.locator('.home').dispatchEvent('click');await p.locator('.flock').first().waitFor();await p.locator('.flock').first().waitFor({state:'detached'});await p.close()
  const q=await open(390,844,{reducedMotion:'reduce'});await q.keyboard.press('Enter');await closed(q);await q.locator('.house').first().click();await q.locator('.house').nth(1).click();await q.locator('.house').nth(2).click();await q.locator('.date.done').waitFor();await q.screenshot({path:'.qa/still.jpg',fullPage:true,type:'jpeg'});await q.close();console.log('guest: doors, fans, guide, portraits, wheel, map, nest, no form, reduced motion')
}
// A finger flicking down the page on a phone four times slower than this computer.
async function smooth(){
  const p=await open(390,844,{hasTouch:true,isMobile:true,deviceScaleFactor:2},'#skip'),c=await p.context().newCDPSession(p);await p.waitForTimeout(4000);await c.send('Emulation.setCPUThrottlingRate',{rate:4})
  const total=await p.evaluate(()=>{window.gaps=[];let l=performance.now();const f=t=>{gaps.push([t-l,scrollY]);l=t;requestAnimationFrame(f)};requestAnimationFrame(f);return document.body.scrollHeight})
  for(let y=0;y<total;y+=560)await c.send('Input.synthesizeScrollGesture',{x:195,y:600,yDistance:-560,speed:1500,gestureSourceType:'touch'})
  const g=await p.evaluate(()=>gaps),late=g.filter(([d])=>d>25);console.log(`smooth: ${g.length} frames, ${(late.length/g.length*100).toFixed(1)}% late, worst ${Math.max(...g.map(x=>x[0])).toFixed(0)}ms, at`,late.slice(0,12).map(([d,y])=>`${y|0}:${d|0}`).join(' '));assert.ok(late.length/g.length<.05);await p.close()
}
async function size(w,h){
  const p=await open(w,h);await p.waitForTimeout(1500);await shot(p,`${w}-1`);await p.locator('.him').dispatchEvent('click');await p.locator('.opening.bloomed').waitFor();await p.waitForTimeout(700);await shot(p,`${w}-2`);await closed(p);await p.waitForTimeout(2600);await shot(p,`${w}-3`)
  const total=await p.evaluate(()=>document.body.scrollHeight);for(let s=0;s<=total;s+=h*.6){await p.evaluate(s=>scrollTo(0,s),s);await p.waitForTimeout(40);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w} overflow`)}
  await p.evaluate(()=>document.querySelectorAll('.house').forEach(e=>e.click()));await p.waitForTimeout(1500)
  for(const [i,q,d] of [[4,'.letter',0],[5,'.date',0],[6,'.events',h*.5],[7,'.couple',0],[8,'.gallery',0],[9,'.venue',0],['a','.family',0],['b','.finale',h]]){await p.evaluate(([q,d])=>scrollTo(0,scrollY+document.querySelector(q).getBoundingClientRect().top+d),[q,d]);await p.waitForTimeout(1500);await shot(p,`${w}-${i}`)}
  assert.ok(await p.locator('.venue a').evaluate(e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}),`${w} directions can be pressed`)
  assert.deepEqual(await p.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)),[]);await p.close();console.log('layout',w,h)
}
const want=process.argv.slice(2),jobs=want.length?want:['opening','guest','smooth','320x568','360x740','390x844','430x932','768x1024','1366x768','1920x1080','844x390']
try{const r=await Promise.allSettled(jobs.map(j=>j==='opening'?opening():j==='guest'?guest():j==='smooth'?smooth():size(...j.split('x').map(Number))));for(const x of r)if(x.reason){console.error(x.reason.message.slice(0,500));process.exitCode=1}assert.deepEqual(errors,[])}
finally{await b.close();await server.close()}
