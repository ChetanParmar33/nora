import '@fontsource/rozha-one/latin-400.css'
import '@fontsource/rozha-one/devanagari-400.css'
import '@fontsource/laila/latin-500.css'
import '@fontsource/laila/devanagari-500.css'
import './style.css'
import Lenis from 'lenis'
import { previewed, skipped, wedding as w } from './wedding.ts'
import { remaining } from './data.ts'
import { coil, opening, page } from './view.ts'
import { petals } from './petals.ts'
import { play } from './music.ts'

const root=document.documentElement,app=document.getElementById('app')!,$=<E extends Element=HTMLElement>(s:string,o:ParentNode=document)=>o.querySelector<E>(s)!,all=<E extends Element=HTMLElement>(s:string,o:ParentNode=document)=>[...o.querySelectorAll<E>(s)]
const still=matchMedia('(prefers-reduced-motion:reduce)').matches
if(still)root.classList.add('still')
app.innerHTML=page();document.title=`${w.bride.first} & ${w.groom.first} are getting married`
const wait=(ms:number)=>new Promise(r=>setTimeout(r,still?0:ms)),clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),buzz=(n=12)=>navigator.vibrate?.(n)
const lenis=still||matchMedia('(pointer:coarse)').matches?null:new Lenis({lerp:.14,autoRaf:true})
const air=petals($('.petals'),still)
const middle=(e:Element,down=.5)=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*down] as const}
const film=(draw:(k:number)=>void,ms:number,ease=(k:number)=>1-(1-k)**3)=>new Promise<void>(done=>{if(still){draw(1);return done()}const t0=performance.now();const f=(t:number)=>{const k=clamp((t-t0)/ms);draw(ease(k));if(k<1)requestAnimationFrame(f);else done()};requestAnimationFrame(f)})
// Calls back once, when enough of the element is on screen.
const once=(e:Element,share:number,go:()=>void)=>{const o=new IntersectionObserver(([x])=>{if(x.isIntersecting){o.disconnect();go()}},{threshold:share});o.observe(e)}

// Things that happen once when they come into view.
const come=(e:Element)=>{if(e.matches('.cloche'))setTimeout(()=>air.burst(...middle(e,.45),12,300),900);if(e.matches('.scene,.family>img'))air.rain(1.8,9)}
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');come(e.target);seen.unobserve(e.target)}}),{rootMargin:'0px 0px -30% 0px'})
all('.cloche,.line,.person,.scene,.family>img,.tray,main h2').forEach(e=>seen.observe(e))
// Endless movements rest while they are out of sight.
const near=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('near',e.isIntersecting)));all('main>section,.finale').forEach(e=>near.observe(e))
if(!still)setInterval(()=>{if(!document.hidden&&!root.classList.contains('locked')&&$('.hero.near,.finale.near'))air.rain(1.6,3.5)},1600)
all('.cloche').forEach(c=>c.addEventListener('click',()=>{buzz();if(!c.classList.toggle('shut'))air.burst(...middle(c,.45),16,320)}))

// The laddoos jump one after another.
const heap=$('.heap'),jump=()=>{all('span',heap).forEach((s,i)=>s.animate([{translate:'0 0'},{translate:`0 ${-16-i*5}px`,easing:'ease-in'},{translate:'0 0'}],{duration:still?0:520,delay:i*45,easing:'ease-out'}))}
heap.addEventListener('click',()=>{buzz();jump();air.burst(...middle(heap,.2),18,380)})
if(!still)setInterval(()=>{if($('.hero.near')&&!root.classList.contains('locked')&&!document.hidden)jump()},6500)

// Silver leaf folds back from the letter.
const parcel=$('.parcel');once(parcel,.45,()=>{void wait(350).then(async()=>{parcel.classList.add('in');await wait(500);const [x]=middle(parcel);air.burst(x,innerHeight*.5,34,420);air.embers(x,innerHeight*.5)})})

