// The lake: mirrors the palace and the lamps, and rings where a finger touches it.
export function lake(canvas:HTMLCanvasElement,still:boolean){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});if(!gl)return null
  const make=(vs:string,fs:string)=>{const g=gl.createProgram()!;for(const [k,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]] as [number,string][]){const o=gl.createShader(k)!;gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)??'shader');gl.attachShader(g,o)}gl.linkProgram(g);return g}
  const g=make(`out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(v*4.-1.,0,1);v=v*2.;}`,/*glsl*/`
    in vec2 v;out vec4 o;uniform sampler2D far;uniform float t,A,lit,warm;uniform vec4 box;uniform vec3 lamp[8];uniform vec3 ring[5];uniform float moon;
    float n(vec2 p){return sin(p.x*1.7+t*.6)*.5+sin(p.x*.9-p.y*2.3+t*.9)*.35+sin(p.y*4.1+p.x*.6-t*1.3)*.25;}
    void main(){
      float d=1.-v.y,z=.06+d*d*1.1+d*.2;                    // 0 at the far shore, nearer means bigger waves
      vec2 p=vec2((v.x-.5)*A/z,2.4/z);
      vec2 w=vec2(n(p*1.3),n(p.yx*1.1+4.));float push=0.;
      for(int i=0;i<5;i++){vec3 r=ring[i];if(r.z<0.)continue;vec2 q=vec2((v.x-r.x)*A,(v.y-r.y)*(.45+1.4*r.y)*1.6);float l=length(q),R=r.z*.34;push+=sin((l-R)*70.)*exp(-pow((l-R)*13.,2.))*exp(-r.z*1.5);}
      vec2 s=vec2(v.x+(w.x*.012+push*.03)*(.35+d*1.6),d+(w.y*.02+push*.03)*(.3+d*2.));
      vec3 c=mix(vec3(.15,.17,.42),vec3(.018,.03,.12),smoothstep(0.,.75,d));
      c+=vec3(.1,.05,.11)*warm*(1.-d);
      vec2 u=vec2((s.x-box.x)/box.z,s.y/box.w);            // the palace, upside down
      if(u.x>0.&&u.x<1.&&u.y<1.){vec4 m=texture(far,vec2(u.x,u.y));c=mix(c,m.rgb/max(m.a,.001),m.a*.62*lit*(1.-u.y*.35));}
      float glint=pow(max(0.,w.x*.6+w.y*.5),3.);
      c+=vec3(.75,.8,1.)*exp(-pow((v.x-moon)*A*(3.4-d*1.6),2.))*(.05+glint*.75)*(1.-d*.4)*.8;
      for(int i=0;i<8;i++){vec3 l=lamp[i];if(l.z<=0.)continue;float k=l.y,below=k-v.y;vec2 q=vec2((s.x-l.x)*A,below);
        c+=vec3(1.,.55,.18)*l.z*(exp(-abs(q.x)*(34.-14.*(1.-k)))*smoothstep(0.,.05,below)*exp(-below*7.)*(.28+glint*1.1)+.16*exp(-dot(q*vec2(1.,1.9),q*vec2(1.,1.9))*70.));}
      c+=push*vec3(.35,.36,.55)*.6+glint*.035;
      o=vec4(c,1);}`)
  gl.useProgram(g);const U=(n:string)=>gl.getUniformLocation(g,n),u={t:U('t'),A:U('A'),lit:U('lit'),warm:U('warm'),box:U('box'),lamp:U('lamp'),ring:U('ring'),moon:U('moon')}
  let ready=false;const img=new Image();img.src='art/far.webp';void img.decode().then(()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);ready=true;draw(0)}).catch(()=>{})
  const rings=new Float32Array(15).fill(-1),state={lit:0,warm:0,on:true,lamps:new Float32Array(24)};let box=[0,0,1,1],moon=.75,next=0,W=0
  const size=(far:DOMRect,moonX:number)=>{const r=canvas.getBoundingClientRect(),k=Math.min(devicePixelRatio,r.width<700?1.25:1);canvas.width=r.width*k;canvas.height=r.height*k;W=r.width;gl.viewport(0,0,canvas.width,canvas.height);box=[(far.left-r.left)/r.width,0,far.width/r.width,far.height/r.height];moon=moonX/r.width;draw(performance.now())}
  function draw(now:number){if(!W||!ready)return;gl!.uniform1f(u.t,still?2:now/1000);gl!.uniform1f(u.A,canvas.width/canvas.height);gl!.uniform1f(u.lit,state.lit);gl!.uniform1f(u.warm,state.warm);gl!.uniform4fv(u.box,box);gl!.uniform3fv(u.lamp,state.lamps);gl!.uniform3fv(u.ring,rings);gl!.uniform1f(u.moon,moon);gl!.drawArrays(gl!.TRIANGLES,0,3)}
  // Water moves slowly, so 30 pictures a second look the same as 60 and leave the phone cool.
  let last=0;const loop=(now:number)=>{requestAnimationFrame(loop);if(!state.on||document.hidden||now-last<30)return;const dt=(now-last)/1000;last=now;for(let i=2;i<15;i+=3)if(rings[i]>=0){rings[i]+=Math.min(dt,.1);if(rings[i]>3)rings[i]=-1}draw(now)}
  if(!still)requestAnimationFrame(loop)
  return {state,size,draw:()=>draw(performance.now()),touch(x:number,y:number){const r=canvas.getBoundingClientRect();if(y<r.top||y>r.bottom)return;rings.set([(x-r.left)/r.width,1-(y-r.top)/r.height,0],next*3);next=(next+1)%5}}
}
