import { wedding as w } from './wedding.ts'
import { address, date, dayLabel, displayTime, fullDate, mapLink, weekday } from './data.ts'
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!))
const b=esc(w.bride.first),g=esc(w.groom.first)
const img=(name:string,cls='',alt='',extra='loading="lazy"')=>`<img class="${cls}" src="art/${name}.webp" alt="${alt}" draggable="false" ${extra}>`
const cloth=(name:string,cls='')=>`<picture class="${cls}"><source media="(min-aspect-ratio:1/1)" srcset="art/${name}-wide.webp"><img src="art/${name}.webp" alt="" draggable="false"></picture>`
const letters=(s:string)=>[...s].map((c,i)=>`<span style="--i:${i}">${c===' '?'&nbsp;':c}</span>`).join('')
// Hindi letters join, so only Latin names are split into letters.
const name=(s:string)=>/^[\p{Script=Latin} .'-]+$/u.test(s)?`<span class="sr">${s}</span><span class="word" aria-hidden="true">${letters(s)}</span>`:`<span class="word whole">${s}</span>`
const bloom=img('bloom','bloom','')
const jhumka=(cls:string)=>`<span class="jhumka ${cls}" aria-hidden="true"><i></i>${img('jewel','','','')}</span>`
const casket=(w=640,h=875)=>`<canvas width="${w}" height="${h}"></canvas>`

export const opening=()=>`<div class="opening" role="dialog" aria-label="Open the wedding invitation">
  <div class="veil">${cloth('satin')}</div>
  <div class="cover">${cloth('satin')}<div class="sun"></div>${img('spray','spray l','','')}${img('spray','spray r','','')}
    <div class="title"><h2>${b} <i>&amp;</i> ${g}</h2><p>have sent you a nazrana</p></div>
    <div class="glow"></div><button type="button" class="casket" aria-label="Lift the lid to open the invitation">${casket()}<span class="glint"></span></button>
    <p class="hint"><span class="pearls" role="progressbar" aria-label="Loading">${'<i></i>'.repeat(9)}</span><span class="say">Lift the lid</span></p></div>
  <img class="hoop" src="art/ring.webp" alt="" draggable="false"><button type="button" class="skip">Skip</button></div>`

const month=new Date(w.ceremony.slice(0,10)+'T12:00Z').toLocaleString('en-GB',{month:'short',timeZone:'UTC'})
const bangles:[string,string,string[],string][]=[
  ['ruby','day',['08','31','14','03','22','17','11'],w.ceremony.slice(8,10)],
  ['leaf','month',['Aug','Mar','Nov','Jun','Sep','Apr','Jul'].map(m=>m===month?'Dec':m),month],
  ['rose','year',[-5,-4,-3,-2,-1,1,2].map(n=>String(+w.ceremony.slice(0,4)+n)),w.ceremony.slice(0,4)]]
export const target=6,first=2 // cells of a bangle: where it lands, where it starts
const roll=(others:string[],v:string)=>[...others.slice(0,5),others[5],v,others[6],others[0]].map((x,i)=>`<b class="${i===target?'is':''}">${x}</b>`).join('')

export const page=()=>`<div class="cloth" aria-hidden="true">${cloth('satin')}</div><main>
<section class="hero"><div class="heaven">${img('clouds','','','')}</div><div class="names"><p>We are getting married</p><h1>${name(b)}<i>&amp;</i>${name(g)}</h1><p>${date}, ${esc(w.city)}</p></div>
  <div class="scene">${img('wedding','','The bride and groom exchange garlands under a carved arch','loading="eager"')}</div>${jhumka('l')}${jhumka('r')}<div class="band"></div></section>
<section class="letter"><div class="card">${img('ganesh','','Ganesh Ji seated on a lotus')}<p lang="hi">${w.blessing}</p><p>With the blessings of our elders, we invite you to the wedding of</p><h2>${esc(w.bride.full)}</h2>${w.bride.parents?`<p>daughter of ${esc(w.bride.parents)}</p>`:''}<p>and</p><h2>${esc(w.groom.full)}</h2>${w.groom.parents?`<p>son of ${esc(w.groom.parents)}</p>`:''}${bloom}<p><b>${esc(w.venue)}</b><br>${esc(address)}</p></div></section>
<section class="date"><h2>Turn the bangles, <br>find the day</h2><div class="bangles" role="group" aria-label="${fullDate}">${bangles.map(([c,l,o,v])=>`<button type="button" class="bangle ${c}" aria-label="Turn the ${l} bangle"><span class="roll" aria-hidden="true">${roll(o,v)}</span></button>`).join('')}</div>
  <div class="found"><p class="full">${fullDate}</p><p>Baraat at ${displayTime(w.baraat)}, pheras at ${displayTime(w.ceremony.slice(11,16))}</p><div class="clock" role="timer" aria-label="Time until the wedding">${['days','hours','minutes','seconds'].map(x=>`<div><b>00</b><span>${x}</span></div>`).join('')}</div><p class="over" hidden>We are married! Thank you for celebrating with us.</p></div></section>
<section class="events"><div class="band top"></div><div class="lining" aria-hidden="true">${cloth('ruby')}</div><header>${bloom}<h2>A little box for <br>each celebration</h2><p>${dayLabel(w.events[0].day,true)} to ${dayLabel(w.events.at(-1)!.day,true)}</p></header>
  <ol>${w.events.map(e=>`<li><button type="button" class="box" aria-label="Open or close the ${esc(e.name)} box"><span class="reel">${img(e.art+'-box','','')}</span>${img(e.art,'gift','')}${img(e.art+'-front','front','')}</button>
   <div class="plate"><h3>${esc(e.name)}</h3><p>${dayLabel(e.day)}, ${displayTime(e.time)}</p><p>${esc(e.venue)}</p><p class="wear"><span class="gems" aria-hidden="true">${e.colors.map(c=>`<i style="--c:${c}"></i>`).join('')}</span>Wear ${esc(e.wear.toLowerCase())}</p></div></li>`).join('')}</ol><div class="band"></div></section>
<section class="couple"><h2>The two of us</h2><div class="pairs">${[w.bride,w.groom].map(p=>`<div class="person"><button type="button" class="locket" aria-label="Open or close the locket of ${esc(p.first)}"><img class="face" src="${p.portrait}" alt="Portrait of ${esc(p.first)}" loading="lazy" draggable="false">${img('locket','rim','')}<span class="lid">${img('cover','','')}</span></button><h3>${esc(p.first)}</h3><p>${esc(p.line)}</p></div>`).join('')}</div>${bloom}<blockquote>${esc(w.note)}</blockquote></section>
<section class="gallery"><h2>Kept safe in the box</h2><button type="button" class="deck" aria-label="Show the next photograph">${w.photos.map((p,i)=>`<span class="photo" style="--n:${i}"><img src="${p.src}" alt="${esc(p.alt)}" loading="lazy" draggable="false"><em>${esc(p.alt)}</em></span>`).join('')}</button><p>Swipe or touch for the next one</p>${w.sampleArt?'<p class="note">Sample pictures. Your own photos go here.</p>':''}</section>
<section class="venue"><div class="heaven">${img('clouds','','')}</div><div class="txt"><h2>${esc(w.venue)}</h2><p>${esc(address)}</p><a href="${esc(mapLink)}" target="_blank" rel="noopener noreferrer">Get directions</a></div>${img('palace','far','')}${jhumka('l')}${jhumka('r')}<div class="band"></div></section>
<section class="family"><h2 lang="hi">दो परिवार, एक रिश्ता</h2>${img('family','','The couple with both their parents')}<p>Come share a meal, dance with us and bless ${b} and ${g} as they begin.</p><p lang="hi">आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है।</p></section>
<footer class="finale"><div class="stay"><h2>See you in ${esc(w.city)}</h2><p>${weekday}, ${date}</p><div class="sun"></div><button type="button" class="casket last" aria-label="Touch the box for a shower of petals">${casket()}</button><p class="tap">Your blessings go in here. Touch the box.</p></div></footer>
</main><canvas class="petals" aria-hidden="true"></canvas>
<div class="tools"><button type="button" class="sound" aria-pressed="false" aria-label="Music"><svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="off" d="M3 3l18 18"/></svg></button><button type="button" class="again" aria-label="Replay the opening"><svg viewBox="0 0 24 24"><path d="M4 4v6h6M4.5 9A8 8 0 1 1 6 17"/></svg></button></div>`
