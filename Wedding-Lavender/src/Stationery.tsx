import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { wedding as w } from './wedding'
import { address, calendar, fullDate, displayTime, weekday } from './data'
import { Invocation } from './Type'
import { Clock } from './Clock'
import { Petals } from './Petals'
import s from './Stationery.module.css'

function Gatefold({reduced}:{reduced:boolean}){
  const card=useRef<HTMLDivElement>(null)
  const timeline=useRef<gsap.core.Timeline>(null)
  const [opened,setOpened]=useState(reduced)
  useLayoutEffect(()=>{
    if(reduced){setOpened(true);return}
    const ctx=gsap.context(()=>{
      const tl=gsap.timeline({scrollTrigger:{trigger:card.current,start:'top 54%',once:true},onComplete:()=>setOpened(true)})
        .to('[data-tie]',{scaleX:.27,y:30,opacity:0,duration:.35,ease:'power2.in'})
        .to('[data-door]',{rotateY:i=>i?128:-128,duration:1.12,ease:'power2.inOut'},.32)
        .to('[data-door]',{boxShadow:'0 0 0 #38112b00',duration:.62},.67)
        .from('[data-paper] > div',{opacity:0,y:6,duration:.61,stagger:.13},.62)
      timeline.current=tl
      if(import.meta.env.DEV){
        const q=new URLSearchParams(location.search)
        if(q.has('card')){tl.scrollTrigger?.disable(false);tl.progress(Number(q.get('card'))).pause()}
      }
    },card)
    return ()=>ctx.revert()
  },[reduced])
  return <div className={s.card} ref={card}>
    <div className={s.paper} data-paper="">
      <div><img className={s.icon} loading="lazy" src="art/ganesh.webp" alt="Ganesh Ji"/><Invocation/></div>
      <div><p>With the blessings of our elders, we invite you to celebrate the wedding of</p></div>
      <div><h3><em>{w.bride.full}</em></h3>{w.bride.parents && <p>Daughter of {w.bride.parents}</p>}</div>
      <div className={s.with}>with</div>
      <div><h3><em>{w.groom.full}</em></h3>{w.groom.parents && <p>Son of {w.groom.parents}</p>}</div>
      <div className={s.time}><p>{fullDate}</p><p>Baraat at {displayTime(w.baraat)} · Pheras at {displayTime(w.ceremony.slice(11,16))}</p></div>
      <div><p>{w.venue}</p><p>{address}</p></div>
    </div>
    {!opened && <button type="button" className={s.doors} aria-label="Open invitation card" onClick={()=>timeline.current?.progress(1)}>
      <span data-door=""/><span data-door=""/><img src="art/bow.webp" data-tie="" alt=""/>
    </button>}
  </div>
}

function Month({offset}:{offset:number}){
  const {label,cells,selected}=calendar(w.ceremony,offset)
  return <div className={s.month} data-month={offset} aria-hidden={!!offset}>
    <h3>{label}</h3>
    <div className={s.grid}>
      {Array.from('MTWTFSS',(day,i)=><span key={day+i}>{day}</span>)}
      {cells.map((day,i)=><div key={i} data-day={day || undefined}>{day || ''}
        {day>0 && day===selected && <svg viewBox="0 0 44 44" fill="none" aria-label="Wedding day">
          <path pathLength="1000" d="M22 41 C15 33 2 23 2 13 C2 2 15 -2 22 9 C29 -1 43 2 42 14 C42 24 28 35 22 41Z" stroke="currentColor" strokeWidth="1.7"/>
        </svg>}
      </div>)}
    </div>
  </div>
}

function SaveDate({reduced}:{reduced:boolean}){
  const ref=useRef<HTMLDivElement>(null)
  const [burst,setBurst]=useState(false)
  useLayoutEffect(()=>{
    if(reduced)return
    const ctx=gsap.context(()=>{
      const first=calendar(w.ceremony).cells.indexOf(1)
      const tl=gsap.timeline({scrollTrigger:{trigger:ref.current,start:'top 58%',once:true}})
        .to('[data-month="-1"]',{opacity:0,duration:.36},.9)
        .from('[data-month="0"] h3, [data-month="0"] span',{opacity:0,duration:.38},1.23)
        .from('[data-month="0"] [data-day]',{opacity:0,duration:.37,stagger:i=>.115*Math.floor((i+first)/7)},1.42)
        .fromTo('path',{strokeDasharray:1000,strokeDashoffset:1000},{strokeDashoffset:0,duration:.65,ease:'power1.inOut'},2.19)
        .call(()=>setBurst(true),[],2.84)
        .from('[data-after]',{opacity:0,duration:.7},2.43)
      if(import.meta.env.DEV){
        const q=new URLSearchParams(location.search)
        if(q.has('month')){tl.scrollTrigger?.disable(false);tl.progress(Number(q.get('month'))).pause()}
      }
    },ref)
    return ()=>ctx.revert()
  },[reduced])
  return <section className={s.calendar} id="date">
    <small>A {weekday} in {w.city}</small>
    <h2><em>Save the date</em></h2>
    <div ref={ref}>
      <div className={s.hoop}>
        <img loading="lazy" src="art/hoop.webp" alt=""/>
        {!reduced && <Month offset={-1}/>}<Month offset={0}/>
        {burst && <Petals mode="burst"/>}
      </div>
      <div data-after=""><p>{fullDate}</p><Clock/></div>
    </div>
  </section>
}
export function Stationery({reduced}:{reduced:boolean}){
  return <div className={s.stationery}>
    <section className={s.letter} id="invitation">
      <h2><em>Our invitation</em></h2>
      <Gatefold reduced={reduced}/>
    </section>
    <SaveDate reduced={reduced}/>
  </div>
}
