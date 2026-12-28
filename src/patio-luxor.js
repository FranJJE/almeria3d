import { forecourt } from './forecourt.js'
import { numero } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { maceta, parcela, reja, volumen } from './levante-arquitectura.js'
import { buganvilla } from './levante-jardin.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { mesaCalle } from './terrazas-centro.js'
import { ventana } from './ventanas.js'

const rojo=0xaa4934,hierro=0x323234,cal=0xf9efdc,banda=0xbf301f

function salon(m,b,city,detalle){
  return volumen(m,b,city,rojo,({i,w,base,wall})=>{
    wall()
    if(i!==2 && i!==3)return
    ventana(m,0,base+1.311,.046,w-.416,2.526,cal,0x35424b,detalle,i===2?3:5,true)
    if(i===3){
      m.box(0,base+3.156,.136,5.25,.875,.202,banda,M.metal)
      letters(m,'LOS AMIGOS',[0,base+3.153,.249],[1,0],4.673,.471,cal)
    }
  },b.height,0xd4c0af)
}

function patio(s){
  const {m,p,h,y,a,city,soffit,rect}=s,base=h(49,2)+.087
  m.box(47.772,base-.274,.478,15.383,.548,15.596,0xd2c7af,M.tile)
  city.addStep(...p(47.772,.478),15.383,15.596,a,y+base)
  // El paño blanco llega al muro, pero deja un pasillo entre el
  // extremo de las mesas y la puerta del local del fondo.
  const x=44.262,z=.124
  m.box(x,base+2.873,z,6.338,.306,14.364,cal,M.metal)
  soffit(x,z,6.338,14.364,base+2.72)
  for(const u of [41.269,47.253]){
    m.box(u,base+2.693,z,.128,.296,14.451,cal,M.metal)
    for(const v of [-6.951,-3.489,.021,3.535,7.194]){
      m.box(u,base+1.362,v,.127,2.823,.142,cal,M.metal)
      rect(u,v,.147,.147,2.963)
    }
  }
  for(const v of [-4.6,.02,4.623]){
    m.box(x,base+2.688,v,1.598,.066,.148,0xffdb94,M.lamp)
    city.fixture(p(x,v),y+base+2.521,.48)
  }
  // Mampostería roja, reja de forja y dos hojas abiertas hacia dentro.
  const puerta=48.51
  for(const [l,r] of [[37.16,puerta-1.144],[puerta+1.144,56.125]]){
    const u=(l+r)/2,w=r-l
    m.box(u,base+.353,8.279,w,1.244,.236,rojo,M.rock)
    m.box(u,base+.953,8.279,w,.085,.275,rojo,M.plaster)
    reja(m,u,base+1.348,8.279,w,.732,hierro)
    rect(u,8.279,w,.234,1.73)
  }
  for(const sign of [-1,1]){
    const u=puerta+sign*1.152
    m.box(u,base+1.007,8.279,.316,2.808,.456,rojo,M.rock)
    rect(u,8.279,.321,.456,2.442)
    m.at(pose(u,base,7.638,Math.PI/2),()=>reja(m,0,.919,0,1.093,1.776,hierro))
    rect(u,7.638,.121,1.117,1.794)
  }
  m.box(puerta,base+2.281,8.279,2.656,.266,.554,rojo,M.plaster)
  soffit(puerta,8.279,2.641,.557,base+2.148)
  for(let i=0;i<17;i++){
    const u=puerta+(i-8)*.16
    m.tube([u,base+2.413,7.832],[u,base+2.349,8.689],.093,.082,0xd0794e,M.plaster,6)
  }
  m.at(pose(49.66,base,8.423),()=>numero(m,0,1.763,'79',0x214158))
  m.post(47.36,base+2.439,8.192,1.748,.048,cal,M.metal,6)
  m.box(45.885,base+3.672,8.189,3.054,.939,.157,banda,M.metal)
  letters(m,'CAFÉ BAR',[45.885,base+3.891,8.281],[1,0],1.853,.217,cal)
  letters(m,'LOS AMIGOS',[45.885,base+3.523,8.281],[1,0],2.667,.313,cal)
  let silla
  for(const [j,v] of [5.134,1.875,-1.736,-4.917].entries()){
    const u=45.193
    const libre=mesaCalle(s,u,v,-Math.PI/2,j,null,j%2?cal:banda,base+.018-h(u,v))
    if(!j)silla=libre
  }
  for(const v of [-3.968,.076,4.109]){
    maceta(m,54.042,base,v,.361,0xd54d56)
    s.prop(54.042,v,.378,.815)
  }
  for(const [u,v,d] of [[40.153,1.846,12.784],[55.382,.391,15.72]]){
    m.box(u,base+.511,v,.221,1.695,d,rojo,M.rock)
    m.box(u,base+1.348,v,.261,.079,d,cal,M.plaster)
    rect(u,v,.229,d,2.025)
    m.at(pose(u,base+1.709,v,Math.PI/2),()=>reja(m,0,0,0,d,.691,hierro))
    for(let i=0;i<3;i++){
      const z=v+(i-1)*3.687
      m.at(pose(u+(u<x?.268:-.268),base,z,Math.PI/2),()=>buganvilla(m,0,0,0,1,s.rng))
    }
  }
  return silla
}

export function patioAmigos(world,p,giro){
  const {city}=world
  const porche=parcela(city,7471.12,192.15,''),local=parcela(city,7467.66,181.18,'')
  if(!porche || !local)return
  // El extracto identifica las dos piezas como comercio. Sustituimos
  // ambos escaparates automáticos por el salón y su porche abierto.
  delete porche.comercio
  delete local.comercio
  porche.modelled=true
  porche.minHeight=2.803
  porche.height=3.114
  local.modelo=salon
  local.height=3.874
  let silla
  forecourt(world,[...p(0,0),giro],s=>{silla=patio(s)},63,223)
  return silla
}
