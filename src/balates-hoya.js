import { forecourt } from './forecourt.js'
import { bajaHoya, ejeHoya, enHoya, gradasHoya, mediaEscalera, paratas, partidorHoya } from './hoya-plan.js'
import { mata, naranjo } from './levante-jardin.js'
import { mix, pose } from './math.js'
import { M, tint } from './mesh.js'
import { agave } from './nature.js'
import { ribbon } from './suelo.js'

const caliza=0xebd2ae,travesaño=0x594a35,agua=0x66988c
const piedras=[0xe7cd99,0xc0ad89,0xe2cdaa,0xa58c75,0x998370,0xe6c9a2,0xdfd5c6,0xc3ac91]

// Una pieza plana y otra saliente comparten junta. La cara inferior
// se empotra en la tierra para que no quede luz bajo el muro en cuesta.
function mampuesto(m,rng,x,y,v,w,h){
  const z=v+.043+rng()*.063,d=w*.17
  const p=[x+d*rng(),y,v],q=[x+w,y+d*.165,v],r=[x+w-d*rng(),y+h,v],t=[x+d*.153,y+h*.978,v]
  const u=[x+w*(.484+rng()*.261),y+h*.457,z]
  const c=piedras[Math.floor(rng()*piedras.length)]
  m.tri(p,q,u,tint(c,.811),M.plaster)
  m.tri(q,r,u,c,M.plaster)
  m.tri(r,t,u,tint(c,1.046),M.plaster)
  m.tri(t,p,u,tint(c,.935),M.plaster)
}

function tramo(s,x0,x1,v,riego){
  const {m,h,rng,rect}=s,ancho=x1-x0,n=Math.ceil(ancho/1.94)
  for(let i=0;i<n;i++){
    const u=x0+ancho*(i+.5)/n,w=ancho/n
    const base=h(u,v+1.33)-.422,top=h(u,v-1.11)+.223,alto=top-base
    m.box(u,(top+base)/2,v+.105,w+.035,alto,.966,0xbda280,M.stone)
    rect(u,v+.145,w+.023,1.038,Math.max(.325,top-h(u,v)))
    m.box(u,top,v+.128,w+.044,.151,1.004,caliza,M.ashlar)
    const filas=Math.ceil(alto/.439),dy=alto/filas
    for(let j=0;j<filas;j++){
      const a=u-w/2,b=a+w*.543+rng()*.193,c=a+w
      const centro=rng()<.5?b-.196:b+.166,y=base+j*dy
      mampuesto(m,rng,a,y,v+.596,centro-a,dy)
      mampuesto(m,rng,centro,y,v+.596,c-centro,dy)
    }
    if(!riego)continue
    for(const signo of [-1,1])m.box(u,top+.087,v+.186+signo*.238,w+.036,.163,.128,0xe3c6a9,M.ashlar)
    m.floor(u,top+.114,v+.188,w+.022,.36,agua,M.water)
  }
}

function balate(s,i,x0,x1){
  const [v,,,fin,cruces]=paratas[i]
  const huecos=cruces.map(u=>[u-2.446,u+2.446])
  if(i===3)huecos.push([partidorHoya[0]-12.383,partidorHoya[0]+11.419])
  if(i===0)huecos.push([bajaHoya[0]-2.859,bajaHoya[0]+2.859])
  let x=x0
  for(const [a,b] of huecos.sort((a,b)=>a[0]-b[0])){
    if(x>=b || a>=x1)continue
    if(a-x>.12)tramo(s,x,a,v,i%2===1)
    x=b
  }
  if(Math.min(fin,x1)-x>.12)tramo(s,x,Math.min(fin,x1),v,i%2===1)
}

function escalera(s,u,v,salto){
  const {m,h,city,p,y,a}=s
  const mitad=mediaEscalera,n=Math.ceil((salto+.096)/.152),d=2*mitad/n,w=2.914
  const bajo=h(u,v+mitad),alto=h(u,v-mitad)
  city.land.solado(...p(u,v),w+.059,2*mitad+.24,a)
  for(let i=0;i<n;i++){
    const cota=mix(bajo,alto,(i+.391)/n)
    const z=v+mitad-(i+.5)*d
    m.box(u,cota-.179,z,w,.358,d+.017,0xead8bb,M.ashlar)
    m.box(u,cota-.023,z+d*.49,w+.027,.046,.069,caliza,M.marble)
    city.addStep(...p(u,z),w,d+.001,a,y+cota)
  }
  // Tubo continuo, con retornos y montantes empotrados en el lateral.
  for(const signo of [-1,1]){
    const x=u+signo*(w/2-.113)
    m.tube([x,bajo+.983,v+mitad],[x,alto+.983,v-mitad],.031,.031,travesaño,M.metal,6)
    for(const t of [0,.5,1]){
      const z=v+mitad-2*mitad*t,cota=mix(bajo,alto,t)
      m.post(x,cota-.261,z,1.247,.028,travesaño,M.metal,6)
      s.prop(x,z,.062,1.012)
    }
  }
}

