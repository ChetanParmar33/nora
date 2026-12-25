// Films each design for the shop: node record.mjs [mithaas|panchhi|gathbandhan|nazrana|silk|lavender|jheel ...]   SHOTS=1 takes only the pictures.   needs ffmpeg and the built sites
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright'
import { preview } from 'vite'
const W=390,H=760,names='#names=Neha~Chetan',sleep=ms=>new Promise(r=>setTimeout(r,ms))
const slide=(p,q,ms,at=0)=>p.evaluate(([q,ms,at])=>new Promise(done=>{const e=document.querySelector(q),a=scrollY,b=scrollY+e.getBoundingClientRect().top+(e.offsetHeight-innerHeight)*at,t0=performance.now();requestAnimationFrame(function f(t){const k=Math.min(1,(t-t0)/ms),s=k*k*(3-2*k);scrollTo({top:a+(b-a)*s,behavior:'instant'});k<1?requestAnimationFrame(f):done()})}),[q,ms,at])
const jump=(p,q,at=0)=>slide(p,q,1,at)
const only=process.env.SHOTS
const films={
  mithaas:{still:'4.6',folder:'Wedding-Mithaas',ready:'.opening.ready',async play(p){const r=await p.locator('.seal').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2,at=a=>[x+42*Math.cos(a),y+42*Math.sin(a)];await p.mouse.move(...at(-1));await p.mouse.down();for(let i=1;i<=44;i++)await p.mouse.move(...at(-1+i/44*3.2));await p.mouse.up();await p.locator('.opening').waitFor({state:'detached'});await sleep(2300);await jump(p,'.scale',.35);await sleep(300);for(const h of await p.locator('.add').all()){await h.evaluate(e=>e.click());await sleep(560)}await sleep(2700);await jump(p,'.events li:nth-child(1)',.3);await sleep(1300);await slide(p,'.events li:nth-child(2)',1500,.35);await sleep(1500)}},
  panchhi:{still:'3.2',folder:'Wedding-Panchhi',ready:'.opening.ready',async play(p){const at=async q=>{const r=await p.locator(q).boundingBox();return [r.x+r.width/2,r.y+r.height/2]},[x,y]=await at('.him'),[hx,hy]=await at('.her');await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=46;i++){const k=i/46;await p.mouse.move(x+(hx-80-x)*k,y+(hy+10-y)*k-Math.sin(k*Math.PI)*46)}await p.mouse.up();await p.locator('.opening').waitFor({state:'detached'});await sleep(2000);await jump(p,'.row',.4);await sleep(300);for(const h of await p.locator('.house').all()){await h.evaluate(e=>e.click());await sleep(380)}await sleep(1500);await jump(p,'.events li:nth-child(1)',.3);await sleep(900);await slide(p,'.events li:nth-child(2)',1700,.35);await sleep(1300)}},
  gathbandhan:{still:'1.9',folder:'Wedding-Gathbandhan',ready:'.opening.ready',async play(p){const r=await p.locator('.needle').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+4,y+190,{steps:46});await p.mouse.up();await p.locator('.opening').waitFor({state:'detached'});await sleep(1700);await jump(p,'.anaar',.5);await sleep(300);await p.locator('.halves').click();await sleep(2800);await jump(p,'.events li:nth-child(2)',.4);await sleep(2000);await jump(p,'.phere',.05);await slide(p,'.phere',2600,.95);await sleep(700)}},
  nazrana:{still:'1.4',folder:'Wedding-Nazrana',ready:'.opening.ready',async play(p){const r=await p.locator('.opening .casket').boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.5;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+3,y-170,{steps:34});await p.mouse.up();await p.locator('.opening').waitFor({state:'detached'});await sleep(1700);await jump(p,'.bangles',.5);await sleep(200);for(const b of await p.locator('.bangle').all()){await b.click();await sleep(180)}await sleep(1900);await jump(p,'.events li:nth-child(2)',.35);await sleep(2100)}},
  lavender:{still:'9.2',folder:'Wedding-Lavender',ready:'[data-intro]',gone:'[data-intro]',async play(p){const r=await p.locator('[data-knot]').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+4,y+150,{steps:26});await p.mouse.up();await p.locator('[data-intro]').waitFor({state:'detached'});await sleep(900);await jump(p,'#events');await sleep(500);await slide(p,'#events',2600,.4);await p.locator('[data-seat]').nth(2).click();await sleep(1500)}},
  silk:{still:'8.6',folder:'Wedding-Silk',ready:'.opening.ready',async play(p){await p.mouse.move(195,420);await p.mouse.down();await p.mouse.move(205,740,{steps:30});await sleep(150);await p.mouse.up();await p.locator('.opening').waitFor({state:'detached'});await sleep(1500);await jump(p,'.events',0);await slide(p,'.events',3600,.5);await sleep(700)}},
  jheel:{still:'8.4',folder:'Wedding-Jheel',ready:'.opening.ready',async play(p){await p.locator('.light').click();await p.locator('.opening').waitFor({state:'detached'});await sleep(1600);await jump(p,'.events li',-.1);await slide(p,'.events',4200,.3);await sleep(400)}},
}
await mkdir('public/film',{recursive:true})
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']})
if(!only)for(const [i,name] of (process.argv.length>2?process.argv.slice(2):Object.keys(films)).entries()){
  const f=films[name],port=4500+i+process.pid%400,server=await preview({root:'../'+f.folder,preview:{host:'127.0.0.1',port}}),dir=`${tmpdir()}/film-${name}-${process.pid}`;await mkdir(dir)
  const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1.5}),p=await c.newPage(),d=await c.newCDPSession(p)
  await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.skip,.music,.tools,[class*=skip],[class*=replay],[class*=cue]{visibility:hidden!important}:focus-visible{outline:none!important}';document.head.append(s)}))
  await p.goto(`http://127.0.0.1:${port}/${names}`);await p.locator(f.ready).first().waitFor();await sleep(1200)
  const shots=[];d.on('Page.screencastFrame',e=>{shots.push([e.metadata.timestamp,e.data]);d.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})})
  await d.send('Page.startScreencast',{format:'jpeg',quality:92,everyNthFrame:1});await sleep(500);await f.play(p);await d.send('Page.stopScreencast');await sleep(200)
  let list='';for(const [n,[t,data]] of shots.entries()){await writeFile(`${dir}/${n}.jpg`,Buffer.from(data,'base64'));list+=`file '${dir}/${n}.jpg'\nduration ${Math.max(.001,(shots[n+1]?.[0]??t+.04)-t).toFixed(4)}\n`}
  await writeFile(`${dir}/list`,list)
  execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',`${dir}/list`,'-vf','fps=30,scale=480:-2,format=yuv420p','-c:v','libx264','-preset','slow','-crf','27','-movflags','+faststart','-an',`public/film/${name}.mp4`])
  execFileSync('ffmpeg',['-y','-loglevel','error','-ss',f.still,'-i',`public/film/${name}.mp4`,'-frames:v','1','-q:v','4',`public/film/${name}.jpg`])
  console.log(name,shots.length,'frames',(shots.at(-1)[0]-shots[0][0]).toFixed(1)+'s');await rm(dir,{recursive:true});await server.close();await c.close()
}
// Screens for the design pages: public/shots/<design>-<screen>.webp
const see=(p,q,at=0)=>p.evaluate(([q,at])=>{const e=document.querySelector(q);scrollTo({top:scrollY+e.getBoundingClientRect().top+(e.offsetHeight-innerHeight)*at,behavior:'instant'})},[q,at])
const screens={
  mithaas:{date:async p=>{await see(p,'.scale',.3);await p.evaluate(()=>document.querySelectorAll('.add').forEach(e=>e.click()));await sleep(2500);await see(p,'.date',.6)},functions:['.events li:nth-child(2)',.4],photos:async p=>{await see(p,'.gallery',.4);await sleep(3000)},place:['.venue',.6],family:['.family',.35]},
  panchhi:{date:async p=>{await see(p,'.row',.45);await p.evaluate(()=>document.querySelectorAll('.house').forEach(e=>e.click()))},functions:['.events li:nth-child(2)',.35],photos:['.gallery',.4],place:['.venue',.3],family:['.family',.35]},
  gathbandhan:{date:async p=>{await see(p,'.date',.15);await p.locator('.halves').click()},functions:['.events li:nth-child(2)',.4],phere:['.phere',.99],photos:['.gallery',.4],place:['.venue',.3],family:['.family',.35]},
  nazrana:{date:async p=>{await see(p,'.date',.35);for(const b of await p.locator('.bangle').all())await b.click();await sleep(4500)},functions:['.events li:nth-child(2)',.3],photos:['.gallery',.4],place:['.venue',.4],family:['.family',.4]},
  jheel:{lamps:async p=>{await see(p,'.date');for(const w of await p.locator('.wick').all())await w.evaluate(e=>e.click());await sleep(1500);await see(p,'.wicks');await p.evaluate(()=>scrollBy({top:-70,behavior:'instant'}))},date:async p=>{await see(p,'.date');for(const w of await p.locator('.wick').all())await w.evaluate(e=>e.click());await sleep(1500);await see(p,'.wicks');await p.evaluate(()=>scrollBy({top:20,behavior:'instant'}))},functions:['.events li:nth-child(4)',.5],photos:['.gallery',.4],place:['.venue',0],family:['.family',.35]},
  silk:{date:async p=>{await see(p,'.date',.5);for(const c of await p.locator('.coin').all()){const r=await c.boundingBox(),s=r.width;await p.mouse.move(r.x+4,r.y+6);await p.mouse.down();for(let i=0;i<8;i++)await p.mouse.move(r.x+(i%2?4:s-4),r.y+6+i*s/8,{steps:9});await p.mouse.up()}await sleep(1500);await p.evaluate(()=>getSelection().removeAllRanges());await see(p,'.date',.5)},functions:['.events',.62],photos:['.gallery',.4],place:['.venue',.5],family:['.family',.5]},
  lavender:{date:['#date',.5],functions:['#events',.4],photos:['#gallery',.4],place:['#venue',.4],family:['#family',.5]},
}
await mkdir('public/shots',{recursive:true})
for(const [i,name] of (process.argv.length>2?process.argv.slice(2):Object.keys(films)).entries()){
  const f=films[name],port=5100+i+process.pid%400,server=await preview({root:'../'+f.folder,preview:{host:'127.0.0.1',port}}),dir=`${tmpdir()}/shots-${name}-${process.pid}`;await mkdir(dir)
  const visit=async hash=>{const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1.5}),p=await c.newPage();await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.skip,.music,.tools,[class*=skip],[class*=replay]{visibility:hidden!important}:focus-visible{outline:none!important}';document.head.append(s)}));await p.goto(`http://127.0.0.1:${port}/${hash}`);return p}
  const save=async(p,n)=>{await p.screenshot({path:`${dir}/${n}.png`});execFileSync('ffmpeg',['-y','-loglevel','error','-i',`${dir}/${n}.png`,'-quality','80',`public/shots/${name}-${n}.webp`])}
  const o=await visit(names);await o.locator(f.ready).first().waitFor();await sleep(1500);await save(o,'open');await o.context().close()
  const h=await visit(`#names=${encodeURIComponent('नेहा~चेतन')}&skip`);await sleep(4500);await save(h,'hindi');await h.context().close()
  const p=await visit(names+'&skip');await sleep(4500);await save(p,'names')
  for(const [n,w] of Object.entries(screens[name])){typeof w==='function'?await w(p):await see(p,...w);await sleep(3200);await save(p,n)}
  await p.context().close();await rm(dir,{recursive:true});await server.close();console.log(name,'screens')
}
await b.close()
