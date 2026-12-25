import { wedding as w } from './wedding.ts'
import { address, calendar, date, dayLabel, displayTime, fullDate, mapLink, weekday } from './data.ts'
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!))
const b=esc(w.bride.first),g=esc(w.groom.first)
const img=(name:string,cls='',alt='',extra='loading="lazy"')=>`<img class="${cls}" src="art/${name}.webp" alt="${alt}" draggable="false" ${extra}>`
const now='loading="eager"'
const month=calendar(w.ceremony),[d,m,y]=[w.ceremony.slice(8,10),w.ceremony.slice(5,7),w.ceremony.slice(0,4)]
// Dark or light lettering, whichever reads on that silk.
export const ink=(hex:string)=>{const [r,gg,bb]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*gg+.0722*bb>.3?'#4a0d25':'#fff6e4'}
const ganesh=(cls:string,alt='')=>img('ganesh',cls,alt,now)

// A string of flowers hanging from the top, with a jhumka at its end. x is across in %, len any CSS length.
const ladi=(x:number,len:string,i:number,top='0px',more='')=>`<i class="ladi${i%2?' white':''}" style="left:${x.toFixed(1)}%;--len:${len};--top:${top};${more}"></i>`
// How far below the top of an event panel its arch is, at x%.
const arch=(x:number)=>`calc(clamp(60px,24vw,240px)*${(1-Math.sqrt(Math.max(0,1-((x-50)/50)**2))).toFixed(3)} + 9px)`
const row=(n:number,f:(x:number,i:number)=>string)=>Array.from({length:n},(_,i)=>f((i+.5)/n*100,i)).join('')
const small=()=>innerWidth<700
const toran=()=>`<div class="toran" aria-hidden="true">${row(small()?9:21,(x,i)=>ladi(x,`${7+Math.abs(x-50)/50*15+(i%2)*3}svh`,i))}</div>`
const curtain=()=>{const n=small()?12:24;return `<div class="curtain" aria-hidden="true">${row(n,(x,i)=>ladi(x,`${106+i*5%9}svh`,i%3===1?1:0,'-4svh',`--side:${x<50?-1:1};--wait:${(Math.abs(x-50)*.36).toFixed(1)}`))}</div>`}
// Each celebration has its own air.
const dots=(n:number,c:string)=>Array.from({length:n},()=>`<b class="${c}" style="--x:${(Math.random()*92+4).toFixed(0)};--y:${(Math.random()*80+12).toFixed(0)};--d:${(Math.random()*3).toFixed(1)}s;--s:${(.5+Math.random()).toFixed(2)}"></b>`).join('')
const air:Record<string,()=>string>={
  rings:()=>dots(6,'glint'),
  haldi:()=>row(small()?8:16,(x,i)=>ladi(x,`${4+(i%2)*4+Math.abs(x-50)/50*4}svh`,0,arch(x))),
  mayra:()=>'',
  sangeet:()=>'<b class="beam"></b><b class="beam two"></b><b class="beam three"></b>'+row(small()?9:17,(x,i)=>`<b class="bulb" style="left:${x}%;top:${arch(x)};--drop:${10+(i%2)*22}px;--d:${(i*.27).toFixed(2)}s"></b>`),
  fire:()=>[5,14,86,95].map((x,i)=>ladi(x,`${i%3?20:34}svh`,i%3?1:0,arch(x))).join('')+dots(8,'ember'),
  reception:()=>dots(7,'bokeh')
}
export const opening=()=>`<div class="opening" role="dialog" aria-label="Open the wedding invitation">
  <div class="darshan"><div class="glow"></div><div class="rays"></div><div class="jharokha"></div>
    <div class="murti">${ganesh('','Ganesh Ji seated on a lotus')}</div><div class="water">${ganesh('')}</div><p lang="hi">${w.blessing}</p><div class="dim"></div></div>
  <canvas class="silk" aria-hidden="true"></canvas>
  <p class="hint" aria-hidden="true">Pull the silk</p>
  <button type="button" class="open sr">Open the invitation</button>
  <button type="button" class="skip">Skip</button>
</div>`

