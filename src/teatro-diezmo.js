import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'
import { pasos, peldaño, tarima } from './titeres.js'
import { mallasTiteres } from './titeres-modelo.js'

const granate=0x791b35,rojo=0xbc253b,grana=0xd33942,azul=0x14334b,oro=0xf2bc54
const papel=0xffefc6,verde=0x147777,negro=0x322c34,tierra=0xb96b46

function estrella(m,x,y,z,r,color){
  const punto=i=>[x+Math.sin(i*TAU/10)*r*(i%2?.453:1),y+Math.cos(i*TAU/10)*r*(i%2?.453:1),z]
  for(let i=0;i<10;i++)m.tri([x,y,z],punto(i+1),punto(i),color,M.plaster)
}

// El fondo va pintado sobre tablas. La sierra, la muralla y las casas
// están en planos distintos para dar profundidad al mirar desde un lado.
function decorado(m){
  m.box(0,1.944,-.47,3.966,2.211,.106,0x68b4c6,M.plaster)
  m.tube([.454,2.364,-.415],[.454,2.364,-.391],.249,.249,0xffdb83,M.plaster,32)
  for(const [x,y,w] of [[-.976,2.476,.436],[-.051,2.335,.317],[.913,2.535,.259]]){
    for(let i=-1;i<=1;i++)m.ellipsoid(x+w*i*.541,y,-.395,w*(i?.451:.547),w*(i?.123:.183),.022,0xfff0d7,M.plaster)
  }
  for(const [x,y,z,col] of [[-.436,2.243,-.372,0x41819a],[.603,1.996,-.365,0x43959d],[-1.456,2.412,-.359,0x49778b],[1.637,2.341,-.353,0x457a8d]]){
    m.tri([Math.max(-1.85,x-1.773),1.025,z],[Math.min(1.85,x+1.654),1.025,z],[x,y,z],col,M.plaster)
  }
  paño(m,0,1.211,-.348,3.656,.516,verde)
  // Torres y lienzos escalonados.
  for(let i=0;i<8;i++){
    const x=-1.506+.312*i,y=2.087-.047*i,h=i%3?.174:.329
    paño(m,x,(y+h+1)/2,-.328,.32,y+h-1,0xd78c5c,M.plaster)
    paño(m,x,y+h-.035,-.31,.327,.072,0xffcf88)
    for(const s of [-1,0,1])paño(m,x+s*.118,y+h+.02,-.325,.072,.076,0xe9ac71)
    if(i%3===0)paño(m,x,y+h-.166,-.297,.043,.114,0x66323a)
  }
  for(let i=0;i<17;i++){
    const x=.208*(i-8),y=1.328+.101*Math.sin(i*1.35)+.036*(i%5)
    paño(m,x,(y+1)/2,-.278,.211,y-1,i%3?papel:0xf7b28a)
    paño(m,x,y,-.269,.217,.036,tierra)
    paño(m,x,y-.118,-.259,.063,.113,i%3?verde:azul)
  }
  for(const [x,h] of [[1.295,.771],[.976,.535],[-.928,.471]]){
    m.post(x,1.284,-.269,h,.037,tierra,M.iroko,6,.019)
    for(let i=-2;i<=2;i++){
      const a=i*.749,c=Math.cos(a),s=Math.sin(a)
      m.tri([x,1.242+h,-.235],[x+.208*c+.19*s,1.384+h-.182*s,-.235],[x+.289*s,1.144+h+.297*c,-.235],0x24675c,M.plaster,[0,0,1])
    }
  }
}

function cortinajes(m){
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=s*(1.843-.067*j),c=j%2?granate:grana,z=.352+.02*j
      m.tube([s*1.813,1.624,z],[x,tarima,z],.05,.095,c,M.linen,7)
      m.tube([s*1.813,1.624,z],[x-.03*j*s,2.925,z],.048,.136,c,M.linen,8)
    }
    m.post(s*1.812,1.574,.398,.111,.151,oro,M.metal,10)
    m.tube([s*1.781,1.624,.558],[s*1.729,1.419,.583],.014,.016,oro,M.iroko,6)
    m.post(s*1.719,1.317,.592,.121,.046,oro,M.metal,8,.014)
  }
  for(let i=-2;i<=2;i++){
    const x=.721*i
    m.ellipsoid(x,2.992,.372,.482,.231,.124,oro,M.linen)
    m.ellipsoid(x,3.031,.422,.473,.231,.112,i%2?rojo:granate,M.linen)
    m.post(x,2.711,.414,.061,.027,oro,M.metal,6,.01)
    m.ellipsoid(x,2.783,.444,.026,.026,.026,oro,M.lamp,7,4)
  }
}

