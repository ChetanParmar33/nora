// The silk over the invitation: a real cloth simulation. Points joined by threads, pinned along the top,
// grabbed by the guest's finger. Pull far enough and the pins let go.
type Hooks={onGrab():void,onDrop():void,onGone():void}
const load=(src:string)=>new Promise<HTMLImageElement>((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})

// The names, sewn onto the picture of the silk in gold thread.
async function embroider(names:[string,string],w:number,h:number){
  const tall=w<h*1.15,img=await load(tall?'art/cover.webp':'art/wide.webp')
  await document.fonts.load('100px "Imperial Script"',names.join('&'))
  const c=document.createElement('canvas'),H=tall?1774:1000,W=Math.round(H*w/h);c.width=W;c.height=H
  const x=c.getContext('2d')!,want=W/H,have=img.width/img.height
  // Between phone and desktop shapes, share the difference between a gentle stretch and a crop.
  const stretch=Math.sqrt(Math.max(1,want/have)),sw=want<have?img.height*want:img.width,sh=want<have?img.height:img.width/want*stretch
  x.drawImage(img,(img.width-sw)/2,(img.height-sh)*.62,sw,Math.min(sh,img.height),0,0,W,H)
  const text=document.createElement('canvas');text.width=W;text.height=H
  const t=text.getContext('2d')!,lines=tall?[names[0],'&',names[1]]:[names.join(' & ')]
  t.textAlign='center';t.textBaseline='middle'
  let size=tall?Math.min(W*.27,H*.125):H*.2;t.font=`${size}px "Imperial Script"`
  const wide=Math.max(...lines.map(l=>t.measureText(l).width)),room=W*(tall?.6:.42);if(wide>room)size*=room/wide
  const sizes=lines.map(l=>l==='&'&&tall?size*.62:size),gap=size*.86,top=tall?H*.285:H*.33
  const write=(k:CanvasRenderingContext2D,dx=0,dy=0,stroke=0)=>lines.forEach((l,i)=>{k.font=`${sizes[i]}px "Imperial Script"`;k.textAlign='center';k.textBaseline='middle';const y=top+(i-(lines.length-1)/2)*gap+dy;if(stroke){k.lineWidth=stroke;k.lineJoin='round';k.strokeText(l,W/2+dx,y)}k.fillText(l,W/2+dx,y)})
  const b=size*.011
  t.fillStyle=t.strokeStyle='#d9a441';write(t,0,0,b*2)
  t.globalCompositeOperation='source-atop'
  for(let i=-H;i<W+H;i+=b*1.15){const v=Math.sin(i*12.9)*.5+.5;t.strokeStyle=v>.6?'#fff0b8':v>.3?'#f0c565':'#a86f1c';t.lineWidth=b*.75;t.beginPath();t.moveTo(i,top-size*2);t.lineTo(i+size*4*.42,top+size*2);t.stroke()}
  x.save();x.shadowColor='rgba(0,20,14,.75)';x.shadowBlur=b*5;x.shadowOffsetX=b*1.6;x.shadowOffsetY=b*3;x.drawImage(text,0,0);x.restore()
  x.globalAlpha=.55;x.globalCompositeOperation='soft-light';x.drawImage(text,-b*.6,-b*.8);x.globalAlpha=1;x.globalCompositeOperation='source-over'
  return c
}

