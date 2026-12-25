import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { demo, designs, order, reviews } from '../src/shop.ts'
import { pages } from '../src/pages.ts'
test('demo and order links',()=>{const u=new URL(demo('jheel'),'https://x.test/');assert.equal(u.pathname,'/jheel/');assert.equal(u.hash,'#names=Anaya~Vihaan');const t=new URL(order('Resham'));assert.equal(t.pathname,'/919099298708');assert.equal(t.searchParams.get('text'),'Hello! We would like the Resham invitation. Please tell us the next step.')})
test('visitors are never asked to fill anything in',()=>{for(const [n,h] of Object.entries(pages))assert.ok(!/<form|<input(?![^>]*type="search")/.test(h),n)})
test('every design has its film, screens and page',()=>{for(const d of designs){for(const f of [`film/${d.id}.mp4`,`film/${d.id}.jpg`,...['open','names','date','functions','photos','place','family'].map(n=>`shots/${d.id}-${n}.webp`)])assert.ok(existsSync('public/'+f),f);assert.ok(pages[`design-${d.id}.html`])}})
test('links and pictures between pages exist',()=>{for(const [n,html] of Object.entries(pages)){assert.ok(!/undefined|\[object/.test(html),n)
  for(const [,h] of html.matchAll(/ href="([\w-]+\.html)(?:#(\w+))?"/g))assert.ok(pages[h],n+' -> '+h)
  for(const [,h,id] of html.matchAll(/ href="([\w-]+\.html)#(\w+)"/g))assert.ok(pages[h].includes(`id="${id}"`),`${n} -> ${h}#${id}`)
  for(const [,f] of html.matchAll(/ (?:src|poster)="((?:shots|film|art)\/[^"]+)"/g))assert.ok(existsSync('public/'+f),f)}})
test('no review section until there are real ones',()=>assert.equal(pages['index.html'].includes('class="reviews'),reviews.length>0))