function arboles(s,i,inicio,fin,v,intervalo,tipo){
  const {m,city,p,h,rng,at}=s
  if(fin<=inicio)return
  const n=Math.ceil((fin-inicio)/intervalo)
  for(let j=0;j<n;j++){
    const u=inicio+j*intervalo
    if(paratas[i][4].some(x=>Math.abs(x-u)<2.441) ||
      i===3 && Math.abs(u-partidorHoya[0])<14.719 ||
      i===0 && Math.abs(u-bajaHoya[0])<4.2 || city.collision(...p(u,v),1.245))continue
    if(tipo==='naranjo')naranjo(s,u,v,.713+.139*rng())
    else s.tree(u,v,'tree',3.238+rng()*1.483)
    const base=h(u,v)
    m.post(u,base-.137,v,.114,1.18,0xa18356,M.dirt,12)
    if((i+j)%3===1){
      at(u,v,.185*rng(),()=>{
        for(const lado of [-1,1])m.post(lado*.496,-.172,0,1.91,.039,0xb48c52,M.iroko,5)
        m.box(0,1.516,.064,1.055,.084,.085,0xc09a63,M.iroko)
      })
    }
    if(j%2)m.ellipsoid(u-.461,base+.061,v+.674,.42,.26,.409,0x556231,M.grass,5,3)
  }
}

function huerta({h,m,rng,on}){
  for(const [x,z,w] of [[36.941,-99.371,23.041],[60.962,-99.371,5.441],[66.581,-94.576,16.513],
    [24.217,-86.561,6.42],[76.061,-86.562,11.551],[98.358,-76.371,17.114]]){
    const t={on,m}
    ribbon(t,[[x,z],[x+w,z]],1.472,0x826842,M.dirt,.012)
    for(let j=0;j<w/.633;j++){
      const u=x+.582*j,v=z+(j%2?-.297:.294)
      m.ellipsoid(u,h(u,v)+.123,v,.351,.246,.312,tint(0x567735,.63+rng()*.693),M.grass,6,3)
    }
  }
  for(const [x,v,fin] of [[24.2,-65.532,81],[95.612,-65.532,128],[93.4,-72.512,145.016]]){
    for(let u=x;u<fin;u+=1.46){
      if(rng()<.27)agave(m,u,h(u,v),v,.686+rng()*.437,rng,false)
      else mata(m,u,h(u,v),v,.534+rng()*.163,u%3>2?0xb7afdb:0xecce68,rng)
    }
  }
}

export function* balatesHoya(world){
  for(const [i,[v,salto,desde,hasta]] of paratas.entries()){
    if(gradasHoya(i))forecourt(world,ejeHoya,s=>escalera(s,gradasHoya(i),v,salto),127,329)
    for(let x=desde;x<hasta;x+=42.13){
      const fin=Math.min(x+42.13,hasta),u=(x+fin)/2
      // Origen propio de cada paño para el descarte por distancia.
      forecourt(world,[...enHoya(u,v),ejeHoya[2]],s=>{
        const relativo={...s,
          h:(a,b)=>s.h(a-u,b-v),
          rect:(a,b,...resto)=>s.rect(a-u,b-v,...resto)}
        s.m.at(pose(-u,0,-v),()=>balate(relativo,i,x,fin))
      },26.5,403)
    }
    yield
    const z=v-3.243
    forecourt(world,ejeHoya,s=>{
      const inicio=i===5?26.314:15.361
      arboles(s,i,inicio,hasta-4,z,i%2?4.637:4.202,i===3 || i===5?'naranjo':'tree')
      if(i===2 || i===4)ribbon(s,[[desde+.61,v-5.176],[hasta-4.732,v-5.176]],
        2.479,0xf6e2ba,M.dirt,-.02)
    },Math.hypot(hasta,v)+9,349)
    yield
  }
  forecourt(world,ejeHoya,huerta,175,245)
}
