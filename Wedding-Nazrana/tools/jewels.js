// The jewellery of this design, modelled here and photographed by tools/render.mjs. Nothing in this file reaches a guest.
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

// Meenakari: gold wire drawn on enamel. One picture gives colour, metal, polish and relief.
const enamel=(ground,draw,reps,w=1024,h=1024,second='#f7e3cf',third='#1f7a5a')=>{
  const wire=canvas(w,h,(x)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.strokeStyle=x.fillStyle='#fff';x.lineCap=x.lineJoin='round';draw(x,w,h,'wire')})
  const col=canvas(w,h,(x)=>{x.fillStyle=ground;x.fillRect(0,0,w,h);x.lineCap=x.lineJoin='round';draw(x,w,h,'fill',second,third);x.globalCompositeOperation='source-over';const g=canvas(w,h,(y)=>{y.drawImage(wire,0,0);const d=y.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const a=d.data[i];d.data[i]=252;d.data[i+1]=196;d.data[i+2]=104;d.data[i+3]=a}y.putImageData(d,0,0)});x.drawImage(g,0,0)})
  const rough=canvas(w,h,(x)=>{x.drawImage(wire,0,0);const d=x.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const a=d.data[i]/255;d.data[i]=0;d.data[i+1]=(.16+a*.1)*255;d.data[i+2]=(.12+a*.88)*255}x.putImageData(d,0,0)})
  const bump=canvas(w,h,(x)=>{x.filter='blur(2.2px)';x.drawImage(wire,0,0)})
  const m=new T.MeshPhysicalMaterial({map:tex(col,1),metalnessMap:tex(rough),roughnessMap:tex(rough),bumpMap:tex(bump),bumpScale:6,metalness:1,roughness:1,clearcoat:.5,clearcoatRoughness:.1,envMapIntensity:1.15});for(const k of ['map','metalnessMap','bumpMap','roughnessMap'])m[k].repeat.set(reps,1);return m}
const petal=(x,cx,cy,len,wid,a,mode,fill)=>{x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(wid,-len*.25,wid*.9,-len*.75,0,-len);x.bezierCurveTo(-wid*.9,-len*.75,-wid,-len*.25,0,0);if(mode==='fill'){const g=x.createLinearGradient(0,0,0,-len);g.addColorStop(0,fill[0]);g.addColorStop(1,fill[1]);x.fillStyle=g;x.fill()}else{x.stroke();x.beginPath();x.moveTo(0,-len*.12);x.lineTo(0,-len*.55);x.stroke()}x.restore()}
const lotus=(x,cx,cy,s,mode)=>{const p=['#c22a5a','#ffe3dc'];for(const k of [-3,3,-2,2,-1,1,0])petal(x,cx,cy,s*(1-abs(k)*.09),s*.2,k*.42,mode,p);if(mode==='wire'){x.beginPath();x.arc(cx,cy,s*.07,0,TAU);x.fill()}}
const leaf=(x,cx,cy,s,a,mode)=>petal(x,cx,cy,s,s*.24,a,mode,['#0f4a38','#58b58c'])
// Body: a lotus under a cusped arch, vines between
const dots=(x,pts,r)=>{for(const [a,b] of pts){x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}}
const belly=(x,w,h,mode)=>{x.lineWidth=13
  const arch=()=>{x.beginPath();x.moveTo(w*.08,h);x.lineTo(w*.08,h*.55);x.bezierCurveTo(w*.08,h*.42,w*.2,h*.42,w*.22,h*.34);x.bezierCurveTo(w*.25,h*.24,w*.38,h*.26,w*.41,h*.18);x.quadraticCurveTo(w*.46,h*.12,w*.5,h*.06);x.quadraticCurveTo(w*.54,h*.12,w*.59,h*.18);x.bezierCurveTo(w*.62,h*.26,w*.75,h*.24,w*.78,h*.34);x.bezierCurveTo(w*.8,h*.42,w*.92,h*.42,w*.92,h*.55);x.lineTo(w*.92,h)}
  if(mode==='wire'){x.lineWidth=20;arch();x.stroke();x.lineWidth=7;x.save();x.translate(w*.035,h*.05);x.scale(.93,.95);arch();x.restore();x.stroke();x.lineWidth=12;dots(x,[[.5,.2],[.42,.27],[.58,.27],[.34,.35],[.66,.35]].map(([a,b])=>[a*w,b*h]),11);for(const y of [.03,.09])for(let i=0;i<14;i++)dots(x,[[w*(i+.5)/14,h*y]],8)}
  for(const s of [-1,1]){leaf(x,w*.5+s*w*.03,h*.86,h*.26,s*1.15,mode);leaf(x,w*.5+s*w*.02,h*.9,h*.2,s*1.75,mode);if(mode==='wire'){x.beginPath();x.moveTo(w*.5,h*.98);x.bezierCurveTo(w*(.5+s*.12),h*.98,w*(.5+s*.3),h*.92,w*(.5+s*.3),h*.72);x.bezierCurveTo(w*(.5+s*.3),h*.58,w*(.5+s*.18),h*.6,w*(.5+s*.2),h*.68);x.stroke()}}
  lotus(x,w*.5,h*.76,h*.42,mode)
  for(const cx of [0,w]){petal(x,cx,h*.36,h*.24,w*.05,0,mode,['#c22a5a','#ffe3dc']);for(const s of [-1,1])petal(x,cx,h*.36,h*.18,w*.04,s*.7,mode,['#c22a5a','#ffe3dc']);if(mode==='wire'){x.beginPath();x.moveTo(cx,h*.36);x.lineTo(cx,h);x.stroke();for(const y of [.5,.62,.74,.86]){x.beginPath();x.arc(cx,h*y,9,0,TAU);x.fill()}}}}
