import { M } from './mesh.js'
import { nearest, offset } from './math.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { swings } from './columpios.js'
import { arboles, rueda, senda, solado } from './plazas.js'
import { settleGarden } from './suelo.js'
import { linkFootpaths } from './enlaces-pie.js'
import { connectStreet, walkingPath } from './paseos.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'
import { libre, paño } from './levante-arquitectura.js'
import { cal } from './levante-jardin.js'
import { pabellones } from './levante-puche-itaca.js'
import { cancha } from './levante-puche-pista.js'

const arena=0xe6d0b1,azul=0x245d81,rojo=0xc94836
const colores=[rojo,azul,0xe29d3b,0x297967]
const entradaLocal=[[-42.21,-33.988],[-37.752,-32.8],[-25.52,-32.8]]

// Cerramiento de barrotes de colores sobre un zócalo de fábrica.
function valla(site,x,z,w,a=0){
  if(w>8){
    // Escalonar el zócalo al subir desde la calle hasta el campo.
    for(const s of [-1,1])valla(site,...offset([x,z],s*w/4,0,a),w/2,a)
    return
  }
  const {at,m,rect}=site
  at(x,z,a,()=>{
    m.box(0,.054,0,w,.924,.17,0xc0ad8e,M.plaster)
    m.box(0,.533,0,w,.097,.241,arena,M.marble)
    paño(m,0,1.972,0,w,2.788,0xb6b8b8,M.rail,[0,0,w*.914,1])
    const n=Math.ceil(w/.572)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      paño(m,u,1.239,.024,.123,1.326,colores[i%4],M.metal)
    }
    m.box(0,3.349,0,w,.069,.086,0xa9aba9,M.metal)
    const k=Math.ceil(w/3.5)
    for(let i=0;i<=k;i++)m.box(w*(i/k-.5),1.961,0,.087,2.793,.088,0x8c9495,M.metal)
  })
  rect(x,z,w,.223,3.39,a)
}

function cancela({at,m,rect,soffit,h},x,z,a){
  at(x,z,a,()=>{
    for(const s of [-1,1]){
      m.box(1.803*s,1.502,0,.15,3.834,.168,rojo,M.metal)
      rect(...offset([x,z],1.803*s,0,a),.17,.184,3.42)
    }
    m.box(0,3.061,0,3.64,.736,.153,azul,M.metal)
    for(const s of [-1,1])letters(m,'PISTA EL PUCHE',[0,3.056,s*.096],[s,0],3.305,.505,cal)
  })
  soffit(x,z,3.64,.153,h(x,z)+2.693,a)
}

function patio(site){
  const {city,tree}=site
  const suelo=[[-25.55,-35.629],[25.55,-35.629],[25.55,-13.952],[-25.55,-13.952]]
  solado(site,suelo,arena,M.paving,-.024)
  if(city.survey){
    valla(site,-22.137,-35.313,6.826)
    valla(site,-13.803,-35.313,2.634)
    cancela(site,-16.922,-35.313,0)
    valla(site,-25.55,-24.656,21.313,Math.PI/2)
  }else{
    // En el plano aproximado la acera llega desde la glorieta.
    senda(site,entradaLocal,3.208,arena,M.paving,-.018)
    valla(site,-19.071,-35.313,12.958)
    valla(site,-25.55,-22.5,17,Math.PI/2)
    cancela(site,-25.55,-32.8,Math.PI/2)
  }
  valla(site,15.711,-35.313,19.678)
  valla(site,25.55,-24.656,21.313,Math.PI/2)
  const zona=[[-24.936,-31.58],[-17.361,-31.58],[-17.361,-23.668],[-24.936,-23.668]]
  solado(site,zona,0x588f7b,M.rubber,.008)
  solado(site,rueda(-21.166,-27.562,2.613,24,2.999),0xbf5e4d,M.rubber,.024)
  swings(site,-21.166,-27.562)
  arboles(site,[[21.618,-29.53],[21.742,-20.56],[16.651,-25.83,6.652]],'extendida',7.19)
  for(const z of [-29.36,-20.65])tree(19.963,z,'bench',.94,-Math.PI/2)
}

