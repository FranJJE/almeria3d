import { forecourt } from './forecourt.js'
import { districtView, mappedBlock } from './parcelas.js'
import { districtRooms } from './rooms.js'
import { cisternRoom } from './aljibe.js'
import { fondo } from './aljibe-bovedas.js'
import { acera, portada } from './santa-isabel-tapia.js'
import { cubierta } from './santa-isabel-cubierta.js'
import { losPinares } from './santa-isabel-pinares.js'
import { paseoSantaIsabel } from './santa-isabel-paseo.js'

const nombre='Depósitos de Santa Isabel'
const barrio='Barrio Alto'

// En el plano incluido el polígono es la cubierta de los dos vasos.
// La tapia pertenece a la misma parcela y sigue otro eje, el de la avenida.
function real(world){
  const altura=1.137
  let plano
  mappedBlock(world,733.11,-729.49,nombre,{height:altura,color:0xedece7,roof:0xf4f3e8},site=>{
    if(Math.sin(site.yaw)>-.83 || site.w<40)return
    const [x,z]=site.point(0,0)
    plano={origen:[x,z,site.yaw],ancho:site.w,profundidad:32.148,alto:altura-site.level(0),
      puerta:[-.886,13.269],giro:.17,izq:-29.69,der:28.126,izquierda:[-30.427,-32.12],derecha:[25.12,-32.12]}
  })
  return plano
}

function aproximado(city){
  // Los tres solares contiguos que ya reserva el plano en esta acera.
  // Se conservan las colisiones de las parcelas y la calzada original.
  const edificios=[[738.88,-731.68],[748.17,-744.25],[757.91,-756.5]].map(([x,z])=>
    city.blocks.cell(x,z).find(b=>!b.modelled && !b.name && Math.hypot(x-b.cx,z-b.cz)<.13))
  if(edificios.some(b=>!b))return
  const {cx,cz}=edificios[1]
  for(const b of edificios)Object.assign(b,{modelled:true,height:3.37,rise:0,name:nombre})
  return {origen:[cx,cz,-.929374],ancho:44.635,profundidad:16.875,alto:3.238,
    puerta:[0,8.981],giro:0,izq:-23.227,der:21.689,izquierda:[-23.23,-8.468],derecha:[21.688,-8.468]}
}

function acceso(site,plano,pt){
  const {city,p,y,a}=site
  const calle=(u,v)=>p(...pt(u,v)),real=city.survey
  const carAccess=real?calle(1.15,12.064):calle(-4.89,9.491)
  const boca=pt(0,1.103)
  const puerta=[boca[0],boca[1]+fondo,real?2.16:1.946,plano.giro]
  const sala=cisternRoom(city,[...p(0,-fondo),a],y+plano.alto-5.731,puerta,carAccess)
  const access=calle(real?2.359:-1.269,real?3.878:2.474)
  const face=calle(real?0:.532,0)
  const opciones={roomId:districtRooms.cistern,carAccess,aliases:'aljibe aljibes agua avenida de Santa Isabel 3 depósito de generales'}
  if(real){
    // El antiguo asiento del barrio caía dentro del recinto cerrado.
    const [x,z]=calle(17.022,5.632)
    opciones.bench=city.prop('bench',x,z,a+plano.giro,.469,.948)
  }
  districtView(city,barrio,nombre,access,face,-.069,opciones)
  return sala
}

export function* santaIsabel(world){
  const {city}=world,plano=city.survey?real(world):aproximado(city)
  if(!plano)return
  let pt
  const site=forecourt(world,plano.origen,site=>{
    pt=portada(site,plano)
    cubierta(site,plano)
    acera(site,pt,plano)
  },61,502)
  yield
  const sala=acceso(site,plano,pt)
  if(city.survey){
    losPinares(world,plano.origen)
    yield
  }
  yield* paseoSantaIsabel(site,pt,sala)
}
