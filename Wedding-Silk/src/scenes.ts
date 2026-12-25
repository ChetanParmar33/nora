import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { petals } from './petals.ts'
import { dhol } from './music.ts'
const $=<E extends Element=HTMLElement>(s:string)=>document.querySelector<E>(s)!
export function scenes(still:boolean,air:ReturnType<typeof petals>){
  const root=document.documentElement
  // Where the browser can tie motion to scroll by itself (off the main thread), CSS does it; GSAP is for the rest.
  const css=!still&&CSS.supports('animation-timeline: view()')&&CSS.supports('view-timeline-name: --a')
  root.classList.add(still?'still':css?'flow':'js')
  const names=()=>gsap.utils.toArray<HTMLElement>('.names p,.names h1 span,.names h1 i')
  const story={
    hideHero(){if(still)return;gsap.set(names(),{clipPath:'inset(-30% 100% -30% -10%)'});gsap.set('.hero .pair',{yPercent:9});gsap.set('.hero .scene',{scale:1.12})},
    showHero(){if(still)return;gsap.to(names(),{clipPath:'inset(-30% -10% -30% -10%)',duration:1.15,stagger:.28,ease:'power1.inOut',delay:.35,overwrite:true});gsap.to('.hero .scene',{scale:1,duration:2.8,ease:'power2.out'});gsap.to('.hero .pair',{yPercent:0,duration:2.4,ease:'power2.out'})}
  }
  // Hero depth: tilt or move, and near things shift more than far ones.
  const hero=$('.hero'),tilt=(x:number,y:number)=>{hero.style.setProperty('--tx',x.toFixed(3));hero.style.setProperty('--ty',y.toFixed(3))}
  if(!still){
    let tx=0,ty=0,cx=0,cy=0,moving=false
    // Runs only while the hero is on screen and still settling.
    const settle=()=>{if(Math.abs(tx-cx)+Math.abs(ty-cy)<.004||scrollY>innerHeight){moving=false;gsap.ticker.remove(settle);return}cx+=(tx-cx)*.09;cy+=(ty-cy)*.09;tilt(cx,cy)}
    const aim=(x:number,y:number)=>{if(scrollY>innerHeight)return;tx=x;ty=y;if(!moving&&Math.abs(tx-cx)+Math.abs(ty-cy)>.02){moving=true;gsap.ticker.add(settle)}}
    addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)})
    addEventListener('deviceorientation',e=>{if(e.gamma!==null)aim(gsap.utils.clamp(-1,1,e.gamma/22),gsap.utils.clamp(-1,1,((e.beta??45)-45)/30))})
    if(!css)gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}}).to('.hero .back',{y:()=>innerHeight*.16,ease:'none'},0).to('.names',{y:()=>innerHeight*.3,opacity:0,ease:'none'},0)
  }
  // Flower strings hang and swing: scrolling stirs them, a finger brushes them aside.
  if(!still){
    type L={el:HTMLElement,a:number,v:number,k:number}
    const groups=[...document.querySelectorAll('.toran,.curtain,.events .air')].map(g=>({g,on:false,all:[...g.querySelectorAll<HTMLElement>('.ladi')].map((el,i):L=>({el,a:0,v:0,k:7+(i*37%5)}))})).filter(g=>g.all.length)
    const seen=new IntersectionObserver(es=>es.forEach(e=>{groups.find(g=>g.g===e.target)!.on=e.isIntersecting}));groups.forEach(g=>seen.observe(g.g))
    let last=scrollY,t=0
    gsap.ticker.add((_,ms)=>{const push=Math.max(-60,Math.min(60,scrollY-last)),dt=Math.min(.034,ms/1000);last=scrollY;t+=dt
      for(const g of groups)if(g.on)g.all.forEach((s,i)=>{s.v+=(-s.a*s.k+Math.sin(t*1.1+i*.8)*3.2+push*(i%2?.9:-.9)*(.5+i%3*.3))*dt*2.2;s.v*=1-dt*1.1;s.a=Math.max(-16,Math.min(16,s.a+s.v*dt*2.2));s.el.style.rotate=s.a.toFixed(2)+'deg'})})
    let px=0
    const brush=(x:number,y:number)=>{const d=Math.max(-26,Math.min(26,x-px));px=x;if(Math.abs(d)<1)return
      for(const g of groups)if(g.on)for(const s of g.all){const r=s.el.getBoundingClientRect(),near=Math.abs(r.left+r.width/2-x);if(near<46&&y>r.top&&y<r.bottom+20)s.v-=d*(1-near/46)*.55}}
    addEventListener('touchstart',e=>{px=e.touches[0].clientX},{passive:true});addEventListener('touchmove',e=>brush(e.touches[0].clientX,e.touches[0].clientY),{passive:true})
    addEventListener('pointermove',e=>{if(e.pointerType==='mouse')brush(e.clientX,e.clientY)})
  }
  // Every celebration answers a tap in its own way.
  let beat=0
  document.querySelectorAll<HTMLElement>('.events li').forEach(li=>{const b=li.querySelector<HTMLElement>('.pic')!,im=b.querySelector('img')!;b.addEventListener('click',()=>{
    const r=im.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;navigator.vibrate?.(12);li.classList.add('used')
    if(still)return
    b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')
    ;({rings:()=>air.boom(x+r.width*.12,y-r.height*.04,.55),haldi:()=>air.dust(x,y-r.height*.2,['#fff2a8','#ff8a00','#ffd21f']),mayra:()=>{air.burst(x,y,26,420);air.dust(x,y,['#ff5c7a','#ffd36b'])},sangeet:()=>dhol(beat++%3===2),fire:()=>air.embers(x-r.width*.18,y-r.height*.1),
      reception:()=>[-.36,0,.36].forEach((k,i)=>setTimeout(()=>air.boom(x+r.width*k,y-r.height*(.42+(i%2)*.1),.6),i*150))} as Record<string,()=>void>)[li.dataset.art!]?.()})})
  // Letter: a needle sews the border as you scroll.
  const card=$('.card'),svg=$<SVGSVGElement>('.sew'),[under,over]=[...svg.querySelectorAll<SVGPathElement>(':scope > path')],needle=$<SVGGElement>('.needle')
  let len=1,sewn=still?1:0
  const sew=()=>{const l=len*sewn;under.style.strokeDasharray=`${l} ${len}`
    over.style.strokeDasharray=Array.from({length:Math.ceil(l/13)},(_,i)=>i*13+9<=l?'9 4':`${Math.max(0,l-i*13)} 0`).join(' ')+` 0 ${len}`
    const a=under.getPointAtLength(l),c=under.getPointAtLength(Math.min(len,l+1)),k=Math.atan2(c.y-a.y,c.x-a.x)*180/Math.PI,dip=Math.sin(l/13*Math.PI*2)
    needle.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${k+dip*7}) scale(1.4) translate(${38+dip*3} 0)`);needle.style.opacity=sewn>.004&&sewn<.995?'1':'0'}
  const layout=()=>{const W=card.clientWidth,H=card.clientHeight,i=W<600?13:20,r=W<600?46:64
    // Rounded corners bite inward, like a cut paper card.
    const p=`M${W/2} ${i}H${W-i-r}A${r} ${r} 0 0 0 ${W-i} ${i+r}V${H-i-r}A${r} ${r} 0 0 0 ${W-i-r} ${H-i}H${i+r}A${r} ${r} 0 0 0 ${i} ${H-i-r}V${i+r}A${r} ${r} 0 0 0 ${i+r} ${i}Z`
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);under.setAttribute('d',p);over.setAttribute('d',p);len=under.getTotalLength();sew()}
  layout();new ResizeObserver(layout).observe(card)
  if(!still)ScrollTrigger.create({trigger:card,start:'top 72%',end:'bottom 88%',onUpdate:s=>{if(s.progress<=sewn)return;sewn=Math.max(sewn,s.progress);sew()}})
  // Date: three coins under gold foil.
  const date=$('.date'),coins=[...document.querySelectorAll<HTMLElement>('.coin')]
  let left=coins.length
  const reveal=()=>{if(date.classList.contains('done'))return;date.classList.add('done');const r=$('.coins').getBoundingClientRect();air.burst(innerWidth/2,r.top+r.height/2,44,460)
    if(!still)gsap.fromTo('.found',{opacity:0,y:26},{opacity:1,y:0,duration:.9,delay:.15});ScrollTrigger.refresh()}
  const clear=(c:HTMLElement)=>{if(c.classList.contains('clear'))return;c.classList.add('clear');if(!--left)setTimeout(reveal,350)}
  const foil=(c:HTMLElement)=>{const v=c.querySelector('canvas')!,n=v.width=v.height=220,x=v.getContext('2d',{willReadFrequently:true})!
    const g=x.createLinearGradient(0,0,n,n);[['#b97f22',0],['#f7dc8f',.28],['#d8a23c',.5],['#fbeab0',.68],['#a76f1b',1]].forEach(([k,p])=>g.addColorStop(p as number,k as string));x.fillStyle=g;x.fillRect(0,0,n,n)
    for(let i=0;i<900;i++){x.fillStyle=Math.random()>.5?'#fff3c133':'#7a4c1033';x.fillRect(Math.random()*n,Math.random()*n,2.5,2.5)}
    x.strokeStyle='#8a5a17';x.lineWidth=2.4;for(let k=0;k<16;k++){x.save();x.translate(n/2,n/2);x.rotate(k*Math.PI/8);x.beginPath();x.ellipse(0,-58,9,25,0,0,7);x.stroke();x.beginPath();x.arc(0,-95,3.4,0,7);x.stroke();x.restore()}x.beginPath();x.arc(n/2,n/2,30,0,7);x.stroke()
    let last:null|[number,number]=null,moves=0
    const rub=(e:PointerEvent)=>{const r=v.getBoundingClientRect(),a=(e.clientX-r.left)/r.width*n,b=(e.clientY-r.top)/r.height*n;x.globalCompositeOperation='destination-out';x.lineWidth=58;x.lineCap='round';x.beginPath();x.moveTo(...(last??[a,b+.1]));x.lineTo(a,b);x.stroke();last=[a,b]
      if(Math.random()<.16)air.burst(e.clientX,e.clientY,1,70)
      if(++moves%7===0){const d=x.getImageData(0,0,n,n).data;let gone=0,all=0;for(let i=3;i<d.length;i+=4*37){all++;if(d[i]<90)gone++}if(gone/all>.42)clear(c)}}
    v.addEventListener('pointerdown',e=>{last=null;v.setPointerCapture(e.pointerId);rub(e)});v.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')rub(e)})}
  coins.forEach(foil)
  $('.show').addEventListener('click',()=>coins.forEach((c,i)=>setTimeout(()=>clear(c),still?0:i*240)))
  if(still){coins.forEach(c=>c.classList.add('clear'));date.classList.add('done')}

  if(!still){
    // Through the arch to the garlands.
    if(!css)gsap.timeline({scrollTrigger:{trigger:'.vows',start:'top top',end:'bottom bottom',scrub:true}})
      .to('.curtain .ladi',{x:(_,e)=>Number(getComputedStyle(e).getPropertyValue('--side'))*innerWidth*.62,ease:'power1.in',duration:.3,stagger:{from:'center',amount:.12}},.04).fromTo('.vows .gate',{scale:1},{scale:3.4,ease:'power2.in',duration:.7},.3).fromTo('.vows .pic',{scale:1.02,yPercent:0},{scale:1.24,yPercent:7,ease:'none',duration:1},0)
      .fromTo('.vows .say',{opacity:0,y:30},{opacity:1,y:0,duration:.2},.7).to({}, {duration:.12})
    ScrollTrigger.create({trigger:'.vows',start:'72% center',onEnter:()=>air.burst(innerWidth/2,innerHeight*.45,34,420)})
    let active:HTMLElement|null=null
    ScrollTrigger.addEventListener('scrollEnd',()=>active?.classList.add('live'))
    const mood:Record<string,number[]>={haldi:[2,4],mayra:[2,0],sangeet:[1,2,4],fire:[0,3,2],rings:[1,5]}
    gsap.utils.toArray<HTMLElement>('.events li').forEach((li,i,all)=>{
      const pic=li.querySelector('.pic img')!,txt=li.querySelectorAll('.txt>:not(.tapme)'),art=li.querySelector('article')!
      if(!css)gsap.fromTo(pic,{scale:.55,rotation:i%2?9:-9,yPercent:24},{scale:1,rotation:0,yPercent:0,ease:'power2.out',scrollTrigger:{trigger:li,start:'top 85%',end:'top top',scrub:true}})
      gsap.fromTo(txt,{clipPath:'inset(-40% 100% -40% -12%)'},{clipPath:'inset(-40% -12% -40% -12%)',stagger:.1,duration:.9,ease:'power1.inOut',scrollTrigger:{trigger:li,start:'top 38%',toggleActions:'play none none none'}})
      if(all[i+1]&&!css)gsap.fromTo(art,{scale:1},{scale:.9,ease:'none',scrollTrigger:{trigger:all[i+1],start:'top bottom',end:'top top',scrub:true}})
      // Once the next card covers this one, the phone can forget it.
      if(all[i+1])ScrollTrigger.create({trigger:all[i+1],start:'top top',end:'max',toggleClass:{targets:li,className:'gone'}})
      ScrollTrigger.create({trigger:li,start:'top 130%',...(all[i+1]?{endTrigger:all[i+1],end:'top top'}:{end:'bottom top'}),toggleClass:'near'})
      ScrollTrigger.create({trigger:li,start:'top 45%',end:'bottom 45%',onToggle:s=>{active=s.isActive?li:active===li?null:active;if(!s.isActive)li.classList.remove('live');air.kind(s.isActive?mood[li.dataset.art!]??[1,2]:[0,1,2])}})
    })
    if(!css){
    gsap.utils.toArray<HTMLElement>('.couple article').forEach((a,i)=>gsap.from(a,{x:()=>(i?1:-1)*innerWidth*.22,rotation:i?7:-7,opacity:0,ease:'power2.out',scrollTrigger:{trigger:a,start:'top 95%',end:'top 48%',scrub:true}}))
    gsap.fromTo('.venue .far',{yPercent:34},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.venue',start:'top bottom',end:'bottom bottom',scrub:true}})
    gsap.from('.family .group img',{scale:.82,transformOrigin:'50% 100%',ease:'power2.out',scrollTrigger:{trigger:'.family',start:'top 80%',end:'top 15%',scrub:true}})
    }
    gsap.fromTo('.road img',{xPercent:-58,x:0},{xPercent:0,x:()=>innerWidth,duration:26,ease:'none',repeat:-1,scrollTrigger:{trigger:'.finale',start:'top 70%',toggleActions:'play pause resume pause',invalidateOnRefresh:true}})
  }
  // Photographs turn like pages of a fan as they pass the middle.
  const list=$('.gallery ul'),shots=[...list.children] as HTMLElement[]
  let spots:number[]=[],wide=1
  const measure=()=>{wide=shots[0].offsetWidth;spots=shots.map(s=>s.offsetLeft+s.offsetWidth/2-list.clientWidth/2)}
  const place=(i:number)=>spots[i]
  const near=()=>shots.reduce((b,_,i)=>Math.abs(place(i)-list.scrollLeft)<Math.abs(place(b)-list.scrollLeft)?i:b,0)
  let queued=false
  const fan=()=>{queued=false;const x=list.scrollLeft;shots.forEach((s,i)=>{const k=(place(i)-x)/wide,a=Math.min(2.2,Math.abs(k));const f=s.firstElementChild as HTMLElement
    f.style.transform=still?'':`translate3d(${-Math.sign(k)*Math.max(0,a-.35)*26}%,${a*a*3}%,${-a*150}px) rotateY(${Math.max(-1,Math.min(1,k))*-42}deg)`;s.style.zIndex=String(20-Math.round(a*5));s.classList.toggle('on',a<.5)})
    const n=near();$('.prev').toggleAttribute('disabled',!n);$('.next').toggleAttribute('disabled',n===shots.length-1)}
  list.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(fan)}},{passive:true});new ResizeObserver(()=>{measure();fan()}).observe(list);measure();fan()
  const go=(d:number)=>list.scrollTo({left:place(Math.max(0,Math.min(shots.length-1,near()+d))),behavior:still?'auto':'smooth'})
  $('.prev').addEventListener('click',()=>go(-1));$('.next').addEventListener('click',()=>go(1))
  list.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowRight'?1:-1)}})
  // Finale: fireworks on their own, and wherever the guest taps.
  const end=$('.finale');let show=0
  const shell=()=>{const r=end.getBoundingClientRect();if(r.top<innerHeight*.5)air.boom(innerWidth*(.12+Math.random()*.76),Math.max(40,r.top)+innerHeight*(.06+Math.random()*.16),Math.min(1,innerWidth/700+.35))}
  if(!still)new IntersectionObserver(([s])=>{clearInterval(show);if(s.isIntersecting){shell();show=window.setInterval(()=>{if(!document.hidden)shell()},1100)}},{threshold:.5}).observe(end)
  end.addEventListener('pointerup',e=>air.boom(e.clientX,e.clientY,1.15))
  return story
}
