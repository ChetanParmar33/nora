import { wedding as w } from './wedding'
import { date } from './data'
import s from './Type.module.css'

export function Emblem() {
  return <svg className={s.emblem} viewBox="0 0 72 65" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M25 18 23 6l6 5q6 0 7-8 2 8 7 8l6-5-2 12M23 21q13-13 26 0"/>
    <path d="M29 25Q15 11 3 26c10-2 5 16 16 16l6-3c1 19 12 26 22 20 9-6-1-16-5-8 7-3 3 6-3 3-7-4-1-15 5-19q6 12 15 6c6-5 3-14 10-15Q57 12 44 25M24 31l5 2m19-2-5 2m-9-10q2 2 4 0"/>
    <circle cx="36" cy="19" r="1" fill="currentColor"/>
  </svg>
}

export function Invocation({cover=false}) {
  return <div className={s.invocation} lang="hi">{cover?'शुभ विवाह':w.blessing}</div>
}

export function Names({cover=false}) {
  const size = Math.min(1,8/(w.bride.first.length+w.groom.first.length))
  return <div className={s.identity} data-hero-type={cover?undefined:""}>
    <div>{cover && <Emblem/>}<Invocation cover={cover}/></div>
    {cover ? <div className={s.names} style={{fontSize:size*.95+'em'}}>{w.bride.first}<i>&amp;</i><em>{w.groom.first}</em></div>
      : <h1 className={s.big} style={{fontSize:Math.min(1,6.2/Math.max(w.bride.first.length,w.groom.first.length))+'em'}}><span>{w.bride.first}</span> <i>and</i> <span>{w.groom.first}</span></h1>}
    <p>{date} <b/> {w.city}</p>
  </div>
}
export function ScrollCue({onClick}:{onClick:()=>void}) {
  return <button type="button" className={s.cue} onClick={onClick}>Scroll<span/></button>
}
