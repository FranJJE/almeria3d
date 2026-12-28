import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { ventana } from './levante-puche-norte.js'
import { distance, offset, pose } from './math.js'
import { M } from './mesh.js'
import { escaleraPuche } from './puche-escalera.js'

const cal=0xfffaeb,crema=0xeedac0,sombra=0xd6c6b3,barro=0xaa6645,azul=0x28445d
const colores=[0x4c8276,0xbd6b4d,0x366980,0x825c52]
const calles=[
  ['Malagueñas',2839.88,-454.61,16.523],
  ['Romances',2841.89,-491.42,14.561],
  ['Tangos',2839.98,-527.08,13.553],
  ['Tonás',2836.02,-563.9,14.245],
  ['Soleares',2831.9,-599.6,15.151],
  ['Seguirillas',2827.05,-633.33,16.275],
  ['Verdiales',2823.14,-670.64,16.435]
]

function eje(x,z,a){
  return {x,z,a,p:(u,v)=>offset([x,z],u,v,a)}
}

// La pasarela une la planta de acceso de dos dúplex altos. El pretil y
// la viga enmarcan una abertura alargada por la que se ve la siguiente.
function puente({m,h,p,y,city,soffit},x,d1,d2,tipo,inicio=false){
  const fondo=d1+d2,z=(d2-d1)/2,cota=h(x,0)+(inicio?5.328:6.273)
  const ancho=inicio?3.312:2.245
  m.box(x,cota-.159,z,ancho,.316,fondo,cal,M.plaster)
  m.box(x,cota+2.387,z,ancho+.037,.243,fondo,crema,M.plaster)
  for(const s of [-1,1]){
    const u=x+s*(ancho/2-.078)
    m.box(u,cota+.408,z,.179,.898,fondo,cal,M.plaster)
    m.box(u,cota+.846,z,.216,.094,fondo,barro,M.brick)
    m.box(u,cota+2.151,z,.174,.342,fondo,cal)
    for(const v of [.376-d1,d2-.376])m.box(u,cota+1.414,v,.19,1.219,.318,cal)
    if(!inicio)m.box(u,cota+1.021,z,.038,.058,fondo,colores[tipo%4],M.metal)
  }
  soffit(x,z,ancho,fondo,cota-.326)
  m.box(x,cota-.378,z,.218,.113,1.293,0xffdb94,M.lamp)
  city.fixture(p(x,z),y+cota-.419,inicio?1.13:.77)
}

// Testeros del lado de Mare Nostrum. Las plantas altas vuelan sobre
// el porche, con una hilera de pilares entre el portal y la acera.
function entrada(site,nombre,semilla,local){
  const {m,rect,h,soffit,city,p}=site
  const d=local?5.831:3.244
  const fondo=5.68,tono=colores[semilla%4],vuelo=4.071
  puente(site,0,d+.67,d+.67,semilla,true)
  for(const s of [-1,1]){
    const v=s*(d+fondo/2),cota=h(0,v),bajo=cota+vuelo
    m.box(-.696,bajo+2.841,v,6.673,5.699,fondo,cal)
    m.box(-.631,bajo+.036,v,6.987,.216,fondo+.085,crema)
    m.box(-.679,bajo+6.622,v,5.087,1.918,fondo-.972,cal)
    m.box(-.686,bajo+7.631,v,5.29,.116,fondo-.835,sombra)
    soffit(-.695,v,6.73,fondo,bajo-.079)
    const pilar=s*(d+.973)
    for(const z of [pilar,s*(d+fondo-.339)]){
      const base=h(-2.581,z),alto=bajo-base+.419
      m.box(-2.581,bajo-alto/2,z,.419,alto,.391,cal)
      rect(-2.581,z,.419,.391,alto)
    }
    m.at(pose(-4.046,bajo,v,Math.PI/2),()=>{
      m.box(0,.381,.043,fondo,.062,.047,tono,M.metal)
      m.box(0,.515,.051,fondo,.039,.037,azul,M.rubber)
      paño(m,.578,2.658,.023,.404,.233,crema)
      paño(m,.578,2.658,.031,.298,.137,azul)
      if(s>0){
        m.box(-.04,1.543,.062,3.985,.679,.136,azul,M.metal)
        letters(m,nombre,[-.04,1.543,.139],[1,0],3.765,.492,cal)
      }
    })
    m.at(pose(-.351,bajo,s*(d-.017),s*Math.PI/2+Math.PI/2),()=>{
      ventana(m,.613,2.974,1.622,1.579,semilla+3,true)
    })
    if(!city.buildingAt(...p(3.018,v))){
      m.at(pose(2.651,bajo,v,-Math.PI/2),()=>{
        for(const lado of [-1,1])ventana(m,1.362*lado,2.114,1.289,1.375,semilla+3+lado,true)
        m.box(0,.448,.056,fondo,.133,.122,tono)
      })
      m.at(pose(.654,cota,v,-Math.PI/2),()=>{
        ventana(m,-s*1.163,1.827,1.623,1.329,semilla+3,true,true)
        paño(m,s*1.075,1.026,.041,1.133,2.542,tono,M.metal)
        m.box(s*1.075,2.394,.129,1.369,.121,.291,cal)
        m.box(0,3.444,.091,4.911,.07,.155,tono,M.metal)
      })
    }
    // La cancela queda recogida bajo la parte volada, libre del giro
    // de los coches que entran desde la avenida.
    const u=.477,q=d+2.87
    m.box(u,cota+1.659,s*q,.323,4.939,5.239,crema)
    rect(u,s*q,.323,5.239,vuelo)
    m.at(pose(u-.18,cota,s*q,Math.PI/2),()=>{
      const dx=1.114*s
      paño(m,dx,1.385,.056,1.722,2.988,tono,M.shutter,[0,0,1.72,3])
      paño(m,dx,1.385,.078,1.683,2.92,cal,M.rejilla,[0,0,14,24])
      ventana(m,-dx,1.712,1.697,1.397,7+semilla,true,true)
      m.box(0,3.211,.141,.466,.145,.288,0xffdc9e,M.lamp)
    })
  }
}