export const page=()=>`<main>
<section class="hero" id="hero" aria-label="${b} and ${g}">
  <div class="scene tall"><div class="lay back">${img('terrace','','The bride and groom on a terrace above Jodhpur, hand in hand')}</div></div>
  <div class="scene broad"><div class="lay sky"></div><div class="lay far">${img('palace','','')}</div><div class="lay pair">${img('couple','','The bride and groom in front of the palace, hand in hand')}</div></div>
  <div class="names"><p>We are getting married</p><h1><span>${b}</span><i>&amp;</i><span>${g}</span></h1><p>${esc(w.city)}, ${month.label}</p></div>
  <p class="down" aria-hidden="true">Scroll</p>
</section>
<section class="letter" id="invitation"><div class="card">
  ${img('spray','sp a')}${img('spray','sp b')}
  <svg class="sew" aria-hidden="true"><path/><path class="over"/><g class="needle"><path d="M0-1.6L-34-1.1Q-40 0-34 1.1L0 1.6L6 0Z"/><path class="eye" d="M-33 0H-26"/></g></svg>
  <div class="in">${ganesh('mini')}<p lang="hi">${w.blessing}</p><p>With the blessings of our elders, we invite you to the wedding of</p>
    <h2>${esc(w.bride.full)}</h2>${w.bride.parents?`<p>daughter of ${esc(w.bride.parents)}</p>`:''}<p class="and">and</p><h2>${esc(w.groom.full)}</h2>${w.groom.parents?`<p>son of ${esc(w.groom.parents)}</p>`:''}
    <p class="at"><b>${esc(w.venue)}</b><br>${esc(address)}</p></div>
</div></section>
<section class="date" id="date">${toran()}<h2>Save the date</h2>
  <p class="how">Rub the gold to find our day</p>
  <div class="coins" role="group" aria-label="${fullDate}">${[[d,'Day'],[m,'Month'],[y,'Year']].map(([v,l])=>`<div class="coin"><span aria-hidden="true">${v}</span><canvas aria-hidden="true"></canvas><small aria-hidden="true">${l}</small></div>`).join('')}</div>
  <button type="button" class="show">Show the date</button>
  <div class="found"><p class="full">${fullDate}</p><p>Baraat at ${displayTime(w.baraat)}, pheras at ${displayTime(w.ceremony.slice(11,16))}</p>
    <table><caption>${month.label}</caption><thead><tr>${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${Array.from({length:Math.ceil(month.cells.length/7)},(_,r)=>`<tr>${Array.from({length:7},(_,c)=>{const v=month.cells[r*7+c];return `<td${v===month.selected?' class="day"':''}>${v?`<span>${v}</span>${v===month.selected?'<svg viewBox="0 0 60 56" aria-hidden="true"><path d="M30 51C12 37 4 27 6 16 8 5 23 3 30 15 37 3 52 5 54 16 56 27 48 37 30 51Z"/></svg>':''}`:''}</td>`}).join('')}</tr>`).join('')}</tbody></table>
    <div class="clock" role="timer" aria-label="Time until the wedding">${['days','hours','minutes','seconds'].map(x=>`<div><b>00</b><span>${x}</span></div>`).join('')}</div><p class="over" hidden>We are married! Thank you for celebrating with us.</p></div>
</section>
<section class="vows" id="vows"><div class="stage"><div class="pic">${img('wedding','','The bride and groom exchange garlands under a carved arch')}</div><div class="gate"></div>${curtain()}<div class="say"><h2>Two garlands, one yes</h2></div></div></section>
<section class="events" id="events"><header><h2>The celebrations</h2><p>${dayLabel(w.events[0].day,true)} to ${dayLabel(w.events.at(-1)!.day,true)}</p></header>
  <ol style="--n:${w.events.length}">${w.events.map((e,i)=>`<li style="--silk:${e.silk};--ink:${ink(e.silk)};--i:${i}" data-art="${e.art}"><article><div class="air" aria-hidden="true">${air[e.art]?.()??''}</div><button type="button" class="pic" aria-label="${esc(e.tap)}"><span class="lit"></span>${img(e.art)}</button><div class="txt"><h3>${esc(e.name)}</h3><p><b>${dayLabel(e.day)}</b></p><p>${displayTime(e.time)}</p><p>${esc(e.venue)}</p><p class="tapme" aria-hidden="true">${esc(e.tap)}</p></div></article></li>`).join('')}</ol>
</section>
<section class="couple" id="couple"><h2>The two of us</h2><div class="two">${[w.bride,w.groom].map((p,i)=>`<article><div class="frame"><img src="${p.portrait}" alt="Portrait of ${esc(p.first)}" loading="lazy">${img('roses','r')}</div><div class="who"><h3>${esc(p.first)}</h3><p>${esc(p.line)}</p></div></article>`).join('')}</div><blockquote>${esc(w.note)}</blockquote></section>
<section class="gallery" id="gallery" role="group" aria-roledescription="carousel" aria-label="Our photographs"><h2>Our little moments</h2>
  <ul tabindex="0" aria-label="Photographs, scroll sideways">${w.photos.map(p=>`<li><figure><img src="${p.src}" alt="" loading="lazy" draggable="false"><figcaption>${esc(p.alt)}</figcaption></figure></li>`).join('')}</ul>
  <div class="turn"><button type="button" class="prev" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="next" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
  ${w.sampleArt?'<p class="note">Sample pictures. Your own photos go here.</p>':''}
</section>
<section class="venue" id="venue"><div class="lay sky"></div><div class="txt"><h2>${esc(w.venue)}</h2><p>${esc(address)}</p><a href="${esc(mapLink)}" target="_blank" rel="noopener noreferrer">Get directions</a></div><div class="lay far">${img('palace','','The palace and its rose garden')}</div></section>
<section class="family" id="family"><div class="group">${img('family','','The couple with both their parents')}</div><h2 lang="hi">दो परिवार, एक रिश्ता</h2><p>Come share a meal, dance with us and bless ${b} and ${g} as they begin.</p><p lang="hi">आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है।</p><p>With love from our families</p></section>
<footer class="finale" id="finale"><div class="bye"><h2>See you in ${esc(w.city)}</h2><p>${weekday}, ${date}</p><p class="tap">Tap the sky</p></div><div class="road">${img('baraat','','The baraat: lantern bearers, drummers and the groom on a white horse')}</div></footer>
</main>
<canvas class="petals" aria-hidden="true"></canvas>
<div class="tools"><button type="button" class="sound" aria-pressed="false" aria-label="Music"><svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="off" d="M3 3l18 18"/></svg></button><button type="button" class="again" aria-label="Replay the opening"><svg viewBox="0 0 24 24"><path d="M4 4v6h6M4.5 9A8 8 0 1 1 6 17"/></svg></button></div>`
