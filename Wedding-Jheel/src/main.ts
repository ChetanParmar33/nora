import '@fontsource/rozha-one/latin-400.css'
import '@fontsource/rozha-one/devanagari-400.css'
import '@fontsource/marcellus/latin-400.css'
import '@fontsource/hind/devanagari-400.css'
import './style.css'
import Lenis from 'lenis'
import { previewed, skipped, wedding as w } from './wedding.ts'
import { remaining } from './data.ts'
import { lamps, opening, page, world } from './view.ts'
import { lake } from './water.ts'
import { petals } from './petals.ts'
import { play } from './music.ts'

const root=document.documentElement,app=document.getElementById('app')!,$=<E extends Element=HTMLElement>(s:string)=>document.querySelector<E>(s)!,all=<E extends Element=HTMLElement>(s:string)=>[...document.querySelectorAll<E>(s)]
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,css=!still&&CSS.supports('animation-timeline: view()')&&CSS.supports('view-timeline-name: --a')
root.classList.add(still?'still':css?'flow':'js')
app.innerHTML=world()+page();document.title=`${w.bride.first} & ${w.groom.first} are getting married`
const wait=(ms:number)=>new Promise(r=>setTimeout(r,still?0:ms))
const lenis=still||matchMedia('(pointer:coarse)').matches?null:new Lenis({lerp:.14,autoRaf:true})

// Sky: stars painted once.
const stars=$<HTMLCanvasElement>('.stars')
function sky(){const k=Math.min(devicePixelRatio,2),W=stars.width=innerWidth*k,H=stars.height=innerHeight*k,x=stars.getContext('2d')!;for(let i=0;i<innerWidth*innerHeight/2300;i++){const r=(.35+Math.random()**5*1.5)*k,y=Math.random()**1.3*H;x.globalAlpha=(.25+Math.random()*.7)*(1-y/H*.75);x.fillStyle=Math.random()>.8?'#ffe3b8':'#dfe6ff';x.beginPath();x.arc(Math.random()*W,y,r,0,7);x.fill()}}
const water=lake($<HTMLCanvasElement>('.lake'),still),land=$('.land')
let width=0
const fit=()=>{if(innerWidth===width)return;width=innerWidth;sky();const t=land.style.transform;land.style.transform='none';const o=$('.orb').getBoundingClientRect();water?.size($('.far').getBoundingClientRect(),o.left+o.width/2);land.style.transform=t}
const air=petals($('.petals'),still)
const floats=all('.float')
// Lamp by lamp, the shore wakes up.
async function wake(quick=false){root.classList.add('awake');for(const [i,el] of floats.entries()){el.classList.add('lit');if(water){water.state.lamps.set([lamps[i][0]/100,1-lamps[i][1]/100-.02,lamps[i][2]*1.15],i*3)}if(!quick)await wait(130)}}
const glow=(to:number,ms:number)=>{if(!water)return;const a=water.state.lit,t0=performance.now();const f=(t:number)=>{const k=Math.min(1,(t-t0)/ms);water.state.lit=a+(to-a)*k;if(k<1)requestAnimationFrame(f);else water.draw()};requestAnimationFrame(f)}

// As the guest scrolls the view lifts from the lake to the sky, and comes back down for the palace.
const top=(q:string)=>$(q).getBoundingClientRect().top+scrollY
const orb=$('.orb');let marks=[0,1,2,3,4]
const mark=()=>{marks=[innerHeight*.35,innerHeight*1.15,top('.venue')-innerHeight*.95,top('.venue')-innerHeight*.05,top('.finale')-innerHeight*.55]}
const ease=(k:number)=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
let lift=-1,moon=-1,queued=false
const rise=()=>{queued=false;const y=scrollY,[a,b,c,d]=marks,v=ease((y-a)/(b-a))*(1-ease((y-c)/(d-c)));const m=Math.max(1-ease((y-a*.3)/(b*.3)),ease((y-marks[4])/(innerHeight*.5)));if(m!==moon){moon=m;orb.style.opacity=String(m)}
  if(Math.abs(v-lift)>.0008){lift=v;land.style.transform=`translate3d(0,${(v*66).toFixed(2)}%,0)`;if(water)water.state.on=v<.97||!!document.querySelector('.opening')}}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(rise)}},{passive:true})
const settle=()=>{fit();mark();rise()}
addEventListener('resize',settle);new ResizeObserver(()=>{mark();rise()}).observe($('main'))
addEventListener('pointerdown',e=>{if(!still&&!(e.target as Element).closest('button,a'))water?.touch(e.clientX,e.clientY)})

// Windows light up as they come into view.
const seenIO=new IntersectionObserver(es=>es.forEach(e=>{e.target.classList.toggle('near',e.isIntersecting);if(e.isIntersecting&&e.target.matches('.window'))e.target.classList.add('open')}),{rootMargin:'-28% 0px -28% 0px'});all('.window,.card,.locket').forEach(e=>seenIO.observe(e))
all('.window').forEach(b=>b.addEventListener('click',()=>{const on=b.classList.toggle('bright');navigator.vibrate?.(12);const r=b.querySelector('.art')!.getBoundingClientRect();if(on)air.embers(r.left+r.width/2,r.top+r.height*.5)}))
const march=$('.march');new IntersectionObserver(([e])=>march.classList.toggle('go',e.isIntersecting)).observe($('.finale'))
if(!css&&!still){const disc=$('.disc'),ring=$('.ring'),say=$('.say'),sec=$('.moonrise');const f=()=>{const r=sec.getBoundingClientRect(),k=ease(-r.top/(r.height-innerHeight)/.8);disc.style.transform=ring.style.transform=`scale(${.3+.7*k})`;ring.style.opacity=String(1-k);say.style.opacity=String(ease((k-.72)*4))};addEventListener('scroll',()=>requestAnimationFrame(f),{passive:true});f()}

