import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Clock } from './Clock'
import { fullDate } from './data'
import { Petals } from './Petals'
import s from './Finale.module.css'

export function Finale(){
  const night=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia()
    mm.add('(prefers-reduced-motion:no-preference)',()=>{
      const q=gsap.utils.selector(night)
      const group=q('[data-baraat]')
      const parade=gsap.timeline({repeat:-1,paused:true,repeatDelay:1})
        .fromTo(group,{left:0,x:0,xPercent:-102},{left:'40%',x:0,xPercent:-53,duration:8,ease:'power1.out'})
        .to(group,{left:'52%',duration:6,ease:'none'})
        .to(group,{left:'101%',xPercent:0,duration:9,ease:'power1.in'})
      if(import.meta.env.DEV && new URLSearchParams(location.search).has('finale')){
        parade.pause(Number(new URLSearchParams(location.search).get('finale')))
        return
      }
      const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting)parade.play();else parade.pause()})
      observer.observe(group[0].parentElement!)
      return ()=>observer.disconnect()
    })
    return ()=>mm.revert()
  },[])
  return <footer className={s.night} ref={night} id="finale">
    <Clock/>
    <h2>See You at the Celebration</h2>
    <p>{fullDate}</p>
    <div className={s.panorama}>
      <Petals mode="fireworks"/>
      <img className={s.baraat} data-baraat="" src="art/baraat.webp" loading="lazy" alt="Lantern bearers and dhol players lead the groom on a decorated white horse"/>
    </div>
  </footer>
}
