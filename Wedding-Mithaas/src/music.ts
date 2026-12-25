// Sitar-like strings over a soft drone, played live by the browser. No recording, so nothing to license.
let ctx:AudioContext|null=null,out:GainNode,timer=0,next=0,stepNo=0
const SA=164.81,SCALE=[0,2,4,5,7,9,12,14,16] // raag Khamaj without its sevenths, light and quick
const TUNE=[4,5,6,-1,5,4,3,2,3,-1,4,3,2,1,0,-1,2,3,4,-1,6,7,6,5,4,3,4,-1,2,1,0,-1]
function pluck(f:number,t:number,v:number,long:number){
  for(const [m,g,d] of [[1,1,1],[2,.5,.7],[3,.34,.5],[4.01,.2,.34],[5.02,.12,.2]]){
    const o=ctx!.createOscillator(),a=ctx!.createGain();o.type='sine';o.frequency.value=f*m
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v*g,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+long*d)
    o.connect(a).connect(out);o.start(t);o.stop(t+long*d+.05)}
}
function plan(){
  while(next<ctx!.currentTime+1.2){
    const n=TUNE[stepNo%TUNE.length],beat=.33
    if(n>=0){const f=SA*2*2**(SCALE[n]/12);pluck(f,next,.12,1.9);if(stepNo%4===2)pluck(f,next+beat/2,.06,1.4)}
    const d=stepNo%8;if(d%4===0)pluck(SA*(d?1.5:1),next,.12,4.2)
    next+=beat;stepNo++}
}
export function play(on:boolean){
  if(on&&!ctx){
    const AC=window.AudioContext;if(!AC)return
    ctx=new AC();out=ctx.createGain();out.gain.value=0
    const wet=ctx.createDelay(1),fb=ctx.createGain(),lp=ctx.createBiquadFilter();wet.delayTime.value=.31;fb.gain.value=.36;lp.type='lowpass';lp.frequency.value=2600
    out.connect(lp);lp.connect(ctx.destination);lp.connect(wet);wet.connect(fb);fb.connect(wet);fb.connect(ctx.destination);next=ctx.currentTime+.1
  }
  if(!ctx)return
  clearInterval(timer);out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setTargetAtTime(on?.55:0,ctx.currentTime,on?.8:.15)
  if(on){void ctx.resume();next=Math.max(next,ctx.currentTime+.1);plan();timer=window.setInterval(plan,400)}
  else setTimeout(()=>{if(out.gain.value<.02)void ctx?.suspend()},900)
}