// Three lamps, one date.
const wicks=all('.wick');let left=wicks.length
wicks.forEach(b=>b.addEventListener('click',()=>{if(b.classList.contains('lit'))return;b.classList.add('lit');b.querySelector('.diya')!.classList.add('lit');navigator.vibrate?.(12);const r=b.querySelector('.diya')!.getBoundingClientRect();air.embers(r.left+r.width/2,r.top+10);if(!--left)setTimeout(()=>{$('.date').classList.add('done');mark()},still?0:600)}))
if(still)wicks.forEach(b=>b.click())
const clock=$('.clock');const tick=()=>{const v=remaining(Date.now());if(!v){clock.style.display='none';$('.over').hidden=false;clearInterval(timer);return}v.forEach((n,i)=>{clock.querySelectorAll('b')[i].textContent=String(n).padStart(2,'0')})};const timer=setInterval(tick,1000);tick()

// Finale: lanterns let go into the sky.
const heaven=$('.finale .sky');let auto=0
const release=(x:number,y:number)=>{if(still||heaven.childElementCount>16)return;const e=document.createElement('i');e.className='wish';e.style.cssText=`left:${x}px;top:${y}px;--dx:${(Math.random()*2-1)*90}px;--s:${.55+Math.random()*.6};--t:${9+Math.random()*5}s`;e.addEventListener('animationend',()=>e.remove());heaven.append(e)}
$('.finale').addEventListener('pointerup',e=>{const r=heaven.getBoundingClientRect();release(e.clientX-r.left,e.clientY-r.top)})
new IntersectionObserver(([e])=>{clearInterval(auto);if(e.isIntersecting&&!still){const go=()=>{if(!document.hidden)release(innerWidth*(.08+Math.random()*.84),innerHeight*(.72+Math.random()*.2))};go();go();auto=window.setInterval(go,1100)}},{threshold:.4}).observe($('.finale'))

let sound=false
const music=(on:boolean)=>{sound=on;play(on);$('.sound').setAttribute('aria-pressed',String(on))}
$('.sound').addEventListener('click',()=>music(!sound));document.addEventListener('visibilitychange',()=>{if(sound)play(!document.hidden)})

const main=$('main'),key='jheel-'+w.ceremony,fetchArt=async()=>{for(const i of all<HTMLImageElement>('main img[loading=lazy]')){i.loading='eager';await i.decode().catch(()=>{})}}
const arrive=()=>{root.classList.add('arrived');void fetchArt()}
async function open(){
  scrollTo(0,0);main.inert=true;root.classList.add('locked');root.classList.remove('arrived','awake');lenis?.stop();document.querySelector('.opening')?.remove();floats.forEach(f=>f.classList.remove('lit'));if(water){water.state.lamps.fill(0);water.state.lit=.12;water.state.on=true}
  app.insertAdjacentHTML('beforeend',opening());const box=$('.opening'),button=$('.light');let done=false,lit=false
  const finish=(fast=false)=>{if(done)return;done=true;main.inert=false;root.classList.remove('locked');lenis?.start();if(fast){void wake(true);glow(1,400)}arrive();try{sessionStorage.setItem(key,'1')}catch{/* storage is optional */}
    const h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true});box.classList.add('gone');setTimeout(()=>box.remove(),still?0:900)}
  $('.skip').addEventListener('click',()=>finish(true))
  button.addEventListener('click',async()=>{if(lit||done)return;lit=true;box.classList.add('lit');button.querySelector('.diya')!.classList.add('lit');navigator.vibrate?.(14);if(!box.dataset.sound){box.dataset.sound='1';music(true)}
    if(still)return finish(true);const r=button.getBoundingClientRect();air.embers(r.left+r.width/2,r.top+r.height*.25);await wait(1100);box.classList.add('part');glow(1,2600);void wake();await wait(900);box.classList.add('blessed');await wait(3400);box.classList.add('through');await wait(500);finish()})
  const pic=(n:string)=>{const i=new Image();i.src=`art/${n}.webp`;return i.decode().catch(()=>{})}
  await Promise.all([document.fonts.ready,pic('drape'),pic('arch-night'),pic('diya'),pic('lantern'),pic('trim'),pic('flame'),$<HTMLImageElement>('.far').decode().catch(()=>{})]);box.classList.add('ready');setTimeout(()=>void fetchArt(),600);if(!done)button.focus({preventScroll:true})
}
$('.again').addEventListener('click',()=>void open())
const been=()=>{try{return sessionStorage.getItem(key)}catch{return null}}
void $<HTMLImageElement>('.far').decode().catch(()=>{}).then(()=>{width=0;settle()});settle()
if(!skipped&&(previewed||!been()))void open();else{void wake(true);if(water)water.state.lit=1;arrive()}