// Lid: long petals running up to the knob
const dome=(x,w,h,mode)=>{x.lineWidth=14;petal(x,w*.5,h*.98,h*.95,w*.42,0,mode,['#0000','#0000']);petal(x,w*.5,h*.93,h*.66,w*.25,0,mode,['#0f4a38','#3f9a76']);lotus(x,w*.5,h*.86,h*.3,mode);for(const cx of [0,w]){petal(x,cx,h*.98,h*.5,w*.16,0,mode,['#f9dcd0','#c22a5a']);petal(x,cx,h*.93,h*.3,w*.08,0,mode,['#f9dcd0','#fff'])}
  if(mode==='wire'){for(let i=0;i<9;i++){x.beginPath();x.arc(w*(i+.5)/9,h*.988,7,0,TAU);x.fill()}}}
const inside=(x,w,h,mode)=>{x.lineWidth=12;if(mode==='wire'){for(let i=0;i<8;i++)dots(x,[[w*(i+.5)/8,h*.42]],12);x.beginPath();x.moveTo(0,h*.37);x.lineTo(w,h*.37);x.stroke()}for(const i of [0,1])petal(x,w*(i+.5)/2,h*.99,h*.5,w*.2,0,mode,['#fff','#ffe9e2']);petal(x,w*0,h*.99,h*.34,w*.12,0,mode,['#c22a5a','#fff']);petal(x,w,h*.99,h*.34,w*.12,0,mode,['#c22a5a','#fff'])}

