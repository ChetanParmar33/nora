import '@fontsource/elsie-swash-caps/latin-400.css'
import '@fontsource/kurale/latin-400.css'
import '@fontsource/kurale/devanagari-400.css'
import './style.css'
import Lenis from 'lenis'
import { previewed, skipped, wedding as w } from './wedding.ts'
import { remaining } from './data.ts'
import { bird, opening, page } from './view.ts'
import { petals } from './petals.ts'
import { play } from './music.ts'
import sites from './sites.json'

const root=document.documentElement,app=document.getElementById('app')!,$=<E extends Element=HTMLElement>(s:string,o:ParentNode=document)=>o.querySelector<E>(s)!,all=<E extends Element=HTMLElement>(s:string,o:ParentNode=document)=>[...o.querySelectorAll<E>(s)]
const still=matchMedia('(prefers-reduced-motion:reduce)').matches
if(still)root.classList.add('still')
app.innerHTML=page();document.title=`${w.bride.first} & ${w.groom.first} are getting married`
const wait=(ms:number)=>new Promise(r=>setTimeout(r,still?0:ms)),clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),buzz=(n=12)=>navigator.vibrate?.(n)
const lenis=still||matchMedia('(pointer:coarse)').matches?null:new Lenis({lerp:.14,autoRaf:true})
const air=petals($('.petals'),still)
const middle=(e:Element,down=.5)=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*down] as const}
const film=(draw:(k:number)=>void,ms:number,ease=(k:number)=>1-(1-k)**3)=>new Promise<void>(done=>{if(still){draw(1);return done()}const t0=performance.now();const f=(t:number)=>{const k=clamp((t-t0)/ms);draw(ease(k));if(k<1)requestAnimationFrame(f);else done()};requestAnimationFrame(f)})
// Two birds that sit side by side lean in and touch beaks. Frame 1 is a blink, 5 the kiss.
const lean=(birds:Element[],to:number,ms=420)=>film(k=>{const f=[0,2,3,4,5][Math.round((to?k:1-k)*4)];birds.forEach(b=>(b as HTMLElement).style.setProperty('--f',String(f)))},ms,k=>k)

// Things that happen once when they come into view.
const land=async(p:Element)=>{const b=$('.bird',p);b.classList.add('flying');await wait(1250);b.classList.remove('flying');air.burst(...middle(b,.8),8,160)}
const come=(e:Element)=>{if(e.matches('.fan'))setTimeout(()=>air.burst(...middle(e,.6),14,320),750);if(e.matches('.person'))void land(e);if(e.matches('.moon,.family>img'))air.rain(1.8,9)}
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');come(e.target);seen.unobserve(e.target)}}),{rootMargin:'0px 0px -30% 0px'})
all('.carry,.fan,.person,.moon,.family>img,.wheel,main h2').forEach(e=>seen.observe(e))
// Endless movements rest while they are out of sight.
const near=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('near',e.isIntersecting)));all('.hero,.letter,.date,.events,.couple,.gallery,.venue,.finale').forEach(e=>near.observe(e))
if(!still)setInterval(()=>{if(!document.hidden&&!root.classList.contains('locked')&&$('.hero.near,.finale.near'))air.rain(1.6,3.5)},1600)
all('.fan').forEach(f=>f.addEventListener('click',()=>{buzz();if(!f.classList.toggle('shut'))air.burst(...middle(f,.6),16,320)}))
all('.pet').forEach(p=>p.addEventListener('click',()=>{buzz();const b=$('.bird',p);if(b.classList.contains('flying'))return;air.embers(...middle(b,.3));b.classList.add('flying');b.animate([{translate:'0 0'},{translate:'0 -46px'},{translate:'0 0'}],{duration:still?0:900,easing:'ease-in-out'}).finished.then(()=>b.classList.remove('flying'))}))
// Every now and then the pair on the swing turn to each other.
const pair=all('.jhoola .bird');if(!still)setInterval(async()=>{if(!$('.hero.near')||root.classList.contains('locked')||document.hidden)return;await lean(pair,1);air.embers(...middle($('.jhoola'),.72));await wait(900);await lean(pair,0)},7000)

