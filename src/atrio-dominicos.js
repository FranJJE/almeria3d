import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { ribbon, walkLevel } from './suelo.js'

const hierro=0x293133

// Las dos macetas flanquean los faroles de la portada, retiradas del
// paso al claustro. Las flores se agrupan en torno al pie de cada mata.
function jardinera({m,at,rng,prop},x,z){
  at(x,z,0,()=>{
    m.post(0,0,0,.482,.389,0x985139,M.plaster,12,.549)
    m.post(0,.433,0,.085,.582,0xb67558,M.plaster,12)
    m.ellipsoid(0,.785,0,.724,.677,.678,0x3e5b34,M.grass,8,5)
    for(let i=0;i<22;i++){
      const a=i*2.39996,h=.333+i*.047,r=.818-.284*h,u=r*Math.cos(a),v=r*Math.sin(a)
      m.ellipsoid(u,h,v,.253,.227,.232,tint(0x465934,.85+rng()*.49),M.grass,6,3)
      m.ellipsoid(u*1.257,h+.147,v*1.245,.164,.123,.164,i%4?0xac3865:0xede5d7,M.plaster,5,3)
    }
  })
  prop(x,z,.728,1.486)
}

function proyectores({m,h,prop,city,p,y},x,z){
  const b=h(x,z)+.029
  m.post(x,b,z,.581,.166,hierro,M.metal,9,.127)
  m.post(x,b+.567,z,3.985,.081,hierro,M.metal,8,.045)
  for(const v of [.59,2.878,3.72,4.421])m.post(x,b+v,z,.097,.097,hierro,M.metal,7)
  const giro=x<0?.46:-.339
  m.at(pose(x,b+3.592,z,giro),()=>{
    m.box(0,-.198,0,1.164,.077,.068,hierro,M.metal)
    for(const s of [-1,1])m.at(pose(s*.473,0,0,0,-.462),()=>{
      m.box(0,0,0,.414,.366,.149,hierro,M.metal)
      m.box(0,0,-.083,.371,.305,.027,0xffdea6,M.lamp)
    })
  })
  prop(x,z,.171,4.552)
  city.fixture(p(x,1.383),y+h(x,1.383)+4.729,.723)
}

export function atrioDominicos(world,iglesia){
  const {x,z,yaw}=frente(contorno(iglesia),0)
  forecourt(world,[x,z,yaw],site=>{
    const {m,p,city,prop}=site
    jardinera(site,-1.326,.945)
    jardinera(site,6.657,.932)
    proyectores(site,-4.731,6.246)
    proyectores(site,5.227,10.743)
    // Las bandas del adoquinado se alinean con la entrada del templo
    // y quedan enrasadas al cruzar desde la Escuela de Arte.
    for(const u of [1.174,4.22])ribbon(site,[[u,0],[u,16.182]],.102,0xb5967b,M.marble,.044)
    for(const u of [-12.142,-9.843,-7.544,-5.245,-2.946,1.652,3.651,5.65]){
      const v=16.391+u*.217,q=p(u,v)
      if(city.collision(...q,.681) || city.net.surface(...q,.897,true))continue
      const b=walkLevel(city,...q)-site.y
      m.post(u,b-.124,v,.931,.124,hierro,M.metal,8,.093)
      m.post(u,b+.768,v,.066,.099,0xc0c1ba,M.chrome,8)
      m.ellipsoid(u,b+.836,v,.089,.092,.089,hierro,M.metal,7,3)
      prop(u,v,.133,.92)
    }
  },26,148)
}