const lathe=(pts,seg=160)=>{const c=new T.SplineCurve(pts.map(p=>new T.Vector2(...p)));return new T.LatheGeometry(c.getPoints(90),seg)}
const hard=(pts,seg=160)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg)
const mesh=(g,m,o)=>{const k=new T.Mesh(g,m);k.castShadow=k.receiveShadow=true;o?.add(k);return k}
const ringOf=(g,m,n,place,o)=>{const k=new T.InstancedMesh(g,m,n),d=new T.Object3D();for(let i=0;i<n;i++){d.position.set(0,0,0);d.rotation.set(0,0,0);d.scale.set(1,1,1);place(d,i/n*TAU,i);d.updateMatrix();k.setMatrixAt(i,d.matrix)}k.castShadow=k.receiveShadow=true;o?.add(k);return k}
const beads=(r,y,s,m,o,n=Math.floor(TAU*r/(s*2.04)))=>ringOf(new T.SphereGeometry(s,18,14),m,n,(d,a)=>d.position.set(cos(a)*r,y,sin(a)*r),o)
const rope=(r,y,t,o)=>{const n=Math.floor(TAU*r/(t*.95));return ringOf(new T.SphereGeometry(t,12,10),gold({roughness:.24}),n,(d,a)=>{d.position.set(cos(a)*r,y,sin(a)*r);d.rotation.y=-a;d.rotateX(.75);d.scale.set(1,1.5,.62)},o)}
const cab=(c,r,y,s,n,o,tilt=0,off=0)=>{const g=new T.IcosahedronGeometry(s,1);ringOf(g,gem(c),n,(d,a)=>{a+=off;d.position.set(cos(a)*r,y,sin(a)*r);d.rotation.y=-a;d.rotateZ(tilt);d.scale.set(.55,1.2,.9)},o);ringOf(new T.TorusGeometry(s*1.06,s*.2,8,24),gold(),n,(d,a)=>{a+=off;d.position.set(cos(a)*r,y,sin(a)*r);d.rotation.y=-a;d.rotateZ(tilt);d.rotateY(PI/2);d.scale.set(.9,1.2,1)},o)}
const goldPetal=(()=>{const s=new T.PlaneGeometry(1,1,12,16),p=s.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5,w=.42*pow(sin(PI*min(1,v*.86+.1)),.8)*(1-pow(v,6)*.9);p.setXYZ(i,u*w*.62,v,.22*sin(v*2.1)-.12*u*u*(1-v*.4)+.1*v*v+.02*cos(u*9)*v)}s.computeVertexNormals();return s})()
const petals=(n,r,y,len,wid,lean,o,m=gold({side:2,roughness:.26}),off=0)=>ringOf(goldPetal,m,n,(d,a)=>{a+=off;d.position.set(cos(a)*r,y,sin(a)*r);d.rotation.order='YXZ';d.rotation.y=PI/2-a;d.rotation.x=lean;d.scale.set(wid,len,len)},o)

