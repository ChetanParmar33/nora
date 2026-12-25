// The satin and the needle of this design, modelled here and photographed by tools/render.mjs. Nothing in this file reaches a guest.
import * as T from 'three'
const {PI,sin,cos,abs,max,min,sqrt,pow}=Math,TAU=PI*2
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
// A small studio: warm walls, tall soft boxes and dark gaps between them, which is what makes gold look like gold.
const env=(()=>{const s=new T.Scene(),add=(w,h,x,y,z,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  s.add(new T.Mesh(new T.SphereGeometry(30,32,16),new T.MeshBasicMaterial({color:new T.Color('#5a3524').multiplyScalar(.55),side:1})))
  add(14,18,-14,8,8,'#fff1dc',5.5);add(5,20,13,6,7,'#ffe6c8',7);add(20,8,0,18,2,'#ffffff',5);add(26,5,0,-13,8,'#c0713c',1.1);add(3,16,3,3,18,'#ffffff',2.2);add(10,10,-3,8,-17,'#ffc9b0',2.4);add(3,14,-19,2,-6,'#ff9c8a',2.5)
  const g=new T.PMREMGenerator(R);const t=g.fromScene(s,.012).texture;return t})()
const gold=(o={})=>new T.MeshPhysicalMaterial({color:'#f7bd62',metalness:1,roughness:.19,envMapIntensity:1.3,...o})
const pearl=new T.MeshPhysicalMaterial({color:'#fff3e6',roughness:.22,metalness:.05,clearcoat:1,clearcoatRoughness:.12,sheen:.6,sheenColor:new T.Color('#ffd0d8'),iridescence:.7,iridescenceIOR:1.6,envMapIntensity:.85})
const gem=(c)=>new T.MeshPhysicalMaterial({color:c,roughness:.03,metalness:.35,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.1,flatShading:true,emissive:c,emissiveIntensity:.12})
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
const tex=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=16;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}

const lathe=(pts,seg=160)=>{const c=new T.SplineCurve(pts.map(p=>new T.Vector2(...p)));return new T.LatheGeometry(c.getPoints(90),seg)}
const hard=(pts,seg=160)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg)
const mesh=(g,m,o)=>{const k=new T.Mesh(g,m);k.castShadow=k.receiveShadow=true;o?.add(k);return k}
const ringOf=(g,m,n,place,o)=>{const k=new T.InstancedMesh(g,m,n),d=new T.Object3D();for(let i=0;i<n;i++){d.position.set(0,0,0);d.rotation.set(0,0,0);d.scale.set(1,1,1);place(d,i/n*TAU,i);d.updateMatrix();k.setMatrixAt(i,d.matrix)}k.castShadow=k.receiveShadow=true;o?.add(k);return k}
const beads=(r,y,s,m,o,n=Math.floor(TAU*r/(s*2.04)))=>ringOf(new T.SphereGeometry(s,18,14),m,n,(d,a)=>d.position.set(cos(a)*r,y,sin(a)*r),o)
const rope=(r,y,t,o)=>{const n=Math.floor(TAU*r/(t*.95));return ringOf(new T.SphereGeometry(t,12,10),gold({roughness:.24}),n,(d,a)=>{d.position.set(cos(a)*r,y,sin(a)*r);d.rotation.y=-a;d.rotateX(.75);d.scale.set(1,1.5,.62)},o)}
const cab=(c,r,y,s,n,o,tilt=0,off=0)=>{const g=new T.IcosahedronGeometry(s,1);ringOf(g,gem(c),n,(d,a)=>{a+=off;d.position.set(cos(a)*r,y,sin(a)*r);d.rotation.y=-a;d.rotateZ(tilt);d.scale.set(.55,1.2,.9)},o);ringOf(new T.TorusGeometry(s*1.06,s*.2,8,24),gold(),n,(d,a)=>{a+=off;d.position.set(cos(a)*r,y,sin(a)*r);d.rotation.y=-a;d.rotateZ(tilt);d.rotateY(PI/2);d.scale.set(.9,1.2,1)},o)}
const goldPetal=(()=>{const s=new T.PlaneGeometry(1,1,12,16),p=s.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5,w=.42*pow(sin(PI*min(1,v*.86+.1)),.8)*(1-pow(v,6)*.9);p.setXYZ(i,u*w*.62,v,.22*sin(v*2.1)-.12*u*u*(1-v*.4)+.1*v*v+.02*cos(u*9)*v)}s.computeVertexNormals();return s})()
const petals=(n,r,y,len,wid,lean,o,m=gold({side:2,roughness:.26}),off=0)=>ringOf(goldPetal,m,n,(d,a)=>{a+=off;d.position.set(cos(a)*r,y,sin(a)*r);d.rotation.order='YXZ';d.rotation.y=PI/2-a;d.rotation.x=lean;d.scale.set(wid,len,len)},o)

