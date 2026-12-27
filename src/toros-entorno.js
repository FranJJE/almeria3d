import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { M, UP } from './mesh.js'
import { fundicion } from './figuras-fundicion.js'
import { plant } from './landscape.js'
import { clamp, offset, pose, TAU } from './math.js'
import { paving, surface } from './suelo.js'
import { forecourt } from './forecourt.js'
import { callesToros } from './toros-calles.js'
import { corrales } from './toros-corrales.js'

const gris=0x9c9b95,crema=0xe1d7c6,rojo=0xcc9182,negro=0x393e3d
const paso=TAU/20,media=paso*.5,tangente=Math.tan(media)
const calzada=0x817671

// Los radios siguen las veinte caras desde el zócalo hasta la franja
// de la acera. Hay un único plano de pisada incluso en los encuentros
// en inglete. Se deja el borde que ya dibuja la calle en todo el arco.
function* aceras(world){
  const {city}=world,{x,z,r,a}=city.land.arena
  const m=new LandmarkMesh(),real=city.survey
  const ancho=real?8.413:8.82
  const alto=real?.157:.044
  const losa=(i,u,v)=>{
    const [l,h]=offset([x,z],u*v*tangente,v,a+paso*i)
    return [l,city.land.base(l,h)+alto,h]
  }
  const inicio=real?-6:-10,fin=real?6:9
  city.addStep(x,z,2*(r+ancho+1),2*(r+ancho+1),a,0,(u,v)=>{
    const i=Math.round(-Math.atan2(u,v)/paso)
    if(real && Math.abs(i)>6)return null
    const d=v*Math.cos(i*paso)-u*Math.sin(i*paso)
    if(d<r || d>r+ancho)return null
    return city.land.base(...offset([x,z],u,v,a))+alto
  })
  const lateral=(l,h)=>{
    const baja=q=>[q[0],q[1]-.369,q[2]]
    m.quad(l,h,baja(h),baja(l),gris,M.plaster)
  }
  for(let i=inicio;i<=fin;i++){
    const puerta=i===0 || Math.abs(i)===5
    for(let j=0;j<20;j++){
      const u1=j/10-1,u2=(j+1)/10-1
      const centro=puerta && j>=7 && j<13
      const junta=i===1 || i===5 || i===-5
      const v0=losa(i,u1,r),v1=losa(i,u2,r)
      let l=v0,h=v1
      for(const b of [.64,1.52,2.351,3.291,4.2,5,5.776,6.627,7.416,ancho-.183,ancho]){
        const v=r+b,der=losa(i,u2,v),izq=losa(i,u1,v)
        const tapiz=centro && b<=4.2
        const banda=junta && Math.abs(j-9.5)<3 && b>=5
        const c=b===ancho?gris:tapiz?calzada:banda?rojo:b<=1.52?0xd4cab9:crema
        const t=tapiz?.491:.27
        const punto=q=>m.vertex(q,UP,c,tapiz?M.paving:M.tile,q[0]*t,q[2]*t)
        const k=punto(l)
        punto(izq);punto(der);punto(h)
        m.index(k,k+1,k+2);m.index(k,k+2,k+3)
        if(real && j===0 && i===fin)lateral(l,izq)
        if(real && j===19 && i===inicio)lateral(der,h)
        l=izq;h=der
      }
      lateral(l,h)
    }
    if(i%4===0)yield
  }
  for(const i of [0,5,-5]){
    const yaw=a+i*paso
    const entrada=(u,v)=>offset([x,z],u,v,yaw)
    const desde=24.28,centro=.5*(desde+r),n=Math.ceil((r-desde)/.788)
    const altura=(u,v)=>{
      const h=city.land.base(...entrada(u,v))
      return h+.026+(alto-.026)*clamp((v-desde)/(r-desde),0,1)
    }
    city.addStep(...entrada(0,centro),4,r-desde+.001,yaw,0,(u,v)=>altura(u,v+centro))
    m.at(pose(x,0,z,yaw),()=>{
      const pt=(s,v)=>[s,altura(s,v),v]
      for(let j=0;j<n;j++){
        const l=desde+(r-desde)*j/n,h=desde+(r-desde)*(j+1)/n
        for(const [u,v] of [[-2,-1.34],[-1.34,1.34],[1.34,2]]){
          const c=u===-1.34?0x9b9790:0xb4a99e
          m.quad(pt(u,l),pt(u,h),pt(v,h),pt(v,l),c,M.paving,[l/2.09,u/2.09,h/2.09,v/2.09],UP)
        }
      }
    })
    for(const s of [-1,1]){
      const [u,v]=entrada(s*2.091,r+3.912)
      const y=city.land.base(u,v)+alto
      if(city.collision(u,v,.218))continue
      city.prop('wall',u,v,yaw,.105,.69)
      m.post(u,y-.026,v,.621,.097,negro,M.metal,8,.074)
      m.post(u,y+.473,v,.044,.085,0xe3cda4,M.metal,8)
      m.post(u,y+.591,v,.055,.092,negro,M.metal,8,.071)
    }
  }
  world.attachLandmark(x,z,m,58,309,.126,false)
  yield
}

