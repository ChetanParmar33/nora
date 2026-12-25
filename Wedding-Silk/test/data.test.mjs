import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { calendar, displayTime, remaining, target } from '../src/data.ts'
import { wedding as w } from '../src/wedding.ts'
import { ink } from '../src/view.ts'
test('calendar is Monday-first and survives leap and six-row months',()=>{
  const jan=calendar(w.ceremony);assert.equal(jan.cells.indexOf(26)%7,1);assert.equal(jan.selected,26)
  assert.equal(calendar('2028-02-10T10:00:00+05:30').cells.at(-1),29);assert.equal(calendar('2027-08-01T10:00:00+05:30').cells.length,37)
})
test('countdown ends at the ceremony',()=>{assert.equal(target,Date.UTC(2027,0,26,12,30));assert.equal(remaining(target),null);assert.deepEqual(remaining(target-90061000),[1,1,1,1])})
test('the wedding event matches the ceremony, and times read well',()=>{
  const e=w.events.find(e=>e.name==='Wedding');assert.equal(e.day,w.ceremony.slice(0,10));assert.equal(e.time,w.ceremony.slice(11,16));assert.equal(e.venue,w.venue)
  assert.equal(displayTime('00:05'),'12:05 am');assert.equal(displayTime('18:00'),'6:00 pm')
})
test('every picture named in the content exists',()=>{for(const f of [w.bride.portrait,w.groom.portrait,...w.photos.map(p=>p.src),...w.events.map(e=>`art/${e.art}.webp`)])assert.ok(existsSync('public/'+f),f)})
test('lettering reads on every silk (WCAG large text, 3:1)',()=>{
  const lum=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b}
  for(const e of w.events){const [a,b]=[lum(e.silk),lum(ink(e.silk))].sort((x,y)=>y-x);assert.ok((a+.05)/(b+.05)>=3,e.name)}
})
