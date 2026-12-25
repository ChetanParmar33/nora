const clamp = (v:number)=>Math.min(1, Math.max(0,v))
const between = (v:number,a:number,b:number)=>clamp((v-a)/(b-a))
const smooth = (v:number) => v*v*(3-2*v)
const attr = (node:Element, attrs:Record<string, string|number>)=>{
  for(const key in attrs) node.setAttribute(key,String(attrs[key]))
}

// Work in CSS pixels so the eyelets stay circular on every aspect ratio.
export function cloth(root:HTMLElement) {
  const get = (selector:string)=>root.querySelector<HTMLElement>(selector)!
  const all = (selector:string)=>Array.from(root.querySelectorAll<SVGElement>(selector))
  const panels = all('[data-panel]')
  const folds = all('[data-fold]')
  const rings = all('[data-ring]')
  const paths = all('[data-clip]')
  const ribbon = all('[data-strand]')
  const gradients = all('[data-silk]')
  const jewel = get('[data-knot]')
  const bow = get('[data-bow]')
  const title = get('[data-title]')
  const hint = get('[data-hint]')
  const veil = get('#veil')
  const edge = get('#edge')
  let width=0, height=0, mid=0, span=0, unit=0
  const stage = { pull:0, open:0, lift:0, sway:0 }
  const eyeX = (row:number)=>span*(1-.055*row)
  const eyeY = (row:number)=>height*(.407+.073*row)
  function lace() {
    const {pull:p,sway} = stage
    const drop = between(p,.69,1)
    const x = mid+sway*(1-drop)
    const y = height*(.623+.18*p+.33*drop*drop)
    jewel.style.left = x+'px'
    jewel.style.top = y+'px'
    bow.style.transform = 'scale('+(1-.63*smooth(between(p,0,.38))-.24*smooth(between(p,.44,.76)))+','+(1-.32*p)+')'
    jewel.style.opacity = String(1-between(p,.84,1))
    title.style.opacity = String(1-smooth(between(p,.24,.74)))
    hint.style.opacity = String(1-between(p,0,.12))

    // Each crossing is its own two segments. Paint order alternates at each row.
    ribbon.forEach((group,i)=>{
      const row = Math.floor(i/2)
      const sign = (i+row)%2 ? 1 : -1
      const last = row===2
      const start = [.025,.325,.65][row]+(sign>0?.025:0)
      const t = between(p,start,start+(last?.275:.28))
      group.style.display = t===1?'none':''
      if(t===1) return
      const endX = last ? x : mid-sign*eyeX(row+1)
      const endY = last ? y : eyeY(row+1)
      const x1 = (mid+sign*eyeX(row))*(1-t)+endX*t
      const y1 = eyeY(row)*(1-t)+endY*t
      const dx = endX-x1, dy = endY-y1
      const thick = unit*.036*(1-.28*p)
      const k = thick/(2*Math.hypot(dx,dy))
      const a = x1+dx*.5, b = y1+dy*.5
      attr(gradients[i],{x1:a-dy*k,y1:b+dx*k,x2:a+dy*k,y2:b-dx*k})
      // Use a separate gradient in screen coordinates for every moving strip.
      const d = 'M'+x1+' '+y1+' Q'+(a+dy*k*.42*sign)+' '+(b-dx*k*.42*sign)+' '+endX+' '+endY
      attr(group.children[0],{d,'stroke-width':thick+2})
      attr(group.children[1],{d,'stroke-width':thick})
    })
  }
  function open() {
    const p=stage.open
    // Delay the top seam and pull fastest at the gathering point below the waist.
    const top = mid*(1-1.05*smooth(between(p,.37,1)))
    const waist = mid*(1-1.13*smooth(between(p,.03,.90)))
    const hem = mid*(1-1.09*smooth(between(p,.06,1)))-unit*.06*Math.sin(p*Math.PI)
    const d = 'M'+top+' 0 C'+top+' '+height*.17+' '+waist+' '+height*.37+' '+waist+' '+height*.67+' Q'+waist+' '+height*.83+' '+hem+' '+height
    const gather = Math.sin(Math.PI*p)
    for(let i=0;i<2;i++) {
      const mirror=i?'translate('+width+' 0) scale(-1 1)':''
      attr(paths[i],{d:d+' H-2 V0Z',transform:mirror})
      const scale=1-.35*gather
      const shift=waist-mid*scale+Math.min(mid*.06,unit*.12)*gather
      attr(panels[i],{transform:'translate('+(i?width*(1-scale)-shift:shift)+' 0) scale('+scale+' 1)'})
      folds[i].style.opacity=String(gather*.95)
      attr(folds[i],{transform:mirror,'stroke-width':unit*.091})
      Array.from(folds[i].children).forEach((fold,j)=>{
        attr(fold,{d,transform:'translate('+(-unit*(.035+.084*j))+' 0)'})
      })
      for(let j=0;j<3;j++) {
        const xx=waist-eyeX(j)*(1-.55*gather)+(top-waist)*(.13-.06*j)
        attr(rings[i*3+j],{transform:'translate('+(i?width-xx:xx)+' '+eyeY(j)+') scale('+unit*.026*(1-.52*gather)+' '+unit*.026+')'})
      }
    }
  }
  function lift() {
    const p=stage.lift
    const side = height*(.988-1.13*smooth(between(p,.16,1)))
    const center = height*(.988-1.38*smooth(between(p,0,.95)))
    get('[data-veil-image]').style.transform='translateY('+(-p*height*.54)+'px)'
    const d='M-24 '+side+' C'+width*.21+' '+side+' '+width*.33+' '+center+' '+mid+' '+center+
      ' S'+width*.79+' '+side+' '+(width+24)+' '+side
    attr(veil,{d:d+'V-2 H-24Z'})
    attr(edge,{d})
  }
  function resize() {
    width=root.clientWidth
    height=root.clientHeight
    unit=Math.min(width,height*.53)
    mid=width/2
    span=unit*.14
    const cover = width>height?'wide':'cover'
    panels.forEach(panel=>{
      if(panel.dataset.image!==cover){
        attr(panel,{href:'art/'+cover+'.webp'})
        panel.dataset.image=cover
      }
    })
    lace()
    open()
    lift()
  }
  resize()
  return {stage,lace,open,lift,resize}
}