export const dibbi=(o={})=>{
  const {ground='#8d0b2f',velvet='#a30f3e',stone='#0c7a55',rings=true}=o,G=new T.Group(),base=new T.Group(),lid=new T.Group(),front=new T.Group();G.add(base)
  const bellyMat=enamel(ground,belly,8),domeMat=enamel(ground,dome,8),inMat=enamel('#fff4ea',inside,8)
  // foot and lotus stand
  mesh(lathe([[.02,0],[.7,0],[.74,.03],[.7,.08],[.5,.13],[.44,.2],[.52,.27]]),gold(),front);rope(.72,.045,.03,front);petals(18,.5,.2,.5,.56,1.12,front);petals(18,.5,.22,.46,.5,.82,front,undefined,PI/18);beads(.5,.215,.035,pearl,front)
  mesh(lathe([[.44,.24],[.72,.3],[.98,.5],[1.06,.74],[1.02,.95]]),bellyMat,front);rope(1.035,.97,.036,front);beads(1.075,1.04,.052,pearl,front);rope(1.045,1.105,.03,front);mesh(hard([[1.02,.93],[1.05,1.0],[1.04,1.12],[.96,1.13],[.95,1.02]]),gold(),front);base.add(front)
  mesh(lathe([[.95,1.1],[.93,.92],[.9,.8]]),gold({roughness:.3}),base)
  const v=new T.MeshPhysicalMaterial({color:velvet,roughness:1,sheen:.55,sheenColor:new T.Color(velvet).lerp(new T.Color('#fff'),.35),sheenRoughness:.5,envMapIntensity:.4,side:2})
  mesh(lathe([[.93,.86],[.86,.95],[.7,1.0],[.4,1.02],[0,1.025]]),v,base)
  if(rings)for(const [x,z,ry,rz] of [[-.27,.16,.42,.1],[.26,.02,-.32,-.1]]){const g=ring({small:true});g.scale.setScalar(.27);g.position.set(x,1.2,z);g.rotation.set(0,ry,rz);base.add(g)}
  // lid, hinged at the back
  const L=new T.Group();mesh(lathe([[0,.72],[.12,.715],[.42,.62],[.76,.42],[.97,.18],[1.03,.04]].reverse()),domeMat,L)
  mesh(lathe([[.98,.03],[.93,.16],[.72,.37],[.4,.55],[0,.64]]),inMat,L).material.side=2;mesh(hard([[.97,0],[1.05,0],[1.07,.05],[1.03,.09],[.97,.06]]),gold(),L);rope(1.055,.045,.034,L);beads(1.04,.115,.044,pearl,L)
  cab(stone,.9,.315,.062,8,L,.75,PI/8);petals(10,.05,.7,.27,.42,1.05,L);petals(8,.03,.72,.24,.36,.55,L,undefined,.3);mesh(new T.SphereGeometry(.1,32,24),pearl,L).position.y=.95;const k=mesh(new T.IcosahedronGeometry(.062,1),gem('#c40f3c'),L);k.position.y=1.085;k.scale.y=1.5;rope(.07,.86,.018,L)
  mesh(new T.CylinderGeometry(.05,.05,.34,20).rotateZ(PI/2),gold(),base).position.set(0,1.13,-1.06)
  L.position.set(0,0,1.06);lid.add(L);lid.position.set(0,1.13,-1.06);G.add(lid);G.userData={lid,front,base};return G}

// A ring seen from the front, big enough to travel through
export const ring=({small}={})=>{const G=new T.Group(),band=enamel('#e9a94c',(x,w,h,mode)=>{if(mode==='wire'){x.lineWidth=10;for(const s of [.12,.88]){x.beginPath();x.moveTo(0,h*s);x.lineTo(w,h*s);x.stroke()}x.lineWidth=12;x.beginPath();for(let i=0;i<=60;i++)x.lineTo(w*i/60,h*(.5+.2*sin(i/60*TAU)));x.stroke();for(const s of [.25,.75]){petal(x,w*s,h*(s<.5?.42:.8),h*.22,w*.1,0,mode);}}else{x.fillStyle='#b9762a';x.fillRect(0,0,w,h)}},small?10:22,512,512)
  const shape=[];for(let i=0;i<=40;i++){const a=i/40*TAU;shape.push(new T.Vector2(1.06+.085*Math.sign(cos(a))*pow(abs(cos(a)),.7),.17*Math.sign(sin(a))*pow(abs(sin(a)),.8)))}
  const b=mesh(new T.LatheGeometry(shape,small?64:260).rotateX(PI/2),gold({roughness:.16}),G)
  const dia=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:0,metalness:1,envMapIntensity:3.1,flatShading:true,iridescence:.55,iridescenceIOR:1.9,emissive:'#fff',emissiveIntensity:.16})
  const n=small?26:58;for(const z of small?[.1]:[.155]){ringOf(new T.OctahedronGeometry(.052,2),dia,n,(d,a)=>{d.position.set(cos(a)*1.075,sin(a)*1.075,z);d.scale.set(1,1,.55);d.rotation.set(.3*sin(a*9),.3*cos(a*7),a*5)},G);ringOf(new T.TorusGeometry(.052,.009,6,16),gold(),n,(d,a)=>d.position.set(cos(a)*1.075,sin(a)*1.075,z+.004),G)}
  if(!small){for(const r of [1.0,1.15])ringOf(new T.SphereGeometry(.013,10,8),gold(),240,(d,a)=>d.position.set(cos(a)*r,sin(a)*r,.12),G)}
  const head=new T.Group();head.position.y=1.24;const big=mesh(new T.IcosahedronGeometry(.19,1),gem('#c80f3e'),head);big.scale.set(1,1.12,.7);big.position.z=.06;ringOf(new T.OctahedronGeometry(.047,2),dia,16,(d,a)=>{d.position.set(cos(a)*.25,sin(a)*.275,.07);d.rotation.set(a*5,a*2,0)},head);mesh(new T.TorusGeometry(.215,.022,10,48),gold(),head).scale.y=1.1;ringOf(goldPetal,gold({side:2}),12,(d,a)=>{d.position.set(cos(a)*.24,sin(a)*.26,-.02);d.rotation.z=a-PI/2;d.scale.set(.2,.17,.1)},head);G.add(head);return G}