// Everyone blinks.
if(!still)setInterval(()=>{const b=all('.bird:not(.flying)').filter(e=>!Number(e.style.getPropertyValue('--f'))&&e.closest('.near,.opening')),e=b[Math.floor(Math.random()*b.length)];if(!e)return;e.style.setProperty('--f','1');setTimeout(()=>{if(e.style.getPropertyValue('--f')==='1')e.style.setProperty('--f','0')},150)},900)

// Three doors: knock, or they open by themselves.
const houses=all('.house'),dated=$('.date');let idle=0
const knock=(h:HTMLElement)=>{if(h.classList.contains('open'))return;h.classList.add('open');buzz();setTimeout(()=>air.burst(...middle(h,.62),14,260),350);if(houses.every(x=>x.classList.contains('open')))setTimeout(()=>{dated.classList.add('done');air.rain(1.6,16)},still?0:900)}
houses.forEach(h=>h.addEventListener('click',()=>knock(h)))
new IntersectionObserver(([e])=>{clearTimeout(idle);if(e.isIntersecting)idle=window.setTimeout(async()=>{for(const h of houses){knock(h);await wait(520)}},still?0:3400)},{threshold:.8}).observe($('.row'))
const clock=$('.clock');const tick=()=>{const v=remaining(Date.now());if(!v){clock.hidden=true;$('.over').hidden=false;clearInterval(timer);return}v.forEach((n,i)=>{clock.querySelectorAll('b')[i].textContent=String(n).padStart(2,'0')})};const timer=setInterval(tick,1000);tick()

// The guide flies down a winding path as the guest scrolls.
const events=$('.events'),guide=$('.guide');let W=0,H=0,top=0,gx=0,face=1
const at=(y:number)=>W*.5+Math.min(W*.4,520)*Math.sin(y/H*Math.PI*(W>1000?5:W>700?7:12)+.6)
const lay=()=>{const r=events.getBoundingClientRect();if(r.width===W&&r.height===H)return;W=r.width;H=r.height;let d='';for(let y=0;y<=H;y+=24)d+=`${d?'L':'M'}${at(y).toFixed(1)} ${y}`;$('.trail path').setAttribute('d',d);glide()}
const glide=()=>{top=events.getBoundingClientRect().top;const y=clamp(innerHeight*.46-top,0,H),x=at(y);if(Math.abs(x-gx)>.5){const f=x>gx?1:-1;if(f!==face){face=f;guide.style.setProperty('--face',String(f))}gx=x}guide.style.transform=`translate(${x}px,${y}px)`}
new ResizeObserver(lay).observe(events)
let queued=false;addEventListener('scroll',()=>{if(!queued&&events.classList.contains('near')){queued=true;requestAnimationFrame(()=>{queued=false;glide()})}},{passive:true})

// Photographs on a wheel: drag it, or let it turn slowly.
const wheel=$('.wheel'),rim=$('.wheel ul');let turn=0,speed=-.12,grip=false,px=0,spinning=false
const spin=()=>{if(!wheel.closest('.near')||document.hidden){spinning=false;return}if(!grip){turn+=speed;speed+=(-.12-speed)*.03}rim.style.setProperty('--r',turn.toFixed(2)+'deg');requestAnimationFrame(spin)}
if(!still)new IntersectionObserver(([e])=>{if(e.isIntersecting&&!spinning){spinning=true;requestAnimationFrame(spin)}}).observe(wheel)
wheel.addEventListener('pointerdown',e=>{grip=true;px=e.clientX;speed=0;wheel.setPointerCapture(e.pointerId)})
wheel.addEventListener('pointermove',e=>{if(!grip)return;const d=(e.clientX-px)*.32;px=e.clientX;turn+=d;speed=speed*.5+d*.5;if(still)rim.style.setProperty('--r',turn+'deg')})
for(const t of ['pointerup','pointercancel'])wheel.addEventListener(t,()=>{grip=false;speed=clamp(speed,-9,9)})
wheel.addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?60:e.key==='ArrowRight'?-60:0;if(d){e.preventDefault();const a=turn;speed=0;grip=true;void film(k=>{turn=a+d*k;rim.style.setProperty('--r',turn+'deg')},500).then(()=>{grip=false})}})

