import { useSyncExternalStore } from 'react'
import { remaining, target } from './data'
import s from './Clock.module.css'

let now=Date.now()
const listeners=new Set<()=>void>()
let timer:number
function subscribe(listener:()=>void){
  listeners.add(listener)
  if(listeners.size===1 && now<target){
    timer=window.setInterval(()=>{
      now=Date.now()
      listeners.forEach(fn=>fn())
      if(now>=target)clearInterval(timer)
    },1000)
  }
  return ()=>{
    listeners.delete(listener)
    if(!listeners.size)clearInterval(timer)
  }
}
export function Clock(){
  const parts=remaining(useSyncExternalStore(subscribe,()=>now))
  if(!parts) return <p>Our forever has begun. Thank you for celebrating with us!</p>
  return <div className={s.clock} role="timer" aria-label="Time until our wedding">
    {parts.map((part,i)=><div key={i}>{String(part).padStart(2,'0')}<span>{['Days','Hours','Minutes','Seconds'][i]}</span></div>)}
  </div>
}
