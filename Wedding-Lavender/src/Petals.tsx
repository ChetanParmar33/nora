import { useEffect, useRef } from 'react'

// Bounded, deterministic particles stay in their own scene's coordinate system.
export function Petals({mode}:{mode:'burst'|'fireworks'}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!
    const ctx=canvas.getContext('2d')!
    if(!ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const fireworks=mode==='fireworks', burst=mode==='burst'
    let frame=0, elapsed=0, prev=0, width=0, height=0, visible=false
    const size=()=>{
      width=canvas.clientWidth
      height=canvas.clientHeight
      const ratio=Math.min(devicePixelRatio,1.5)
      canvas.width=width*ratio
      canvas.height=height*ratio
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    const resize=new ResizeObserver(size)
    resize.observe(canvas)
    size()
    const noise=(i:number)=>Math.abs(Math.sin(i*32.7+9)*251.59)%1
    function sparks(t:number) {
      const small=width<700
      const total=small?6:12
      ctx.globalCompositeOperation='lighter'
      for(let i=0;i<total;i++){
        const p=(t/(3.85+noise(i)*1.25)+i*.371)%1
        const x=width*(i+.32)/(total-.5)
        const y=height*(.28+.34*noise(i+20))
        const radius=Math.min(height*.43,width*.28)*(.63+.49*noise(i+90))
        const count=small?55:87
        const color=i%3===0?'255,127,146':'255,179,75'
        const glow=ctx.createRadialGradient(x,y,.1,x,y,radius*1.3)
        glow.addColorStop(0,'rgba('+color+',.77)')
        glow.addColorStop(.13,'rgba('+color+',.27)')
        glow.addColorStop(.55,'rgba('+color+',.078)')
        glow.addColorStop(1,'rgba('+color+',0)')
        ctx.globalAlpha=Math.min(1,p*8)*Math.pow(1-p,1.6)
        ctx.fillStyle=glow
        ctx.fillRect(x-radius*1.3,y-radius*1.3,radius*2.6,radius*2.6)
        ctx.fillStyle=i%3===0?'#ffafbf':'#ffe8ae'
        ctx.strokeStyle=i%3===0?'#fa7694':'#ffa351'
        ctx.lineWidth=small?.95:1.3
        for(let j=0;j<count;j++){
          const a=j*2*Math.PI/count
          const speed=radius*(.47+.62*noise(j+i*25))
          const dx=Math.cos(a)*speed,dy=Math.sin(a)*speed
          const light=Math.min(1,p*12)*(1-p*p)*(.36+noise(j)*.72)
          ctx.beginPath()
          for(let k=0;k<=8;k++){
            const u=Math.max(0,p-k*.036)
            const reach=1-Math.pow(1-u,3.5)
            const xx=x+dx*reach,yy=y+dy*reach+radius*u*u*.88
            if(k===0 || (k%2===0 && p>.46))ctx.moveTo(xx,yy)
            else ctx.lineTo(xx,yy)
            if(k===0 || (k%3===1 && j%3===0)){
              ctx.globalAlpha=light*(1-k/10)
              ctx.fillRect(xx,yy,1.85,1.85)
            }
          }
          ctx.globalAlpha=light*.76
          ctx.stroke()
        }
      }
      ctx.globalCompositeOperation='source-over'
      ctx.globalAlpha=1
    }
    const petalsImage=new Image()
    if(!fireworks)petalsImage.src='art/flowers.webp'
    function petals(t:number) {
      if(!petalsImage.naturalWidth)return
      const small=width<650
      const count=23
      for(let i=0;i<count;i++){
        const depth=noise(i),a=6.28*noise(i+88)
        const u=Math.max(0,(t-.18*depth)/1.65)
        if(u>=1)continue
        const flower=i%4===0
        const tile=(flower?3:0)+i%3
        const r=(6+depth*10)*(small?.76:1)*(flower?1.28:1)
        const x=width*(.5+Math.cos(a)*(.14+.31*depth)*u)
        const y=height*(.5+Math.sin(a)*.44*u+.55*u*u)
        const light=1-u*u
        ctx.save()
        ctx.translate(x,y)
        ctx.rotate(a+u*(4+depth*7)+.4*Math.sin(t*2+a))
        ctx.scale(1,flower?.76+.24*Math.cos(a+u*11):.2+.8*Math.abs(Math.sin(a+u*9)))
        ctx.globalAlpha=light*(.58+.42*depth)
        ctx.drawImage(petalsImage,tile%3*96,Math.floor(tile/3)*96,96,96,-r,-r,r*2,r*2)
        ctx.restore()
      }
    }
    function render(time:number){
      if(!prev)prev=time
      elapsed+=Math.min(60,time-prev)/1000
      prev=time
      ctx.clearRect(0,0,width,height)
      if(fireworks)sparks(elapsed)
      else petals(elapsed)
      if(!burst||elapsed<2)frame=requestAnimationFrame(render)
    }
    function sync(){
      cancelAnimationFrame(frame)
      prev=0
      if(visible&&!document.hidden)frame=requestAnimationFrame(render)
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
    observer.observe(canvas)
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange',sync)
    }
  },[mode])
  return <canvas data-mode={mode} aria-hidden="true" ref={ref}/>
}

// Drifting petals are plain elements, so the graphics chip moves them and the page stays free.
const drift=Array.from({length:9},(_,i)=>{const n=(k:number)=>Math.abs(Math.sin(i*32.7+k)*251.59)%1,time=11+n(2)*9
  return {left:n(1)*96+'%','--t':time+'s','--d':-time*n(3)+'s','--x':(n(4)-.5)*34+'vw','--r':300+n(5)*500+'deg','--z':.55+n(6)*.6,'--f':[0,1,2,4][i%4]} as React.CSSProperties})
export const Shower=()=><div className="shower" aria-hidden="true">{drift.map((d,i)=><i key={i} style={d}/>)}</div>