// A flock leaves from a point: small copies of the two birds.
const flock=(x:number,y:number,n=9)=>{if(still)return;for(let i=0;i<n;i++){const s=document.createElement('span'),right=i%2?1:-1,size=44+Math.random()*54;s.className='flock';s.innerHTML=bird(i%3?'groom':'bride','flying');s.style.cssText=`left:${x}px;top:${y}px;width:${size}px;--face:${right}`;app.append(s)
  const ex=right*(innerWidth*.35+Math.random()*innerWidth*.45),ey=-y-160+Math.random()*120;s.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{opacity:1,offset:.12},{transform:`translate(calc(-50% + ${ex*.4}px),calc(-50% + ${ey*.3-60}px)) scale(1)`,offset:.45},{transform:`translate(calc(-50% + ${ex}px),calc(-50% + ${ey}px)) scale(.8)`}],{duration:2600+Math.random()*1300,delay:i*110,easing:'ease-in',fill:'both'}).finished.then(()=>s.remove())}}
const home=$('.home');let busy=false
home.addEventListener('click',async()=>{if(busy)return;busy=true;buzz(18);const two=all('.bird',home);air.rain(2.6,34);flock(...middle(home,.4));await lean(two,1);air.embers(...middle(home,.35));await wait(1100);await lean(two,0);busy=false})

let sound=false
const music=(on:boolean)=>{sound=on;play(on);$('.sound').setAttribute('aria-pressed',String(on))}
$('.sound').addEventListener('click',()=>music(!sound));document.addEventListener('visibilitychange',()=>{if(sound)play(!document.hidden)})

