// Photographs the cloth of tools/cloth.js into public/art: node tools/render.mjs 
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const s=await createServer({configFile:false,root:'.',server:{port:4700+process.pid%200,host:'127.0.0.1'},logLevel:'error'});await s.listen()
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)))
await p.goto(s.resolvedUrls.local[0]+'tools/render.html#'+(process.argv[2]==='stitch'?'stitch':'cloth'));await p.waitForFunction('window.ready',null,{timeout:40000})
const take=async(file,what,o)=>{const t=Date.now(),d=await p.evaluate(([k,o])=>window.pictures[k](o),[what,o]);await mkdir(file.replace(/\/[^/]*$/,''),{recursive:true});await writeFile(file,Buffer.from(d.split(',')[1],'base64'));console.log(file,((Date.now()-t)/1000).toFixed(1)+'s')}
// node tools/render.mjs stitch [names]   node tools/render.mjs cloth
if(process.argv[2]==='stitch')for(const k of (process.argv[3]??'corner,garden,ring,sprig,fall,m1,m2,fruit,flesh,bloom,petal,border,oval,arch,rope,pair').split(','))await take(`public/art/${k}.webp`,k,{})
else{await take('public/art/needle.webp','needle',{})
  await take('public/art/silk.webp','satin',{color:'#ead4a6',sheen:'#fff3d8',seed:2});await take('public/art/silk-wide.webp','satin',{color:'#ead4a6',sheen:'#fff3d8',seed:2,w:1800,h:1000})
  await take('public/art/green.webp','satin',{color:'#06382b',sheen:'#2f8a68',seed:5});await take('public/art/green-wide.webp','satin',{color:'#06382b',sheen:'#2f8a68',seed:5,w:1800,h:1000})
  await take('public/art/red.webp','satin',{color:'#7d0a18',sheen:'#d2404a',seed:3});await take('public/art/red-wide.webp','satin',{color:'#7d0a18',sheen:'#d2404a',seed:3,w:1800,h:1000})}
await b.close();await s.close()
