// A soft santoor over a tanpura drone, played live by the browser. No recording, so nothing to license.
let ctx:AudioContext|null=null,out:GainNode,timer=0,next=0,stepNo=0
const SA=130.81,SCALE=[0,2,4,6,7,9,11,12,14,16,18] // raag Yaman, for the evening
const TUNE=[6,-1,8,9,-1,8,6,5,-1,4,5,6,-1,4,2,-1,1,2,4,-1,5,4,2,1,-1,6,8,7,-1,-1,-1,-1]
function pluck(f:number,t:number,v:number,long:number){
  for(const [m,g,d] of [[1,1,1],[2.003,.42,.6],[3.01,.2,.4],[4.02,.08,.25]]){
    const o=ctx!.createOscillator(),a=ctx!.createGain();o.type='sine';o.frequency.value=f*m
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v*g,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+long*d)
    o.connect(a).connect(out);o.start(t);o.stop(t+long*d+.05)}
}
function plan(){
  while(next<ctx!.currentTime+1.2){
    const n=TUNE[stepNo%TUNE.length],beat=.62
    if(n>=0){const f=SA*2*2**(SCALE[n]/12);pluck(f,next,.15,2.4);if(stepNo%4===2)pluck(f,next+beat/2,.06,1.4)}
    const d=stepNo%8;if(d%2===0)pluck(SA*[.75,1,1,.5][d/2],next,.13,4.5)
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
