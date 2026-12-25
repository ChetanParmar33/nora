// One canvas over the page: drifting petals, bursts, and the fireworks at the end.
type P={x:number,y:number,vx:number,vy:number,r:number,vr:number,s:number,k:number,life:number,tilt:number}
type S={x:number,y:number,vx:number,vy:number,life:number,max:number,c:string}
export function petals(canvas:HTMLCanvasElement,still:boolean){
  const x=canvas.getContext('2d')!,img=new Image();img.src='art/flowers.webp'
  let w=0,h=0,R=1,list:P[]=[],sparks:S[]=[],puffs:{x:number,y:number,vx:number,vy:number,r:number,life:number,c:HTMLCanvasElement}[]=[],then=0,kinds=[0,1,2],on=false
  const drift=still?[]:Array.from({length:innerWidth<700?6:11},(_,i)=>{const o=document.createElement('i'),t=9+Math.random()*8;o.className='petal';o.style.cssText=`left:${(i%2?83+Math.random()*13:Math.random()*13)}%;--t:${t}s;--d:${-Math.random()*t}s;--x:${Math.random()*16-8}vw;--s:${.55+Math.random()*.6}`;canvas.before(o);return o})
  const dress=()=>drift.forEach((o,i)=>{const k=kinds[i%kinds.length];o.style.backgroundPosition=`${-(k%3)*24}px ${k>2?-24:0}px`})
  dress()
  const size=()=>{R=Math.min(devicePixelRatio,1.25);w=innerWidth;h=innerHeight;canvas.width=w*R;canvas.height=h*R}
  size();addEventListener('resize',()=>{if(innerWidth!==w||Math.abs(innerHeight-h)>160)size()}) // not for a phone's address bar
  const make=(px:number,py:number,vx:number,vy:number,life=14):P=>({x:px,y:py,vx,vy,r:Math.random()*6.3,vr:(Math.random()-.5)*2.4,s:12+Math.random()*15,k:kinds[Math.random()*kinds.length|0],life,tilt:Math.random()*6.3})
  function frame(now:number){
    const dt=Math.min(.04,(now-then)/1000);then=now
    x.setTransform(R,0,0,R,0,0);x.clearRect(0,0,w,h);
    if(!list.length&&!sparks.length&&!puffs.length){on=false;canvas.style.display='none';return}
    requestAnimationFrame(frame)
    puffs=puffs.filter(p=>p.life>0)
    for(const p of puffs){p.life-=dt*.62;p.vx*=1-dt*2.6;p.vy=p.vy*(1-dt*2.6)+16*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*46*p.life;x.globalAlpha=Math.max(0,p.life)**1.2*.85;x.drawImage(p.c,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}x.globalAlpha=1
    list=list.filter(p=>p.y<h+40&&p.life>0)
    for(const p of list){p.life-=dt;p.tilt+=dt*2.1;p.vx+=(Math.sin(p.tilt*.7)*22-p.vx)*dt*.9;p.vy+=(42-p.vy)*dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt
      x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,.45+.55*Math.abs(Math.cos(p.tilt)));x.globalAlpha=Math.min(1,p.life*1.4);x.drawImage(img,(p.k%3)*96,p.k>2?96:0,96,96,-p.s/2,-p.s/2,p.s,p.s);x.restore()}
    x.globalCompositeOperation='lighter';sparks=sparks.filter(s=>s.life>0)
    for(const s of sparks){s.life-=dt;s.vx*=1-dt*1.5;s.vy=s.vy*(1-dt*1.5)+46*dt;const ox=s.x,oy=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;x.globalAlpha=Math.max(0,s.life/s.max)**1.3;x.strokeStyle=s.c;x.lineCap='round';x.beginPath();x.moveTo(ox-s.vx*.11,oy-s.vy*.11);x.lineTo(s.x,s.y);x.lineWidth=2.2;x.stroke();x.globalAlpha*=.22;x.lineWidth=8;x.stroke()}
    x.globalCompositeOperation='source-over';x.globalAlpha=1
  }
  const wake=()=>{if(on)return;on=true;canvas.style.display='block';then=performance.now();requestAnimationFrame(frame)}
  canvas.style.display='none'
  // Soft powder, painted once per colour and then only stamped.
  const powders=new Map<string,HTMLCanvasElement>()
  const powder=(c:string)=>{let v=powders.get(c);if(!v){v=document.createElement('canvas');v.width=v.height=96;const q=v.getContext('2d')!,g=q.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,c);g.addColorStop(.45,c+'99');g.addColorStop(1,c+'00');q.fillStyle=g;q.fillRect(0,0,96,96);q.globalCompositeOperation='destination-out';for(let i=0;i<260;i++)q.fillRect(Math.random()*96,Math.random()*96,1.3,1.3);powders.set(c,v)}return v}
  return {
    dust(px:number,py:number,colors:string[]){if(still)return;wake();for(let i=0;i<30&&puffs.length<90;i++){const a=-Math.PI/2+(Math.random()-.5)*2.7,f=130+Math.random()*420;puffs.push({x:px,y:py,vx:Math.cos(a)*f,vy:Math.sin(a)*f,r:13+Math.random()*28,life:.75+Math.random()*.4,c:powder(colors[i%colors.length])})}},
    embers(px:number,py:number){if(still)return;wake();for(let i=0;i<46;i++){const l=.8+Math.random()*1.3;sparks.push({x:px+(Math.random()-.5)*70,y:py,vx:(Math.random()-.5)*150,vy:-190-Math.random()*330,life:l,max:l,c:['#ffd36b','#ff9a3c','#ff6a2a','#fff0c0'][i%4]})}},
    burst(px:number,py:number,n=26,force=300){if(still)return;wake();for(let i=0;i<n;i++){const a=Math.random()*6.3,f=force*(.35+Math.random()*.65);list.push(make(px,py,Math.cos(a)*f,Math.sin(a)*f-force*.4,3.5+Math.random()*2))}},
    boom(px:number,py:number,big=1){if(still)return;wake();const c=['#ffd98a','#ff9db4','#9fe8d2','#ffc06a','#ffe9c4'][Math.random()*5|0];for(let i=0;i<74;i++){const a=i/74*6.283,f=(150+Math.random()*110)*big*(i%3?1:.55),l=1.3+Math.random()*.8;sparks.push({x:px,y:py,vx:Math.cos(a)*f,vy:Math.sin(a)*f,life:l,max:l,c:i%5?c:'#fff4d6'})}},
    kind(k:number[]){if(k.join()!==kinds.join()){kinds=k;dress()}}
  }
}
