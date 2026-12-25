import '@fontsource/imperial-script/latin-400.css'
import '@fontsource/rosarivo/latin-400.css'
import '@fontsource/tiro-devanagari-hindi/devanagari-400.css'
import './style.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { previewed, skipped, wedding as w } from './wedding.ts'
import { remaining } from './data.ts'
import { opening, page } from './view.ts'
import { petals } from './petals.ts'
import { play } from './music.ts'
import { scenes } from './scenes.ts'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})
const root=document.documentElement,app=document.getElementById('app')!,$=<E extends Element=HTMLElement>(s:string)=>document.querySelector<E>(s)!
const still=matchMedia('(prefers-reduced-motion:reduce)').matches
app.innerHTML=page()
document.title=`${w.bride.first} & ${w.groom.first} are getting married`

// Mouse wheels jump in steps; ease between them. Touch keeps the phone's own scrolling.
const lenis=still||matchMedia('(pointer:coarse)').matches?null:new Lenis({lerp:.14,autoRaf:false})
if(lenis){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const clock=$('.clock')
function tick(){
  const left=remaining(Date.now())
  if(!left){clock.style.display='none';$('.over').hidden=false;clearInterval(timer);return}
  left.forEach((v,i)=>{clock.querySelectorAll('b')[i].textContent=String(v).padStart(2,'0')})
}
const timer=setInterval(tick,1000);tick()

let sound=false
const music=(on:boolean)=>{sound=on;play(on);$('.sound').setAttribute('aria-pressed',String(on))}
$('.sound').addEventListener('click',()=>music(!sound))
document.addEventListener('visibilitychange',()=>{if(sound)play(!document.hidden)})

const air=petals($('.petals'),still),story=scenes(still,air)
const main=$('main'),key='resham-'+w.ceremony
const seen=()=>{try{return sessionStorage.getItem(key)}catch{return null}}
// Have every later picture downloaded and decoded before the guest scrolls to it.
// One at a time, in page order, so the silk is never fighting them for the processor.
const fetchArt=async()=>{for(const i of document.querySelectorAll<HTMLImageElement>('main img[loading=lazy]')){i.loading='eager';await i.decode().catch(()=>{})}}
async function open(){
  scrollTo(0,0);main.inert=true;root.classList.add('locked');lenis?.stop();story.hideHero()
  document.querySelector('.opening')?.remove()
  app.insertAdjacentHTML('beforeend',opening())
  const box=$('.opening'),canvas=$<HTMLCanvasElement>('.opening .silk'),button=$<HTMLButtonElement>('.opening .open')
  let cloth:Awaited<ReturnType<typeof import('./cloth.ts').createCloth>>|null=null,done=false
  const finish=(fast=false)=>{
    if(done)return;done=true;line.kill();main.inert=false;root.classList.remove('locked');lenis?.start();void fetchArt()
    story.showHero();try{sessionStorage.setItem(key,'1')}catch{/* storage is optional */}
    const h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true})
    gsap.to(box,{opacity:0,duration:fast?.35:.9,ease:'power1.inOut',onComplete:()=>{cloth?.destroy();box.remove();ScrollTrigger.refresh()}})
  }
  // Darshan: light comes up, Ganesh ji settles, then the view moves through the arch.
  const line=gsap.timeline({paused:true,onComplete:()=>finish()})
    .fromTo('.dim',{opacity:.55},{opacity:0,duration:1.1},.1)
    .fromTo('.murti',{scale:.9},{scale:1,duration:2.4,ease:'power2.out'},.1)
    .fromTo('.glow',{opacity:.3,scale:.7},{opacity:1,scale:1,duration:1.6},.2)
    .fromTo('.darshan p',{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0% -20% 0)',duration:1.3,ease:'power1.inOut'},1.1)
    .to('.darshan',{scale:1.9,duration:1.5,ease:'power2.in'},still?2.4:3.7)
  const lift=()=>{box.classList.add('lifted');air.kind([0,1,2]);line.play()}
  const touch=()=>{box.classList.add('held');if(!sound&&!box.dataset.sound){box.dataset.sound='1';music(true)}}
  $('.opening .skip').addEventListener('click',()=>finish(true))
  const plain=()=>{canvas.remove();box.classList.add('plain');const go=()=>{if(box.classList.contains('lifted'))return;touch();lift()};button.onclick=go;box.addEventListener('click',e=>{if(!(e.target as Element).closest('.skip'))go()})}
  if(still||!document.createElement('canvas').getContext('webgl2'))plain()
  else try{
    const {createCloth}=await import('./cloth.ts')
    if(done)return
    cloth=await createCloth(canvas,[w.bride.first,w.groom.first],{onGrab:touch,onDrop(){lift();air.burst(innerWidth/2,innerHeight*.42,30,360)},onGone(){canvas.style.display='none'}})
    button.onclick=()=>cloth!.pull()
    canvas.addEventListener('webglcontextlost',()=>finish(true))
  }catch(e){console.error(e);plain()}
  box.classList.add('ready');setTimeout(()=>void fetchArt(),600);if(!done)button.focus({preventScroll:true})
}
$('.again').addEventListener('click',()=>void open())
if(!skipped&&(previewed||!seen()))void open();else{story.showHero();void fetchArt()}
document.fonts.ready.then(()=>ScrollTrigger.refresh())
addEventListener('load',()=>ScrollTrigger.refresh())
