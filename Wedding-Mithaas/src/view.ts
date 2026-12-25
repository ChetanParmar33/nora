import { wedding as w } from './wedding.ts'
import { address, date, dayLabel, displayTime, fullDate, mapLink, weekday } from './data.ts'
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!))
const b=esc(w.bride.first),g=esc(w.groom.first)
const img=(name:string,cls='',alt='',extra='loading="lazy"')=>`<img class="${cls}" src="art/${name}.webp" alt="${alt}" draggable="false" ${extra}>`
const letters=(s:string)=>[...s].map((c,i)=>`<span style="--i:${i}">${c===' '?'&nbsp;':c}</span>`).join('')
// Hindi letters join, so only Latin names are split into letters.
const name=(s:string)=>/^[\p{Script=Latin} .'-]+$/u.test(s)?`<span class="sr">${s}</span><span class="word" aria-hidden="true">${letters(s)}</span>`:`<span class="word whole">${s}</span>`
// One picture out of the falling sheet: petal, jasmine, silver leaf, pistachio, boondi, marigold.
const bit=(k:number,cls='')=>`<i class="bit ${cls}" style="--k:${k%3};--row:${k>2?1:0}"></i>`
const strings=()=>`<div class="strings" aria-hidden="true">${[7,4,3,6].map((n,i)=>`<span style="--n:${i}">${Array.from({length:n*2},(_,j)=>bit([1,4,5,4][(j+i)%4],j%2?'dot':'')).join('')}${bit(0,'end')}</span>`).join('')}</div>`
const awning='<div class="awning" aria-hidden="true"></div>'

// The box, seen from above: a plate of sweets under sixteen petals.
const cups=['ghevar','barfi','peda','rasgulla','katli','gulab'],outer=['modak','jalebi','rasgulla','gulab','ladoo','barfi','modak','rasgulla','jalebi','katli','peda','ghevar']
const sweet=(k:string,n:number,of:number,r:number,s:number)=>`<span style="--t:${n/of};--r:${r};--s:${s};--d:${of===1?0:of===6?3+n:9+n}">${img('top-'+k,'','','')}</span>`
export const lotus=()=>`<span class="lotus"><span class="floor">${img('thali','','','')}</span><span class="mandala">${outer.map((k,i)=>sweet(k,i,12,.79,.41)).join('')}${cups.map((k,i)=>sweet(k,i,6,.42,.42)).join('')}${sweet('ladoo',0,1,0,.52)}</span>
  <span class="folds">${Array.from({length:16},(_,i)=>`<span style="--t:${(i%8)/8+(i>7?1/16:0)}turn;--n:${i%8};--up:${i>7?1:0}">${img('petal-in','','','')}${img('petal-out','back','','')}</span>`).join('')}</span></span>`

export const opening=()=>`<div class="opening" role="dialog" aria-label="Open the wedding invitation"><div class="paper"></div>${awning}
  <svg class="syrup" viewBox="-100 -100 200 200" role="progressbar" aria-label="Loading"><path class="under" pathLength="1"/><path class="pour" pathLength="1"/><path class="shine" pathLength="1"/></svg>
  <div class="title"><p lang="hi">मुँह मीठा कीजिए</p><h2>${b} <i>&amp;</i> ${g}</h2><p>are getting married</p></div>
  <div class="box">${lotus()}<button type="button" class="seal" aria-label="Turn the flower and open the box">${img('seal','','','')}</button><svg class="way" viewBox="-60 -60 120 120" aria-hidden="true"><path d="M-37 -37A52 52 0 0 1 37 -37M37 -37l-3 -13M37 -37l-14 -1"/><path d="M37 37A52 52 0 0 1 -37 37M-37 37l3 13M-37 37l14 1"/></svg></div>
  <p class="hint">Turn the flower</p><button type="button" class="skip">Skip</button></div>`

const day=w.ceremony.slice(8,10).replace(/^0/,''),[,mon,year]=date.split(' ')
const pile=[4,3,2,1].flatMap((n,row)=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*17,row,i] as const))
// A jalebi drawn in one line; the next one starts where it ends.
export const coil=(turns:number,r0:number,r1:number)=>{let d='';for(let i=0;i<=turns*36;i++){const u=i/(turns*36),a=u*turns*Math.PI*2,r=r0+(r1-r0)*u;d+=`${i?'L':'M'}${(Math.cos(a)*r+2*Math.sin(a*5)).toFixed(1)} ${(Math.sin(a)*r+2*Math.cos(a*4)).toFixed(1)}`}return d}
export const page=()=>`<div class="cloth" aria-hidden="true"></div><main>
<section class="hero">${img('clouds','air','','')}${img('palace','far','','')}${awning}${strings()}<div class="names"><p>Something sweet is about to happen</p><h1>${name(b)}<i>&amp;</i>${name(g)}</h1><p>${date}, ${esc(w.city)}</p></div>
  <button type="button" class="heap" aria-label="Make the laddoos jump">${pile.map(([x,row,i],n)=>`<span style="--x:${x};--row:${row};--n:${n};--t:${i*70+row*40}deg">${img('ball','','','')}</span>`).join('')}${img('dish','dish','','')}</button></section>
<section class="letter"><div class="parcel"><div class="card">${img('ganesh','','Ganesh Ji seated on a lotus')}<p lang="hi">${w.blessing}</p><p>With the blessings of our elders, we invite you to the wedding of</p><h2>${esc(w.bride.full)}</h2>${w.bride.parents?`<p>daughter of ${esc(w.bride.parents)}</p>`:''}<p>and</p><h2>${esc(w.groom.full)}</h2>${w.groom.parents?`<p>son of ${esc(w.groom.parents)}</p>`:''}<p class="at"><b>${esc(w.venue)}</b><br>${esc(address)}</p></div>
  <div class="foil" aria-hidden="true"><i></i><i></i><i></i><i></i>${img('seal','','')}</div></div></section>
<section class="date"><h2>Our date weighs <br>exactly three laddoos</h2><div class="scale">${img('stand','stand','')}<div class="beam">${img('beam','','')}<div class="pan l">${img('pan','','')}<div class="weight">${[day,mon.slice(0,3),year].map(v=>`<span><b>?</b><b>${v}</b></span>`).join('')}</div></div><div class="pan r">${img('pan','','')}</div></div></div>
  <div class="plate">${['day','month','year'].map((l,i)=>`<button type="button" class="add" style="--n:${i}" aria-label="Put a laddoo on the scale for the ${l}">${img('ball','','')}</button>`).join('')}</div>
  <p class="tap">Put them on the scale</p><div class="found"><p class="full">${fullDate}</p><p>Baraat at ${displayTime(w.baraat)}, pheras at ${displayTime(w.ceremony.slice(11,16))}</p><div class="clock" role="timer" aria-label="Time until the wedding">${['days','hours','minutes','seconds'].map(x=>`<div><b>00</b><span>${x}</span></div>`).join('')}</div><p class="over" hidden>We are married! Thank you for celebrating with us.</p></div></section>
<section class="events">${awning}<header><h2>A sweet for <br>every function</h2><p>${dayLabel(w.events[0].day,true)} to ${dayLabel(w.events.at(-1)!.day,true)}</p></header>
  <ol>${w.events.map((e,i)=>`<li><svg class="line" viewBox="-200 -200 400 640" aria-hidden="true">${['under','pour','shine'].map(c=>`<path class="${c}" pathLength="1" d="${coil(3,40,178)}C178 120 ${i%2?'150 260 60 300S-120 380 0 440':'190 240 110 300S-60 340 0 440'}"/>`).join('')}</svg><button type="button" class="cloche" aria-label="Lift or close the lid over the ${esc(e.sweet.toLowerCase())}">${img('serve-'+e.art,'','')}<span>${img('cloche','','')}</span></button>
   <div class="txt"><h3>${esc(e.name)}</h3><p>${dayLabel(e.day)}, ${displayTime(e.time)}</p><p>${esc(e.venue)}</p><p>Sweet of the day: ${esc(e.sweet.toLowerCase())}</p><p class="wear"><span aria-hidden="true">${e.colors.map(c=>`<i style="--c:${c}"></i>`).join('')}</span>Wear ${esc(e.wear.toLowerCase())}</p></div></li>`).join('')}</ol></section>
<section class="recipe"><h2>The recipe for us</h2><div class="stove"><button type="button" class="pot" aria-label="Stir the pot">${img('kadhai','','')}${img('ladle','ladle','')}</button>${[1,2,5,4].map((k,i)=>`<span class="fall f${i}" aria-hidden="true">${[0,1,2,3,4].map(()=>bit(k)).join('')}</span>`).join('')}</div>
  <ol>${w.recipe.map(r=>`<li><b>${esc(r.much)}</b> ${esc(r.what)}</li>`).join('')}</ol><p class="cook">Stir for a lifetime. Serve warm.</p></section>
<section class="couple"><h2>Made for each other</h2><div class="pairs">${([[w.bride,['ladoo','ghevar']],[w.groom,['jalebi','modak']]] as const).map(([p,s])=>`<div class="person"><div class="ring">${img('thali','rim','')}<img class="face" src="${p.portrait}" alt="Portrait of ${esc(p.first)}" loading="lazy">${s.map(k=>img('top-'+k,'side','')).join('')}</div><h3>${esc(p.first)}</h3><p>${esc(p.line)}</p></div>`).join('')}</div><blockquote>${esc(w.note)}</blockquote></section>
<section class="gallery"><h2>Our box of moments</h2><p class="note">Peel off the silver leaf</p><div class="tray">${w.photos.map((p,i)=>`<button type="button" class="cell" style="--n:${i}" aria-label="${esc(p.alt)}"><img src="${p.src}" alt="" loading="lazy" draggable="false"><span>${esc(p.alt)}</span><i aria-hidden="true"></i></button>`).join('')}</div>${w.sampleArt?'<p class="note">Sample pictures. Your own photos go here.</p>':''}</section>
<section class="venue"><div class="scene">${img('clouds','air','')}${img('palace','far','')}${awning}<button type="button" class="cart" aria-label="Ring for more sweets">${img('cart','','')}${img('wheel','wh a','')}${img('wheel','wh b','')}</button><div class="road"></div></div><div class="where"><h2>${esc(w.venue)}</h2><p>${esc(address)}</p><a href="${esc(mapLink)}" target="_blank" rel="noopener noreferrer">Get directions</a></div></section>
<section class="family"><h2 lang="hi">दो परिवार, एक मिठास</h2>${img('family','','The couple with both their parents')}<p>Come share a meal, dance with us and bless ${b} and ${g} as they begin.</p><p lang="hi">आपका आशीर्वाद ही हमारा सबसे अनमोल उपहार है।</p></section>
<footer class="finale">${awning}${strings()}<h2>See you in ${esc(w.city)}</h2><p>${weekday}, ${date}</p><button type="button" class="last" aria-label="Open or close the box">${lotus()}</button><p class="tap">Touch the box</p></footer>
</main><canvas class="petals" aria-hidden="true"></canvas>
<div class="tools"><button type="button" class="sound" aria-pressed="false" aria-label="Music"><svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="off" d="M3 3l18 18"/></svg></button><button type="button" class="again" aria-label="Replay the opening"><svg viewBox="0 0 24 24"><path d="M4 4v6h6M4.5 9A8 8 0 1 1 6 17"/></svg></button></div>`
