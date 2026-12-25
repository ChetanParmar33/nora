import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/crimson-text/latin-400.css'
import '@fontsource/crimson-text/latin-400-italic.css'
import '@fontsource/great-vibes/latin-400.css'
import '@fontsource/noto-serif-devanagari/devanagari-400.css'
import './global.css'
import { previewed, skipped, wedding as w } from './wedding'
import { date } from './data'
import { preservePosition } from "./position"
import { Intro } from './Intro'
import { Shower } from './Petals'
import { play } from './music'
import { Hero } from './Hero'
import { Couple } from "./Couple"
import { Family } from "./Family"
import { Finale } from "./Finale"
import { Stationery } from "./Stationery"
import { Story } from "./Story"
import { Garden } from './Garden'

const motion=matchMedia('(prefers-reduced-motion:reduce)')
const key='invitation-'+w.ceremony
function Music({playing,toggle}:{playing:boolean,toggle:()=>void}){
  return <button type="button" className="music" aria-pressed={playing} aria-label="Music" onClick={toggle}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M9 17V6l11-3v11M9 9l11-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/>
      {!playing && <path d="M2 2l20 20"/>}
    </svg>
  </button>
}
function initialOpen(){
  if(import.meta.env.DEV && location.search) return !/[?&](lace|veil)=/.test(location.search)
  try { return skipped || !w.features.intro || !previewed && sessionStorage.getItem(key)==='open' }
  catch { return !w.features.intro }
}

function App(){
  const [ready,setReady]=useState(initialOpen)
  const [sound,setSound]=useState(false)
  const started=useRef(false)
  const soundNow=useRef(false)
  soundNow.current=sound
  const music=(on:boolean)=>{started.current=true;setSound(on);play(on)}
  const [reduced,setReduced]=useState(motion.matches)
  useEffect(()=>ready?preservePosition():undefined,[ready])
  const finish=useCallback(()=>{
    try{sessionStorage.setItem(key,'open')}catch{ /* Storage is optional. */ }
    setReady(true)
  },[])
  useLayoutEffect(()=>{
    if(ready)return
    window.scrollTo(0,0)
    document.documentElement.style.overflow='hidden'
    return ()=>{ document.documentElement.style.overflow='' }
  },[ready])
  useEffect(()=>{
    document.title=w.bride.first+' & '+w.groom.first+' · '+date+' · '+w.city
    const hush=()=>{if(started.current)play(!document.hidden && soundNow.current)}
    document.addEventListener('visibilitychange',hush)
    const update=()=>setReduced(motion.matches)
    const refresh=()=>ScrollTrigger.refresh()
    document.fonts.ready.then(refresh)
    motion.addEventListener('change',update)
    window.addEventListener('load',refresh)
    const art=matchMedia('(orientation:landscape)').matches?['arch','clouds','palace']:['terrace']
    for(const name of ['veil','ganesh',...art]){
      const img=new Image()
      img.src='art/'+name+'.webp'
      img.decode().catch(()=>{})
    }
    return ()=>{
      document.removeEventListener('visibilitychange',hush)
      window.removeEventListener('load',refresh)
      motion.removeEventListener('change',update)
    }
  },[])
  return <>
    <main inert={!ready}>
      <Hero ready={ready} reduced={reduced} replay={()=>setReady(false)}/>
      <Stationery reduced={reduced}/>
      <Story/>
      <Garden/>
      <Couple/>
      <Family/>
      <Finale/>
    </main>
    {!ready && <Intro finish={finish} reduced={reduced} begin={()=>{if(!started.current)music(true)}}/>}
    {!reduced && <Shower/>}
    <Music playing={sound} toggle={()=>music(!sound)}/>
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