// Three laddoos on the scale: the guest puts them there, or they go by themselves.
const adds=all('.add'),dated=$('.date'),right=$('.pan.r');let level=0,sway:Promise<unknown>=Promise.resolve(),idle=0
const lean=(to:number)=>{const from=parseFloat(dated.style.getPropertyValue('--tilt'))||-12;return film(k=>dated.style.setProperty('--tilt',(to+(from-to)*(1-k)*Math.cos(k*9)).toFixed(2)),1500,k=>k)}
const put=async(b:HTMLElement)=>{if(b.classList.contains('on'))return;const n=level++;b.classList.add('on');buzz();const a=b.getBoundingClientRect(),ball=document.createElement('img');ball.src='art/ball.webp';ball.alt='';ball.className='held';ball.style.setProperty('--n',String(n));right.append(ball)
  const r=ball.getBoundingClientRect(),dx=a.left+a.width/2-r.left-r.width/2,dy=a.top+a.height/2-r.top-r.height/2
  await ball.animate([{transform:`translate(${dx}px,${dy}px) scale(${a.width/r.width})`},{transform:`translate(${dx*.4}px,${Math.min(0,dy)-70}px)`,offset:.55,easing:'ease-in'},{transform:'none'}],{duration:still?0:760,easing:'ease-out'}).finished
  all('.weight span')[n].classList.add('on');air.embers(...middle(ball));sway=lean([-8,-4,0][n]);if(n===2){await sway;dated.classList.add('done');air.rain(1.6,16)}}
dated.style.setProperty('--tilt','-12');adds.forEach(h=>h.addEventListener('click',()=>void put(h)))
new IntersectionObserver(([e])=>{clearTimeout(idle);if(e.isIntersecting)idle=window.setTimeout(async()=>{for(const h of adds){void put(h);await wait(900)}},still?0:3400)},{threshold:.9}).observe($('.plate'))
const clock=$('.clock');const tick=()=>{const v=remaining(Date.now());if(!v){clock.hidden=true;$('.over').hidden=false;clearInterval(timer);return}v.forEach((n,i)=>{clock.querySelectorAll('b')[i].textContent=String(n).padStart(2,'0')})};const timer=setInterval(tick,1000);tick()

// The pot: four handfuls go in, one line of the recipe with each.
const pot=$('.pot');once(pot,.6,async()=>{for(const [i,l] of all('.recipe li').entries()){$('.f'+i).classList.add('go');await wait(720);l.classList.add('in');air.embers(...middle(pot,.3));await wait(420)}$('.cook').classList.add('in')})
pot.addEventListener('click',()=>{buzz();$('.ladle').animate([{rotate:'0deg'},{rotate:'14deg',translate:'34% 0'},{rotate:'-14deg',translate:'-34% 0'},{rotate:'0deg'}],{duration:still?0:1100,easing:'ease-in-out'});air.burst(...middle(pot,.3),20,380)})

// Photographs under silver leaf: peel them, or wait a moment.
const cells=all('.cell'),peel=(c:Element,toggle=false)=>{const off=toggle?c.classList.toggle('open'):!c.classList.contains('open')&&(c.classList.add('open'),true);if(off)air.burst(...middle(c,.4),6,200)}
cells.forEach(c=>c.addEventListener('click',()=>{buzz();peel(c,true)}));once($('.tray'),.5,()=>void wait(1700).then(async()=>{for(const c of cells){peel(c);await wait(260)}}))
const cart=$('.cart');cart.addEventListener('click',()=>{buzz();cart.animate([{rotate:'0deg'},{rotate:'-2.5deg'},{rotate:'2deg'},{rotate:'0deg'}],{duration:still?0:500});air.burst(...middle(cart,.35),26,420)})

// Laddoos thrown out of the open box.
const shower=(x:number,y:number,n=14)=>{if(still)return;for(let i=0;i<n;i++){const s=document.createElement('img'),size=30+Math.random()*34,ex=(Math.random()-.5)*innerWidth*1.1,up=y*(.45+Math.random()*.5);s.src='art/ball.webp';s.alt='';s.className='thrown';s.style.cssText=`left:${x-size/2}px;top:${y-size/2}px;width:${size}px`;app.append(s)
  s.animate([{transform:'scale(.2)'},{transform:`translate(${ex*.5}px,${-up}px) rotate(180deg)`,offset:.4,easing:'ease-in'},{transform:`translate(${ex}px,${innerHeight-y+90}px) rotate(420deg)`}],{duration:1700+Math.random()*700,delay:i*60,easing:'ease-out',fill:'both'}).finished.then(()=>s.remove())}}
const last=$('.last'),box=$('.lotus',last),reveal=async()=>{if(box.classList.toggle('open')){buzz(18);air.rain(2.6,34);await wait(650);shower(...middle(last));air.embers(...middle(last))}}
last.addEventListener('click',()=>void reveal());once(last,.8,()=>void wait(1500).then(()=>{if(!box.classList.contains('open'))void reveal()}))

let sound=false
const music=(on:boolean)=>{sound=on;play(on);$('.sound').setAttribute('aria-pressed',String(on))}
$('.sound').addEventListener('click',()=>music(!sound));document.addEventListener('visibilitychange',()=>{if(sound)play(!document.hidden)})

