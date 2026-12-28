import { linen } from './brisa.js'
import { forecourt } from './forecourt.js'
import { maceta, paño } from './levante-arquitectura.js'
import { buganvilla, cal, naranjo } from './levante-jardin.js'
import { ventana } from './levante-puche-norte.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { settleGarden, surface } from './suelo.js'

const azul=0x346971,barro=0xaa6042,beige=0xeedbc1,madera=0x985e3e
const tonos=[0x477598,0xf6d688,0xd58475,cal,0x71a1a0]

function colada(m,y,w){
  const pt=t=>[(t-.5)*w,y-.139*Math.sin(t*Math.PI),.627]
  for(const s of [-1,1])m.tube([s*w/2,y-.124,.051],pt((s+1)/2),.024,.023,azul,M.metal,6)
  for(const [i,c] of tonos.entries()){
    const n=tonos.length,a=pt((i+.064)/n),b=pt((i+.947)/n)
    m.tube(pt(i/n),pt((i+1)/n),.012,.013,azul,M.rubber,4,false)
    linen(m,a,b,i%2?1.031:.736,c)
    for(const [x,h,z] of [a,b])m.box(x,h,z,.039,.107,.041,madera,M.iroko)
  }
}

// Los dos testeros dejan el paso hacia la calle por debajo de un
// dúplex. La luz entra por el patio abierto entre las dos hileras.
function testero(site,signo){
  const {m,h,rect,soffit,p,city,y}=site
  const z=signo*9.472,nivel=h(0,z),fondo=9.18,ancho=6.522
  const bajo=nivel+3.325,azotea=nivel+9.874
  m.box(0,(bajo+azotea)/2,z,ancho*2,azotea-bajo,fondo,cal,M.plaster)
  m.box(0,bajo-.031,z,ancho*2+.039,.179,fondo+.119,beige,M.marble)
  m.box(0,azotea-.003,z,ancho*2+.094,.218,fondo+.16,beige,M.marble)
  soffit(0,z,ancho*2,fondo,bajo-.128)
  for(const s of [-1,1]){
    const x=s*5.129,w=2*(ancho-Math.abs(x))
    m.box(x,nivel+1.153,z,w,4.417,fondo,cal)
    rect(x,z,w,fondo,3.456)
    m.at(pose(s*(5.129-w/2),nivel,z,s*Math.PI/2),()=>{
      paño(m,0,.165,.027,fondo,.881,barro,M.porcelain,[0,0,fondo,.896])
      paño(m,.804,.997,.042,1.203,2.411,azul,M.iroko)
      ventana(m,-1.426,1.681,1.529,1.22,7+s,true,true)
      ventana(m,2.933,1.681,1.143,1.22,6+s,true,true)
    })
    m.at(pose(0,nivel,z+s*fondo/2,s>0?0:Math.PI),()=>{
      for(let j=0;j<2;j++){
        for(let i=0;i<4;i++)ventana(m,(i-1.5)*3.231,5.091+j*3.149,1.537,1.454,i+3*j+3+s+signo,true)
      }
      for(const u of [-5.112,5.112])ventana(m,u,1.593,1.472,1.457,12+s+signo,true,true)
      if(s!==signo)colada(m,5.624,4.564)
      m.box(0,6.551,.063,ancho*2,.141,.129,cal)
      m.tube([-ancho,6.34,.073],[ancho,6.34,.073],.027,.023,azul,M.rubber,5)
    })
  }
  m.box(0,bajo-.175,z,1.173,.132,.307,0xffdb94,M.lamp)
  city.fixture(p(0,z),y+bajo-.267,.98)
}

function patios(site){
  const {m,rect,at,soffit,tree,rng,h,p,city,y,patch}=site
  const real=city.survey,largo=real?14.547:7.092
  patch(0,0,13.418,largo*2,0xf1d1a5,M.tile,-.036,3.758)
  surface(site,[[-6.709,-largo],[-6.709,largo],[6.709,largo],[6.709,-largo]],-.036)
  for(const s of [-1,1]){
    patch(s*2.636,0,.249,largo*2,barro,M.brick,-.018,2.057)
    patch(0,s*4.156,5.108,.238,barro,M.brick,-.016,2.057)
    patch(0,s*3.869,5.132,.113,azul,M.porcelain,-.016,2.057)
    naranjo(site,-3.645,s*2.909,.843)
    if(real)testero(site,s)
  }
  // Sombra de listones, flores en macetas y dos enredaderas que
  // trepan por los pilares. La colada se mueve con la brisa del juego.
  const nivel=h(3.721,0)
  for(const s of [-1,1]){
    const z=s*4.787
    for(const x of [2.26,5.811]){
      m.box(x,nivel+1.276,z,.217,3.131,.224,cal)
      rect(x,z,.217,.224,2.878)
      m.box(x,nivel+.211,z,.304,.694,.309,azul,M.porcelain)
    }
    m.box(4.036,nivel+2.768,z,4.119,.202,.192,madera,M.iroko)
    at(5.302,2.975*s,0,()=>maceta(m,0,-.055,0,.337,s<0?0xd54772:0xd9a642))
    rect(5.302,2.975*s,.601,.601,.552)
  }
  for(const x of [2.26,5.811])m.box(x,nivel+2.803,0,.134,.18,9.854,madera,M.iroko)
  for(let i=-13;i<=13;i++)m.box(4.036,nivel+2.917,i*.355,4.022,.129,.232,madera,M.iroko)
  soffit(4.036,0,4.035,9.621,nivel+2.651)
  m.box(4.328,nivel+2.734,0,.119,.232,.718,0xffdc90,M.lamp)
  city.fixture(p(4.328,0),y+nivel+2.526,.797)
  m.box(6.03,nivel+1.013,0,.199,2.629,9.731,cal)
  rect(6.03,0,.199,9.731,2.373)
  m.box(6.03,nivel+2.357,0,.239,.107,9.759,barro,M.brick)
  m.box(5.906,nivel+.217,0,.051,.966,9.717,azul,M.porcelain)
  // Los pilares centrales quedan detrás del banco y de la cámara.
  for(const s of [-1,1]){
    m.box(5.811,nivel+1.252,s*2.056,.191,3.036,.189,cal)
    rect(5.811,s*2.056,.191,.189,2.897)
    at(5.652,s*2.021,Math.PI/2,()=>buganvilla(m,0,0,0,s,rng))
  }
  at(-5.778,0,-Math.PI/2,()=>{
    m.box(0,.646,0,9.58,2.435,.319,cal)
    m.box(0,1.873,0,9.706,.111,.363,barro,M.brick)
    paño(m,0,.542,.169,9.548,1.377,azul,M.porcelain,[0,0,5,.722])
    for(const s of [-1,1])m.box(s*2.544,1.167,.013,.147,3.457,.162,cal)
    colada(m,2.844,5.109)
  })
  rect(-5.778,0,.32,9.58,1.95)
  const seat=tree(4.271,0,'bench',.944,-Math.PI/2)
  if(seat)seat.neighbourhood='El Puche'
  site.seat=seat
}

export function patioPuche(world,via){
  const {city}=world,primero=city.streetProps.length
  const centro=city.survey?via.p(74.657,17.832):via.p(73.224,14.467)
  const {seat,p}=forecourt(world,[...centro,via.a],patios,19,241)
  settleGarden(city,primero)
  return {seat,centro,acceso:p(3.192,0),face:p(-4.75,-1.407)}
}