function marquesina(m){
  m.box(0,3.082,0,4.267,.154,1.41,granate,M.iroko)
  for(const y of [2.993,3.149])m.box(0,y,.009,4.318,.042,1.437,oro,M.metal)
  for(let i=-8;i<=8;i++)m.ellipsoid(i*.252,3.072,.708,.04,.04,.028,0xffe6a1,M.lamp,7,4)
  const p=(u,v,z)=>[u,3.384+v-.111*u*u,z]
  for(let j=0;j<20;j++){
    const l=(j-10)*.131,r=l+.131
    m.quad(p(l,-.274,.523),p(r,-.274,.523),p(r,.233,.523),p(l,.233,.523),azul,M.iroko)
    m.quad(p(l,.233,.523),p(r,.233,.523),p(r,.233,.422),p(l,.233,.422),oro,M.metal)
    for(const z of [.413,.539]){
      if(z<.5)m.quad(p(r,-.279,z),p(l,-.279,z),p(l,.23,z),p(r,.23,z),azul,M.plaster)
      m.tube(p(l,.22,z),p(r,.22,z),.026,.026,oro,M.metal,5)
    }
  }
  letters(m,'EL CORRALÓN',[0,3.364,.55],[1,0],1.832,.303,papel)
  for(const s of [-1,1]){
    estrella(m,s*1.122,3.303,.558,.119,oro)
    const x=s*1.917
    m.box(x,1.929,.468,.206,2.236,.221,azul,M.iroko)
    m.box(x,1.901,.586,.059,2.029,.026,oro,M.iroko)
    for(const y of [.976,2.909])m.box(x,y,.467,.276,.104,.291,oro,M.metal)
    m.post(x,3.172,.488,.123,.068,oro,M.metal)
    m.ellipsoid(x,3.267,.49,.108,.134,.116,0xffe3a9,M.lamp)
  }
}

function escalera(m){
  for(let i=1;i<=3;i++){
    const u=pasos[i],y=tarima+i*peldaño
    for(const x of [u-.193,u+.193])for(const z of [-.076,.277])
      m.box(x,y-i*peldaño/2,z,.046,i*peldaño,.046,tierra,M.iroko)
    m.box(u,y-.033,.114,.53,.066,.552,oro,M.iroko)
    m.box(u,y-.108,.341,.451,.084,.026,verde,M.iroko)
    letters(m,String(i),[u,y-.106,.362],[1,0],.084,.097,papel)
  }
  // El sombrero cae en la percha antes de salir despedido hacia el dueño.
  m.post(1.337,tarima+3*peldaño,-.084,.516,.024,tierra,M.iroko)
  m.ellipsoid(1.337,tarima+1.047,-.084,.047,.051,.047,oro,M.metal)
}

function carro(m,suelo){
  for(const s of [-1,1]){
    for(const z of [-.413,.414]){
      const x=s*1.562,y=suelo(x,z)+.23
      m.tube([x,y,z-.087],[x,y,z+.087],.236,.236,negro,M.rubber,16)
      m.tube([x,y,z-.094],[x,y,z+.094],.154,.154,oro,M.metal,16)
      m.tube([x,y,z-.116],[x,y,z+.116],.061,.061,rojo,M.metal,10)
    }
    m.box(s*1.948,1.656,0,.124,2.642,1.064,verde,M.iroko)
    for(let k=0;k<4;k++)m.box(s*2.016,1.702,-.39+k*.255,.024,2.554,.05,azul,M.iroko)
  }
  m.box(0,.614,0,3.938,.604,1.067,azul,M.iroko)
  for(const y of [.326,.908])m.box(0,y,0,4.151,.072,1.23,oro,M.iroko)
  m.box(0,tarima-.029,0,4.07,.058,1.224,0x915a41,M.iroko)
  m.box(0,.607,.55,2.814,.422,.04,verde,M.iroko)
  letters(m,'LA CABRA Y EL SOMBRERO',[0,.608,.579],[1,0],2.614,.23,papel)
  for(const s of [-1,1])estrella(m,s*1.643,.617,.578,.145,oro)
  letters(m,'TÍTERES',[0,.614,-.548],[-1,0],2.113,.364,oro)
}

export function teatrillo(world,[x,z],giro){
  const {city}=world,y=walkLevel(city,x,z)
  city.titeres={x,y,z,giro,base:pose(x,y+tarima,z,giro)}
  forecourt(world,[x,z,giro],site=>{
    const {m,rect}=site
    rect(0,0,4.037,1.174,3.128)
    m.at(pose(0,y-site.y,0),()=>{
      carro(m,(u,v)=>walkLevel(city,...site.p(u,v))-y)
      decorado(m)
      escalera(m)
      cortinajes(m)
      marquesina(m)
    })
    for(const s of [-1,1]){
      const [u,v]=offset([x,z],s*1.37,1.022,giro)
      city.fixture([u,v],y+2.538,.575)
    }
  },5,143)
  world.mallasTiteres=mallasTiteres(world.renderer)
}
