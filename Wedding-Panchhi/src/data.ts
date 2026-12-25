import { wedding as w } from './wedding.ts'

export const target = Date.parse(w.ceremony)
const localDate = (format: Intl.DateTimeFormatOptions) =>
  new Date(target).toLocaleDateString('en-GB', { ...format, timeZone: w.zone })
export const date = localDate({ day: 'numeric', month: 'long', year: 'numeric' })
export const weekday = localDate({ weekday: 'long' })
export const fullDate = weekday + ', ' + date
export const address = [w.address,w.city,w.state].filter(Boolean).join(', ')
export const mapLink = w.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(w.venue + ', ' + address)
export const displayTime = (time: string) => {
  const [h,m] = time.split(':')
  return (+h % 12 || 12) + ':' + m + (+h < 12 ? ' am' : ' pm')
}
export const dayLabel = (day: string, long = false) => new Date(day+'T12:00Z')
  .toLocaleDateString('en-GB', {timeZone:'UTC', day:'numeric', month:long?'long':'short',
    ...(long ? {year:'numeric'} : {weekday:'long'})})

export function calendar(iso: string, offset = 0) {
  const [year, month, day] = iso.slice(0,10).split('-').map(Number)
  const start = new Date(Date.UTC(year,month-1+offset,1))
  const count = new Date(Date.UTC(year,month+offset,0)).getUTCDate()
  const first = (start.getUTCDay()+6)%7
  const label = start.toLocaleString('en-GB', {month:'long', year:'numeric', timeZone:'UTC'})
  const cells = Array.from({length:first+count},(_,i)=>i<first ? 0 : i+1-first)
  return { label, cells, selected: offset ? 0 : day }
}
export function remaining(now: number) {
  const s = Math.ceil((target-now)/1000)
  return s <= 0 ? null : [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60]
}

