// Run `npm run build` first. Checks the built site in Chromium; pictures land in .qa/
// node test/browser.mjs [opening|guest|WxH ...]   no argument = everything
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
await mkdir('.qa',{recursive:true})
const port=+(process.env.PORT??4299),server=await preview({preview:{host:'127.0.0.1',port}}),base=`http://127.0.0.1:${port}/`
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),errors=[]
// OLD=1 pretends the browser has no scroll-driven CSS animation (older iPhones, Firefox).
const old=!!process.env.OLD,tag=old?'old-':''
const open=async(w,h,o={},hash='')=>{const p=await b.newPage({viewport:{width:w,height:h},...o});if(old)await p.addInitScript(()=>{const f=CSS.supports.bind(CSS);CSS.supports=(...a)=>!String(a[0]).includes('timeline')&&f(...a)});p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>r.status()>=400&&errors.push(r.url()));await p.goto(base+hash);await p.locator('.opening.ready').waitFor();return p}
const shot=(p,n)=>p.screenshot({path:`.qa/${tag}${n}.jpg`,type:'jpeg',quality:85}),closed=p=>p.locator('.opening').waitFor({state:'detached'}),pressed=p=>p.locator('.sound').getAttribute('aria-pressed')
async function opening(){
  const p=await open(390,844);await p.locator('.light').click();assert.equal(await pressed(p),'true','music starts with the diya');await p.locator('.sound').click();assert.equal(await pressed(p),'false','music can be stopped')
  await p.locator('.opening.blessed').waitFor();await closed(p);assert.equal(await p.evaluate(()=>document.activeElement.tagName),'H1');assert.equal(await pressed(p),'false','stays muted');assert.equal(await p.locator('.float.lit').count(),8)
  await p.reload();await p.waitForTimeout(700);assert.equal(await p.locator('.opening').count(),0,'does not repeat in one visit')
  await p.getByRole('button',{name:'Replay the opening'}).click();await p.locator('.opening.ready').waitFor();await p.keyboard.press('Enter');await p.locator('.opening.part').waitFor();await p.getByText('Skip').click();await closed(p)
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).overflow),'visible');await p.close()
  const n=await open(390,844,{},'#names='+encodeURIComponent('Asha<b>~रोहन'));await n.getByText('Skip').click();await closed(n);assert.equal(await n.title(),'Ashab & रोहन are getting married');assert.equal(await n.locator('h1 b').count(),0);await n.close();console.log('opening: diya, music, focus, once per visit, Enter, skip, preview names')
}
async function guest(){
  const p=await open(390,844);await p.getByText('Skip').click();await closed(p);await p.locator('.wicks').scrollIntoViewIfNeeded();for(const k of await p.locator('.wick').all())await k.click();await p.locator('.done').waitFor();assert.match(await p.locator('.full').textContent(),/Tuesday, 26 January 2027/)
  await p.locator('.window').nth(1).click();assert.equal(await p.locator('.window.bright').count(),1)
  assert.match(decodeURIComponent(await p.getByText('Get directions').getAttribute('href')),/Umaid Bhawan Palace, Circuit House Road, Jodhpur/);assert.equal(await p.locator('form,input').count(),0);assert.equal(await p.locator('h1').count(),1)
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.locator('.wish').first().waitFor();await p.close()
  const q=await open(390,844,{reducedMotion:'reduce'});await q.keyboard.press('Enter');await closed(q);await q.locator('.full').waitFor();await q.screenshot({path:'.qa/still.jpg',fullPage:true,type:'jpeg'});await q.close();console.log('guest: lamps, lanterns, map, no form, reduced motion')
}
async function size(w,h){
  const p=await open(w,h);await p.waitForTimeout(600);await shot(p,`${w}-1`);await p.getByText('Skip').click();await p.waitForTimeout(3200);await shot(p,`${w}-2`)
  const total=await p.evaluate(()=>document.body.scrollHeight);for(let s=0;s<=total;s+=h*.6){await p.evaluate(s=>scrollTo(0,s),s);await p.waitForTimeout(40);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w} overflow`)}
  for(const k of await p.locator('.wick').all())await k.click();await p.waitForTimeout(700)
  for(const [i,q,d] of [[3,'.letter',0],[4,'.date',0],[5,'.moonrise',h*.7],[6,'.moonrise',h*1.6],[7,'.events',h*.3],[8,'.couple',0],[9,'.gallery',0],['a','.venue',0],['b','.finale',0]]){await p.evaluate(([q,d])=>scrollTo(0,scrollY+document.querySelector(q).getBoundingClientRect().top+d),[q,d]);await p.waitForTimeout(800);await shot(p,`${w}-${i}`)}
  assert.ok(await p.locator('.venue a').evaluate(e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}),`${w} directions can be pressed`)
  assert.deepEqual(await p.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)),[]);await p.close();console.log('layout',w,h)
}
const want=process.argv.slice(2),jobs=want.length?want:['opening','guest','360x740','390x844','430x932','768x1024','1366x768','1920x1080','844x390']
try{const r=await Promise.allSettled(jobs.map(j=>j==='opening'?opening():j==='guest'?guest():size(...j.split('x').map(Number))));for(const x of r)if(x.reason){console.error(x.reason.message.slice(0,500));process.exitCode=1}assert.deepEqual(errors,[])}
finally{await b.close();await server.close()}
