import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { wedding as w } from './wedding'
import s from './Couple.module.css'

function Photo({src,alt}:{src:string,alt:string}) {
  const [lost,setLost]=useState(false)
  return lost ? <span className={s.missing} role="img" aria-label={alt}>Photo unavailable</span>
    : <img loading="lazy" draggable={false} src={src} alt={alt} onError={()=>setLost(true)}/>
}

// A stack of prints: flick the top one away, or use the buttons.
function Gallery(){
  const [index,setIndex]=useState(0)
  const count=w.photos.length
  const drag=useRef({x:0,id:-1})
  const move=(by:number)=>setIndex(i=>(i+by+count)%count)
  const end=(e:React.PointerEvent<HTMLElement>)=>{
    if(drag.current.id!==e.pointerId)return
    const dx=e.clientX-drag.current.x,el=e.currentTarget
    drag.current.id=-1;el.style.transform='';el.style.transition=''
    if(e.type==='pointerup'&&(Math.abs(dx)>50||Math.abs(dx)<5)){el.style.setProperty('--out',dx<0?'-1':'1');move(1)}
  }
  return <section className={s.gallery} id="gallery" aria-label="Our photographs">
    <h2>Little moments, <em>big love</em></h2>
    <div className={s.stack}>
      {w.photos.map((photo,i)=>{const d=(i-index+count)%count;return <figure key={photo.src} aria-hidden={d>0} className={d===0?s.top:d===count-1?s.gone:''}
        style={{'--d':Math.min(d,3),'--tilt':[-3,2.5,-1.5,4,-2.5,3][i%6]+'deg',zIndex:d===count-1?count+1:count-d} as React.CSSProperties}
        onPointerDown={d?undefined:e=>{drag.current={x:e.clientX,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.style.transition='none'}}
        onPointerMove={d?undefined:e=>{if(e.pointerId===drag.current.id){const dx=e.clientX-drag.current.x;e.currentTarget.style.transform='translate3d('+dx+'px,'+Math.abs(dx)*.06+'px,0) rotate('+dx*.06+'deg)'}}}
        onPointerUp={end} onPointerCancel={end}>
        <Photo {...photo}/><figcaption>{photo.alt}</figcaption></figure>})}
    </div>
    <div className={s.nav}>
      <button type="button" aria-label="Previous photo" onClick={()=>move(-1)}>‹</button>
      <span aria-live="polite">{index+1} of {count}</span>
      <button type="button" aria-label="Next photo" onClick={()=>move(1)}>›</button>
    </div>
  </section>
}

export function Couple(){
  const ref=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia()
    mm.add('(prefers-reduced-motion:no-preference)',()=>{
      const q=gsap.utils.selector(ref)
      gsap.from(q('article'),{xPercent:i=>i?40:-40,opacity:0,duration:1.15,ease:'power2.out',
        scrollTrigger:{trigger:q('article')[0],start:'top 80%',once:true}})
    })
    return ()=>mm.revert()
  },[])
  return <div className={s.couple} ref={ref}>
    <section id="couple">
      <h2>The Two <em>of Us</em></h2>
      <div className={s.pair}>
        {[w.bride,w.groom].map((person,i)=><article key={person.full}>
          <div className={s.portrait}>
            <Photo src={person.portrait} alt={person.full}/>
            <img className={s.hoop} loading="lazy" src="art/hoop.webp" alt=""/>
          </div>
          <h3>{person.first}</h3><small>The {i?'groom':'bride'}</small>
          <p>{person.line}</p>
        </article>)}
      </div>
      <blockquote>{w.note}<cite>{w.bride.first} &amp; {w.groom.first}</cite></blockquote>
      {w.sampleArt && <p className={s.sample}>Sample illustrations of the couple</p>}
    </section>
    {w.features.gallery && w.photos.length>0 && <Gallery/>}
  </div>
}
