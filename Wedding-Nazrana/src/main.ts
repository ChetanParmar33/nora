import '@fontsource/yeseva-one/latin-400.css'
import '@fontsource/laila/latin-400.css'
import '@fontsource/laila/latin-600.css'
import '@fontsource/laila/devanagari-400.css'
import '@fontsource/laila/devanagari-600.css'
import './style.css'
import Lenis from 'lenis'
import { previewed, skipped, wedding as w } from './wedding.ts'
import { remaining } from './data.ts'
import { first, opening, page, target } from './view.ts'
import { petals } from './petals.ts'
import { play } from './music.ts'

const root=document.documentElement,app=document.getElementById('app')!,$=<E extends Element=HTMLElement>(s:string)=>document.querySelector<E>(s)!,all=<E extends Element=HTMLElement>(s:string)=>[...document.querySelectorAll<E>(s)]
const still=matchMedia('(prefers-reduced-motion:reduce)').matches
if(still)root.classList.add('still')
app.innerHTML=page();document.title=`${w.bride.first} & ${w.groom.first} are getting married`
const wait=(ms:number)=>new Promise(r=>setTimeout(r,still?0:ms)),clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),buzz=(n=12)=>navigator.vibrate?.(n)
const lenis=still||matchMedia('(pointer:coarse)').matches?null:new Lenis({lerp:.14,autoRaf:true})
const air=petals($('.petals'),still)
const middle=(e:Element,down=.5)=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*down] as const}

// The jewel box is 22 photographs of its lid, shown on a canvas; the guest's finger is the film projector.
const LAST=21,frames:HTMLImageElement[]=[]
const load=(i:number)=>{const f=frames[i]??=Object.assign(new Image(),{src:`art/box/${i}.webp`});return f.decode().catch(()=>{})}
const lidOf=(c:HTMLCanvasElement)=>{const x=c.getContext('2d')!;let shown=-1;return (k:number)=>{const i=Math.round(clamp(k)*LAST),f=frames[i];if(i===shown||!f?.complete||!f.naturalWidth)return;shown=i;x.clearRect(0,0,c.width,c.height);x.drawImage(f,0,0,c.width,c.height)}}

addEventListener('keydown',()=>root.classList.add('keys'),{once:true}) // only keyboard guests need to see the focus
// Things that happen once when they come into view.
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -34% 0px'})
all('.card,.box,.locket,.family>img').forEach(e=>seen.observe(e))
all('.box').forEach(b=>b.addEventListener('click',()=>{const on=b.classList.toggle('shut');buzz();if(!on)air.burst(...middle(b,.5),16,260)}))
all('.locket').forEach(b=>b.addEventListener('click',()=>{b.classList.toggle('shut');buzz()}))
// Slow, endless movements rest while they are out of sight.
const near=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('near',e.isIntersecting)));all('.hero,.venue,.finale').forEach(e=>near.observe(e))

// Bangles: turn them any way you like, they come to rest on the date.
const bangles=all('.bangle');let left=bangles.length
const settle=bangles.map((el,n)=>{
  const roll=el.querySelector<HTMLElement>('.roll')!,cells=roll.children.length;let at=first,from=0,start=0,held=false,done=false
  const put=(v:number)=>{at=clamp(v,1,cells-2);roll.style.setProperty('--at',String(at))};put(first)
  const land=()=>{if(done)return;done=true;held=false;roll.classList.add('go');put(target);buzz();setTimeout(()=>{el.classList.add('set');buzz(18);air.embers(...middle(el));if(!--left){$('.date').classList.add('done');air.burst(...middle($('.bangles'),.9),34,380)}},still?0:1500)}
  el.addEventListener('pointerdown',e=>{if(done)return;held=true;from=e.clientX;start=at;roll.classList.remove('go')})
  el.addEventListener('pointermove',e=>{if(held)put(start-(e.clientX-from)/(roll.firstElementChild as HTMLElement).offsetWidth)})
  for(const t of ['pointerup','pointercancel','pointerleave'])el.addEventListener(t,()=>{if(held&&(t==='pointerup'||Math.abs(at-start)>.25))land();held=false})
  el.addEventListener('click',land);return ()=>setTimeout(land,n*380)
})
// Nobody has to play: left alone, they turn by themselves.
let idle=0;new IntersectionObserver(([e])=>{clearTimeout(idle);if(e.isIntersecting)idle=window.setTimeout(()=>settle.forEach(f=>f()),still?0:4200)},{threshold:.9}).observe($('.bangles'))
const clock=$('.clock');const tick=()=>{const v=remaining(Date.now());if(!v){clock.hidden=true;$('.over').hidden=false;clearInterval(timer);return}v.forEach((n,i)=>{clock.querySelectorAll('b')[i].textContent=String(n).padStart(2,'0')})};const timer=setInterval(tick,1000);tick()