// A locket leaf: the frame a portrait sits in, or the enamel cover that swings away from it
export const leaf2=({cover}={})=>{const G=new T.Group(),t=(r,k,z=0)=>mesh(new T.TorusGeometry(r,k,20,200),gold(),G).position.z=z;t(1,.075);t(.9,.03,.04);t(1.12,.03,.01);const c=(r,k,m,z)=>ringOf(new T.SphereGeometry(k,18,14),m,Math.floor(TAU*r/(k*2.05)),(d,a)=>d.position.set(cos(a)*r,sin(a)*r,z),G);c(1.2,.05,pearl,.03);c(.945,.018,gold(),.07);c(1.28,.02,gold(),0)
  ringOf(goldPetal,gold({side:2}),36,(d,a)=>{d.position.set(cos(a)*1.24,sin(a)*1.24,-.05);d.rotation.z=a-PI/2;d.scale.set(.17,.15,.1)},G);ringOf(new T.IcosahedronGeometry(.055,1),gem('#c80f3e'),4,(d,a)=>d.position.set(cos(a+PI/4)*1.2,sin(a+PI/4)*1.2,.09),G);ringOf(new T.TorusGeometry(.066,.016,8,24),gold(),4,(d,a)=>d.position.set(cos(a+PI/4)*1.2,sin(a+PI/4)*1.2,.07),G)
  if(cover){const d=mesh(lathe([[0,.2],[.3,.19],[.6,.14],[.9,.03]].reverse()),enamel('#8d0b2f',dome,8),G);d.rotation.x=PI/2;petals(10,.02,0,.3,.42,1.15,(()=>{const g=new T.Group();g.rotation.x=PI/2;g.position.z=.18;G.add(g);return g})());mesh(new T.SphereGeometry(.09,24,18),pearl,G).position.z=.3}return G}
