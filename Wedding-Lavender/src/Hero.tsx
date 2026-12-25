import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { wedding as w } from './wedding'
import { date } from './data'
import { Names, ScrollCue } from './Type'
import s from './Hero.module.css'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})

export function Hero({replay,ready,reduced}:{replay:()=>void,ready:boolean,reduced:boolean}) {
  const box=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia()
    mm.add('(orientation:landscape) and (prefers-reduced-motion:no-preference) and (min-height:520px)',()=>{
      const q=gsap.utils.selector(box)
      const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
        trigger:box.current,start:'top top',end:'bottom bottom',scrub:true
      }})
      tl.from(q('[data-west]'),{xPercent:-32,yPercent:89,duration:1},0)
        .from(q('[data-east]'),{xPercent:32,yPercent:89,duration:1},0)
        .from(q('[data-palace]'),{yPercent:105,duration:.83},.17)
        .from(q('[data-stack]'),{y:'6svh',scale:1.14,duration:1},0)
        .from(q('[data-mist]'),{opacity:0,yPercent:44,duration:.32},.68)
        .fromTo(q('[data-clouds]'),{scale:1.1},{scale:1,yPercent:-4,duration:1},0)
    })
    return ()=>mm.revert()
  },[])
  const next=()=>{
    const section=box.current!
    const dest=section.offsetHeight-window.innerHeight
    window.scrollTo({top:window.scrollY<dest-10?dest:section.offsetHeight,behavior:reduced?'instant':'smooth'})
  }
  return <section ref={box} className={s.hero} aria-label="Wedding celebration">
    <div className={s.stage}>
      <div className={s.portrait}>
        <img className={s.terrace} fetchPriority="high" src="art/terrace.webp" alt="Bride and groom on a marble terrace overlooking Jodhpur at sunset"/>
        <div className={s.heading}><Names/></div>
      </div>
      <div className={s.landscape}>
        <div data-clouds="" className={s.clouds}/>
        <img data-palace="" className={s.palace} src="art/palace.webp" alt="Rose sandstone palace overlooking a garden"/>
        <div data-west="" className={s.west}/><div data-east="" className={s.east}/>
        <div data-stack="" className={s.stack} style={{fontSize:Math.min(1,6/Math.max(w.bride.first.length,w.groom.first.length))*11.9+'svh'}}>
          <h1 data-hero-type="">
            <small>The wedding celebration of</small>
            <span>{w.bride.first}</span><i>weds</i><span>{w.groom.first}</span>
            <b aria-hidden="true">◇</b>
          </h1>
        </div>
        <p data-mist="" className={s.mist}>{date} <span>◆</span> {w.city}</p>
      </div>
      {ready && <ScrollCue onClick={next}/>}
      {ready && w.features.intro && <button className={s.replay} type="button" aria-label="Replay invitation" title="Replay invitation" onClick={replay}>
        <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 4v6h6M4.5 9A8 8 0 1 1 6 17"/></svg>
      </button>}

    </div>
  </section>
}
