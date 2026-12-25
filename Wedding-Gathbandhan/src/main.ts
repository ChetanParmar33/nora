import '@fontsource/milonga/latin-400.css'
import '@fontsource/amita/devanagari-700.css'
import '@fontsource/philosopher/latin-400.css'
import '@fontsource/philosopher/latin-700.css'
import '@fontsource/gotu/devanagari-400.css'
import './style.css'
import Lenis from 'lenis'
import { previewed, skipped, wedding as w } from './wedding.ts'
import { remaining } from './data.ts'
import { flower, opening, page } from './view.ts'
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

// Things that happen once when they come into view.
// Each heading is underlined by a needle pulling gold thread.
all('main section>h2,main header>h2,.stay>h2,.txt>h2').forEach(h=>h.insertAdjacentHTML('afterend','<span class="sew" aria-hidden="true"><svg viewBox="0 0 220 26"><path d="M4 15C32 3 58 3 84 13S140 25 166 13S206 8 216 11"/></svg><i></i></span>'))
const come=(e:Element)=>{if(e.matches('.wreath'))setTimeout(()=>air.burst(...middle(e),12,300),700);if(e.matches('.window,.family>img'))air.rain(1.8,9);if(e.matches('.person'))setTimeout(()=>air.embers(...middle(e,.3)),1300)}
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');come(e.target);seen.unobserve(e.target)}}),{rootMargin:'0px 0px -34% 0px'})
all('.pocket,.wreath,.person,.window,.family>img,.sew,.gallery li').forEach(e=>seen.observe(e))
all('.wreath').forEach(b=>b.addEventListener('click',()=>{const t=b.querySelector<HTMLElement>('.turn')!;t.style.setProperty('--r',String((+t.style.getPropertyValue('--r')||0)+90)+'');buzz();air.burst(...middle(b),16,260)}))
// Slow, endless movements rest while they are out of sight.
const near=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('near',e.isIntersecting)));all('.hero,.events li,.finale,.phere,.gallery').forEach(e=>near.observe(e))
// A few flowers keep falling while the first and the last screen are in view.
if(!still)setInterval(()=>{if(!document.hidden&&!root.classList.contains('locked')&&document.querySelector('.hero.near,.finale.near'))air.rain(1.6,3.5)},1600)

// The pomegranate splits when touched, or by itself if nobody does.
const fruit=$('.halves'),dated=$('.date');let idle=0
const split=()=>{if(dated.classList.contains('done'))return;dated.classList.add('done');fruit.inert=true;buzz(16);air.burst(...middle(fruit),30,360);setTimeout(()=>air.embers(...middle($('.day'))),still?0:1500)}
fruit.addEventListener('click',split);new IntersectionObserver(([e])=>{clearTimeout(idle);if(e.isIntersecting)idle=window.setTimeout(split,still?0:3200)},{threshold:.8}).observe($('.anaar'))
const clock=$('.clock');const tick=()=>{const v=remaining(Date.now());if(!v){clock.hidden=true;$('.over').hidden=false;clearInterval(timer);return}v.forEach((n,i)=>{clock.querySelectorAll('b')[i].textContent=String(n).padStart(2,'0')})};const timer=setInterval(tick,1000);tick()

// Seven rounds: each part of the scroll lights one more petal.
const phere=$('.phere'),steps=all('.step'),vows=all('.vows li');let round=-1
const walk=()=>{const r=phere.getBoundingClientRect(),n=clamp(Math.floor(-r.top/(r.height-innerHeight)*7.3),0,6);if(n===round)return;round=n;if(phere.classList.contains('near')){air.embers(...middle($('.kund')));if(n===6)air.rain(2.2,24)}steps.forEach((s,i)=>s.classList.toggle('lit',i<=n));vows.forEach((v,i)=>v.classList.toggle('on',i===n));phere.classList.toggle('all',n===6)}
// Photographs on the line swing a little when they are pushed.
const line=$('.gallery ul');let lx=0,calm=0
line.addEventListener('scroll',()=>{const d=clamp((line.scrollLeft-lx)*.35,-7,7);lx=line.scrollLeft;line.style.setProperty('--sw',d.toFixed(1)+'deg');clearTimeout(calm);calm=window.setTimeout(()=>line.style.setProperty('--sw','0deg'),90)},{passive:true})
let queued=false
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;walk()})}},{passive:true});if(!still)walk()

const film=(draw:(k:number)=>void,a:number,b:number,ms:number)=>new Promise<void>(done=>{if(still){draw(b);return done()}const t0=performance.now();const f=(t:number)=>{const k=clamp((t-t0)/ms);draw(a+(b-a)*(1-(1-k)**3));if(k<1)requestAnimationFrame(f);else done()};requestAnimationFrame(f)})
const last=$('.last');let turns=0
last.addEventListener('click',()=>{last.style.setProperty('--t',String(++turns));buzz(18);air.rain(2.5,40);air.burst(...middle(last),60,520);air.embers(...middle(last))})

let sound=false
const music=(on:boolean)=>{sound=on;play(on);$('.sound').setAttribute('aria-pressed',String(on))}
$('.sound').addEventListener('click',()=>music(!sound));document.addEventListener('visibilitychange',()=>{if(sound)play(!document.hidden)})

