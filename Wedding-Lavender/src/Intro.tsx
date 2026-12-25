import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Names, Invocation } from './Type'
import { cloth } from './cloth'
import s from './Intro.module.css'

const strands=[0,1,2,3,4,5]
const stops=(colors:string[])=>colors.map((color,i)=>
  <stop key={i} offset={i/(colors.length-1)} stopColor={color}/>)

function Drapery(){
  return <svg aria-hidden="true" className={s.drape} width="100%" height="100%">
    <defs>
      <linearGradient id="metal" gradientUnits="userSpaceOnUse" x2="48" y2="28" spreadMethod="reflect">{stops(['#6d341b','#ffdfa2','#a76830','#ffefa9','#7c4227','#ffd591'])}</linearGradient>
      <radialGradient id="stud" cx=".3" cy=".3" r=".75">{stops(['white','#f8deb0','#763b17'])}</radialGradient>
      <g id="ring">
        <circle cy=".1" r="1.09" fill="#55253a" opacity=".45"/>
        <circle r="1.02" fill="url(#metal)"/>
        {Array.from({length:14},(_,i)=><circle key={i} transform={'rotate('+i*360/14+')'} cy=".86" r=".16" fill="url(#stud)"/>)}
        <circle r=".64" stroke="#ffebc5" strokeWidth=".08" fill="#320e20"/>
        <path d="M-.5 .18Q0 .92 .5 .2" fill="none" stroke="#85544c" strokeWidth=".1"/>
      </g>
      {strands.map(i=><linearGradient key={i} id={'thread'+i} data-silk="" gradientUnits="userSpaceOnUse">
        {stops(['#471030','#8a235c','#b14c8c','#d37caf','#ad478c','#9b3477','#762054','#ed9cd0','#541339'])}
      </linearGradient>)}
      <path id="edge"/>
      <path id="veil"/>
      <clipPath id="veil-clip"><use href="#veil"/></clipPath>
      {[0,1].map(i=><clipPath id={'cut'+i} key={i}><path data-clip=""/></clipPath>)}
    </defs>
    <g data-curtain="">
      <use href="#veil" fill="#e9daf5"/>
      <g clipPath="url(#veil-clip)"><image data-veil-image="" href="art/veil.webp" width="100%" height="110%" preserveAspectRatio="none" opacity=".74"/></g>
      <g fill="none" stroke="url(#metal)">
        <use href="#edge" stroke="#6b3850" strokeWidth="40" strokeOpacity=".17" transform="translate(0,3)"/>
        <use href="#edge" stroke="#f2d2b0" strokeWidth="33"/>
        <use href="#edge" stroke="#aa7550" strokeWidth="29"/>
        <use href="#edge" stroke="#e9c593" strokeWidth="25"/>
        <use href="#edge" stroke="#976336" strokeWidth="25" strokeDasharray="1 3"/>
        <use href="#edge" strokeWidth="23" strokeLinecap="round" strokeDasharray=".1 23" transform="translate(0,6)"/>
        <use href="#edge" stroke="#fff0d3" strokeWidth="18" strokeLinecap="round" strokeDasharray=".1 23" transform="translate(0,6)"/>
        <use href="#edge" strokeWidth="14" strokeLinecap="round" strokeDasharray=".1 23" transform="translate(0,6)"/>
        <use href="#edge" stroke="#ffecd1" strokeWidth="7" strokeLinecap="round" strokeDasharray=".1 23" transform="translate(0,6)"/>
        <use href="#edge" stroke="#fffbe5" strokeLinecap="round" strokeWidth="5" strokeDasharray=".1 6" transform="translate(0,-10)"/>
        <use href="#edge" strokeWidth="3" transform="translate(0,-16)"/>
      </g>
    </g>
    <g data-outside="">
      {[0,1].map(i=><g key={i} clipPath={'url(#cut'+i+')'}>
        <rect width="100%" height="100%" fill="#ceafe8"/>
        <image data-panel="" width="100%" height="100%" preserveAspectRatio="none"/>
        <g data-fold="" fill="none">{[0,1,2,3,4].map(j=><path key={j} stroke={j%2?'#fff2ff':'#401c63'} opacity={.46-j*.078}/>)}</g>
      </g>)}
      {strands.map(i=><use key={i} data-ring="" href="#ring"/>)}
    </g>
    {strands.map(i=><g key={i} data-strand="" strokeLinecap="butt">
      <path stroke="#47152e" opacity=".54" strokeLinecap="round" transform="translate(1,2)"/>
      <path stroke={'url(#thread'+i+')'}/>
    </g>)}
  </svg>
}