// Photographs: a deck in the hand. The top one goes to the back.
const deck=$('.deck'),photos=all('.photo');let grab:{x:number,dx:number}|null=null,busy=false,swiped=false
const top=()=>photos.find(p=>p.style.getPropertyValue('--n')==='0')!
const next=async(way=1)=>{if(busy)return;busy=true;const p=top();p.classList.add('away');p.style.setProperty('--dx',`${way*115}%`);await wait(300)
  photos.forEach(q=>q.style.setProperty('--n',String((+q.style.getPropertyValue('--n')+photos.length-1)%photos.length)));p.classList.remove('away');p.style.setProperty('--dx','0px');await wait(340);busy=false}
deck.addEventListener('pointerdown',e=>{if(!busy){grab={x:e.clientX,dx:0};swiped=false}})
addEventListener('pointermove',e=>{if(grab){grab.dx=e.clientX-grab.x;const p=top();p.classList.add('held');p.style.setProperty('--dx',grab.dx+'px')}})
const drop=()=>{if(!grab)return;const {dx}=grab,p=top();grab=null;p.classList.remove('held');if(Math.abs(dx)>60){swiped=true;void next(Math.sign(dx))}else p.style.setProperty('--dx','0px')}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop)
deck.addEventListener('click',()=>{if(swiped)swiped=false;else void next()})

// At the end the lid comes down again as the guest scrolls.
const finale=$('.finale'),last=$('.last'),shut=lidOf(last.querySelector('canvas')!);let watching=false,queued=false,played=false
const close=()=>{queued=false;if(!watching||played)return;const r=finale.getBoundingClientRect(),room=r.height-innerHeight;shut(1-clamp((-r.top+innerHeight*.15)/(room+innerHeight*.15)*1.12))}
addEventListener('scroll',()=>{if(watching&&!queued){queued=true;requestAnimationFrame(close)}},{passive:true})
new IntersectionObserver(([e])=>{watching=e.isIntersecting;close()}).observe(finale)
const film=(draw:(k:number)=>void,a:number,b:number,ms:number)=>new Promise<void>(done=>{if(still){draw(b);return done()}const t0=performance.now();const f=(t:number)=>{const k=clamp((t-t0)/ms);draw(a+(b-a)*(1-(1-k)**3));if(k<1)requestAnimationFrame(f);else done()};requestAnimationFrame(f)})
last.addEventListener('click',async()=>{if(played)return;played=true;buzz();await film(shut,0,.75,600);air.burst(...middle(last,.55),60,520);air.embers(...middle(last,.55));await wait(900);await film(shut,.75,0,900);played=false})

let sound=false
const music=(on:boolean)=>{sound=on;play(on);$('.sound').setAttribute('aria-pressed',String(on))}
$('.sound').addEventListener('click',()=>music(!sound));document.addEventListener('visibilitychange',()=>{if(sound)play(!document.hidden)})

