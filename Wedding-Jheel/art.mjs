// Makes the night artwork from the daylight paintings: node art.mjs   (sources: ../Wedding-Silk/public/art)
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
const from='../Wedding-Silk/public/art/',veil='../Wedding-Lavender/public/art/veil.webp'
const src={};for(const n of ['cover','arch','palace','clouds','couple','ganesh','haldi','baraat'])src[n]='data:image/webp;base64,'+readFileSync((n==='cover'||n==='haldi'?'../Wedding-Lavender/public/art/':from)+n+'.webp','base64')
src.veil='data:image/webp;base64,'+readFileSync(veil,'base64')
const b=await chromium.launch(),p=await b.newPage()
const out=await p.evaluate(async src=>{
  const I={};for(const k in src){I[k]=new Image();I[k].src=src[k];await I[k].decode()}
  const C=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d',{willReadFrequently:true})]},done={},save=(n,c,q=.86)=>done[n]=c.toDataURL('image/webp',q)
  const g=(u,c,s)=>Math.exp(-(((u-c)/s)**2)),mix=(a,b,t)=>a+(b-a)*t,cl=v=>v<0?0:v>1?1:v
  const hsl=(r,g,b)=>{const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;if(d)h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return [h*60,M?d/M:0,M]}
  // f(u,v,[r,g,b,a]) -> [r,g,b,a], all 0..1
  const paint=(img,sx,sy,sw,sh,w,h,f)=>{const [c,x]=C(w,h);x.imageSmoothingQuality='high';x.drawImage(img,sx,sy,sw,sh,0,0,w,h);const m=x.getImageData(0,0,w,h),a=m.data;for(let y=0,k=0;y<h;y++)for(let X=0;X<w;X++,k+=4){const o=f(X/w,y/h,[a[k]/255,a[k+1]/255,a[k+2]/255,a[k+3]/255]);for(let j=0;j<4;j++)a[k+j]=cl(o[j])*255}x.putImageData(m,0,0);return [c,x]}
  const night=(c,warm,keep=.6)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return [0,1,2].map(j=>{const s=c[j]*keep+l*(1-keep);return s*[.27,.3,.62][j]+warm*[1,.62,.27][j]*l**1.4}).concat(c[3])}

  save('drape',paint(I.veil,0,0,1200,1200,900,900,(u,v,c)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11,t=cl((l-.6)/.38);return [mix(.02,.13,t)+t**5*.34,mix(.035,.19,t)+t**5*.36,mix(.16,.62,t)+t**5*.3,1]})[0],.8)
  // Pearl and lotus trim: the lilac cloth behind it is lifted out.
  save('trim',paint(I.cover,0,1492,887,282,887,282,(u,v,c)=>{const [h,s,l]=hsl(c[0],c[1],c[2]);let a=1;if(h>240&&h<292&&s<.44&&l>.34)a=cl((s-.36)/.06)+cl((l-.93)/.05);const side=Math.abs(u-.5);if(side>.15)a*=cl((v-.3-Math.max(0,side-.3)*.5)*12);const k=h>300||h<15?1.08:1;return [c[0]*k,c[1]*.98,c[2]*.95,Math.min(1,a)]})[0],.9)
  {const [c,x]=C(250,176);x.drawImage(I.cover,320,1492,250,176,0,0,250,176);const m=x.getImageData(0,0,250,176),a=m.data;for(let y=0,k=0;y<176;y++)for(let X=0;X<250;X++,k+=4){const [h,q,l]=hsl(a[k]/255,a[k+1]/255,a[k+2]/255);if(h>240&&h<292&&q<.5&&l>.3)a[k+3]=0;const d=Math.hypot((X-125)/122,(y-88)/88);if(d>1||y>132&&Math.abs(X-125)>70)a[k+3]=0}x.putImageData(m,0,0);save('lotus',c,.92)}
  const arch=(w,h)=>paint(I.arch,0,0,1672,941,w,h,(u,v,c)=>{const [hh,s]=hsl(c[0],c[1],c[2]),flower=(hh>300||hh<350&&hh>290)&&s>.55?1:0,up=.34+.75*g(v,.62,.3)*g(u,.5,.46);const n=night(c,flower?.12:up,.75);return flower?[c[0]*.74,c[1]*.5,c[2]*.92,c[3]]:n})
  save('arch-night',arch(1672,941)[0],.84)
  // The whole balustrade with its flower pots, and the lit palace behind the lake
  const pal=(u,v,c)=>{let q=g(u,.5,.17)*g(v,.52,.13)*1.05;for(const e of [.075,.925])q+=g(u,e,.055)*g(v,.5,.17)*1.1;for(let j=0;j<6;j++)q+=g(u,.1+.16*j,.05)*g(v,.86,.1)*.75;return night(c,q)}
  const [pc]=paint(I.palace,0,0,1774,887,1774,887,pal)
  {const [c,x]=C(1100,247);x.drawImage(pc,337,640,1100,247,0,0,1100,247);x.globalCompositeOperation='destination-in';const m=x.createLinearGradient(0,0,0,46);m.addColorStop(0,'#0000');m.addColorStop(1,'#000');x.fillStyle=m;x.fillRect(0,0,1100,247);save('rail',c)}
  save('clouds-night',paint(I.clouds,0,0,1672,941,1100,620,(u,v,c)=>{const t=cl((c[1]-.62)/.34);return [mix(.03,.33,t),mix(.05,.36,t),mix(.2,.68,t),t*.9]})[0],.76)
  save('couple-night',paint(I.couple,0,0,I.couple.width,I.couple.height,I.couple.width,I.couple.height,(u,v,c)=>{const n=night(c,.35,1);return [mix(n[0],c[0],.62),mix(n[1],c[1]*.9,.62),mix(n[2],c[2]*.95,.62),c[3]]})[0])
  save('baraat-night',paint(I.baraat,0,0,1983,793,1400,560,(u,v,c)=>{const [h,s,l]=hsl(c[0],c[1],c[2]),lamp=u<.24&&v<.32;const n=night(c,.5,1);return lamp?[c[0]*1.1,c[1]*1.05,c[2],c[3]]:[mix(n[0],c[0],.7),mix(n[1],c[1]*.92,.7),mix(n[2],c[2],.7),c[3]]})[0])
  save('lantern',(()=>{const [c,x]=C(300,520);x.imageSmoothingQuality='high';x.drawImage(I.baraat,157,12,122,181,0,0,300,445);x.globalCompositeOperation='destination-in';{const q=x.createLinearGradient(0,0,300,0);q.addColorStop(.03,'#0000');q.addColorStop(.08,'#000');q.addColorStop(.92,'#000');q.addColorStop(.97,'#0000');x.fillStyle=q;x.fillRect(0,0,300,520)}x.globalCompositeOperation='source-over';const q=x.createLinearGradient(48,440,252,440);q.addColorStop(0,'#7a4a16');q.addColorStop(.4,'#ffe09a');q.addColorStop(1,'#7a4a16');x.fillStyle=q;x.beginPath();x.moveTo(48,440);x.lineTo(252,440);x.bezierCurveTo(230,474,176,462,164,490);x.lineTo(136,490);x.bezierCurveTo(124,462,70,474,48,440);x.fill();x.beginPath();x.arc(150,498,9,0,7);x.fill();x.fillStyle='#b3203a';x.fillRect(145,506,10,14);return c})(),.9)
  // A lamp: the lotus from the seat of Ganesh, the brass bowl of the haldi plate, ghee and a wick.
  {const [c,x]=C(720,470),k=I.ganesh.width/640,w=568,h=170
   // Pink petals, grown by a few pixels so their gold edges come along.
   const [pm]=paint(I.ganesh,36*k,604*k,w*k,h*k,w,h,(u,v,q)=>{const [hh,s,l]=hsl(q[0],q[1],q[2]);return [1,1,1,(hh>318&&s>.14&&s<.84&&l>.4)?1:0]})
   const [grow,gx]=C(w,h);gx.filter='blur(4px)';gx.drawImage(pm,0,0);{const m=gx.getImageData(0,0,w,h);for(let i=3;i<m.data.length;i+=4)m.data[i]=255*cl((m.data[i]/255-.2)*6);gx.putImageData(m,0,0)}
   gx.filter='blur(1px)';gx.globalCompositeOperation='destination-in';gx.beginPath();[[48,243],[84,247],[112,280],[128,306],[165,300],[180,266],[214,262],[242,284],[276,282],[312,300],[338,322],[405,311],[472,322],[498,300],[532,282],[576,284],[588,262],[622,264],[646,300],[682,306],[698,280],[726,247],[768,243],[757,300],[704,345],[729,380],[655,412],[560,429],[405,404],[250,429],[155,412],[80,380],[110,345],[58,300]].forEach(([X,Y],i)=>gx[i?'lineTo':'moveTo'](X*.8-36,Y*.8-85.6-89+0));gx.closePath();gx.fill()
   const [lotus,lx]=C(w,h);lx.drawImage(I.ganesh,36*k,604*k,w*k,h*k,0,0,w,h);lx.globalCompositeOperation='destination-in';lx.drawImage(grow,0,0)
   const [bowl,e]=C(512,512);e.beginPath();e.ellipse(238,163,156,62,0,Math.PI,2*Math.PI);e.bezierCurveTo(386,250,360,300,310,312);e.lineTo(170,312);e.bezierCurveTo(120,300,92,250,82,163);e.closePath();e.clip();e.drawImage(I.haldi,0,0,512,512)
   let q=e.createRadialGradient(238,168,8,238,170,150);q.addColorStop(0,'#fff0b8');q.addColorStop(.3,'#efb040');q.addColorStop(.75,'#a35a1c');q.addColorStop(1,'#5b2a0e');e.fillStyle=q;e.beginPath();e.ellipse(238,167,146,52,0,0,7);e.fill();e.fillStyle='#ffe9a840';e.beginPath();e.ellipse(215,186,70,14,0,0,7);e.fill()
   {const r=e.createLinearGradient(90,0,390,0);['#8a5a1f','#ffe3a0','#b67a2e','#fff0c0','#8a5a1f'].forEach((k,i)=>r.addColorStop(i/4,k));e.strokeStyle=r;e.lineWidth=8;e.beginPath();e.ellipse(238,163,150,57,0,3.35,6.07);e.stroke()}
   e.lineCap='round';e.strokeStyle='#4d2c10';e.lineWidth=11;e.beginPath();e.moveTo(268,184);e.quadraticCurveTo(243,172,238,138);e.stroke();e.strokeStyle='#f3e0b8';e.lineWidth=6;e.beginPath();e.moveTo(268,184);e.quadraticCurveTo(244,172,239,148);e.stroke()
   x.drawImage(lotus,60,150,600,190);x.drawImage(bowl,78,98,322,235,360-201,60,403,294);x.drawImage(lotus,0,232,720,220);save('diya',c,.9)}
  // Flame, moon and pearl ring are drawn from scratch.
  {const [c,x]=C(160,320),drop=(w,h,y,col,bl)=>{x.filter=`blur(${bl}px)`;x.fillStyle=col;x.beginPath();x.moveTo(80,y-h);x.bezierCurveTo(80+w*.35,y-h*.62,80+w,y-h*.42,80+w*.72,y-h*.12);x.quadraticCurveTo(80,y+h*.1,80-w*.72,y-h*.12);x.bezierCurveTo(80-w,y-h*.42,80-w*.25,y-h*.6,80,y-h);x.fill()};drop(58,250,290,'#ff6a1488',16);drop(44,236,290,'#ff8f1f',7);drop(34,200,288,'#ffc13d',5);drop(24,150,286,'#ffe98d',5);drop(14,96,280,'#fffbe9',5);x.filter='blur(6px)';x.fillStyle='#4a63ff66';x.beginPath();x.ellipse(80,286,20,12,0,0,7);x.fill();save('flame',c,.9)}
  {const N=560,[c,x]=C(N,N),m=x.createImageData(N,N),R=N/2-4,h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},n=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),f=a-i,q=b-j,u=f*f*(3-2*f),v=q*q*(3-2*q);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)},fb=(a,b)=>{let s=0,k=.5;for(let i=0;i<6;i++){s+=k*n(a,b);a=a*2.03+7;b=b*2.03+3;k*=.5}return s}
   for(let y=0,k=0;y<N;y++)for(let X=0;X<N;X++,k+=4){const u=(X-N/2)/R,v=(y-N/2)/R,r=Math.hypot(u,v);if(r>1.02)continue;const z=Math.sqrt(Math.max(0,1-r*r)),a=u/(.6+z*.4),q=v/(.6+z*.4);let t=.93-.36*cl((fb(a*1.5+4,q*1.5+9)-.45)*3.6)+.16*(fb(a*7,q*7)-.5);t*=.72+.28*z;m.data[k]=255*cl(t*1.05);m.data[k+1]=255*cl(t*.97);m.data[k+2]=255*cl(t*.83);m.data[k+3]=255*cl((1.0-r)*R/1.6)}x.putImageData(m,0,0);save('moon',c,.86)}
  {const N=700,[c,x]=C(N,N),dot=(a,r,s,cols)=>{const X=N/2+Math.cos(a)*r,Y=N/2+Math.sin(a)*r,q=x.createRadialGradient(X-s*.35,Y-s*.4,s*.05,X,Y,s);cols.forEach((k,i)=>q.addColorStop(i/(cols.length-1),k));x.fillStyle=q;x.beginPath();x.arc(X,Y,s,0,7);x.fill()};const ring=(r,w)=>{const q=x.createLinearGradient(0,0,N,N);['#7a4a16','#ffe6a4','#b87a2c','#fff0bd','#8a5519','#ffd98a','#7a4a16'].forEach((k,i)=>q.addColorStop(i/6,k));x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.arc(N/2,N/2,r,0,7);x.stroke()}
   ring(300,14);ring(342,4);for(let i=0;i<72;i++)dot(i/72*6.2832,321,12.4,['#fff','#fbf3e4','#d8c5a8','#8c7455']);for(let i=0;i<72;i++)dot((i+.5)/72*6.2832,306,4,['#fff3c4','#d79a3c','#6d3f10']);for(let i=0;i<12;i++){dot(i/12*6.2832,321,20,['#ffe9ae','#c98a34','#6d3f10']);dot(i/12*6.2832,321,14,i%3?['#a9c2ff','#2d49c9','#0b1455']:['#ffb8d0','#c81e5c','#4d0523'])}save('pearls',c,.9)}
  return done},src)
for(const n in out)writeFileSync(`public/art/${n}.webp`,Buffer.from(out[n].split(',')[1],'base64'))
await b.close()