export function Intro({finish,reduced,begin}:{finish:()=>void,reduced:boolean,begin:()=>void}) {
  const root=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const el=root.current!
    const handle=el.querySelector('button')!
    const {stage,lace,open,lift,resize}=cloth(el)
    const observer=new ResizeObserver(resize)
    observer.observe(el)
    if (document.activeElement?.matches(':focus-visible')) handle.focus({preventScroll:true})
    const hero=document.querySelectorAll('[data-hero-type]>*')
    const master=gsap.timeline({paused:true,onComplete:finish})
      .addLabel('part',0)
      .set(hero,{opacity:0,y:13},0)
      .to(stage,{open:1,duration:2,ease:'none',onUpdate:open},0)
      .set('[data-outside]',{visibility:'hidden'},2)
      .addLabel('blessing',1.55)
      .fromTo('[data-ganesh]',{opacity:0,scale:.92},{opacity:1,scale:1,duration:1.05},1.55)
      .fromTo('[data-prayer]',{opacity:0},{opacity:1,duration:.64},2.18)
      .addLabel('lift',4.9)
      .to('[data-blessing]',{opacity:0,duration:.48},4.82)
      .to(stage,{lift:1,duration:1.65,ease:'none',onUpdate:lift},4.9)
      .addLabel('terrace',6.1)
      .to(hero,{opacity:1,y:0,stagger:.083,duration:.79,ease:'power2.out'},6.1)
      .set(hero,{clearProps:'opacity,transform'},7.5)
    let pointer=-1, x=0,y=0, moved=false, committed=false
    let pull:gsap.core.Tween|undefined
    function release(complete:boolean){
      if(committed) return
      if(complete)begin()
      committed=complete
      pointer=-1
      pull?.kill()
      pull=gsap.to(stage,{pull:complete?1:0,sway:0,duration:complete?2.2*(1-stage.pull):.42,
        ease:complete?(stage.pull?'power1.in':'power1.inOut'):'power2.out',onUpdate:lace,
        onComplete:()=>{if(complete) master.play()}
      })
    }
    handle.onpointerdown=e=>{
      if(committed || pointer!==-1 || e.button!==0 || reduced) return
      pull?.kill()
      pointer=e.pointerId
      handle.setPointerCapture(pointer)
      x=e.clientX
      y=e.clientY-stage.pull*el.clientHeight*.18
      moved=false
    }
    handle.onpointermove=e=>{
      if(e.pointerId!==pointer)return
      moved ||= Math.hypot(e.clientY-y,e.clientX-x)>6
      stage.pull=gsap.utils.clamp(0,1,(e.clientY-y)/(el.clientHeight*.18))
      stage.sway=gsap.utils.clamp(-12,12,(e.clientX-x)*.12)
      lace()
    }
    handle.onpointerup=e=>{
      if(e.pointerId===pointer)release(!moved || stage.pull>=.3)
    }
    handle.onpointercancel=handle.onlostpointercapture=e=>{
      if(e.pointerId===pointer)release(false)
    }
    handle.onclick=e=>{
      if(reduced)finish()
      else if(e.detail===0 && pointer===-1)release(true)
    }
    if(import.meta.env.DEV) {
      const params=new URLSearchParams(location.search)
      if(params.has('lace')||params.has('veil')){
        stage.pull=params.has('veil')?1:gsap.utils.clamp(0,1,Number(params.get('lace')))
        lace()
        if(params.has('veil'))master.seek(Number(params.get('veil')),false).pause()
      }
    }
    return ()=>{
      observer.disconnect()
      master.kill()
      pull?.kill()
      gsap.set(hero,{clearProps:'opacity,transform'})
    }
  },[finish,reduced])
  return <div className={s.intro} ref={root} aria-label="Open wedding invitation" data-intro="">
    <Drapery/>
    <div className={s.blessing} data-blessing="">
      <img src="art/ganesh.webp" alt="Ganesh Ji seated on a pink lotus" data-ganesh=""/>
      <div data-prayer=""><Invocation/></div>
    </div>
    <div data-title="" className={s.title}><Names cover/></div>
    <button data-knot="" className={s.knot} type="button" aria-label={reduced?'Open invitation':'Pull the jewel or press to open invitation'}>
      <img data-bow="" src="art/bow.webp" alt="" draggable="false"/>
      <img src="art/jewel.webp" alt="" draggable="false"/>
    </button>
    <button data-hint="" type="button" className={s.pull} onClick={()=>root.current?.querySelector('button')?.click()}>
      {reduced?'Open invitation':'Pull the jewel'}<span/>
    </button>
    <button type="button" className={s.skip} onClick={finish}>Skip intro</button>
  </div>
}
