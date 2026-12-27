import { accesoNorte, rotonda, templeteLocal, templeteReal } from './andarax-plan.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { mata } from './levante-jardin.js'
import { heading, offset, pose, TAU } from './math.js'
import { M, tint, UP } from './mesh.js'
import { walkway } from './suelo.js'

const tinta=0x28444c,azul=0x206980,crema=0xf2eed7,madera=0x925432,ladrillo=0xb9623b

// Interpretación del panel municipal. Lago al norte del paseo, itinerario
// rojo y franja azul en un tablero sobre dos pies de madera.
function panel({m,at,rect},u,v,a){
  at(u,v,a,()=>{
    for(const s of [-1,1])m.box(s*1.193,1.046,0,.142,2.573,.146,madera,M.iroko)
    m.box(0,1.566,0,2.856,1.532,.132,madera,M.iroko)
    m.box(0,1.566,.076,2.748,1.446,.042,crema,M.plaster)
    m.box(-1.184,1.566,.101,.376,1.448,.011,azul,M.plaster)
    letters(m,'ALMERÍA',[-1.184,2.074,.12],[1,0],.326,.095,crema)
    letters(m,'PARQUE DEL ANDARAX',[.173,2.061,.12],[1,0],2.116,.19,tinta)
    letters(m,'CAMINO DEL SAUCE',[.172,1.021,.12],[1,0],1.216,.1,tinta)
    m.ellipsoid(.153,1.481,.113,1.024,.28,.009,0xc0cf92,M.plaster,18,4)
    for(let i=0;i<24;i++){
      const p=t=>[.157+.943*Math.cos(t),1.481+.195*Math.sin(t)+.027*Math.sin(t*5),.135]
      m.tube(p(i*TAU/24),p((i+1)*TAU/24),.012,.012,ladrillo,M.plaster,4,false)
    }
    m.ellipsoid(.789,1.469,.14,.181,.118,.007,0x5289ae,M.plaster,9,4)
    m.ellipsoid(.773,1.444,.152,.057,.043,.005,crema,M.plaster,7,3)
    for(const s of [-1,1])m.box(0,1.565+s*.755,.04,2.927,.066,.226,madera,M.iroko)
  })
  rect(u,v,2.934,.224,2.35,a)
}

// Los letreros pequeños de madera van a pie de camino.
function tablilla(site,u,v,a,texto){
  const {m,at,rect,p,city}=site
  if(city.collision(...p(u,v),1.04))return
  at(u,v,a,()=>{
    for(const s of [-1,1])m.box(.853*s,.152,0,.112,.668,.089,madera,M.iroko)
    m.at(pose(0,.419,.038,0,.581),()=>{
      m.box(0,0,0,2.113,.371,.073,0xc47c4c,M.iroko)
      letters(m,texto,[0,0,.041],[1,0],1.978,.141,0x261e1b)
    })
  })
  rect(u,v,2.15,.283,.58,a)
}

function entrada(site){
  const {m,rect,at}=site
  // Dejar visible el carril del Tilo a los dos lados de la entrada.
  walkway(site,[[0,-12.969],[0,-5.921]],6.476,0xe5d6be,M.paving,.013)
  walkway(site,[[0,-2.841],[0,.138]],6.787,0xe5d6be,M.paving,.013)
  panel(site,4.318,1.779,2.438)
  for(const s of [-1,1]){
    const x=2.86*s
    at(x,-8.311,0,()=>{
      m.post(0,-.196,0,.992,.083,tinta,M.metal,8)
      m.post(0,.691,0,.044,.086,crema,M.metal,8)
      m.ellipsoid(0,.796,0,.086,.051,.086,tinta,M.metal,8,4)
    })
    rect(x,-8.311,.177,.177,.856)
  }
  tablilla(site,-3.858,6.851,Math.PI-.573,'CAMINO DEL SAUCE')
}

function aparcamiento(site){
  // La ortofoto muestra vehículos en batería entre Jaúl Bajo y el carril.
  // El último hueco queda antes de la bifurcación de peatones y bicicletas.
  const {patch,bays}=site
  patch(0,0,16.046,5.195,0xbbafa0,M.paving,-.058)
  bays(0,0,0,6,2.583,.665)
}

function arriate(site,u,v,a,l){
  const {m,p,at,city,rect,rng}=site
  const ocupa=(x,z)=>city.net.surface(x,z,.724) || city.collision(x,z,.83) ||
    city.vega.andarax.senderos?.surface(x,z,.968)
  const n=Math.ceil(l/.561)
  for(let i=0;i<=n;i++){
    const [x,z]=p(...offset([u,v],(i/n-.5)*l,0,a))
    if(ocupa(x,z))return
  }
  const alto=.691
  at(u,v,a,()=>{
    m.box(0,.19,0,l,.868,.991,ladrillo,M.brick)
    m.box(0,alto-.065,0,l+.033,.134,1.044,0xc97a47,M.brick)
    m.box(0,alto,0,l-.217,.026,.813,0x6d573c,M.dirt)
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*l,r=.442+rng()*.382
      const color=i%4===0?0xf9aa53:i%3===0?0xc6503b:0xf5df9e
      mata(m,x,alto+.012,(rng()-.5)*.242,r,color,rng)
      if(i%4===1)m.ellipsoid(x,.823,0,.523,.677,.484,tint(0x54834e,.81+rng()*.47),M.plaster,7,4)
      m.quad([x-.651,.727,-.12],[x+.593,.724,-.243],[x+.672,.811+1.236*r,.149],[x-.635,.831+1.236*r,.134],
        0x94be87,M.tree,[0,0,1,.756],UP)
    }
  })
  rect(u,v,l,1.041,.719,a)
}

function maceteros(site){
  for(const s of [-1,1]){
    for(const v of [-10.54,.236,10.452])arriate(site,3.257*s,v,Math.PI/2,8.558)
    arriate(site,7.982*s,14.427,0,9.079)
  }
}

function jardinTemplete(site){
  // Zócalo de ladrillo bajo y vegetación en los sectores de la corona
  // que dejan libres la escalera y la entrada a las pérgolas metálicas.
  for(const i of [0,1,7,8,9,12,13,16,17]){
    const a=TAU*i/22
    arriate(site,...offset([0,0],0,18.947,a),a,4.801)
  }
}

export function* accesosAndarax(world){
  const {city}=world
  if(city.survey){
    const a=heading(accesoNorte[3],accesoNorte[2])
    forecourt(world,[...accesoNorte[2],a],entrada,18,242)
    forecourt(world,[3011.422,1366.231,.1629],aparcamiento,14,214)
    yield
    forecourt(world,[3019.917,1625.988,.008],maceteros,22,208)
    forecourt(world,[...rotonda,0],site=>{
      tablilla(site,-14.141,-9.955,.568,'CAMINO DE LA BORRAJA')
      // Tras el desvío, fuera de la curva del sendero.
      tablilla(site,16.602,-1.17,-1.885,'CAMINO DEL SAUCE')
    },21,154)
  }else{
    forecourt(world,[3052,1712,0],site=>{
      panel(site,4.731,-4.327,1.203)
      walkway(site,[[0,0],[34.55,3.17]],4.554,0xe1c89d,M.sand,.009)
    },41,226)
  }
  yield
  forecourt(world,[...(city.survey?templeteReal:templeteLocal),0],jardinTemplete,25,244)
  yield
}
