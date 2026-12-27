import { cactus, cactusLocal, merendero, merenderoLocal } from './andarax-plan.js'
import { forecourt } from './forecourt.js'
import { chumbera } from './levante-jardin.js'
import { along, distance, heading, offset, pose, TAU } from './math.js'
import { M, tint, UP } from './mesh.js'
import { agave } from './nature.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'

const madera=0x875135,metal=0x3c4740,arena=0xd6b787,roca=0xd3b789

function biznaga(m,x,y,z,r){
  const pt=(t,a,e)=>[x+r*e*Math.sin(t)*Math.cos(a),y+r*(.293+Math.cos(t)),z+r*e*Math.sin(t)*Math.sin(a)]
  for(let i=0;i<14;i++){
    const a=TAU*i/14
    for(let j=0;j<4;j++){
      const lo=.072+j*.481,hi=lo+.481
      const u=pt(lo,a,1.08),v=pt(hi,a,1.08)
      for(const s of [-1,1]){
        const b=a+s*TAU/28
        m.quad(u,v,pt(hi,b,.857),pt(lo,b,.857),tint(j?0x758634:0xb5b93e,s>0?.763:1.04),M.plaster)
      }
      const p=pt(lo,a-.079,1.126),q=pt(lo,a+.079,1.126)
      m.tri(p,q,pt(lo+.196,a,1.33),0xffcf5a,M.plaster,UP)
      m.tri(p,q,pt(lo-.173,a-.134,1.295),0xffdfa1,M.plaster,UP)
    }
  }
  m.ellipsoid(x,y+1.222*r,z,r*.353,r*.109,r*.357,0xe3aa38,M.plaster,7,3)
}

// Tallo acanalado de sección poligonal y ramas en candelabro. Comparten
// la misma sección los brazos cortos y los más altos.
function candelabro(m,x,y,z,s,rng){
  const p=(a,r,h)=>[x+s*r*Math.cos(a),y+s*h,z+s*r*Math.sin(a)]
  const tallo=(a,r0,h0,r1,h1,w)=>{
    const tono=tint(0x607a42,.842+rng()*.329)
    const vertice=(r,h,k,t)=>{
      const [u,v]=offset([x+s*r*Math.cos(a),z+s*r*Math.sin(a)],k*w*s,0,t)
      return [u,y+h*s,v]
    }
    const base=p(a,r0,h0),cabeza=p(a,r1,h1)
    m.tube(base,cabeza,w*s,w*s*.86,tono,M.plaster,7,false)
    for(let k=0;k<7;k++){
      const b=TAU*k/7
      m.quad(vertice(r0,h0,1.02,b-.225),vertice(r0,h0,1.14,b),
        vertice(r1,h1,.997,b),vertice(r1,h1,.862,b-.225),tint(tono,1.387),M.plaster)
    }
    m.ellipsoid(...cabeza,w*s*.892,w*s*1.17,w*s*.892,tono,M.plaster,7,4)
  }
  tallo(0,0,-.071,0,2.658,.185)
  for(let j=0;j<6;j++){
    const a=j*2.39,b=.327+rng()*1.14,r=.422+rng()*.466,d=b+.42
    const e=d+.383+rng()*.94
    tallo(a,0,b,r,d,.121)
    tallo(a,r,d,r+.206,e,.116)
    if(j%2)m.ellipsoid(...p(a,r+.207,e+.135),.065*s,.109*s,.065*s,0xdd4b2b,M.plaster,5,4)
  }
}

// Arriate bajo de bloques de arenisca. Respetar los pasos entre arriates.
function macizo(site,u,v,rx,rz,tipo){
  const {m,city,p,rng,h,at}=site
  const aro=Array.from({length:18},(_,i)=>{
    const a=i/18*TAU
    return [u+rx*Math.cos(a),v+rz*Math.sin(a)]
  })
  if(aro.some(q=>city.net.surface(...p(...q),.522) || city.collision(...p(...q),.45)))return
  city.solidShape(aro.map(q=>p(...q)),.322)
  paving(site,aro,0xb79a73,M.sand,.194,2.164)
  for(let i=0;i<aro.length;i++){
    const a=aro.at(i-1),b=aro[i]
    at(...along(a,b,.5),heading(a,b)+Math.PI*.5,()=>{
      m.box(0,.122,0,distance(a,b)-.016,.364+rng()*.089,.382,tint(roca,.817+rng()*.261),M.ashlar)
    })
  }
  const pos=(x,z)=>[x,h(x,z)+.202,z]
  if(tipo===2)chumbera(m,...pos(u,v),1.482,rng)
  else candelabro(m,...pos(u,v),tipo===1?.931:1.279,rng)
  for(let i=0;i<8;i++){
    const a=i*TAU/8+.288
    const pie=pos(u+rx*.642*Math.cos(a),v+rz*.668*Math.sin(a))
    if(i===2 || i===3 && tipo===0 || i===6)biznaga(m,...pie,.374+rng()*.123)
    else if(i===5 && tipo!==2)chumbera(m,...pie,.873,rng)
    else agave(m,...pie,.621+rng()*.558,rng,true)
  }
}