export async function createCloth(canvas:HTMLCanvasElement,names:[string,string],hooks:Hooks){
  const w=canvas.clientWidth,h=canvas.clientHeight,A=w/h,far=1/Math.tan(16*Math.PI/180),ratio=Math.min(devicePixelRatio,w<700?1.75:1.5)
  canvas.width=w*ratio;canvas.height=h*ratio
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:devicePixelRatio<2,powerPreference:'high-performance'})!
  const [picture,pearl]=await Promise.all([embroider(names,w,h),load('art/jewel.webp')])
  const texture=(img:TexImageSource)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
  const tex=texture(picture),pend=texture(pearl)
  const program=(vs:string,fs:string)=>{const g=gl.createProgram()!;for(const [k,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]] as [number,string][]){const o=gl.createShader(k)!;gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)??'shader');gl.attachShader(g,o)}
    gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(g)??'link');return g}
  // Camera sits at z = far, so a point at z = 0 lands exactly where it is on screen.
  const VIEW=`vec4 view(vec3 p){return vec4(p.x*${(far/A).toFixed(5)},p.y*${far.toFixed(5)},-p.z,${far.toFixed(5)}-p.z);}`
  // Cloth is a touch larger than the screen, so its edges stay out of sight until it moves.
  const CW=A*2*1.05,CH=2.08,nx=Math.max(24,Math.min(46,Math.round(CW*24))),ny=Math.min(50,Math.round(nx*CH/CW)+1),N=(nx+1)*(ny+1)
  const p=new Float32Array(N*3),nor=new Float32Array(N*3),uv=new Float32Array(N*2),tri:number[]=[]
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const i=y*(nx+1)+x;p.set([(x/nx-.5)*CW,(.5-y/ny)*CH,0],i*3);uv.set([x/nx,1-y/ny],i*2);if(x<nx&&y<ny)tri.push(i,i+nx+1,i+1,i+nx+1,i+nx+2,i+1)}
  const rest=p.slice(),old=p.slice()
  const pin=new Uint8Array(N);for(let i=0;i<=nx;i++)pin[i]=1
  const links:number[]=[],lens:number[]=[],link=(a:number,b:number)=>{links.push(a,b);lens.push(Math.hypot(rest[a*3]-rest[b*3],rest[a*3+1]-rest[b*3+1]))}
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const i=y*(nx+1)+x;if(x<nx)link(i,i+1);if(y<ny)link(i,i+nx+1);if(x<nx&&y<ny){link(i,i+nx+2);link(i+1,i+nx+1)}}
  const tip=[0,0],silk=program(`${VIEW}in vec3 aP,aN;in vec2 aU;out vec2 vUv;out vec3 vN,vP;void main(){vUv=aU;vN=aN;vP=aP;gl_Position=view(aP);}`,
    /*glsl*/`uniform sampler2D uMap;uniform float uTime;uniform vec2 uTip;in vec2 vUv;in vec3 vN,vP;out vec4 o;
    float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    void main(){vec3 n=normalize(vN);bool back=!gl_FrontFacing;if(back)n=-n;vec4 t=texture(uMap,vUv);vec3 c=back?vec3(.03,.22,.17)+t.rgb*.12:t.rgb;
      float e=.0016;float a=dot(texture(uMap,vUv+vec2(e,0.)).rgb-t.rgb,vec3(.33)),b=dot(texture(uMap,vUv+vec2(0.,e*.5)).rgb-t.rgb,vec3(.33));
      vec3 m=normalize(n+vec3(-a,-b,0.)*1.4*(back?0.:1.)),l=normalize(vec3(-.35+uTip.x*.5,.55+uTip.y*.4,.9)),v=normalize(vec3(0.,0.,3.4)-vP),hv=normalize(l+v);
      float lam=dot(n,l)/l.z,silk=back?1.:smoothstep(.0,.18,t.g-max(t.r,t.b)),gold=back?0.:smoothstep(.02,.2,t.r-t.b)*smoothstep(.35,.7,t.r);
      c*=mix(1.,clamp(lam,.18,1.75),.92);
      float bend=smoothstep(.0,.25,1.-n.z);c+=silk*vec3(.35,1.,.78)*(pow(max(dot(n,hv),0.),26.)*.34*bend+pow(1.-abs(dot(n,v)),3.)*.35);
      vec2 g=floor(vUv*vec2(190.,380.));float r=hash(g),tw=pow(max(0.,sin(r*90.+uTime*1.3+dot(m.xy,vec2(23.,17.))+uTip.x*5.+uTip.y*4.)),26.);
      vec2 f=fract(vUv*vec2(190.,380.))-.5;c+=gold*step(.8,r)*tw*smoothstep(.5,.0,length(f))*vec3(1.,.92,.7)*1.3;
      o=vec4(c,1.);}`)
  const at=Math.round(ny*(w<h*1.15?.565:.49))*(nx+1)+Math.round(nx/2),jh=Math.min(w<h*1.15?.42:.5,A*.62),jw=jh*200/454
  // A jhumka hangs from the middle of the silk as the thing to pull.
  const jewel=program(`${VIEW}uniform vec3 uAt;uniform float uSwing;out vec2 vUv;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vUv=q;vec2 l=vec2((q.x-.5)*${jw.toFixed(4)},(q.y-.94)*${jh.toFixed(4)});float c=cos(uSwing),s=sin(uSwing);gl_Position=view(uAt+vec3(l.x*c-l.y*s,l.x*s+l.y*c,.02));}`,
    `uniform sampler2D uMap;in vec2 vUv;out vec4 o;void main(){o=texture(uMap,vUv);}`)
  const vao=gl.createVertexArray(),none=gl.createVertexArray();gl.bindVertexArray(vao)
  const buffer=(name:string,data:Float32Array,n:number,use:number)=>{const b=gl.createBuffer(),l=gl.getAttribLocation(silk,name);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,use);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0);return b}
  const bP=buffer('aP',p,3,gl.DYNAMIC_DRAW),bN=buffer('aN',nor,3,gl.DYNAMIC_DRAW);buffer('aU',uv,2,gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(tri),gl.STATIC_DRAW)
  const loc=(g:WebGLProgram,n:string)=>gl.getUniformLocation(g,n),uTime=loc(silk,'uTime'),uTip=loc(silk,'uTip'),uAt=loc(jewel,'uAt'),uSwing=loc(jewel,'uSwing')
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL)
  // Surface direction at each point, from its four neighbours.
  const light=()=>{const W=nx+1;for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const i=y*W+x,l=(x?i-1:i)*3,r=(x<nx?i+1:i)*3,u=(y?i-W:i)*3,d=(y<ny?i+W:i)*3
    const ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[u]-p[d],by=p[u+1]-p[d+1],bz=p[u+2]-p[d+2];nor[i*3]=ay*bz-az*by;nor[i*3+1]=az*bx-ax*bz;nor[i*3+2]=ax*by-ay*bx}}
  let swing=0,spin=0,lastX=0
  // Input
  let held:null|{i:number[],k:number[],x0:number,y0:number,x:number,y:number}=null,dropped=false,time=0,gone=false,since=0,auto=0,calm=1,dead=false
  const toWorld=(e:{clientX:number,clientY:number})=>{const r=canvas.getBoundingClientRect();return [((e.clientX-r.left)/r.width*2-1)*A,-((e.clientY-r.top)/r.height*2-1)]}
  function grab(x:number,y:number){const i:number[]=[],k:number[]=[];for(let j=0;j<N;j++){const d=Math.hypot(p[j*3]-x,p[j*3+1]-y);if(d<.34&&!pin[j]){const t=1-d/.34;i.push(j);k.push(t*t*(3-2*t))}}if(i.length){held={i,k,x0:x,y0:y,x,y};hooks.onGrab()}}
  const down=(e:PointerEvent)=>{if(dropped||auto)return;const [x,y]=toWorld(e);grab(x,Math.min(y,.72));try{canvas.setPointerCapture(e.pointerId)}catch{/* pointer already gone */}moved=0;sx=e.clientX;sy=e.clientY}
  let moved=0,sx=0,sy=0
  const move=(e:PointerEvent)=>{const [x,y]=toWorld(e);tip[0]=x/A;tip[1]=y;if(held&&!auto){held.x=x;held.y=y;moved=Math.max(moved,Math.hypot(e.clientX-sx,e.clientY-sy))}}
  const up=()=>{if(auto)return;const tap=held&&moved<8;held=null;if(tap)pull()}
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up)
  function drop(){if(dropped)return;dropped=true;since=0;hooks.onDrop()}
  function pull(){if(dropped||auto)return;held=null;grab(p[at*3],p[at*3+1]-.1);auto=.001}
  function step(dt:number){
    time+=dt;const reach=held?Math.hypot(held.x-held.x0,held.y-held.y0):0
    if(auto&&held){auto+=dt;const t=Math.min(1,auto/.85),e=t*t*(3-2*t);held.y=held.y0-e*1.05;held.x=held.x0+Math.sin(t*3)*.08}
    if(held)for(let i=0;i<=nx;i++)if(pin[i]&&reach>.3+.5*Math.abs(rest[i*3]-held.x0)/Math.max(A,.6))pin[i]=0
    if(!dropped&&reach>.62)drop()
    if(dropped){since+=dt;for(let i=0;i<=nx;i++)if(pin[i]&&since>.05+.32*Math.abs(rest[i*3]-(held?.x0??0))/A)pin[i]=0;if(since>.5&&auto)held=null}
    calm+=((dropped?0:held?.12:1)-calm)*Math.min(1,dt*(held||dropped?14:2.2))
    const g=dropped?-5.4:-.5*(1-calm),home=calm*.055,damp=dropped?.992:.965,dd=dt*dt
    for(let i=0;i<N;i++){const j=i*3;if(pin[i])continue
      const X=p[j],Y=p[j+1],Z=p[j+2],u=rest[j]/A,v=rest[j+1]
      const wind=(Math.sin(u*2.6+time*1.25+v*1.7)*.5+Math.sin(v*4.2-time*1.7+u*1.3)*.4)*(dropped?1.7:.62)
      p[j]=X+(X-old[j])*damp+(rest[j]-X)*home;p[j+1]=Y+(Y-old[j+1])*damp+g*dd+(rest[j+1]-Y)*home;p[j+2]=Z+(Z-old[j+2])*damp+wind*dd+(-Z)*home*.35
      old[j]=X;old[j+1]=Y;old[j+2]=Z}
    if(held){const dx=held.x-held.x0,dy=held.y-held.y0;held.i.forEach((i,n)=>{const j=i*3,k=held!.k[n]*.55;p[j]+=(rest[j]+dx-p[j])*k;p[j+1]+=(rest[j+1]+dy-p[j+1])*k;p[j+2]+=(.12*held!.k[n]+.05-p[j+2])*k*.5})}
    for(let it=0;it<7;it++)for(let l=0,n=0;l<links.length;l+=2,n++){const a=links[l]*3,b=links[l+1]*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6;let f=(d-lens[n])/d;if(f<0)f*=.12
      const pa=pin[links[l]],pb=pin[links[l+1]];if(pa&&pb)continue;const ka=pa?0:pb?f:f*.5,kb=pb?0:pa?f:f*.5;p[a]+=x*ka;p[a+1]+=y*ka;p[a+2]+=z*ka;p[b]-=x*kb;p[b+1]-=y*kb;p[b+2]-=z*kb}
    const vx=(p[at*3]-lastX)/dt;lastX=p[at*3];spin+=(-swing*42-spin*2.6-vx*7)*dt+Math.sin(time*1.1)*.012;swing+=spin*dt
  }
  lastX=p[at*3]
  let then=performance.now(),bank=0
  function frame(now:number){
    if(dead)return;requestAnimationFrame(frame)
    bank=Math.min(.05,bank+(now-then)/1000);then=now
    while(bank>=1/60){step(1/60);bank-=1/60}
    light();gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.useProgram(silk);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.bufferSubData(gl.ARRAY_BUFFER,0,p);gl.bindBuffer(gl.ARRAY_BUFFER,bN);gl.bufferSubData(gl.ARRAY_BUFFER,0,nor)
    gl.uniform1f(uTime,time);gl.uniform2f(uTip,tip[0],tip[1]);gl.bindTexture(gl.TEXTURE_2D,tex);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.drawElements(gl.TRIANGLES,tri.length,gl.UNSIGNED_SHORT,0)
    gl.useProgram(jewel);gl.bindVertexArray(none);gl.uniform3f(uAt,p[at*3],p[at*3+1],p[at*3+2]);gl.uniform1f(uSwing,swing);gl.bindTexture(gl.TEXTURE_2D,pend);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
    if(dropped&&since>1.7&&!gone){gone=dead=true;hooks.onGone()}
  }
  requestAnimationFrame(frame)
  return {pull,destroy(){dead=true;gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}
