import { forecourt } from './forecourt.js'
import { numero } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { maceta, paño, volumen } from './levante-arquitectura.js'
import { chumbera } from './levante-jardin.js'
import { colocar, fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { mesaCalle } from './terrazas-centro.js'
import { ventana } from './ventanas.js'

const azul=0x335aca,cielo=0x5d75dc,arena=0xf5c990,marfil=0xfffae7,verde=0x6f942f
const madera=0xbc7838,cal=0xfcf1cf

function salones(m,b,city,detalle){
  return volumen(m,b,city,arena,({w,i,base,wall})=>{
    const fachada=b.facades?.has(i),principal=fachada || !b.facades && w>3.74
    wall()
    if(fachada){
      paño(m,0,base+1.671,.015,w,3.396,azul)
      ventana(m,1.343,base+1.349,.074,2.873,2.668,marfil,0x293740,detalle,4,true)
      ventana(m,-2.015,base+1.636,.083,2.586,1.93,marfil,0x39464d,detalle,3)
      numero(m,3.148,base+1.64,'61',azul)
    }else if(principal){
      const n=Math.max(1,Math.floor(w/3.37))
      for(let j=0;j<n;j++)
        ventana(m,w*((j+.5)/n-.5),base+1.633,.04,w/n-.514,1.913,azul,0x303f54,detalle,3,true)
    }else if(w>2.42){
      paño(m,0,base+.43,.017,w,1.297,0xf5e2c6)
      if(w>4.1)ventana(m,0,base+2.55,.026,w-.791,1.727,0x845341,0x435769,detalle,6,true)
    }
    if(fachada || principal)m.box(0,b.height-.139,.075,w,.283,.257,azul,M.plaster)
  },b.height,0xead8b9)
}

function terraza(s){
  const {m,p,h,y,a,city,rect,soffit}=s
  const base=h(-31,5.4)+.074
  const centro=-32.362,w=24.257,v=5.313
  m.box(centro,base-.193,v,w,.386,5.557,0xd78f66,M.paving)
  city.addStep(...p(centro,v),w,5.557,a,y+base)
  // Los montantes flanquean el paso a las mesas. La lona queda
  // por encima de la cámara y de los comensales que se levantan.
  for(let i=0;i<6;i++){
    const u=-44.34+i*3.471
    m.box(u,base+1.584,7.927,.08,3.264,.093,marfil,M.metal)
    m.box(u,base+1.961,3.983,.349,4.193,.599,azul,M.plaster)
    m.box(u,base+2.875,5.971,.083,.086,4.286,marfil,M.metal)
    rect(u,7.927,.119,.119,3.264)
    rect(u,4.016,.366,.662,4.146)
    if(i===5)continue
    for(let j=0;j<10;j++)
      m.box(u+.1735+j*.347,base+3.038,5.217,.351,.117,5.852,j%2?verde:0xdfdfba,M.cloth)
    m.box(u+1.736,base+2.921,8.059,3.477,.418,.098,verde,M.cloth)
    for(const z of [2.695,3.127])m.box(u+1.736,base+z,8.116,3.477,.044,.055,cal,M.metal)
    m.box(u+1.736,base+2.925,5.201,1.138,.061,.168,0xffd695,M.lamp)
  }
  soffit(-35.672,5.046,17.402,5.88,base+2.874)
  const pivot=-25.797
  m.box(pivot,base+3.172,5.07,4.512,.467,3.097,azul,M.plaster)
  soffit(pivot,5.07,4.512,3.097,base+2.937)
  for(const u of [-27.398,-23.868]){
    m.box(u,base+1.498,6.311,.385,3.219,.415,azul,M.plaster)
    rect(u,6.311,.414,.415,3.215)
  }
  m.box(pivot,base+3.563,6.589,4.348,.986,.172,marfil,M.metal)
  letters(m,'EL LAGARTO',[pivot,base+3.621,6.699],[1,0],3.839,.471,0x243b53)
  letters(m,'COSTACABANA',[pivot,base+3.248,6.702],[1,0],2.377,.168,azul)
  m.box(pivot,base+4.074,6.684,4.463,.089,.256,azul,M.metal)
  m.box(pivot,base+4.024,6.782,3.862,.035,.075,0xffe6a8,M.lamp)
  // Murete azul, tejas y empalizada. La entrada queda a la derecha.
  m.box(-34.329,base+.342,8.008,20.279,.862,.241,cielo,M.plaster)
  rect(-34.329,8.008,20.279,.237,1.749)
  for(let i=0;i<96;i++){
    const x=-44.31+.21*i
    m.post(x,base+.785,8.002,.96,.073,madera,M.iroko,6)
    m.ellipsoid(x,base+.781,8,.112,.085,.182,0xd68144,M.plaster,6,3)
  }
  for(const t of [.918,1.59])m.box(-34.329,base+t,7.958,20.279,.085,.094,madera,M.iroko)
  for(let i=0;i<4;i++){
    const x=-30.991-i*3.186
    s.at(x,8.179,0,()=>maceta(m,0,.033,0,.25,0xf7a537))
    s.prop(x,8.179,.245,.59)
  }
  s.at(-20.88,5.18,0,()=>chumbera(m,0,0,0,1.158,s.rng))
  s.prop(-20.88,5.18,.464,1.582)
  for(const x of [-39.445,-29.211,pivot])city.fixture(p(x,6.754),y+base+2.692,.61)
  let silla
  for(let j=0;j<5;j++){
    const u=-28.698-j*3.471
    const libre=mesaCalle(s,u,5.481,-Math.PI/2,j,null,j%2?marfil:0xffe595,base+.024-h(u,5.481))
    if(!j)silla=libre
  }
  return silla
}

export function lagarto(world,origen){
  const {city}=world,finca=fincasCentro(city),b=finca(7400.68,216.9)
  const t=b?.facades?.get(4)?.find(t=>t.title==='El Lagarto')
  if(!t)return
  // El rectángulo de la cubierta ligera venía como un almacén
  // cerrado. Su altura libre coincide con la cara inferior del toldo.
  const toldo=finca(7407.4,229.54)
  if(toldo && !toldo.facades){
    toldo.minHeight=2.948
    toldo.height=3.238
    toldo.modelled=true
  }
  colocar(t,b,4,4.314,7.361)
  t.number='61'
  t.aliases='Costacabana mexicano mejicano'
  for(const local of [b,finca(7383.64,220.88),finca(7392.11,211.49),finca(7394.59,232.99),finca(7400.88,230.01)]){
    if(!local || local!==b && local.facades)continue
    local.modelo=salones
    local.height=4.418
  }
  let silla
  forecourt(world,origen,s=>{silla=terraza(s)},51,224)
  return {t,silla}
}