const main=$('main'),key='panchhi-'+w.ceremony
const arrive=async()=>{root.classList.add('arrived');for(const i of all<HTMLImageElement>('main img[loading=lazy]')){i.loading='eager';await i.decode().catch(()=>{})}}
const petal=Object.assign(new Image(),{src:'art/fall.webp'})
async function open(){
  scrollTo(0,0);main.inert=true;root.classList.add('locked');root.classList.remove('arrived');lenis?.stop();$('.opening')?.remove()
  app.insertAdjacentHTML('beforeend',opening());const box=$('.opening'),him=$('.him'),he=$('.him .bird'),her=$('.her');let done=false,met=false,ready=false,held=false,x=0,y=0,dx=0,dy=0
  const finish=()=>{if(done)return;done=true;main.inert=false;root.classList.remove('locked');lenis?.start();void arrive();try{sessionStorage.setItem(key,'1')}catch{/* storage is optional */}
    const h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true});box.classList.add('gone');setTimeout(()=>box.remove(),still?0:500)}
  $('.skip').addEventListener('click',finish)
  // Where he has to go so that their beaks touch.
  const goal=()=>{const a=her.getBoundingClientRect(),r=him.getBoundingClientRect();return [a.left-a.width*.875-(r.left-dx),a.top-(r.top-dy)] as const}
  const put=(tilt=0)=>{him.style.transform=`translate(${dx}px,${dy}px) rotate(${tilt}deg)`}
  // Every bud on both branches opens, starting from the two of them.
  const bloom=()=>all<HTMLCanvasElement>('.tree canvas').map((c,t)=>{const g=c.getContext('2d')!,from=t?[1300,200]:[760,380];return film(k=>{g.clearRect(0,0,1700,900);sites.forEach(([sx,sy,s],i)=>{const p=clamp((k*2.1-Math.hypot(sx-from[0],sy-from[1])/1100)/.55);if(!p)return;const e=1+2.2*(p-1)**3+1.2*(p-1)**2,z=s*1.18*e,n=[0,0,2,1][i%4];g.save();g.translate(sx,sy);g.rotate(i*1.7+(1-p)*1.4);g.drawImage(petal,n*128,0,128,128,-z/2,-z/2,z,z);g.restore()})},2100,k=>k)})
  const meet=async()=>{if(met||done||!ready)return;met=true;box.classList.add('met');music(true);if(still)return finish()
    he.classList.add('flying');const [gx,gy]=goal(),x0=dx,y0=dy,far=Math.hypot(gx-x0,gy-y0);await film(k=>{dx=x0+(gx-x0)*k;dy=y0+(gy-y0)*k-Math.sin(k*Math.PI)*far*.22;put(-10*Math.sin(k*Math.PI))},280+far*2.4,k=>k*k*(3-2*k));if(done)return
    he.classList.remove('flying');buzz(14);void Promise.all(bloom());await lean([he,her],1,460);if(done)return
    const r=her.getBoundingClientRect(),p=[r.left+r.width*.06,r.top+r.height*.47] as const;buzz(22);air.embers(...p);air.burst(...p,40,460);air.rain(4,40);box.classList.add('bloomed');await wait(1650);if(done)return
    // They leave together, the branches part and the garden is behind them.
    await lean([he,her],0,260);const seats=pair.map(b=>b.getBoundingClientRect());[he,her].forEach(b=>b.classList.add('flying'));box.classList.add('part')
    const go=(e:HTMLElement,s:DOMRect,base:string)=>{const a=e.getBoundingClientRect();return e.animate([{transform:base},{transform:`translate(0,${-innerHeight*.12}px) ${base}`,offset:.4,easing:'cubic-bezier(.5,0,.3,1)'},{transform:`translate(${s.left-a.left}px,${s.top-a.top}px) ${base} scale(${s.width/a.width})`}],{duration:1900,easing:'ease-out',fill:'forwards'})}
    go(him,seats[0],`translate(${dx}px,${dy}px)`);go(her,seats[1],'translate(0,0)');await wait(1920);[he,her].forEach(b=>b.classList.remove('flying'));finish()}
  him.addEventListener('pointerdown',e=>{if(!ready||met)return;held=true;x=e.clientX-dx;y=e.clientY-dy;him.setPointerCapture(e.pointerId);he.classList.add('flying');box.classList.add('touched')})
  him.addEventListener('pointermove',e=>{if(!held)return;const ox=dx;dx=e.clientX-x;dy=e.clientY-y;put(clamp((dx-ox)*1.2,-14,14));if(Math.random()<.22)air.burst(...middle(him),1,60);const [gx,gy]=goal();if(Math.hypot(gx-dx,gy-dy)<him.offsetWidth*.55){held=false;void meet()}})
  const back=()=>{const x0=dx,y0=dy;void film(k=>{if(held||met)return;dx=x0*(1-k);dy=y0*(1-k)-Math.sin(k*Math.PI)*30;put()},700).then(()=>{if(!held&&!met)he.classList.remove('flying')})}
  him.addEventListener('pointerup',()=>{if(!held)return;held=false;if(Math.hypot(dx,dy)<8)void meet();else back()})
  him.addEventListener('pointercancel',()=>{if(held){held=false;back()}})
  him.addEventListener('click',e=>{if(!e.detail)void meet()})
  // First the wall and the birds, then five buds open while the rest arrives.
  await Promise.all([document.fonts.ready,petal.decode().catch(()=>{}),...all<HTMLImageElement>('.paper img,.tree img,.opening .sit').map(i=>i.decode().catch(()=>{}))]);box.classList.add('shown');air.rain(3.5,16)
  const buds=all('.buds i'),jobs=all<HTMLImageElement>('.hero img,.opening img').map(i=>i.decode().catch(()=>{}));let got=0
  await Promise.all(jobs.map(j=>j.then(()=>{got++;buds.forEach((b,i)=>b.classList.toggle('on',got/jobs.length>=(i+1)/5))})))
  await wait(900);ready=true;box.classList.add('ready');if(!done)him.focus({preventScroll:true})
  // Now and then he tries his wings.
  while(!still&&!met&&!done){air.rain(3,5);await wait(2500);if(held||met||done||dx||dy)continue;he.classList.add('flying');await film(k=>{if(held||met)return;const s=Math.sin(k*Math.PI);dx=s*34;dy=-s*44;put(-s*6)},1100,k=>k);if(!held&&!met){dx=dy=0;put();he.classList.remove('flying')}}
}
$('.again').addEventListener('click',()=>void open())
addEventListener('keydown',()=>root.classList.add('keys'),{once:true})
const been=()=>{try{return sessionStorage.getItem(key)}catch{return null}}
if(!skipped&&(previewed||!been()))void open();else void arrive()