function jardin(site){
  const {city,tree,x,z}=site
  const senda=city.survey?cactus:cactusLocal
  const pts=senda.slice(-3).map(([u,v])=>[u-x,v-z])
  if(!city.survey)pts.shift()
  walkway(site,pts,3.456,arena,M.sand,.016)
  const a=heading([0,0],[5.45,6.07])
  const elipse=Array.from({length:29},(_,i)=>offset([3.78,4.234],Math.cos(i*TAU/29)*11.24,Math.sin(i*TAU/29)*9.26,a))
  paving(site,elipse,0xd4bf9e,M.sand,.042)
  surface(site,elipse,.042)
  ribbon(site,elipse,.128,0x947d61,M.paving,.044,true)
  macizo(site,3.49,4.287,3.046,2.519,0)
  macizo(site,8.46,-1.233,2.634,2.11,1)
  macizo(site,-2.682,7.912,2.419,2.314,2)
  for(let i=0;i<23;i++){
    const t=i*TAU/23
    const q=offset([3.78,4.234],Math.cos(t)*14.192,Math.sin(t)*12.518,a)
    if(Math.hypot(...q)<9 || city.collision(...site.p(...q),2.87))continue
    if(city.vega.andarax.senderos?.surface(...site.p(...q),1.6))continue
    tree(...q,i%3?'tree':'palm',5.786+i%4)
  }
}

function mesa(m){
  for(const s of [-1,1]){
    for(const k of [-1,1])m.tube([.738*s,-.104,.782*k],[.738*s,.779,.194*k],.096,.088,madera,M.iroko,4)
    m.box(.738*s,.377,0,.138,.139,1.883,madera,M.iroko)
    for(const j of [0,1]){
      m.box(0,.482,(.671+.172*j)*s,2.21,.074,.158,madera,M.iroko)
      m.box(0,.793,(.105+.218*j)*s,2.207,.085,.197,0xaa6842,M.iroko)
    }
  }
  m.box(0,.666,0,1.545,.151,.093,madera,M.iroko)
}

function asador(m){
  const cal=0xd2c7af
  m.box(0,.321,-.553,4.322,1.963,.194,cal,M.ashlar)
  for(let i=0;i<=3;i++)m.box((i-1.5)*1.439,.494,0,.193,1.553,1.056,cal,M.ashlar)
  for(let i=-1;i<=1;i++){
    const x=i*1.439
    m.box(x,.794,0,1.422,.183,1.052,cal,M.ashlar)
    m.box(x,1.131,-.447,1.251,.47,.124,0x7f6d5f,M.brick)
    m.box(x,.899,.027,1.212,.064,.877,0x3b342a,M.metal)
    for(let j=-5;j<=5;j++)m.box(x+j*.098,1.056,0,.036,.052,.796,metal,M.metal)
    for(const k of [-1,1])m.box(x,1.046,.379*k,1.359,.044,.026,metal,M.metal)
  }
  m.box(0,1.351,-.521,4.559,.141,.331,cal,M.marble)
}

function merienda(site,local){
  const {at,m,x,z,rng,tree,p,rect,city}=site
  const pts=(local?merenderoLocal:merendero).slice(-3).map(([u,v])=>[u-x,v-z])
  if(local)pts.shift()
  walkway(site,pts,3.785,0xead6ac,M.sand,.019)
  const suelo=Array.from({length:30},(_,i)=>{
    const a=TAU*i/30
    return local?[3.5+11.75*Math.cos(a),-4.34+13.68*Math.sin(a)]:[-3+18*Math.cos(a),-5+21*Math.sin(a)]
  })
  paving(site,suelo,0xd7bf9c,M.sand,.009)
  surface(site,suelo,.009)
  const libre=(u,v,r)=>!city.net.surface(...p(u,v),r) && !city.collision(...p(u,v),r) &&
    !city.vega.andarax.senderos?.surface(...p(u,v),r)
  for(const [u,v,a] of [[-12.31,-13.6,-.273],[5.36,-12.96,.14],[-16.88,-1.46,-1.419],[7.66,6.762,2.091]]){
    if(!libre(u,v,2.41))continue
    at(u,v,a,()=>asador(m))
    rect(u,v,4.611,1.243,1.422,a)
    const [l,b]=offset([u,v],3.05,.744,a)
    if(!libre(l,b,.584))continue
    at(l,b,a,()=>{
      m.post(0,-.28,0,1.051,.045,metal,M.metal)
      m.post(0,.237,.17,.535,.184,0x11816a,M.metal,10,.237)
      m.post(0,.769,.17,.018,.213,metal,M.plaster,10)
    })
    rect(l,b,.419,.578,.823,a)
  }
  for(const [u,v,a] of [[-4.45,-1.23,-.241],[1.68,-6.25,-.749],[-7.843,-8.302,.355],
    [-13.71,-4.862,.427],[6.68,-1.474,-.441],[-8.342,4.695,-.044],[-3.865,10.425,-1.384],
    [6.236,11.38,.804],[-14.64,5.267,.32],[-3.254,-16.93,-.33]]){
    if(!libre(u,v,1.63))continue
    at(u,v,a,()=>mesa(m))
    rect(u,v,2.209,1.864,.843,a)
  }
  for(let i=-3;i<=2;i++)for(let j=-3;j<=2;j++){
    const u=i*6.163+rng()*2.2,v=j*6.451+rng()*2.66
    if(libre(u,v,1.488))tree(u,v,'tree',6.452+rng()*2.127)
  }
}

export function* jardinesAndarax(world){
  const {city}=world,local=!city.survey
  const first=city.streetProps.length
  forecourt(world,[...(local?cactusLocal:cactus).at(-1),0],jardin,25,204)
  yield
  forecourt(world,[...(local?merenderoLocal:merendero).at(-1),0],site=>merienda(site,local),33,210)
  settleGarden(city,first)
  yield
}
