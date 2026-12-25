import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { wedding as w } from './wedding'
import { address, mapLink } from './data'
import s from './Family.module.css'

export function Family(){
  const wrap=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia()
    mm.add('(prefers-reduced-motion:no-preference)',()=>{
      const q=gsap.utils.selector(wrap)
      gsap.from(q('svg path:last-child'),{strokeDashoffset:1000,duration:1.7,ease:'power1.inOut',
        scrollTrigger:{trigger:wrap.current,start:'top 72%',once:true}})
      gsap.fromTo(q('[data-view]'),{scale:1.16,transformOrigin:'50% 80%'},{scale:1,ease:'none',scrollTrigger:{trigger:q('svg')[0],start:'top bottom',end:'bottom 45%',scrub:true}})
      gsap.timeline({scrollTrigger:{trigger:q('#family')[0],start:'top 75%',once:true}})
        .from(q('[data-portrait]'),{clipPath:'inset(0 50% 0 50% round 48%)',duration:1.45,ease:'power2.inOut'})
        .from(q('cite'),{opacity:0,rotation:-4,transformOrigin:'center',duration:.85},.94)
    })
    return ()=>mm.revert()
  },[])
  const arch='M200 6 Q176 27 141 29 Q95 30 91 65 Q48 59 42 106 Q9 109 9 158 V340 H391 V158 Q391 109 358 106 Q352 59 309 65 Q305 30 259 29 Q224 27 200 6Z'
  return <div className={s.wrap} ref={wrap}>
    <section id="venue" className={s.venue}>
      <svg viewBox="0 0 400 346" role="img" aria-label="The palace seen through a carved window">
        <defs><clipPath id="window"><path d={arch}/></clipPath><linearGradient id="dawn" x2="0" y2="1"><stop stopColor="#a987df"/><stop offset=".55" stopColor="#f6b3c4"/><stop offset="1" stopColor="#ffdcae"/></linearGradient></defs>
        <g clipPath="url(#window)"><rect width="400" height="346" fill="url(#dawn)"/><image data-view="" href="art/palace.webp" x="-140" y="35" width="680" height="311" preserveAspectRatio="xMidYMax slice"/></g>
        <path d={arch} stroke="#fff8ee" strokeWidth="9" fill="none"/><path d={arch} pathLength="1000" strokeDasharray="1000" stroke="#ab7549" strokeWidth="2" fill="none"/>
      </svg>
      <h2>{w.venue}</h2>
      <p>{address}</p>
      <a href={mapLink} rel="noopener noreferrer" target="_blank">Get directions</a>
    </section>
    <section className={s.family} id="family">
      <p lang="hi">दो परिवार, एक रिश्ता</p>
      <h2>With love from <em>our families</em></h2>
      <p>As {w.bride.first} and {w.groom.first} begin a life together, our families have one wish. Come share a meal, dance with us and bless the newlyweds.</p>
      <div className={s.gathering} data-portrait="">
        <img src="art/family.webp" width="1200" height="800" loading="lazy" alt="Wedding illustration of the bride and groom surrounded by their families"/>
      </div>
      <p lang="hi">आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है।</p>
      <cite className={s.signature}>{w.bride.first} &amp; {w.groom.first}</cite>
    </section>
  </div>
}
