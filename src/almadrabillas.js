import { llegadaCable } from './cable-plan.js'
import { M } from './mesh.js'
import { offset } from './math.js'
import { connectStreet } from './paseos.js'
import { paving, ribbon, settleGarden, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xe6e1d4,hierro=0x57524d

// En la dársena hay pequeñas embarcaciones en seco, detrás de la valla
// y de la hilera de focos. Los cascos se apoyan sobre dos caballetes.
function varadero({m,at,rect,city,p,a},x,z,giro,color,mastil){
  if(!city.site(...p(x,z),2.29,6.42,a+giro,0))return
  at(x,z,giro,()=>{
    const cuadernas=[[-3.211,.045],[-2.562,.684],[-1.147,1.067],[1.262,1.114],[2.748,1.018]]
    const casco=(i,s,v,y)=>{
      const [d,r]=cuadernas[i]
      return [r*s*v,y+Math.max(0,-d-1.6)*.164,d]
    }
    for(const s of [-1,1]){
      for(let j=1;j<cuadernas.length;j++){
        const f=(v,y,u,h,c)=>m.quad(casco(j-1,s,v,y),casco(j,s,v,y),casco(j,s,u,h),casco(j-1,s,u,h),c,M.metal)
        f(.127,.44,.874,.94,0x353942)
        f(.874,.94,1,1.276,color)
        f(1,1.276,1,1.358,cal)
        f(1,1.358,0,1.358,0xcac1ab)
      }
      m.box(0,.468,s*1.374,1.887,.171,.154,hierro,M.metal)
      for(const r of [-1,1])
        m.tube([r*.741,-.12,s*1.374],[r*.452,.713,s*1.374],.074,.074,hierro,M.metal,4,false)
    }
    m.box(0,1.098,2.741,1.986,.487,.062,cal,M.metal)
    m.box(0,1.417,-.128,1.376,.288,2.126,cal,M.metal)
    m.box(0,1.696,-.177,1.283,.279,1.553,0x334a56,M.window)
    m.box(0,1.882,-.179,1.368,.102,1.658,cal,M.metal)
    if(!mastil)return
    m.post(0,1.876,-.756,6.978,.059,0xd1d0ca,M.metal,6,.037)
    for(const v of [-2.734,2.47])
      m.tube([0,8.664,-.756],[0,1.329,v],.015,.015,hierro,M.metal,4,false)
  })
  rect(x,z-.143,2.183,5.828,mastil?8.75:1.923,giro)
}

function vallado(site){
  const {m,at,rect,prop,tree,city,p,y,h}=site
  const primera=city.streetProps.length
  for(let i=0;i<9;i++)tree(-22.2+i*5.87,-28.229,'palm',8.52+1.211*Math.sin(1.6*i))
  settleGarden(city,primera)
  for(const z of [-17.32,-8.664,0,8.664,17.32]){
    const x=16.463
    if(city.collision(...p(x,z),.573))continue
    at(x,z,0,()=>{
      m.post(0,-.213,0,6.684,.084,hierro,M.metal,6,.053)
      m.box(-.273,6.393,0,.618,.103,.096,hierro,M.metal)
      m.box(-.476,6.316,0,.572,.164,.366,hierro,M.metal)
      m.box(-.553,6.227,0,.391,.041,.294,0xffefd0,M.lamp)
    })
    prop(x,z,.097,6.49)
    city.fixture(p(x-.553,z),y+h(x,z)+6.211,.645)
  }
  // Zócalo de fábrica roja, pies derechos claros y reja hacia el varadero.
  const x=24.529
  for(let i=0;i<12;i++){
    const z=-20.477+i*3.48
    at(x,z,0,()=>{
      m.box(0,.222,0,.219,.733,3.54,0x9d503b,M.brick)
      m.box(0,.609,0,.259,.093,3.54,0x8e5344,M.marble)
      m.quad([0,.631,-1.74],[0,.631,1.74],[0,2.118,1.74],[0,2.118,-1.74],0x773a30,M.rail,[0,0,5.61,1])
      for(const k of [.711,1.296,2.129])m.box(0,k,0,.068,.071,3.48,0x824035,M.metal,false)
      m.box(0,1.012,-1.74,.146,2.355,.137,cal,M.plaster,false)
    })
  }
  rect(x,-1.337,.221,41.76,2.185)
  for(const [x,w] of [[-2.861,30.949],[23.316,2.344]]){
    at(x,19.594,0,()=>{
      m.box(0,.296,0,w,.811,.336,0xc4b49f,M.plaster)
      m.box(0,.761,0,w+.047,.121,.4,0xb7a58d,M.marble)
    })
    rect(x,19.594,w,.36,.83)
  }
  for(const datos of [[28.02,-8.2,-.262,0x375979,true],[32.25,-8.443,.004,0xe3e5e0,false],
    [28.58,2.17,.392,0x2d6872,false],[28.38,11.022,-.373,0xe2ded2,true],[34.744,6.744,.829,0x913a32,false]])
    varadero(site,...datos)
}

// Hormigón continuo con juntas de dilatación. La plaza llega hasta la
// senda de las palmeras y el lado del Club de Mar del plano detallado.
export function explanada(site){
  const [x0,x1,z0,z1]=site.city.survey?[-19.47,24.53,-23.32,19.62]:[-15.89,17.083,-15.58,15.39]
  const zona=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
  paving(site,zona,0xcec6ba,M.plaster,-.047,5.339,[],2.597)
  surface(site,zona,-.047)
  const juntas=0xa79d94
  for(let i=-4;i<=4;i++){
    const d=i*5.25
    if(d>x0 && d<x1)ribbon(site,[[d,z0],[d,z1]],.03,juntas,M.plaster,-.037)
    if(d>z0 && d<z1)ribbon(site,[[x0,d],[x1,d]],.03,juntas,M.plaster,-.037)
  }
  if(site.city.survey)vallado(site)
}

export function vistasCable(city,p){
  const gate=(d,u=0)=>offset(llegadaCable,d,u,llegadaCable[2])
  const puerta={key:'PuertaCable',description:'Acceso al Cable Inglés · Parque de la Estación',
    aliases:'cargadero El Alquife entrada rampa',access:gate(city.survey?-21.34:-8,.382),face:gate(7.145),
    pitch:city.survey?-.089:-.047,hour:11.82,carAccess:[400,709]}
  connectStreet(city,puerta)
  vistaBarrio(city,'Las Almadrabillas',puerta)
  const playa={key:'PlayaCable',description:'Playa de Las Almadrabillas · Cable Inglés',
    aliases:'club de mar tolvas playa del cable',access:city.survey?[83,891]:[95,867],
    face:city.survey?[35,922]:[49,904],pitch:-.119,hour:14.94,carAccess:[161,799]}
  if(city.survey)connectStreet(city,playa,p(19.62,-21.54),p(19.62,22.94),[110,881],[89,883])
  else connectStreet(city,playa,[125,851],p(14.72,-.787),p(14.72,12.433),p(-1.051,12.433))
  vistaBarrio(city,'Las Almadrabillas',playa)
}
