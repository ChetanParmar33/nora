import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendar, fullDate, remaining, target, mapLink } from '../src/data.ts'
import { wedding } from '../src/wedding.ts'

test('Monday-first, previous year, leap and six-row months',()=>{
  const jan=calendar(wedding.ceremony)
  assert.equal(fullDate,'Tuesday, 26 January 2027')
  assert.equal(jan.cells.indexOf(26)%7,1)
  assert.equal(jan.cells.length,35)
  assert.equal(calendar('2027-01-01',-1).label,'December 2026')
  assert.equal(calendar('2024-02-01').cells.at(-1),29)
  assert.equal(Math.ceil(calendar('2027-05-01').cells.length/7),6)
})
test('countdown uses ceremony instant and stops on time',()=>{
  assert.equal(new Date(target).toISOString(),'2027-01-26T12:30:00.000Z')
  assert.deepEqual(remaining(target-90061000),[1,1,1,1])
  assert.deepEqual(remaining(target-1),[0,0,0,1])
  assert.equal(remaining(target),null)
  assert.equal(remaining(target+123456789),null)
})
test('the two families share one wedding date, venue and event sequence',()=>{
  assert.equal(wedding.bride.first,'Neha')
  assert.equal(wedding.groom.first,'Chetan')
  assert.equal(calendar(wedding.ceremony).selected,26)
  assert.equal(wedding.events.find(e=>e.name==='Wedding').day,'2027-01-26')
  assert.deepEqual(wedding.events.map(e=>e.day.slice(0,7)),Array(6).fill('2027-01'))
  assert.equal(new URL(mapLink).searchParams.get('query'),'Umaid Bhawan Palace, Circuit House Road, Jodhpur, Rajasthan')
})