// El monumento a Relampaguito es un bronce inmóvil en la cabecera de
// Vilches. Modelado de bulto redondo, sin rasgos de retrato.
function bronce(m){
  const verde=0x425f55,luz=0x637b64,oscuro=0x30443f
  const {brazo,cabeza}=fundicion(m,verde,oscuro,luz)
  m.loft([[.824,.158,.121,.011],[.95,.162,.111],[1.09,.138,.101],[1.28,.211,.144,-.016],
    [1.438,.249,.116,-.032],[1.508,.138,.088,-.029],[1.543,.062,.07,-.016]],verde,M.metal,10)
  m.post(-.02,1.476,0,.172,.074,verde,M.metal)
  cabeza(-.012,1.681,.018,.112)
  m.ellipsoid(-.012,1.773,0,.135,.076,.133,oscuro,M.metal,10,5)
  for(const s of [-1,1]){
    const rodilla=[s*.141,.466,.079],pie=[s*(s>0?.265:.195),.102,s*.071]
    m.tube([s*.09,.906,.014],rodilla,.103,.071,verde,M.metal,9)
    m.tube(rodilla,pie,.076,.041,verde,M.metal,9)
    m.ellipsoid(pie[0],.061,pie[2]+.067,.069,.061,.142,oscuro,M.metal,8,4)
    m.ellipsoid(s*.138,1.773,.007,.063,.071,.104,oscuro,M.metal,7,5)
    m.ellipsoid(s*.214-.033,1.433,.013,.081,.072,.113,luz,M.metal,7,4)
    for(let j=0;j<6;j++){
      const k=j/5
      m.ellipsoid(s*(.139+.027*k)-.023,1.166+.221*k,.117,.034,.023,.032,luz,M.metal,6,3)
    }
  }
  brazo([-.231,1.419,.007],[-.306,1.157,-.025],[-.297,.899,.102],.073)
  brazo([.179,1.405,.009],[.253,1.132,.112],[.042,1.021,.17],.073)
  for(let j=0;j<5;j++){
    const u=j*.032
    m.tube([-.252+u*.36,1.317,.026],[-.32+u*.57,.305,.114+u],.045,.082,j%2?verde:luz,M.metal,6)
  }
  m.tube([-.293,.904,.147],[-.412,.025,.253],.018,.011,oscuro,M.metal,6)
  m.tube([.108,1.021,.133],[-.12,.977,.108],.038,.052,oscuro,M.metal,6)
}

function cabecera(world){
  const {city}=world,{x,z,a,r}=city.land.arena
  const real=city.survey
  forecourt(world,[x,z,a],s=>{
    const {m,p,h}=s
    if(!real){
      const camino=[[-2.61,r+8.8],[2.61,r+8.8],[2.61,64.226],[-2.61,64.226]]
      paving(s,camino,crema,M.paving,.044,3.51,[],.884)
      surface(s,camino,.044)
    }
    // El plano de barrio tiene una calzada transversal. Se conserva
    // el eje libre del camino dejando el pedestal a un lado.
    const u=real?-.051:3.88,v=real?62.421:59.719
    const p0=p(u,v)
    if(!city.net.surface(...p0,.91) && !city.collision(...p0,1)){
      const y=h(u,v)+(real?.104:-.063)
      m.at(pose(u,y,v,-.509),()=>{
        m.box(0,.098,0,1.165,.428,1.072,0x43403e,M.granito)
        m.box(0,.327,0,1.241,.071,1.134,0x393536,M.granito)
        m.box(0,.177,.546,.883,.214,.018,0xa58c54,M.metal)
        letters(m,'RELAMPAGUITO',[0,.184,.564],[1,0],.758,.144,0x433622)
        m.at(pose(0,.371,0),()=>bronce(m))
      })
      s.rect(u,v,1.243,1.136,2.23,-.509)
    }
    if(!real)return
    const isleta=[[-.774,55.954],[.774,55.954],[1.366,56.661],[1.373,67.798],[-1.348,67.798],[-1.348,56.661]]
    paving(s,isleta,0xded1b8,M.paving,.156,3.013,[],.823)
    surface(s,isleta,.156)
    for(const q of [-1,1]){
      const x=q*1.214
      for(let j=0;j<13;j++){
        const v=56.982+j*.821
        m.box(x,h(x,v)+.092,v,.212,.193,.821,crema,M.plaster)
      }
    }
  },78,194)
}

// La cuadrícula del plano aproximado deja dos espacios de tierra entre
// la acera poligonal y las calles de Granada y Restoy.
function embocaduras(world){
  const {x,z,a,r}=world.city.land.arena
  for(const s of [-1,1]){
    const yaw=a+s*Math.PI/2,ini=r+8.82
    const [u,v]=offset([x,z],0,ini,yaw)
    forecourt(world,[u,v,yaw],site=>{
      const suelo=s<0?[[-2.814,0],[2.814,0],[2.814,5.17],[-2.814,3.951]]:
        [[-2.318,0],[2.318,0],[7.624,1.688],[11.68,5.173],[10.911,8.589],[1.523,5.584],[-2.318,4.632]]
      paving(site,suelo,crema,M.paving,.044,3.331,[],.771)
      surface(site,suelo,.044)
    },16,178)
  }
}

export function* entornoToros(world){
  yield* aceras(world)
  cabecera(world)
  yield
  if(world.city.survey){
    yield* corrales(world)
    yield* callesToros(world)
    plant(world.city,182.47,-708.49,'tree',6.224,.117)
    plant(world.city,203.76,-704.331,'tree',7.634,.755)
  }else embocaduras(world)
}
