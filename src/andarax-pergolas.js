import { parras, parrasLocal, vanos } from './andarax-plan.js'
import { forecourt } from './forecourt.js'
import { along, distance, heading, pose } from './math.js'
import { M, tint, UP } from './mesh.js'
import { walkway } from './suelo.js'

const barro=0xb76139,teja=0xe39666,hierro=0x5d6561,viga=0x6a462f

// Hojas caladas por los dos lados de la viga y por debajo. Reutilizan
// el material de copa de los árboles, con el mismo viento y recorte.
function hojas(m,x,y,z,w,h,tono){
  const pt=(s,b,d)=>[x+w*s,y+h*b,z+d*w]
  for(const s of [-1,1]){
    m.quad(pt(-1,-1,s*.69),pt(1,-1,s*.69),pt(.739,.766,s*.092),pt(-.739,.766,s*.092),
      tono,M.tree,[0,0,1,.751],UP)
    m.quad(pt(s*.63,-1,-1),pt(s*.63,-1,1),pt(s*.062,.788,1),pt(s*.062,.788,-1),
      tono,M.tree,[0,.06,1,.83],UP)
  }
}

// El tallo sube por la cara exterior del pilar y se abre sobre las vigas.
// Las flores de los racimos miran también hacia abajo, a quien pasea.
function enredadera(m,rng,s,flor,ancha){
  const tronco=[s*2.013,-.156,.065]
  let a=tronco
  for(let i=1;i<=5;i++){
    const u=s*(2.101-i*.052),h=i*.616,v=.222*Math.cos(2.84*i)
    m.tube(a,[u,h,v],.064,.049,viga,M.iroko,5,false)
    if(i>1)hojas(m,u+.132*s,h,v,.558,.623,0x93bd8b)
    a=[u,h,v]
  }
  const follaje=ancha?5:3
  for(let k=0;k<follaje;k++){
    const x=(1.887-k*.465)*s,z=(rng()-.5)*.801,y=3.096+.26*rng()
    const verde=tint(0x4a772e,.738+.52*rng())
    m.ellipsoid(x,y,z,.779,.343,.584+rng()*.441,verde,M.plaster,6,3)
    hojas(m,x,y,z,.931+rng()*.437,.693,0x9abb88)
    for(let i=0;i<5;i++){
      const u=x+(rng()-.5)*.775,v=z+(rng()-.5)*1.561,h=y-.472-rng()*.21
      const cuelga=(k+i)%4===0
      const c=tint(i%4===0?verde:flor,.811+.399*rng())
      m.tube([x,y,z],[u,h+.063,v],.035,.023,verde,M.iroko,3,false)
      m.ellipsoid(u,h+.154,v,.152,cuelga?.227:.139,.157,c,M.plaster,5,3)
      for(let j=0;j<7;j++){
        const d=2.4*j,b=h-(cuelga?.045:.018)*j
        const e=.178*Math.cos(d),f=.178*Math.sin(d)
        m.tri([u,h+.125,v],[u+e-f*.466,b-.06,v+f+e*.466],[u+e+f*.466,b-.06,v+f-e*.466],
          j%3?tint(c,j%2?1.378:1.074):verde,M.cloth,UP)
      }
    }
  }
}

function tramo(site,l){
  const {m,at,rect,soffit,h,rng}=site
  const n=vanos(l),d=(l-8)/n
  const medio=1.692
  walkway(site,[[0,-l*.5],[0,l*.5]],3.98,0xf0d6b7,M.paving,.044)
  for(let i=0;i<=n;i++){
    const v=(i-n*.5)*d
    at(0,v,0,()=>{
      for(const s of [-1,1]){
        const x=medio*s
        m.box(x,1.307,0,.446,3.126,.458,barro,M.brick)
        m.box(x,2.822,0,.531,.161,.531,teja,M.brick)
        m.box(x,2.938,0,.578,.092,.592,barro,M.brick)
        rect(x,v,.47,.47,2.941)
      }
      m.box(0,2.966,0,4.427,.194,.217,viga,M.iroko)
      const s=i%2?-1:1
      enredadera(m,rng,s,i%5===3?0xffeed9:i%3===0?0xaf2070:0xdf286e,true)
      if(i%3!==1)enredadera(m,rng,-s,i%2?0xc52285:0x934da7,false)
    })
    if(i===n)continue
    const centro=v+d*.5
    soffit(0,centro,3.49,d,h(0,centro)+2.53)
    for(const s of [-1,1]){
      const x=medio*s,dy=h(x,v+d)-h(x,v)
      m.at(pose(x,h(x,centro),centro,0,-Math.atan2(dy,d)),()=>{
        m.box(0,3.108,0,.188,.169,d+.055,viga,M.iroko)
        for(const y of [.191,1.105])m.box(0,y,0,.049,.043,d-.388,hierro,M.metal)
        for(let j=-6;j<=6;j++)m.box(0,.655,j*(d-.438)/14,.034,.914,.034,hierro,M.metal)
      })
      rect(x,centro,.07,d,1.132)
    }
    for(const q of [-1,1]){
      const w=centro+q*d*.171
      at(0,w,0,()=>m.box(0,3.189,0,4.261,.107,.116,viga,M.iroko))
    }
  }
}

export function* pergolas(world){
  const puntos=world.city.survey?parras:parrasLocal
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i],l=distance(a,b)
    if(l<9)continue
    forecourt(world,[...along(a,b,.5),heading(b,a)],site=>tramo(site,l),l*.5+7,205)
    yield
  }
}
