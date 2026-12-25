// Photographs the jewellery of tools/jewels.js into public/art: node tools/render.mjs [box|events|parts]
import { mkdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const s=await createServer({configFile:false,root:'.',server:{port:4700+process.pid%200,host:'127.0.0.1'},logLevel:'error'});await s.listen()
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)))
await p.goto(s.resolvedUrls.local[0]+'tools/render.html');await p.waitForFunction('window.ready',null,{timeout:40000})
const take=async(file,what,o)=>{const t=Date.now(),d=await p.evaluate(([k,o])=>window.pictures[k](o),[what,o]);await mkdir(file.replace(/\/[^/]*$/,''),{recursive:true});await writeFile(file,Buffer.from(d.split(',')[1],'base64'));console.log(file,((Date.now()-t)/1000).toFixed(1)+'s')}
const want=process.argv[2],A='public/art/'
// The lid eases, so more frames where it moves slowly.
const ease=t=>t<.5?2*t*t:1-2*(1-t)**2
if(!want||want==='box'){for(let i=0;i<22;i++)await take(`${A}box/${i}.webp`,'box',{open:ease(i/21),w:640,h:875,q:.84})}
if(!want||want==='events'){
  const boxes={rings:['#c2255c','#7a0f35','#f4e4d4'],haldi:['#e08a0a','#a3500a','#8d0b2f'],mayra:['#b01c1c','#7a0f1c','#f2b134'],sangeet:['#4a2596','#2f1766','#e2447c'],fire:['#8d0b2f','#6d0824','#0c7a55'],reception:['#0a6a52','#06412f','#c40f3c']}
  for(const [name,[ground,velvet,stone]] of Object.entries(boxes)){const o={ground,velvet,stone,rings:false,w:400,h:547,n:44};const dir=`.qa/${name}/`;for(let i=0;i<7;i++)await take(`${dir}${i}.webp`,'box',{...o,open:ease(i/6),q:1});await take(`${A}${name}-front.webp`,'box',{...o,part:'front'})
    execFileSync('montage',[...Array.from({length:7},(_,i)=>`${dir}${i}.webp`),'-tile','7x1','-geometry','400x547+0+0','-background','none','-quality','82',`${A}${name}-box.webp`])}}
if(!want||want==='parts'){await take(A+'ring.webp','ring');await take(A+'locket.webp','locket');await take(A+'cover.webp','locket',{cover:true});for(const [k,face] of Object.entries({ruby:'#8d0b2f',leaf:'#0a5a45',rose:'#c2255c'}))await take(`${A}strip-${k}.webp`,'strip',{face});await take(A+'bloom.webp','bloom');await take(A+'frame.webp','frame')
  await take(A+'satin.webp','satin',{color:'#f0a18f',sheen:'#ffe3d6',seed:1});await take(A+'satin-wide.webp','satin',{color:'#f0a18f',sheen:'#ffe3d6',seed:1,w:1800,h:1000});await take(A+'ruby.webp','satin',{color:'#5c0520',sheen:'#b8204c',seed:4});await take(A+'ruby-wide.webp','satin',{color:'#5c0520',sheen:'#b8204c',seed:4,w:1800,h:1000})}
await b.close();await s.close()