const main=$('main'),key='mithaas-'+w.ceremony
const arrive=async()=>{root.classList.add('arrived');for(const i of all<HTMLImageElement>('main img[loading=lazy]')){i.loading='eager';await i.decode().catch(()=>{})}}
async function open(){
  scrollTo(0,0);main.inert=true;root.classList.add('locked');root.classList.remove('arrived');lenis?.stop();$('.opening')?.remove()
  app.insertAdjacentHTML('beforeend',opening());const box=$('.opening'),seal=$('.seal'),lid=$('.opening .lotus');let done=false,met=false,ready=false,held=false,last=0,turned=0
  const finish=()=>{if(done)return;done=true;main.inert=false;root.classList.remove('locked');lenis?.start();void arrive();try{sessionStorage.setItem(key,'1')}catch{/* storage is optional */}
    const h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true});box.classList.add('gone');setTimeout(()=>box.remove(),still?0:600)}
  $('.skip').addEventListener('click',finish)
  const show=()=>{seal.style.rotate=turned+'deg';lid.style.setProperty('--turn',String(turned))}
  const unlock=async()=>{if(met||done||!ready)return;met=true;box.classList.add('met');music(true);if(still)return finish()
    const from=turned,to=(turned<0?-1:1)*360;await film(k=>{turned=from+(to-from)*k;show()},Math.max(350,(360-Math.abs(from))*2.6),k=>k*k*(3-2*k));if(done)return
    buzz(18);const c=middle(seal);air.embers(...c);lid.classList.add('open');await wait(950);if(done)return
    air.burst(...c,44,560);air.rain(4.5,42);buzz(22);box.classList.add('bloomed');await wait(2300);if(done)return
    // The laddoo in the middle bursts, and the shop is behind it.
    box.classList.add('eat');await wait(560);if(done)return;buzz(30);air.embers(...c);air.burst(...c,46,680,4);box.classList.add('part');await wait(950);finish()}
  const angle=(e:PointerEvent)=>{const [x,y]=middle(seal);return Math.atan2(e.clientY-y,e.clientX-x)*180/Math.PI}
  seal.addEventListener('pointerdown',e=>{if(!ready||met)return;held=true;last=angle(e);seal.setPointerCapture(e.pointerId);box.classList.add('touched')})
  seal.addEventListener('pointermove',e=>{if(!held)return;const a=angle(e);turned+=((a-last+540)%360)-180;last=a;show();if(Math.random()<.16)air.burst(...middle(seal),1,150);if(Math.abs(turned)>170){held=false;void unlock()}})
  const back=()=>{const t0=turned;void film(k=>{if(held||met)return;turned=t0*(1-k);show()},600)}
  seal.addEventListener('pointerup',()=>{if(!held)return;held=false;if(Math.abs(turned)<8)void unlock();else back()})
  seal.addEventListener('pointercancel',()=>{if(held){held=false;back()}})
  seal.addEventListener('click',e=>{if(!e.detail)void unlock()})
  // A jalebi is poured while the pictures load.
  all('.syrup path').forEach(p=>p.setAttribute('d',coil(3.4,8,74)));const jobs=all<HTMLImageElement>('.hero img,.opening img').map(i=>i.decode().catch(()=>{}));let got=0,pour=0;jobs.forEach(j=>j.then(()=>got++))
  await document.fonts.ready;box.classList.add('lit');const syrup=$('.syrup')
  if(!still)await new Promise<void>(end=>{let t0=0;const f=(t:number)=>{if(!syrup.isConnected||done)return end();const dt=t0?Math.min(.05,(t-t0)/1000):0;t0=t;pour=Math.min(pour+dt*.95,got/jobs.length);syrup.style.setProperty('--p',String(pour));if(pour<1)requestAnimationFrame(f);else end()};requestAnimationFrame(f)})
  await Promise.all(jobs);if(done)return;box.classList.add('shown');air.rain(3.5,18);await wait(1500);ready=true;box.classList.add('ready');if(!done)seal.focus({preventScroll:true})
  // Now and then the flower turns a little by itself.
  while(!still&&!met&&!done){air.rain(3,5);await wait(2300);if(held||met||done||turned)continue;await film(k=>{if(held||met)return;turned=Math.sin(k*Math.PI)*46;show()},1000,k=>k);if(!held&&!met){turned=0;show()}}
}
$('.again').addEventListener('click',()=>void open())
addEventListener('keydown',()=>root.classList.add('keys'),{once:true})
const been=()=>{try{return sessionStorage.getItem(key)}catch{return null}}
if(!skipped&&(previewed||!been()))void open();else void arrive()