// A straight piece of bangle that repeats, for the date
const strip=(face)=>{const G=new T.Group(),W=4;const m=mesh(new T.PlaneGeometry(W,1.1),enamel(face,(x,w,h,mode)=>{x.lineWidth=5;for(let i=0;i<5;i++){const c=w*(i+.5)/4;for(const f of [0,1]){petal(x,c-w/8,f?h:0,h*.3,w*.035,f?0:PI,mode,['#f9dcd0','#ffffff']);for(const t of [-1,1])petal(x,c-w/8,f?h:0,h*.22,w*.026,(f?0:PI)+t*.7,mode,['#f9dcd0','#ffffff'])}}},1,2048,560),G);m.position.z=-.02;for(const s of [-1,1]){const c=mesh(new T.CylinderGeometry(.075,.075,W,24).rotateZ(PI/2),gold(),G);c.position.set(0,s*.62,0);const d=mesh(new T.CylinderGeometry(.03,.03,W,16).rotateZ(PI/2),gold(),G);d.position.set(0,s*.47,.02);const n=20,row=(k,y,mat,z)=>{const q=new T.InstancedMesh(new T.SphereGeometry(k,18,14),mat,n+2),o=new T.Object3D();for(let i=-1;i<=n;i++){o.position.set((i+.5)*W/n-W/2,y,z);o.updateMatrix();q.setMatrixAt(i+1,o.matrix)}q.castShadow=true;G.add(q)};row(.085,s*.76,pearl,.02);row(.03,s*.545,gold(),.05)}return G}
// A small gold lotus with a stone, used between sections
const bloom=()=>{const G=new T.Group();for(const [n,l,o,z] of [[9,.95,0,0],[8,.72,.5,.05]])for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.3,m=mesh(goldPetal,z?new T.MeshPhysicalMaterial({color:'#c2184f',roughness:.2,metalness:.35,clearcoat:1,side:2,envMapIntensity:1.2}):gold({side:2}),G);m.rotation.z=-a;m.scale.set(l*.5,l,l*.3);m.position.z=z}const g=mesh(new T.SphereGeometry(.13,24,18),pearl,G);g.position.set(0,.02,.25);for(const s of [-1,1])for(let i=0;i<9;i++){const b=mesh(new T.SphereGeometry(.055-.0045*i,14,10),i%3?gold():pearl,G);b.position.set(s*(.32+i*.13),-.04-.05*sin(i*.7),.1)}return G}
// The gold frame of the letter; it is cut in nine so any height fits
const frame=()=>{const G=new T.Group(),A=1.5;for(const [k,t,m] of [[A,.05,gold()],[A-.13,.02,gold()]])for(let i=0;i<4;i++){const b=mesh(new T.CylinderGeometry(t,t,2*k-.62,20).rotateZ(PI/2),m,G),a=i*PI/2;b.rotation.z=a;b.position.set(-sin(a)*k,cos(a)*k,0)}
  for(let i=0;i<4;i++){const a=i*PI/2;const n=24;for(let j=0;j<n;j++){const u=(j+.5)/n*(2*A-.62)-(A-.31),b=mesh(new T.SphereGeometry(.036,16,12),pearl,G);b.position.set(cos(a)*u-sin(a)*(A-.07),sin(a)*u+cos(a)*(A-.07),.03)}
    const c=new T.Group();c.position.set(cos(a+PI/4)*(A-.1)*1.414,sin(a+PI/4)*(A-.1)*1.414,0);c.rotation.z=a+PI/4+PI/2;for(const [q,l,mt,z] of [[7,.52,0,0],[6,.38,1,.05]])for(let j=0;j<q;j++){const m=mesh(goldPetal,mt?new T.MeshPhysicalMaterial({color:'#c2184f',roughness:.2,metalness:.35,clearcoat:1,side:2}):gold({side:2}),c);m.rotation.z=-(j-(q-1)/2)*.42;m.scale.set(l*.55,l,l*.3);m.position.z=z}const g=mesh(new T.SphereGeometry(.085,20,16),pearl,c);g.position.z=.18;G.add(c)}return G}
// Satin in deep folds, lit from the side
const satin=(color,sheen,w=5,h=10,seed=1)=>{const g=new T.PlaneGeometry(w,h,260,520),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=x*.92+y*.22+.5*sin(y*.55+seed)+.22*sin(y*1.3+x*.8+seed*2);p.setZ(i,.27*sin(d*2.6)+.13*sin(d*5.3+1.3*sin(y*.4))+.035*sin(d*11+y*.9)+.07*sin(y*.7+x*1.7))}g.computeVertexNormals();return mesh(g,new T.MeshPhysicalMaterial({color,roughness:.42,metalness:.12,sheen:1,sheenColor:new T.Color(sheen),sheenRoughness:.4,envMapIntensity:.5}))}

