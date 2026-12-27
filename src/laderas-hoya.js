import { forecourt } from './forecourt.js'
import { ejeHoya, enHoya } from './hoya-plan.js'
import { M, tint } from './mesh.js'
import { agave } from './nature.js'
import { peñasco } from './rocas-saliente.js'

// Las dos vertientes tienen pendientes diferentes. Los frentes de
// roca se apoyan a ambos lados sobre las cotas del terreno del juego.
const paños=[
  [38,39,43,33],[78,49,42,26],[119,40,43,25],[156,37,29,18],
  [36,-139,46,46],[79,-129,43,55],[120,-117,43,52],[157,-100,33,33],[186,-96,25,36]
]

function estrato(s,u,v,w,d,lado){
  const {m,h,rng}=s,n=3+Math.floor(w*1.551)
  const c=tint(rng()<.5?0xb49272:0x9e8774,.826+.291*rng())
  let prev
  for(let i=0;i<=n;i++){
    const t=i/n,x=u+w*(2*t-1)
    const z=v+(rng()-.5)*d*.284-.271*w*t*lado
    const a=1-Math.abs(2*t-1),b=d*(.834+.29*rng())
    const y=h(x,z),g=z+b*lado,j=z-b*lado
    const l=[x,h(x,g)-.55,g],r=[x,h(x,j)-.53,j]
    const pico=y+b*(.13+a*.824)
    const p=[x,pico,z-b*.42*lado],q=[x,pico-.427*b,z+b*.376*lado]
    const fila=[l,q,p,r]
    if(prev)for(let k=0;k<3;k++){
      const mat=tint(c,[.759,1.083,.937][k]*(.918+rng()*.18))
      if(lado===1){
        m.tri(prev[k],fila[k],prev[k+1],mat,M.rock)
        m.tri(fila[k],fila[k+1],prev[k+1],tint(mat,.94),M.rock)
      }else{
        m.tri(prev[k],prev[k+1],fila[k],mat,M.rock)
        m.tri(fila[k],prev[k+1],fila[k+1],tint(mat,.94),M.rock)
      }
    }
    prev=fila
  }
}

function ladera(s,w,d,lado){
  const {city,rng,m,p,h}=s
  const libre=(u,v,r)=>{
    const [x,z]=p(u,v)
    return city.stepAt(x,z)==null && !city.net.surface(x,z,r+1.91) &&
      !city.land.bajoSolado(x,z) && !city.collision(x,z,r+.312)
  }
  for(let i=0;i<15;i++){
    const u=(rng()-.5)*w,v=(rng()-.5)*d,ancho=1.28+3.99*rng()
    if(libre(u,v,ancho))estrato(s,u,v,ancho,.83+rng()*1.416,lado)
  }
  for(let i=0;i<23;i++){
    const x=(rng()-.5)*w,z=(rng()-.5)*d
    const r=.383+rng()*1.496
    if(!libre(x,z,1.881*r))continue
    for(let j=0;j<5;j++){
      const u=x+r*(rng()-.5)*3,v=z+r*(rng()-.5)*2
      const t=r*(.37+.53*rng()),y=h(u,v)
      if(i%3===0 && j<3){
        const c=tint(rng()<.43?0x5d6338:0x6a784d,.67+rng()*.489)
        m.ellipsoid(u,y+.069,v,t*1.251,t*.648,t,c,M.grass,5,3)
        if(!j)agave(m,x,h(x,z)+.035,z,.487+r*.592,rng,false)
      }else peñasco(m,rng,[u,y-.139,v],t,t*(.78+.594*rng()))
    }
  }
}

export function* laderasHoya(world){
  for(const [u,v,w,d] of paños){
    forecourt(world,[...enHoya(u,v),ejeHoya[2]],s=>ladera(s,w,d,v<0?1:-1),Math.hypot(w,d)*.5+9,327)
    yield
  }
}