// Comprobar las dos fachadas antes de apoyar la pasarela. En los huecos
// de la cartografía se conserva el paso a los patios interiores.
function anclaje(city,p,x,s){
  for(const d of [3.74,4.418,5.146,6.427,7.683,8.272]){
    const b=city.buildingAt(...p(x,s*d))
    if(b?.puche?.sector==='sur' && b.height>9.314)return d+.413
  }
}

function* calleGalerias(world,via,nombre,inicio,largo,semilla,local){
  const {city}=world,{p,a}=via
  forecourt(world,[...p(inicio,0),a],s=>entrada(s,nombre,semilla,local),19,372)
  yield
  const tramos=[]
  for(let u=inicio+13.917;u<largo-9;u+=14.108){
    const norte=anclaje(city,p,u,-1),sur=anclaje(city,p,u,1)
    if(norte && sur)tramos.push([u,norte,sur])
  }
  for(let i=0;i<tramos.length;i+=3){
    const grupo=tramos.slice(i,i+3)
    const mitad=(grupo[0][0]+grupo.at(-1)[0])/2
    forecourt(world,[...p(mitad,0),a],s=>{
      for(const [u,norte,sur] of grupo)puente(s,u-mitad,norte,sur,i+semilla)
    },grupo.at(-1)[0]-mitad+13,319)
    yield
  }
}

// Tomar el eje físico de cada calle, incluida su pequeña diferencia de
// ángulo con las demás. El plano sencillo tiene una sola hilera transversal.
export function* galeriasPuche(world){
  const {city}=world,real=city.survey
  const vias=[]
  if(real){
    for(const [i,[nombre,x,z,entrada]] of calles.entries()){
      const e=city.net.nearest(x,z,{drive:true,radius:.4,filter:e=>e.road.name==='Calle '+nombre})?.e
      if(!e || distance(e.a,[x,z])>.03 || e.len<96)return
      const via=eje(x,z,Math.atan2(e.dz,e.dx))
      vias.push(via)
      yield* calleGalerias(world,via,nombre,entrada,e.len,i,false)
    }
  }else{
    const via=eje(2876,-571,Math.atan2(126,43))
    vias.push(via)
    yield* calleGalerias(world,via,'El Puche',35.631,114,0,true)
  }
  const {p,a}=vias[0],x=real?53.24:87.45,v=real?3.679:6.933
  const escalera=escaleraPuche(world,[...p(x,v),a])
  return {vias,escalera}
}