function* recorrido(city,p,seat){
  const real=city.survey
  const acera=real?[p(-16.922,-35.919)]:[...entradaLocal.map(([u,v])=>p(u,v)),p(-16.922,-32.8)]
  const llegada=[...acera,p(-16.922,-20.334),p(-12.806,-16.741)]
  const itaca={key:'Itaca',description:'Centro Vecinal de El Puche · Ítaca',
    nombres:['El Puche','Centro Vecinal de El Puche','Asociación Ítaca'],aliases:['Mar de Alborán','El Puche Sur'],
    access:p(-11.037,-10.161),face:p(-1.733,-21.956),pitch:-.072,hour:15.23}
  const mural={key:'MuralPuche',description:'Murales de Ítaca · Unidos por el cambio',
    aliases:['Impulsa2','Siempre juntos','Mural de El Puche'],
    access:p(7.661,-12.741),face:p(7.115,-20.636),pitch:-.052,hour:14.81}
  const grada={key:'PistaPuche',description:'Grada de la pista de El Puche',
    aliases:['Polideportivo de El Puche','Pistas de El Puche','Baloncesto en El Puche'],
    access:offset([seat.x,seat.z],0,-1.114,seat.yaw),face:p(12.558,0),pitch:.045,hour:16.184,seat,
    activityInfo:{id:'PartidoPuche',group:'games',title:'Ver el partido de El Puche',icon:'stadium',
      venue:'Pista polideportiva de El Puche',aliases:'baloncesto básquet basket dos contra dos Ítaca',
      hint:'Sigue los pases y los tiros a canasta desde la grada. Baja los escalones para acercarte a la pista.'}}
  const {points,edges,leg}=walkingPath(itaca.access)
  const paso=p(-3.157,-17.421)
  leg('Centro Vecinal de El Puche',p(-5.366,-17.461),paso,mural.access)
  leg('Pista polideportiva de El Puche',p(0,0),p(5.382,7.767),p(14.43,10.787))
  leg('Grada de El Puche',grada.access)
  // El GPS en coche se queda en la calle. Desde la puerta se puede
  // entrar por el patio sin pasar por detrás de las porterías.
  connectStreet(city,itaca,...llegada)
  const calles=[]
  if(itaca.streetWalk)calles.push(itaca.streetWalk)
  if(real){
    const lateral={description:'Pasaje de Ítaca',access:paso}
    connectStreet(city,lateral,p(-3.157,-35.919))
    if(lateral.streetWalk)calles.push(lateral.streetWalk)
  }
  const carAccess=itaca.streetWalk?.points[0]
  const onCrossing=(x,z)=>calles.some(({points})=>nearest(x,z,points[0],points[1]).d<1.587)
  const paseo=itaca.parkWalk=grada.parkWalk={points,edges,activity:'PaseoPuche',
    from:'Centro Vecinal de El Puche',to:'Grada de la pista',hour:itaca.hour,onCrossing,
    aliases:'Ítaca murales Mar de Alborán baloncesto',
    hint:'Pasa junto a los murales de Ítaca, cruza la pista y sube a la grada para ver el partido'}
  for(const v of [itaca,mural,grada]){
    if(v!==itaca)connectStreet(city,v,...llegada,...points.slice(0,points.indexOf(v.access)))
    if(carAccess)Object.assign(v,{carAccess,continueOnFoot:true})
    vistaBarrio(city,'El Puche',v)
  }
  rotuloPasaje(city,'El Puche','Pista polideportiva de El Puche',p(-14,0),p(14,0),10.687)
  rotuloPasaje(city,'El Puche','Centro Vecinal de El Puche',p(-17,-18.551),p(14,-18.551),4.423)
  yield* linkFootpaths(city,[paseo],[],calles,onCrossing)
}

export function* centroPuche(world){
  const {city}=world,real=city.survey
  if(!real && city.map.source!=='local')return
  const origen=real?[2905.425,-392.835,-.071]:[2942,-364,-.514]
  const [x,z,a]=origen,p=(u,v)=>offset(origen,u,v,a)
  const vacio=real?libre(city,...p(0,-.4),54,39.6,a):libre(city,...p(0,-7.7),54.7,55.25,a)
  if(!vacio || !pabellones(city,p))return
  const first=city.streetProps.length
  city.land.platform(x,z,26.5,19.4,a,7.3)
  forecourt(world,origen,patio,57,236)
  yield
  let seat
  forecourt(world,origen,site=>{seat=cancha(site)},35,328)
  settleGarden(city,first)
  yield
  yield* recorrido(city,p,seat)
}
