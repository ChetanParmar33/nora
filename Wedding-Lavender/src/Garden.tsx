import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { wedding as w } from './wedding'
import { dayLabel, displayTime } from './data'
import s from './Garden.module.css'

// A walk through the garden: scrolling moves sideways past one flower swing for each celebration.
export function Garden(){
  const section=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
    const root=section.current!,track=root.querySelector<HTMLElement>('ol')!,far=root.querySelector<HTMLElement>('[data-far]')!
    const seats=[...root.querySelectorAll<HTMLElement>('[data-seat]')].map(el=>({el,a:0,v:0}))
    const native=CSS.supports('animation-timeline: view()')
    const mm=gsap.matchMedia()
    if(!native)mm.add('all',()=>{
      const travel=()=>root.offsetHeight-innerHeight
      gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:root,start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true}})
        .to(track,{x:()=>-travel()},0).to(far,{x:()=>-travel()*.45},0)
    })
    // Each swing is a pendulum. Walking past stirs it, a touch pushes it, and it settles by itself.
    let frame=0,last=0,at=scrollY,near=false
    const step=(now:number)=>{
      const dt=Math.min(.032,(now-last)/1000||.016),moved=scrollY-at
      last=now;at=scrollY
      let energy=Math.abs(moved)
      for(const c of seats){
        c.v+=(-c.a*11-c.v*.85)*dt+Math.max(-40,Math.min(40,moved))*.05
        c.a=Math.max(-16,Math.min(16,c.a+c.v*dt))
        energy+=Math.abs(c.a)+Math.abs(c.v)
        c.el.style.transform='rotate('+c.a.toFixed(2)+'deg)'
      }
      frame=near&&energy>.12?requestAnimationFrame(step):0
    }
    const wake=()=>{if(!frame&&near){last=performance.now();frame=requestAnimationFrame(step)}}
    const watch=new IntersectionObserver(([e])=>{near=e.isIntersecting;at=scrollY;wake()})
    watch.observe(root)
    addEventListener('scroll',wake,{passive:true})
    const push=(e:Event)=>{const i=seats.findIndex(c=>c.el.contains(e.target as Node));if(i<0)return
      seats[i].v+=(seats[i].v<0?-1:1)*34;navigator.vibrate?.(12);wake()}
    track.addEventListener('click',push)
    return ()=>{mm.revert();cancelAnimationFrame(frame);watch.disconnect();removeEventListener('scroll',wake);track.removeEventListener('click',push)}
  },[])
  return <section className={s.garden} id="events" ref={section} style={{'--n':w.events.length} as React.CSSProperties}>
    <div className={s.stage}>
      <div className={s.far} data-far="" aria-hidden="true">
        {Array.from({length:Math.ceil(w.events.length*.6)+2},(_,i)=><div key={i} className={s.branch}>
          <img src="art/bough.webp" alt="" loading="lazy"/>
        </div>)}
      </div>
      <header><img src="art/bird.webp" alt="" loading="lazy"/><h2>Come, <em>sit awhile</em></h2><p>Give each swing a push</p></header>
      <ol>{w.events.map(e=><li key={e.name} style={{'--tint':e.tint} as React.CSSProperties}>
        <button type="button" data-seat="" className={s.seat} aria-label={'Push the '+e.name+' swing'}>
          <span className={s.card}>
            <img src={'art/'+e.art+'.webp'} alt="" loading="lazy"/>
            <strong>{e.name}</strong><span>{dayLabel(e.day)}</span><span>{displayTime(e.time)}</span><span>{e.venue}</span>
          </span>
          <span className={s.plank}/>
        </button>
      </li>)}</ol>
    </div>
  </section>
}
