import '@fontsource-variable/bodoni-moda/wght.css'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import '@fontsource-variable/figtree/wght.css'
import '@fontsource/tiro-devanagari-hindi/devanagari-400.css'
import './style.css'

const $=<E extends Element=HTMLElement>(s:string)=>document.querySelector<E>(s),all=<E extends Element=HTMLElement>(s:string)=>[...document.querySelectorAll<E>(s)]
const still=matchMedia('(prefers-reduced-motion:reduce)').matches

// First visit: the jewel follows what has really arrived, and nobody waits more than four seconds.
const root=document.documentElement
if(root.classList.contains('arrive')){
  const curtain=$('.curtain')!,wait=(ms:number)=>new Promise(r=>setTimeout(r,ms)),picture=(u:string)=>{const i=new Image();i.src=u;return i.decode().catch(()=>{})}
  const jobs=[document.fonts.ready,picture('art/velvet.webp'),picture('art/wide.webp'),picture('film/mithaas.jpg'),wait(700),wait(1300),wait(1900)];let n=0
  jobs.forEach(j=>void j.then(()=>curtain.style.setProperty('--done',String(++n/jobs.length))))
  const skip=new Promise(r=>curtain.addEventListener('click',r))
  void Promise.race([Promise.all(jobs).then(()=>wait(650)),wait(4000),skip]).then(async()=>{
    try{sessionStorage.nora='1'}catch{}
    root.classList.add('open');const box=document.createElement('div');box.className='petals';box.ariaHidden='true'
    box.innerHTML=Array.from({length:14},()=>{const r=Math.random;return `<i style="left:${(r()*100).toFixed()}%;--k:${Math.floor(r()*3)};--x:${((r()-.5)*180).toFixed()}px;--r:${(r()*720-360).toFixed()}deg;--t:${(4+r()*3).toFixed(1)}s;--d:${(r()*1.4).toFixed(1)}s"></i>`}).join('');document.body.append(box)
    await wait(550);root.classList.remove('shut');await wait(1100);curtain.remove();root.classList.remove('arrive','open');await wait(7500);box.remove()})
}

// On a computer the demo opens in a phone on this page. On a phone it simply opens.
const viewer=$<HTMLDialogElement>('.viewer')!,frame=viewer.querySelector('iframe')!
all<HTMLAnchorElement>('[data-demo]').forEach(a=>a.addEventListener('click',e=>{
  if(!matchMedia('(min-width:900px) and (min-height:600px)').matches||e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault();viewer.querySelector('h2')!.textContent=a.dataset.demo!;viewer.querySelector<HTMLAnchorElement>('[data-buy]')!.href=a.dataset.order!;viewer.querySelector<HTMLAnchorElement>('[data-full]')!.href=a.href
  frame.src=a.href;viewer.showModal();viewer.style.setProperty('--k',String(frame.parentElement!.clientWidth/390));document.documentElement.classList.add('held')}))
viewer.querySelector('.close')!.addEventListener('click',()=>viewer.close());viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
// The demo has its own window, so Escape must be listened for in there too.
frame.addEventListener('load',()=>frame.contentWindow?.addEventListener('keydown',e=>{if(e.key==='Escape')viewer.close()}))
viewer.addEventListener('close',()=>{frame.src='about:blank';document.documentElement.classList.remove('held')})

// Films play only in view and only once the page rests: starting one in the middle of a scroll makes it stutter.
const films=all<HTMLVideoElement>('video'),seen=new Set<HTMLVideoElement>();let rest=0
const run=()=>films.forEach(v=>{const t=v.closest('.turn');if(!still&&seen.has(v)&&(!t||t.classList.contains('on')))void v.play().catch(()=>{});else v.pause()})
const settle=()=>{clearTimeout(rest);rest=window.setTimeout(run,260)}
const io=new IntersectionObserver(es=>{es.forEach(e=>{const v=e.target as HTMLVideoElement;if(e.isIntersecting)seen.add(v);else{seen.delete(v);v.pause()}});settle()},{threshold:.35})
films.forEach(v=>io.observe(v));addEventListener('scroll',settle,{passive:true})

const turns=all('.turn');let at=0
all('[data-go]').forEach(b=>b.addEventListener('click',()=>{at=(at+Number(b.dataset.go)+turns.length)%turns.length
  turns.forEach((t,i)=>t.classList.toggle('on',i===at));all('.names>div').forEach((t,i)=>t.classList.toggle('on',i===at));$('.names span')!.textContent=`${at+1} of ${turns.length}`;run()}))

// The phone beside the list shows the part that is being read.
const parts=all('.inside li'),screens=all('.hold img')
const pick=(k:number)=>{parts.forEach((p,i)=>p.classList.toggle('on',i===k));screens.forEach((p,i)=>p.classList.toggle('on',i===k))}
const reading=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)pick(parts.indexOf(e.target as HTMLElement))}),{rootMargin:'-49% 0px -49% 0px'});parts.forEach(p=>reading.observe(p))
all('.rail ul').forEach(u=>{u.scrollLeft=(u.scrollWidth-u.clientWidth)/2})

// What is below the first screen rises once when it is reached.
if(!still){const up=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){up.unobserve(e.target);e.target.classList.add('risen');e.target.classList.remove('below')}}),{rootMargin:'0px 0px -8% 0px'})
  all('.title,.head,.card,.rail li,.night h2,.night p,.sum,.price ul,.faq details,.last>div:first-child,.strip li,.moments dl>div,.ways li').forEach(e=>{if(e.getBoundingClientRect().top<innerHeight)return;e.style.setProperty('--i',String(Math.min(5,[...e.parentElement!.children].indexOf(e))));e.classList.add('below');up.observe(e)})}

const search=$<HTMLInputElement>('#search')
if(search){
  let tag='';const cards=all('.card:not(.own)')
  const filter=()=>{const q=search.value.trim().toLowerCase();let c=0;cards.forEach(e=>{const ok=e.dataset.find!.includes(q)&&(!tag||e.dataset.tags!.split(' ').includes(tag));e.hidden=!ok;c+=+ok})
    $('.count')!.textContent=c?`${c} ${c===1?'design':'designs'}`:'No design matches that yet. Tell us your idea and we will say what we can make.'}
  search.addEventListener('input',filter);all('[data-tag]').forEach(b=>b.addEventListener('click',()=>{tag=b.dataset.tag!;all('[data-tag]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));filter()}));filter()
}

$('[data-copy]')?.addEventListener('click',async e=>{const b=e.currentTarget as HTMLElement;try{await navigator.clipboard.writeText(b.dataset.copy!);b.textContent='Copied'}catch{b.textContent='Could not copy. Use WhatsApp instead'}})
all('#menu a').forEach(a=>a.addEventListener('click',()=>$('#menu')!.hidePopover()))
const live=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('go',e.isIntersecting)));all('.march,.lamp').forEach(e=>live.observe(e))
