import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Petals } from './Petals'
import s from './Story.module.css'

export function Story(){
  const [petals,setPetals]=useState(false)
  const scene=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia()
    mm.add('(prefers-reduced-motion:no-preference)',()=>{
      const q=gsap.utils.selector(scene)
      gsap.timeline({scrollTrigger:{trigger:q('[data-couple]')[0].parentElement,start:'top 85%',end:'bottom 82%',scrub:.5}})
        .fromTo(q('[data-couple]'),{scale:1},{scale:1.085,ease:'none',duration:1},0)
        .from(q('[data-roses]'),{yPercent:30,xPercent:i=>i?20:-20,ease:'none',duration:1},0)
        .from(q('h2'),{letterSpacing:'.018em',duration:.8},0)
      ScrollTrigger.create({trigger:q('[data-couple]')[0].parentElement,start:'center 63%',once:true,onEnter:()=>setPetals(true)})
    })
    return ()=>mm.revert()
  },[])
  return <section ref={scene} className={s.vows} id="varmala">
    <h2>Two hearts,<br/>one journey</h2>
    <p>and every step leads us home</p>
    <div className={s.mandap}>
      <img loading="lazy" data-couple="" className={s.couple} src="art/wedding.webp" alt="Bride and groom exchanging flower garlands under the mandap"/>
      {[0,1].map(i=><img data-roses="" key={i} className={s.roses} loading="lazy" src="art/roses.webp" alt=""/>)}
      {petals && <Petals mode="burst"/>}
    </div>
  </section>
}