const main=$('main'),key='nazrana-'+w.ceremony
const arrive=async()=>{root.classList.add('arrived');for(let i=0;i<=LAST;i++)await load(i);close();for(const i of all<HTMLImageElement>('main img[loading=lazy]')){i.loading='eager';await i.decode().catch(()=>{})}}
async function open(){
  scrollTo(0,0);main.inert=true;root.classList.add('locked');root.classList.remove('arrived');lenis?.stop();$('.opening')?.remove()
  app.insertAdjacentHTML('beforeend',opening());const box=$('.opening'),button=$('.opening .casket'),draw=lidOf(button.querySelector('canvas')!),hoop=$('.hoop');let done=false,lifted=false,k=0,ready=false
  const finish=()=>{if(done)return;done=true;main.inert=false;root.classList.remove('locked');lenis?.start();void arrive();try{sessionStorage.setItem(key,'1')}catch{/* storage is optional */}
    const h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true});box.classList.add('gone');setTimeout(()=>box.remove(),still?0:700)}
  $('.skip').addEventListener('click',finish)
  const lift=async()=>{if(lifted||done||!ready)return;lifted=true;box.classList.add('lift');buzz(14);music(true);if(still)return finish()
    await film(draw,k,1,1100*(1-k)+250);if(done)return;box.classList.add('lit');air.burst(...middle(button,.52),64,560);air.embers(...middle(button,.52))
    // The ring leaves the velvet, grows, and becomes the door.
    const r=button.getBoundingClientRect(),h=hoop.getBoundingClientRect(),dx=r.left+r.width*.6-(h.left+h.width/2),dy=r.top+r.height*.5-(h.top+h.height*.555)
    hoop.animate([{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.12) rotate(-8deg)`},{opacity:1,transform:`translate(${dx*.9}px,${dy-r.height*.16}px) scale(.17) rotate(4deg)`,offset:.22},{opacity:1,transform:'none'}],{duration:1900,easing:'cubic-bezier(.45,.05,.2,1)',fill:'forwards'})
    await wait(1250);box.classList.add('door');await wait(1000);if(done)return
    box.style.setProperty('--k',String(Math.hypot(innerWidth,innerHeight)/h.width/.6));box.classList.add('through');await wait(1050);finish()}
  let y=0,held=false
  button.addEventListener('pointerdown',e=>{if(!ready||lifted)return;held=true;y=e.clientY;button.setPointerCapture(e.pointerId);box.classList.add('touched')})
  button.addEventListener('pointermove',e=>{if(!held)return;const v=clamp((y-e.clientY)/(button.clientHeight*.42));if(v!==k){k=v;draw(k)}if(k>.97){held=false;void lift()}})
  button.addEventListener('pointerup',e=>{if(!held)return;held=false;if(k>.3||Math.abs(y-e.clientY)<8)void lift();else{const from=k;k=0;void film(draw,from,0,350)}})
  button.addEventListener('pointercancel',()=>{if(held){held=false;const from=k;k=0;void film(draw,from,0,350)}})
  button.addEventListener('click',e=>{if(!e.detail)void lift()})
  // First the closed box, then its pearls fill one by one while the rest arrives.
  await Promise.all([load(0),document.fonts.ready,...all<HTMLImageElement>('.opening .cover img').map(i=>i.decode().catch(()=>{}))]);draw(0);box.classList.add('shown')
  const pearls=all('.opening .pearls i'),jobs=[...Array.from({length:LAST},(_,i)=>load(i+1)),(hoop as HTMLImageElement).decode().catch(()=>{}),...all<HTMLImageElement>('.scene img,.hero .heaven img').map(i=>i.decode().catch(()=>{}))];let got=0
  await Promise.all(jobs.map(j=>j.then(()=>{got++;pearls.forEach((p,i)=>p.classList.toggle('on',got/jobs.length>=(i+1)/pearls.length))})))
  await wait(500);ready=true;box.classList.add('ready');if(!done)button.focus({preventScroll:true})
}
$('.again').addEventListener('click',()=>void open())
const been=()=>{try{return sessionStorage.getItem(key)}catch{return null}}
if(!skipped&&(previewed||!been()))void open();else void arrive()