// Satin in deep folds, lit from the side
const satin=(color,sheen,w=5,h=10,seed=1)=>{const g=new T.PlaneGeometry(w,h,260,520),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=x*.92+y*.22+.5*sin(y*.55+seed)+.22*sin(y*1.3+x*.8+seed*2);p.setZ(i,.27*sin(d*2.6)+.13*sin(d*5.3+1.3*sin(y*.4))+.035*sin(d*11+y*.9)+.07*sin(y*.7+x*1.7))}g.computeVertexNormals();return mesh(g,new T.MeshPhysicalMaterial({color,roughness:.42,metalness:.12,sheen:1,sheenColor:new T.Color(sheen),sheenRoughness:.4,envMapIntensity:.5}))}


// A gold needle, point down, with thread through its eye
const needle=()=>{const o=new T.Group(),m=gold({roughness:.12});mesh(lathe([[.002,-2.9],[.05,-2.3],[.085,-1.2],[.1,.4],[.1,1.6],[.12,1.9]],48),m,o);const e=mesh(new T.TorusGeometry(.16,.055,16,50),m,o);e.scale.set(.75,1.9,1);e.position.y=2.2;return o}
const shoot=async({make,w,h,cam,look=[0,1,0],fov=24,n=72,shadow=true,q=.9,flat=false})=>{
  const S=new T.Scene();S.environment=env;S.environmentIntensity=.85;const obj=make();S.add(obj)
  const sun=new T.DirectionalLight('#fff0dc',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:20});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;S.add(sun,sun.target);sun.target.position.set(0,.8,0)
  if(shadow){const f=new T.Mesh(new T.PlaneGeometry(14,14).rotateX(-PI/2),new T.ShadowMaterial({color:'#3a0a14',opacity:.34}));f.receiveShadow=true;S.add(f)}
  const C=new T.PerspectiveCamera(fov,w/h,.1,90);C.position.set(...cam);C.lookAt(...look);R.setPixelRatio(1);R.setSize(w,h,false);const out=canvas(w,h,()=>{}),x=out.getContext('2d',{willReadFrequently:true}),acc=new Float32Array(w*h*4)
  for(let i=0;i<n;i++){const a=i*2.39996,r=sqrt((i+.5)/n);C.setViewOffset(w,h,((i*.7549)%1)-.5,((i*.5698)%1)-.5,w,h);sun.position.set((flat?-5:-1.7)+cos(a)*r*2.6,(flat?6:7)+sin(a*1.7)*.8,(flat?6:2.6)+sin(a)*r*2.6);R.setClearColor(0,0);R.render(S,C);x.clearRect(0,0,w,h);x.drawImage(R.domElement,0,0);const d=x.getImageData(0,0,w,h).data;for(let k=0;k<acc.length;k+=4){const al=d[k+3];acc[k]+=d[k]*al;acc[k+1]+=d[k+1]*al;acc[k+2]+=d[k+2]*al;acc[k+3]+=al}}
  const d=x.createImageData(w,h);for(let k=0;k<acc.length;k+=4){const a=acc[k+3]||1;d.data[k]=acc[k]/a;d.data[k+1]=acc[k+1]/a;d.data[k+2]=acc[k+2]/a;const u=(k/4%w)/w,v=1-abs(u-.5)*2;d.data[k+3]=acc[k+3]/n*(shadow?min(1,v*9):1)}x.putImageData(d,0,0);return out.toDataURL('image/webp',q)}
window.pictures={
  needle:o=>shoot({w:120,h:640,cam:[0,-.2,14],look:[0,-.2,0],fov:22.6,shadow:false,flat:true,...o,make:needle}),
  satin:({color,sheen,w=900,h=1800,seed,...o})=>shoot({w,h,cam:[0,0,14],look:[0,0,0],fov:w>h?17:33,shadow:false,flat:true,...o,q:.8,make:()=>satin(color,sheen,w>h?17:5,w>h?6:10,seed)}),
}
window.ready=true