// Photographs: many exposures with the lamp moved a little each time, which gives soft shadows and clean edges.
const shoot=async({make,w,h,cam,look=[0,1,0],fov=24,n=72,shadow=true,q=.9,flat=false})=>{
  const S=new T.Scene();S.environment=env;S.environmentIntensity=.85;const obj=make();S.add(obj)
  const sun=new T.DirectionalLight('#fff0dc',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:20});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;S.add(sun,sun.target);sun.target.position.set(0,.8,0)
  if(shadow){const f=new T.Mesh(new T.PlaneGeometry(14,14).rotateX(-PI/2),new T.ShadowMaterial({color:'#3a0a14',opacity:.34}));f.receiveShadow=true;S.add(f)}
  const C=new T.PerspectiveCamera(fov,w/h,.1,90);C.position.set(...cam);C.lookAt(...look);R.setPixelRatio(1);R.setSize(w,h,false);const out=canvas(w,h,()=>{}),x=out.getContext('2d',{willReadFrequently:true}),acc=new Float32Array(w*h*4)
  for(let i=0;i<n;i++){const a=i*2.39996,r=sqrt((i+.5)/n);C.setViewOffset(w,h,((i*.7549)%1)-.5,((i*.5698)%1)-.5,w,h);sun.position.set((flat?-5:-1.7)+cos(a)*r*2.6,(flat?6:7)+sin(a*1.7)*.8,(flat?6:2.6)+sin(a)*r*2.6);R.setClearColor(0,0);R.render(S,C);x.clearRect(0,0,w,h);x.drawImage(R.domElement,0,0);const d=x.getImageData(0,0,w,h).data;for(let k=0;k<acc.length;k+=4){const al=d[k+3];acc[k]+=d[k]*al;acc[k+1]+=d[k+1]*al;acc[k+2]+=d[k+2]*al;acc[k+3]+=al}}
  const d=x.createImageData(w,h);for(let k=0;k<acc.length;k+=4){const a=acc[k+3]||1;d.data[k]=acc[k]/a;d.data[k+1]=acc[k+1]/a;d.data[k+2]=acc[k+2]/a;const u=(k/4%w)/w,v=1-abs(u-.5)*2;d.data[k+3]=acc[k+3]/n*(shadow?min(1,v*9):1)}x.putImageData(d,0,0);return out.toDataURL('image/webp',q)}
const V={w:900,h:1230,cam:[0,4.1,8.2],look:[0,1.56,0],fov:27.2},front={shadow:false,flat:true}
const tall=(o)=>({...V,...o})
window.pictures={
  box:({open=0,ground,velvet,stone,rings,part,...o})=>shoot({...tall(o),shadow:part!=='front',make:()=>{const g=dibbi({ground,velvet,stone,rings});g.userData.lid.rotation.x=-open*2.02;if(part==='front'){const f=g.userData.front;R.localClippingEnabled=true;const P=[new T.Plane(new T.Vector3(0,0,1),0)];f.traverse(m=>{if(m.material){m.material=m.material.clone();m.material.clippingPlanes=P}});const o=new T.Group();o.add(f);return o}return g}}),
  ring:({w=1100,...o}={})=>shoot({w,h:w,cam:[0,.2,9],look:[0,.17,0],fov:19.6,...front,...o,make:()=>ring()}),
  locket:({cover,w=640,...o}={})=>shoot({w,h:w,cam:[0,0,9],look:[0,0,0],fov:17.8,...front,...o,make:()=>leaf2({cover})}),
  strip:({face,...o})=>shoot({w:800,h:380,cam:[0,0,60],look:[0,0,0],fov:1.8145,...front,...o,make:()=>strip(face)}),
  bloom:(o)=>shoot({w:440,h:200,cam:[0,.34,12],look:[0,.34,0],fov:6.4,...front,...o,make:bloom}),
  frame:(o)=>shoot({w:960,h:960,cam:[0,0,14],look:[0,0,0],fov:14.4,...front,...o,make:frame}),
  satin:({color,sheen,w=900,h=1800,seed,...o})=>shoot({w,h,cam:[0,0,14],look:[0,0,0],fov:w>h?17:33,...front,...o,q:.8,make:()=>satin(color,sheen,w>h?17:5,w>h?6:10,seed)}),
}
window.ready=true
