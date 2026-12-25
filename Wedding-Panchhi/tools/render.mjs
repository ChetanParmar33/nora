// Photographs the models of tools/birds.js into public/art: node tools/render.mjs [birds,tree,things]   (needs ImageMagick)
import { mkdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const s=await createServer({configFile:false,root:'.',server:{port:4700+process.pid%200,host:'127.0.0.1'},logLevel:'error'});await s.listen()
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)))
await p.goto(s.resolvedUrls.local[0]+'tools/render.html#'+'birds');await p.waitForFunction('window.ready',null,{timeout:40000})
const take=async(file,what,o)=>{const t=Date.now(),d=await p.evaluate(([k,o])=>window.pictures[k](o),[what,o]);await mkdir(file.replace(/\/[^/]*$/,''),{recursive:true});await writeFile(file,Buffer.from(d.split(',')[1],'base64'));console.log(file,((Date.now()-t)/1000).toFixed(1)+'s')}
const T=process.env.TRY
if(process.argv[2]==='try')for(const [n,k,o] of JSON.parse(T))await take(`${process.env.O}/t-${n}.webp`,k,o)
const strip=(to,files)=>{execFileSync('convert',[...files,'+append','-quality','84',to]);files.forEach(f=>rmSync(f))}
const want=(process.argv[2]??'birds,tree,things').split(',')
if(want.includes('birds'))for(const who of ['groom','bride']){const f=[]
  for(let i=0;i<8;i++){const t=i/8*Math.PI*2,n=`/tmp/panchhi-${who}-f${i}.webp`;await take(n,'bird',{who,pose:'fly',flap:.28+.82*Math.cos(t),w:420,h:420,q:.95});f.push(n)}strip(`public/art/${who}-fly.webp`,f)
  const g=[];for(const [i,o] of [[0,{k:0}],[1,{k:0,shut:true}],[2,{k:.3}],[3,{k:.6}],[4,{k:.85}],[5,{k:1,shut:true}]]){const n=`/tmp/panchhi-${who}-s${i}.webp`;await take(n,'bird',{who,...o,w:420,h:420,q:.95});g.push(n)}strip(`public/art/${who}-sit.webp`,g)}
if(want.includes('tree')){await take('public/art/bough.webp','bough',{s:5,bloom:0,q:.86});const at=await p.evaluate(()=>window.sites.map(([x,y,z,s])=>[(x-.124)*235+850,450-(y+.1)*235,s*235*2.1].map(Math.round)));await writeFile('src/sites.json',JSON.stringify(at))
  await take('public/art/bough-full.webp','bough',{s:5,bloom:1,q:.84});await take('public/art/spray.webp','spray',{q:.84});await take('public/art/swing.webp','swing',{q:.86})
  const f=[];for(const [n,k,o] of [['a','blossom',{c:'pink'}],['b','blossom',{c:'white'}],['c','blossom',{c:'coral',s:4}],['d','petal',{c:'pink'}],['e','petal',{c:'coral'}],['f','leaf',{}]]){const x=`/tmp/panchhi-${n}.webp`;await take(x,k,{...o,w:128,h:128,q:.95});f.push(x)}execFileSync('montage',[...f,'-background','none','-tile','3x2','-geometry','128x128+0+0','-quality','90','public/art/fall.webp']);f.forEach(x=>rmSync(x))}
if(want.includes('things')){await take('public/art/ring.webp','ring',{});await take('public/art/nest.webp','nest',{});for(const c of ['coral','teal','gold']){await take(`public/art/house-${c}.webp`,'house',{c});await take(`public/art/door-${c}.webp`,'door',{c})}
  const Q={rings:['#a83a5c','#ef8fa6','#ffe3dc','#b8325f','#fff3ea'],haldi:['#2f7a4a','#f2b134','#fff0c2','#e2701d','#fff3d8'],mayra:['#8f1420','#e2452f','#ffd08a','#0d6f7c','#fff0d8'],sangeet:['#3d2286','#8a64d6','#e3d6ff','#e0559a','#fff3ea'],fire:['#6d0a24','#c2243f','#ffcf7a','#e98a1c','#fff3d8'],reception:['#083f33','#12805f','#d8e6a6','#c2325a','#fff3ea']}
  for(const [n,a] of Object.entries(Q))await take(`public/art/quill-${n}.webp`,'quill',{a,q:.84})}
if(want.includes('try'))for(const [n,k,o] of JSON.parse(process.env.TRY))await take(`${process.env.O}/t-${n}.webp`,k,o)
await b.close();await s.close()