const main=$('main'),key='gathbandhan-'+w.ceremony
const arrive=async()=>{root.classList.add('arrived');for(const i of all<HTMLImageElement>('main img[loading=lazy]')){i.loading='eager';await i.decode().catch(()=>{})}}
async function open(){
  scrollTo(0,0);main.inert=true;root.classList.add('locked');root.classList.remove('arrived');lenis?.stop();$('.opening')?.remove()
  app.insertAdjacentHTML('beforeend',opening());const box=$('.opening'),button=$('.needle'),lace=$('.lace'),threads=all<SVGPathElement>('.lace path');let done=false,sewn=false,k=0,ready=false,held=false,dx=0,dy=0
  const finish=()=>{if(done)return;done=true;main.inert=false;root.classList.remove('locked');lenis?.start();void arrive();try{sessionStorage.setItem(key,'1')}catch{/* storage is optional */}
    const h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true});box.classList.add('gone');setTimeout(()=>box.remove(),still?0:500)}
  $('.skip').addEventListener('click',finish)
  // k: 0 apart, 1 joined. The thread runs through seven pairs of holes and ends in the needle.
  const draw=(v:number)=>{k=v;const w=innerWidth,h=box.clientHeight,gap=Math.min(w*.105,110)*(1-k),x=w/2;box.style.setProperty('--gap',gap+'px');const p:string[]=[];for(let i=0;i<8;i++){const y=h*(.27+i*.052),q=gap+Math.min(15,4+gap);p.push(`${x-q} ${y}`,`${x+q} ${y+h*.026}`)}
    const n=button.getBoundingClientRect();p.push(`${n.left+n.width/2} ${n.top+n.height*.085}`);threads.forEach(t=>t.setAttribute('d','M'+p.join('L')))}
  const move=()=>{button.style.transform=`translate(${dx}px,${dy}px) rotate(${clamp(dx*-.12,-24,24)}deg)`}
  const reach=()=>box.clientHeight*.2
  const sew=async()=>{if(sewn||done||!ready)return;sewn=true;box.classList.add('sewn');buzz(14);music(true);if(still)return finish()
    const x0=dx,y0=dy;await film(v=>{dx=x0*(1-v);dy=y0+(reach()*1.15-y0)*v;move();draw(k+(1-k)*v)},0,1,620*(1-k)+260);if(done)return
    buzz(22);box.classList.add('joined');air.rain(3.4,44);const at=[innerWidth/2,middle($('.side.l .medal'))[1]] as const;air.burst(...at,54,520);air.embers(...at)
    await wait(800);if(done)return
    // The flower opens and the wedding is inside it.
    app.insertAdjacentHTML('beforeend',flower());const iris=$('.iris'),r=$('.side.l .medal').offsetWidth/2,big=Math.hypot(innerWidth/2,Math.max(at[1],innerHeight-at[1]))/(r*.37)*1.06,o:KeyframeAnimationOptions={duration:1700,easing:'cubic-bezier(.62,0,.3,1)',fill:'forwards'}
    iris.style.top=at[1]+'px';root.classList.add('reveal');const spot=(v:number)=>`circle(${r*.45*v}px at 50% ${at[1]}px)`,a=main.animate([{clipPath:spot(1)},{clipPath:spot(big)}],o)
    iris.animate([{transform:'none'},{transform:`scale(${big}) rotate(70deg)`}],o);iris.querySelectorAll('.m2,.bloom').forEach(e=>e.animate([{opacity:1,scale:1},{opacity:0,scale:1.6}],{duration:520,easing:'ease-in',fill:'forwards'}))
    await wait(900);if(!done){air.rain(2.4,30);await wait(820)}finish();box.remove();iris.remove();a.cancel();root.classList.remove('reveal')}
  let x=0,y=0
  button.addEventListener('pointerdown',e=>{if(!ready||sewn)return;held=true;x=e.clientX;y=e.clientY;button.setPointerCapture(e.pointerId);box.classList.add('touched')})
  button.addEventListener('pointermove',e=>{if(!held)return;dx=e.clientX-x;dy=Math.max(-20,e.clientY-y);move();draw(clamp(Math.hypot(dx,dy)/reach()));if(k>.97){held=false;void sew()}})
  const loose=()=>{const x0=dx,y0=dy,from=k;void film(v=>{if(held||sewn)return;dx=x0*v;dy=y0*v;move();draw(from*v)},1,0,420)}
  button.addEventListener('pointerup',e=>{if(!held)return;held=false;if(k>.45||Math.hypot(e.clientX-x,e.clientY-y)<8)void sew();else loose()})
  button.addEventListener('pointercancel',()=>{if(held){held=false;loose()}})
  button.addEventListener('click',e=>{if(!e.detail)void sew()});addEventListener('resize',()=>{if(!done)draw(k)})
  // First the cloth, then a line of stitches grows while the rest arrives.
  draw(0);await Promise.all([document.fonts.ready,...all<HTMLImageElement>('.side.l img,.needle img').map(i=>i.decode().catch(()=>{}))]);box.classList.add('shown');air.rain(3.5,20)
  const bar=$('.stitches'),jobs=all<HTMLImageElement>('.hero img').map(i=>i.decode().catch(()=>{}));let got=0
  await Promise.all(jobs.map(j=>j.then(()=>bar.style.setProperty('--done',String(++got/jobs.length)))))
  await wait(900);ready=true;box.classList.add('ready');if(!done)button.focus({preventScroll:true})
  // Now and then the needle shows by itself what it does.
  while(!still&&!sewn&&!done){air.rain(3,6);await wait(2400);if(held||sewn||done||k)continue;const see=(v:number)=>{if(!held&&!sewn){dy=v*reach();dx=0;move();draw(v)}};await film(see,0,.3,560);await film(see,.3,0,620)}
}
$('.again').addEventListener('click',()=>void open())
const been=()=>{try{return sessionStorage.getItem(key)}catch{return null}}
if(!skipped&&(previewed||!been()))void open();else void arrive()
