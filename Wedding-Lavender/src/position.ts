// Match the old viewport center to the same part of the story after rotation.
export function preservePosition(){
  const stops=Array.from(document.querySelectorAll<HTMLElement>('main>section, #invitation, #date, #varmala, [data-garden], #events, #events li, #couple, #gallery, #venue, #family, #finale'))
  function measure(){
    return stops.map(el=>el.getBoundingClientRect().top+scrollY).concat(document.body.scrollHeight)
  }
  let positions=measure(),width=innerWidth,height=innerHeight
  const refresh=()=>{positions=measure()}
  function resize(){
    if(width===innerWidth)return
    const middle=scrollY+height/2
    const i=positions.findLastIndex(top=>top<=middle)
    const next=measure()
    if(scrollY && i>0 && i<positions.length-1){
      const progress=(middle-positions[i])/(positions[i+1]-positions[i])
      scrollTo(0,next[i]+progress*(next[i+1]-next[i])-innerHeight/2)
    }else if(i===0 && scrollY<positions[1]-height)scrollTo(0,0)
    positions=next
    width=innerWidth
    height=innerHeight
  }
  window.addEventListener('resize',resize)
  window.addEventListener('load',refresh)
  document.fonts.ready.then(refresh)
  return ()=>{
    window.removeEventListener('resize',resize)
    window.removeEventListener('load',refresh)
  }
}
