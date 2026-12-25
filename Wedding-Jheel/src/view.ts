import { wedding as w } from './wedding.ts'
import { address, calendar, date, dayLabel, displayTime, fullDate, mapLink, weekday } from './data.ts'
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!))
const b=esc(w.bride.first),g=esc(w.groom.first)
const img=(name:string,cls='',alt='',extra='loading="lazy"')=>`<img class="${cls}" src="art/${name}.webp" alt="${alt}" draggable="false" ${extra}>`
// A brass lamp on a lotus, dark until it is lit.
export const diya=(cls='',style='')=>`<span class="diya ${cls}" style="${style}"><b class="halo"></b><img src="art/diya.webp" alt="" draggable="false"><b class="flame"></b></span>`
// Lamps on the water: across %, down % of the lake, size.
export const lamps:[number,number,number][]=[[12,20,.34],[31,11,.24],[66,14,.27],[88,27,.4],[20,46,.6],[79,55,.72],[47,30,.42],[95,72,.9]]
const letters=(s:string)=>[...s].map((c,i)=>`<span style="--i:${i}">${c===' '?'&nbsp;':c}</span>`).join('')
const name=(s:string)=>/^[\p{Script=Latin} .'-]+$/u.test(s)?`<span class="sr">${s}</span><span class="word" aria-hidden="true">${letters(s)}</span>`:`<span class="word whole">${s}</span>`
const orn=`<img class="orn" src="art/lotus.webp" alt="" width="250" height="176">`
const lamp=(cls:string)=>`<span class="hang ${cls}" aria-hidden="true"><i></i><img src="art/lantern.webp" alt=""></span>`
const foil='M200 5Q176 30 143 31Q100 32 94 66Q52 62 44 104Q8 110 8 156V592H392V156Q392 110 356 104Q348 62 306 66Q300 32 257 31Q224 30 200 5Z'
const flies=Array.from({length:12},(_,i)=>{const n=(k:number)=>Math.abs(Math.sin(i*41.3+k)*913.7)%1;return `<i class="fly" style="left:${(n(1)*100).toFixed(1)}%;top:${(20+n(2)*75).toFixed(1)}%;--x:${((n(3)-.5)*160).toFixed(0)}px;--y:${(-40-n(4)*150).toFixed(0)}px;--t:${(6+n(5)*7).toFixed(1)}s;--d:-${(n(6)*12).toFixed(1)}s"></i>`}).join('')

export const world=()=>`<div class="world" aria-hidden="true"><img class="clouds" src="art/clouds-night.webp" alt=""><div class="tint"></div><canvas class="stars"></canvas>
  <div class="land"><div class="orb"><img src="art/moon.webp" alt=""></div>${img('far','far','',`loading="eager"`)}<canvas class="lake"></canvas>${lamps.map(([x,y,s],i)=>diya('float',`left:${x}%;--y:${y};--s:${s};--i:${i}`)).join('')}</div>${flies}</div>`

export const opening=()=>`<div class="opening" role="dialog" aria-label="Open the wedding invitation">
  <div class="bless">${img('ganesh','','Ganesh Ji seated on a lotus','loading="eager"')}<p lang="hi">${w.blessing}</p></div>
  <div class="drape"></div><div class="drape right"></div>
  <div class="dark"></div><div class="warm"></div>
  <div class="title"><p lang="hi">शुभ विवाह</p><h2>${b}<i>&amp;</i>${g}</h2></div>
  <div class="gate"></div>${lamp('l')}${lamp('r')}
  <button type="button" class="light" aria-label="Light the diya to open the invitation">${diya('big')}<span class="hint">Touch to light the diya</span></button>
  <button type="button" class="skip">Skip</button></div>`

const month=calendar(w.ceremony)
export const page=()=>`<main>
<section class="hero">${lamp('l')}${lamp('r')}<div class="names"><p>We are getting married</p><h1>${name(b)}<i>&amp;</i>${name(g)}</h1><p>${date} <br>${esc(w.city)}</p></div>
  ${img('pavilion','pav left','','loading="eager"')}${img('pavilion','pav right','','loading="eager"')}<div class="rail"></div>${img('couple-night','pair','The bride and groom by the lake, hand in hand','loading="eager"')}</section>
<section class="letter"><div class="card">${lamp('l')}${lamp('r')}<svg viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gold" x2="1" y2="1"><stop stop-color="#8a5519"/><stop offset=".25" stop-color="#ffe9ab"/><stop offset=".5" stop-color="#b9792b"/><stop offset=".75" stop-color="#fff1c2"/><stop offset="1" stop-color="#8a5519"/></linearGradient></defs><path d="${foil}"/><path d="${foil}" transform="translate(12 13) scale(.94 .955)"/></svg>
  <div class="words">${img('ganesh','mini','')}<p lang="hi">${w.blessing}</p><p>With the blessings of our elders, we invite you to the wedding of</p><h2>${esc(w.bride.full)}</h2>${w.bride.parents?`<p>daughter of ${esc(w.bride.parents)}</p>`:''}<p>and</p><h2>${esc(w.groom.full)}</h2>${w.groom.parents?`<p>son of ${esc(w.groom.parents)}</p>`:''}${orn}<p class="at"><b>${esc(w.venue)}</b><br>${esc(address)}</p></div><div class="trim"></div></div></section>
<section class="date"><h2>Three lamps hide a day</h2><p class="how">Touch each one to light it</p>
  <div class="wicks" role="group" aria-label="${fullDate}">${[[w.ceremony.slice(8,10),'Day'],[w.ceremony.slice(5,7),'Month'],[w.ceremony.slice(0,4),'Year']].map(([v,l])=>`<button type="button" class="wick" aria-label="Light the lamp for the ${l.toLowerCase()}"><strong aria-hidden="true">${v}</strong>${diya()}<small>${l}</small></button>`).join('')}</div>
  <div class="found"><div class="month"><img src="art/moon.webp" alt=""><div><h3>${month.label}</h3><ol aria-label="${fullDate}">${['M','T','W','T','F','S','S'].map(d=>`<li><b>${d}</b></li>`).join('')}${month.cells.map(d=>`<li class="${d===month.selected?'day':''}">${d||''}</li>`).join('')}</ol></div></div>
  <p class="full">${fullDate}</p><p>Baraat at ${displayTime(w.baraat)}, pheras at ${displayTime(w.ceremony.slice(11,16))}</p><div class="clock" role="timer" aria-label="Time until the wedding">${['days','hours','minutes','seconds'].map(x=>`<div><b>00</b><span>${x}</span></div>`).join('')}</div><p class="over" hidden>We are married! Thank you for celebrating with us.</p></div></section>
<section class="moonrise"><div class="stage"><div class="ring"></div><div class="disc">${img('wedding','','The bride and groom exchange garlands under a carved arch')}<b class="face"></b></div><div class="say"><h2>Under one moon, <br>two garlands</h2></div></div></section>
<section class="events"><header>${orn}<h2>The palace wakes, window by window</h2><p>${dayLabel(w.events[0].day,true)} to ${dayLabel(w.events.at(-1)!.day,true)}</p></header>
  <ol>${w.events.map(e=>`<li style="--glow:${e.glow};--cloth:${e.cloth}"><button type="button" class="window" aria-label="Brighten the ${esc(e.name)} window"><span class="room"><span class="shine"></span>${img(e.art,'art')}</span><span class="cloth"></span><span class="cloth right"></span><span class="strings">${[0,1,2,3,4,5,6].map(i=>`<i style="--i:${Math.abs(i-3)}"></i>`).join('')}</span><span class="gate"></span>${diya('sill a')}${diya('sill b')}</button>
   <div class="plate"><h3>${esc(e.name)}</h3><p>${dayLabel(e.day)}, ${displayTime(e.time)}</p><p>${esc(e.venue)}</p></div></li>`).join('')}</ol></section>
<section class="couple"><h2>And then, us</h2><div class="pairs">${[w.bride,w.groom].map(p=>`<div class="person"><div class="locket"><img class="face-photo" src="${p.portrait}" alt="Portrait of ${esc(p.first)}" loading="lazy">${img('pearls','pearl','')}${orn}</div><h3>${esc(p.first)}</h3><p>${esc(p.line)}</p></div>`).join('')}</div><blockquote>${esc(w.note)}</blockquote></section>
<section class="gallery" role="group" aria-roledescription="carousel" aria-label="Our photographs"><h2>Little lights we kept</h2>
  <ul tabindex="0" aria-label="Photographs, scroll sideways">${w.photos.map((p,i)=>`<li style="--tip:${i%2?1.6:-1.8}deg"><figure><img src="${p.src}" alt="" loading="lazy" draggable="false"><figcaption>${esc(p.alt)}</figcaption></figure></li>`).join('')}</ul>${w.sampleArt?'<p class="note">Sample pictures. Your own photos go here.</p>':''}</section>
<section class="venue"><div class="gate"></div><div class="txt"><h2>${esc(w.venue)}</h2><p>${esc(address)}</p><a href="${esc(mapLink)}" target="_blank" rel="noopener noreferrer">Get directions</a></div><div class="rail"></div></section>
<section class="family"><div class="trim"></div><h2 lang="hi">दो परिवार, एक रिश्ता</h2><div class="group">${img('family','','The couple with both their parents')}</div><p>Come share a meal, dance with us and bless ${b} and ${g} as they begin.</p><p lang="hi">आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है।</p></section>
<footer class="finale"><div class="sky" aria-hidden="true"></div><div class="bye"><h2>See you in ${esc(w.city)}</h2><p>${weekday}, ${date}</p><p class="tap">Touch the sky to send up a lantern</p></div><div class="rail"></div><div class="march" aria-hidden="true">${img('baraat-night','','')}</div></footer>
</main><canvas class="petals" aria-hidden="true"></canvas>
<div class="tools"><button type="button" class="sound" aria-pressed="false" aria-label="Music"><svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="off" d="M3 3l18 18"/></svg></button><button type="button" class="again" aria-label="Replay the opening"><svg viewBox="0 0 24 24"><path d="M4 4v6h6M4.5 9A8 8 0 1 1 6 17"/></svg></button></div>`
