// One canvas over the page: petals, jasmine, silver leaf, pistachio and boondi from every side, bursts of them, and gold dust.
type P={x:number,y:number,vx:number,vy:number,r:number,vr:number,s:number,k:number,life:number,tilt:number}
type S={x:number,y:number,vx:number,vy:number,life:number,max:number,c:string}
export function petals(canvas:HTMLCanvasElement,still:boolean){
  const x=canvas.getContext('2d')!,img=new Image();img.src='art/fall.webp'
  let w=0,h=0,R=1,list:P[]=[],sparks:S[]=[],pour={until:0,rate:0},owed=0,then=0,on=false
  const size=()=>{R=Math.min(devicePixelRatio,1.25);w=innerWidth;h=innerHeight;canvas.width=w*R;canvas.height=h*R}
  size();addEventListener('resize',()=>{if(innerWidth!==w||Math.abs(innerHeight-h)>160)size()}) // not for a phone's address bar
  const make=(px:number,py:number,vx:number,vy:number,life=14,k=Math.random()*6|0):P=>{return {x:px,y:py,vx,vy,r:Math.random()*6.3,vr:(Math.random()-.5)*2.4,s:(k<3?22:13)+Math.random()**2*(k<3?26:12),k,life,tilt:Math.random()*6.3}}
  // Half come from above, the rest are blown in from the left and the right.
  const enter=()=>{const a=Math.random();if(a<.5)return make(Math.random()*w,-30,(Math.random()-.5)*60,70+Math.random()*110);const left=a<.75;return make(left?-30:w+30,Math.random()*h*.75,(left?1:-1)*(130+Math.random()*260),-90+Math.random()*120)}
  function frame(now:number){
    const dt=Math.min(.04,(now-then)/1000);then=now
    x.setTransform(R,0,0,R,0,0);x.clearRect(0,0,w,h);
    if(now<pour.until){owed+=dt*pour.rate;while(owed>1){owed--;if(list.length<110)list.push(enter())}}
    if(!list.length&&!sparks.length&&now>pour.until){on=false;canvas.style.display='none';return}
    requestAnimationFrame(frame)
    list=list.filter(p=>p.y<h+40&&p.life>0)
    for(const p of list){p.life-=dt;p.tilt+=dt*2.1;p.vx+=(Math.sin(p.tilt*.7)*22-p.vx)*dt*.9;p.vy+=(78-p.vy)*dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt
      x.save();x.translate(p.x,p.y);x.rotate(p.r);if(p.k!==4)x.scale(1,.45+.55*Math.abs(Math.cos(p.tilt)));x.globalAlpha=Math.min(1,p.life*1.4);x.drawImage(img,(p.k%3)*128,p.k>2?128:0,128,128,-p.s/2,-p.s/2,p.s,p.s);x.restore()}
    sparks=sparks.filter(s=>s.life>0)
    for(const s of sparks){s.life-=dt;s.vx*=1-dt*1.5;s.vy=s.vy*(1-dt*1.5)+46*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const k=Math.max(0,s.life/s.max),r=(2.2+3.4*Math.abs(Math.sin(s.life*9+s.max*40)))*Math.min(1,k*2);x.globalAlpha=k**.7;x.fillStyle=s.c;x.beginPath();x.moveTo(s.x,s.y-r*1.7);x.quadraticCurveTo(s.x,s.y,s.x+r,s.y);x.quadraticCurveTo(s.x,s.y,s.x,s.y+r*1.7);x.quadraticCurveTo(s.x,s.y,s.x-r,s.y);x.quadraticCurveTo(s.x,s.y,s.x,s.y-r*1.7);x.fill()}
    x.globalAlpha=1
  }
  const wake=()=>{if(on)return;on=true;canvas.style.display='block';then=performance.now();requestAnimationFrame(frame)}
  canvas.style.display='none'
  return {
    rain(seconds:number,rate:number){if(still)return;pour={until:performance.now()+seconds*1000,rate:rate*Math.min(2,Math.max(1,w/700))};wake()},
    embers(px:number,py:number){if(still)return;wake();for(let i=0;i<46;i++){const l=.8+Math.random()*1.3;sparks.push({x:px+(Math.random()-.5)*70,y:py,vx:(Math.random()-.5)*430,vy:60-Math.random()*430,life:l,max:l,c:['#e9b04a','#fff6da','#c98a2a','#ffdf94'][i%4]})}},
    burst(px:number,py:number,n=26,force=300,kind?:number){if(still)return;wake();for(let i=0;i<n;i++){const a=Math.random()*6.3,f=force*(.35+Math.random()*.65);list.push(make(px,py,Math.cos(a)*f,Math.sin(a)*f-force*.4,3.5+Math.random()*2,kind))}}
  }
}
