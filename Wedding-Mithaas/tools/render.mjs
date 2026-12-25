// Photographs the models of tools/sweets.js into public/art: node tools/render.mjs [sweets,box,shop]   (needs ImageMagick)
import { mkdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const s=await createServer({configFile:false,root:'.',server:{port:4700+process.pid%200,host:'127.0.0.1'},logLevel:'error'});await s.listen()
const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=gl-egl']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)))
await p.goto(s.resolvedUrls.local[0]+'tools/render.html#'+'sweets');await p.waitForFunction('window.ready',null,{timeout:40000})
const take=async(file,what,o)=>{const t=Date.now(),d=await p.evaluate(([k,o])=>window.pictures[k](o),[what,o]);await mkdir(file.replace(/\/[^/]*$/,''),{recursive:true});await writeFile(file,Buffer.from(d.split(',')[1],'base64'));console.log(file,((Date.now()-t)/1000).toFixed(1)+'s')}
const T=process.env.TRY
if(process.argv[2]==='try')for(const [n,k,o] of JSON.parse(T))await take(`${process.env.O}/t-${n}.webp`,k,o)
const strip=(to,files)=>{execFileSync('convert',[...files,'+append','-quality','84',to]);files.forEach(f=>rmSync(f))}
const want=(process.argv[2]??'sweets,box,shop').split(',')
const all=async l=>{for(const [n,k,o={}] of l)await take(`public/art/${n}.webp`,k,o)}
if(want.includes('sweets')){for(const [k,c] of Object.entries({ladoo:'rose',katli:'cream',barfi:'rani',peda:'pista',modak:'rani',gulab:'gold',rasgulla:'pista',ghevar:'rose',jalebi:'cream'}))await take(`public/art/top-${k}.webp`,'sweet',{k,c,w:300,h:300})
  await all([['rings','katli','rani'],['haldi','ladoo','rose'],['mayra','ghevar','gold'],['sangeet','jalebi','pista'],['fire','barfi','rose'],['reception','gulab','gold']].map(([n,k,c])=>['serve-'+n,'serve',{k,c}]));await take('public/art/cloche.webp','cloche',{})
  const f=[];for(const [i,k] of ['#f29bb0','jasmine','foil','pista','boondi','#f3a11e'].entries()){const x=`/tmp/mithaas-${i}.webp`;await take(x,'bit',{k,q:.95});f.push(x)}execFileSync('montage',[...f,'-background','none','-tile','3x2','-geometry','128x128+0+0','-quality','90','public/art/fall.webp']);f.forEach(x=>rmSync(x))}
if(want.includes('box'))await all([['thali','thali'],['petal-out','petal',{side:'out'}],['petal-in','petal',{side:'in'}],['seal','seal'],['foil','foil',{q:.8}]])
if(want.includes('shop'))await all([['stand','stand'],['beam','beam'],['pan','pan'],['dish','dish'],['ball','ball'],['kadhai','kadhai'],['ladle','ladle'],['wheel','wheel'],['cart','cart'],['awning','awning'],
  ['print-pista','print',{a:'#dfe8bf',b:'#cddba6',c:'#c0d193',d:'#b3c783'}],['print-rose','print',{a:'#fbdcd9',b:'#f7cac9',c:'#f2bcbd',d:'#ecacb0'}],['print-kesar','print',{a:'#f3a731',b:'#f0991f',c:'#eb8c12',d:'#e58207'}],['print-rani','print',{a:'#a51d4b',b:'#981843',c:'#8d143c',d:'#b9325f'}]])
if(want.includes('try'))for(const [n,k,o] of JSON.parse(process.env.TRY))await take(`${process.env.O}/t-${n}.webp`,k,o)
await b.close();await s.close()
