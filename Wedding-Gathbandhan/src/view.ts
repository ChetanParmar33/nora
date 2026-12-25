import { wedding as w } from './wedding.ts'
import { address, calendar, date, dayLabel, displayTime, fullDate, mapLink, weekday } from './data.ts'
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!))
const b=esc(w.bride.first),g=esc(w.groom.first)
const img=(name:string,cls='',alt='',extra='loading="lazy"')=>`<img class="${cls}" src="art/${name}.webp" alt="${alt}" draggable="false" ${extra}>`
const cloth=(name:string)=>`<picture><source media="(min-aspect-ratio:1/1)" srcset="art/${name}-wide.webp"><img src="art/${name}.webp" alt="" draggable="false"></picture>`
const letters=(s:string)=>[...s].map((c,i)=>`<span style="--i:${i}">${c===' '?'&nbsp;':c}</span>`).join('')
// Hindi letters join, so only Latin names are split into letters.
const name=(s:string)=>/^[\p{Script=Latin} .'-]+$/u.test(s)?`<span class="sr">${s}</span><span class="word" aria-hidden="true">${letters(s)}</span>`:`<span class="word whole">${s}</span>`
const sprig=img('sprig','sprig','')
const corners=(lazy=true)=>['l','r'].map(c=>img('corner','corner '+c,'',lazy?undefined:'')).join('')
const garden=(lazy=true)=>`<div class="garden">${img('garden','','',lazy?undefined:'')}${['l','r'].map(c=>`<span class="bird ${c}">${img('bird','','',lazy?undefined:'')}</span>`).join('')}</div>`
// The medallion: three layers of embroidery that turn against each other
const medal=(cls='',eager=false)=>`<span class="medal ${cls}" aria-hidden="true">${['m1','m2','bloom'].map(m=>img(m,m,'',eager?'':undefined)).join('')}</span>`
const border='<div class="border"></div>'

// Two halves of one embroidered cloth, half a flower and one name on each.
const face=`<div class="sheet">${cloth('silk')}${corners(false)}${garden(false)}${medal('',true)}<div class="title"><p lang="hi">शुभ विवाह</p><h2><span>${b}</span><i>&amp;</i><span>${g}</span></h2></div></div>`
export const opening=()=>`<div class="opening" role="dialog" aria-label="Open the wedding invitation">
  <div class="under">${cloth('red')}</div><div class="side l">${face}</div><div class="side r" aria-hidden="true">${face}</div><svg class="lace" aria-hidden="true"><path class="dark"/><path class="thread"/><path class="twist"/></svg>
  <button type="button" class="needle" aria-label="Pull the needle to join the two halves and open the invitation">${img('needle','','','')}</button>
  <p class="hint"><span class="stitches" role="progressbar" aria-label="Loading"><i></i></span><span class="say"><em>Pull the needle down</em></span></p><button type="button" class="skip">Skip</button></div>`
export const flower=()=>medal('iris',true)

const month=calendar(w.ceremony)
export const page=()=>`<div class="cloth" aria-hidden="true">${cloth('silk')}</div><main>
<section class="hero"><div class="sky"></div>${img('palace','far','','')}${corners(false)}<div class="names">${medal('emblem',true)}<p>We are getting married</p><h1>${name(b)}<i>&amp;</i>${name(g)}</h1><p>${date}, ${esc(w.city)}</p></div>
  <div class="floor"></div>${img('pair','pair','The bride and groom from behind, hand in hand, looking at the palace','')}${border}</section>
<section class="letter"><div class="pocket"><div class="card">${img('ganesh','','Ganesh Ji seated on a lotus')}<p lang="hi">${w.blessing}</p><p>With the blessings of our elders, we invite you to the wedding of</p><h2>${esc(w.bride.full)}</h2>${w.bride.parents?`<p>daughter of ${esc(w.bride.parents)}</p>`:''}<p>and</p><h2>${esc(w.groom.full)}</h2>${w.groom.parents?`<p>son of ${esc(w.groom.parents)}</p>`:''}${sprig}<p><b>${esc(w.venue)}</b><br>${esc(address)}</p></div><div class="flap">${img('garden','','')}</div></div></section>
<section class="date"><h2>${{28:'Twenty-eight',29:'Twenty-nine',30:'Thirty',31:'Thirty-one'}[month.cells.filter(Boolean).length]} seeds, <br>one golden day</h2><div class="anaar"><div class="month">${img('flesh','','')}<div><h3>${month.label}</h3><ol aria-label="${fullDate}">${['M','T','W','T','F','S','S'].map(d=>`<li><b>${d}</b></li>`).join('')}${month.cells.map((d,i)=>`<li style="--i:${i}" class="${d===month.selected?'seed day':d?'seed':''}">${d||''}</li>`).join('')}</ol></div></div>
  <button type="button" class="halves" aria-label="Open the pomegranate to see the date"><span class="half l">${img('fruit','','')}</span><span class="half r">${img('fruit','','')}</span><em>Touch to open</em></button></div>
  <div class="found"><p class="full">${fullDate}</p><p>Baraat at ${displayTime(w.baraat)}, pheras at ${displayTime(w.ceremony.slice(11,16))}</p><div class="clock" role="timer" aria-label="Time until the wedding">${['days','hours','minutes','seconds'].map(x=>`<div><b>00</b><span>${x}</span></div>`).join('')}</div><p class="over" hidden>We are married! Thank you for celebrating with us.</p></div></section>
<section class="events">${border}<div class="lining" aria-hidden="true">${cloth('green')}</div><header><h2>Come for the haldi, <br>stay for the pheras</h2><p>${dayLabel(w.events[0].day,true)} to ${dayLabel(w.events.at(-1)!.day,true)}</p></header>
  <ol>${w.events.map(e=>`<li><button type="button" class="wreath" aria-label="Turn the ${esc(e.name)} wreath"><span class="swing"><span class="disc"></span>${img('ring','turn','')}${img('bloom','bow','')}${img(e.art,'gift','')}</span></button>
   <div class="plate"><h3>${esc(e.name)}</h3><p>${dayLabel(e.day)}, ${displayTime(e.time)}</p><p>${esc(e.venue)}</p><p class="wear"><span class="reels" aria-hidden="true">${e.colors.map(c=>`<i style="--c:${c}"></i>`).join('')}</span>Wear ${esc(e.wear.toLowerCase())}</p></div></li>`).join('')}</ol></section>
<section class="phere"><div class="stay"><div class="lining" aria-hidden="true">${cloth('red')}</div><h2>Seven rounds of the fire</h2><div class="fire" aria-hidden="true">${w.vows.map((_,i)=>`<span class="step" style="--a:${(i*360/7).toFixed(2)}deg">${img('petal','','')}</span>`).join('')}${img('fire','kund','')}<b class="glow"></b></div>
  <ol class="vows">${w.vows.map(([h,t])=>`<li><b lang="hi">${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol></div></section>
<section class="couple">${border}<h2>Two halves of one story</h2><div class="pairs">${[w.bride,w.groom].map((p,i)=>`<div class="person ${i?'r':'l'}"><div class="oval"><img class="face" src="${p.portrait}" alt="Portrait of ${esc(p.first)}" loading="lazy">${img('oval','rim','')}<span class="bird">${img('bird','','')}</span></div><h3>${esc(p.first)}</h3><p>${esc(p.line)}</p></div>`).join('')}</div>${sprig}<blockquote>${esc(w.note)}</blockquote></section>
<section class="gallery" role="group" aria-roledescription="carousel" aria-label="Our photographs"><h2>Hung out to remember</h2><ul tabindex="0" aria-label="Photographs, scroll sideways">${w.photos.map(p=>`<li><figure><img src="${p.src}" alt="" loading="lazy" draggable="false"><figcaption>${esc(p.alt)}</figcaption></figure></li>`).join('')}</ul>${w.sampleArt?'<p class="note">Sample pictures. Your own photos go here.</p>':''}</section>
<section class="venue"><div class="window"><div class="view"><div class="sky"></div>${img('palace','far','')}</div>${img('arch','frame','')}${corners()}</div><div class="txt"><h2>${esc(w.venue)}</h2><p>${esc(address)}</p><a href="${esc(mapLink)}" target="_blank" rel="noopener noreferrer">Get directions</a></div></section>
<section class="family"><h2 lang="hi">दो परिवार, एक बंधन</h2>${img('family','','The couple with both their parents')}<p>Come share a meal, dance with us and bless ${b} and ${g} as they begin.</p><p lang="hi">आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है।</p></section>
<footer class="finale">${border}<div class="lining" aria-hidden="true">${cloth('green')}</div><h2>See you in ${esc(w.city)}</h2><p>${weekday}, ${date}</p><p class="tap">Touch the flower</p><button type="button" class="last" aria-label="Touch the flower for a shower of petals">${medal()}</button>${garden()}</footer>
</main><canvas class="petals" aria-hidden="true"></canvas>
<div class="tools"><button type="button" class="sound" aria-pressed="false" aria-label="Music"><svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="off" d="M3 3l18 18"/></svg></button><button type="button" class="again" aria-label="Replay the opening"><svg viewBox="0 0 24 24"><path d="M4 4v6h6M4.5 9A8 8 0 1 1 6 17"/></svg></button></div>`
