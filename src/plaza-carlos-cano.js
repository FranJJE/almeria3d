import { forecourt } from './forecourt.js'
import { mata } from './levante-jardin.js'
import { M } from './mesh.js'
import { papelera } from './mobiliario.js'
import { arboles, rueda, solado } from './plazas.js'
import { ribbon, settleGarden } from './suelo.js'

const crema=0xeed9c1,ocre=0xc9ae92,claro=0xe4ddca,acero=0x465059

// El bordillo de hormigón enmarca los parterres sobre el suelo nuevo.
// La plantación baja deja pasar la vista por debajo de los árboles viejos.
function parterre(site,puntos,centros){
  const {m,h,rng}=site
  solado(site,puntos,0x92755c,M.dirt,.079)
  ribbon(site,puntos,.221,claro,M.ashlar,.036,true,.117)
  for(const [x,z,r=.448] of centros){
    const y=h(x,z)+.087
    mata(m,x,y,z,r,0x8647a2,rng)
    for(let j=0;j<7;j++){
      const u=x+r*(rng()-.5),v=z+r*(rng()-.5),k=y+r*(.67+rng()*.686)
      m.tube([u,y,v],[u+.047,k,v],.019,.011,0x687340,M.plain,4,false)
      m.tube([u+.047,k,v],[u+.063,k+.153,v],.045,.019,j%2?0xa577c7:0xe7d2ef,M.plaster,5)
    }
  }
}

function banco(site,x,z,a,espalda=true){
  const seat=site.tree(x,z,'bench',.93,a)
  if(seat){
    seat.neighbourhood='Oliveros'
    seat.finish={family:'prefabricado',paint:0xc2b7a3,respaldo:espalda}
  }
  return seat
}

function farola({m,at,prop,city,p,y,h},x,z){
  const altura=5.072
  at(x,z,0,()=>{
    m.post(0,-.214,0,altura+.234,.074,acero,M.metal,9,.056)
    m.post(0,altura,0,.127,.483,0xffefd3,M.lamp,12,.427)
    m.post(0,altura+.113,0,.168,.543,acero,M.metal,12,.157)
    m.post(0,altura+.275,0,.058,.158,acero,M.metal,10)
  })
  prop(x,z,.083,altura)
  city.fixture(p(x,z),y+h(x,z)+altura-.093,.694)
}

function canal({m,at},x,z){
  at(x,z,0,()=>{
    m.box(0,.034,0,.846,.059,.391,0x343032,M.metal)
    for(let j=-4;j<=4;j++)m.box(j*.089,.071,0,.043,.027,.369,0x92928a,M.metal)
  })
}

function plaza(site){
  const {city,p,m,at,prop}=site
  // El patio del Preventorio y los dos alcorques de la portada conservan
  // la piedra original. Las losas nuevas unen el lado del hotel con Ronda.
  const oeste=[[-31.945,-27.918],[-12.566,-27.901],[-3.865,-40.131],[12.417,-41.086],[11.351,-32.761],
    [16.767,-22.589],[4.961,-21.117],[4.987,-13.931],[1.281,-13.571],[.938,-10.927],[-4.773,-10.93],
    [-4.949,-.294],[-5.641,-.129],[-5.641,9.822],[-3.253,12.407],[10.509,12.429],[14.169,10.879],
    [14.189,-3.23],[25.279,-3.21],[24.843,6.41],[13.351,14.313],[-4.375,16.541],[-14.857,14.022],
    [-23.659,7.37],[-29.706,-1.858]]
  solado(site,oeste,crema,M.paving,.014,2.966)
  for(const [x,z,w,d] of [[-16.87,-18.284,31.861,18.43],[-17.42,-.364,19.524,15],[3.3,14.41,23.013,3.717],[19.1,3.415,9.338,9.928]])
    city.land.solado(...p(x,z),w,d,site.a)
  for(const puntos of [[[-29.385,-15.689],[-5.54,-15.689],[-5.539,-23.66],[4.393,-23.66]],
    [[-9.974,-13.62],[-9.974,3.581],[-3.938,9.648]],[[-26.624,-.2],[-21.293,6.245],[-12.754,11.418],[-3.896,13.787]],
    [[14.423,7.406],[23.177,7.406]],[[17.69,5.855],[17.69,-1.919]]])
    ribbon(site,puntos,.171,ocre,M.marble,.038)
  parterre(site,[[-16.274,-12.781],[-12.312,-15.552],[-10.669,-10.372],[-12.786,-8.818]],
    [[-13.886,-12.711],[-14.931,-12.43],[-13.212,-10.594],[-12.231,-11.439]])
  parterre(site,[[-26.489,-22.891],[-17.231,-22.891],[-20.284,-19.323],[-25.941,-19.336]],
    [[-24.478,-20.061],[-23.452,-20.063],[-22.318,-20.279],[-21.61,-22.017],[-19.094,-21.828]])
  parterre(site,[[-27.36,-4.191],[-23.597,-7.327],[-20.076,-.465],[-22.401,1.818],[-24.827,-.154]],
    [[-24.48,-4.567],[-24.202,-2.14],[-22.436,-.453],[-22.68,-2.154],[-23.082,-3.843]])
  parterre(site,[[-15.46,4.745],[-14.392,1.083],[-11.91,2.292],[-11.145,5.121],[-8.23,9.032],[-9.522,10.147]],
    [[-14.15,3.059],[-13.23,5.295],[-11.273,6.882],[-9.994,8.205]])
  for(const [x,z] of [[-27.61,-20.652],[-13.537,-20.838],[-7.599,-31.924],[-8.31,10.372]]){
    const pie=rueda(x,z,.875,12)
    solado(site,pie,0x836549,M.dirt,.048)
    ribbon(site,pie,.119,claro,M.ashlar,.071,true)
  }
  arboles(site,[[-21.147,2.247,8.021,'extendida'],[-5.284,-34.613,9.503,'jacaranda']])
  for(const [x,z] of [[-27.781,-9.843],[-8.647,-29.164],[-7.74,.658],[12.031,13.273],[21.573,6.216]])farola(site,x,z)
  for(const [x,z] of [[-20.34,-10.228],[-10.786,-16.248],[3.029,-31.572],[10.518,13.831]])canal(site,x,z)
  at(-17.733,-17.981,0,()=>papelera(m,acero))
  prop(-17.733,-17.981,.296,1.064)
  for(const [x,z,a] of [[-24.916,-17.763,Math.PI],[-22.922,-17.763,Math.PI],[-17.646,3.629,-1.452],
    [9.476,13.842,0],[7.471,13.842,0],[-7.681,-28.152,-Math.PI/2]])banco(site,x,z,a,x!==7.471)
  const seat=banco(site,-16.395,-4.015,Math.PI/2)
  site.banco={seat,access:p(-15.251,-4.015),face:p(-4.75,-.53)}
}

function local(site){
  const {p,city}=site
  solado(site,[[-15.602,.097],[-8.881,.097],[-8.881,3.128],[-6.64,5.695],[5.232,5.695],[8.802,4.164],
    [8.822,.151],[16.273,.151],[17.011,18.188],[12.465,21.224],[-16.505,21.737],[-19.317,12.347]],crema,M.paving,.012,3.114)
  city.land.solado(...p(0,13.1),29.2,14.26,site.a)
  ribbon(site,[[-13.685,18.512],[12.391,18.512],[12.391,6.316]],.21,ocre,M.marble,.036)
  parterre(site,[[.954,8.351],[5.788,6.621],[8.842,12.184],[5,14.156]],
    [[2.823,8.875],[3.753,10.617],[5.399,12.335],[6.687,11.961]])
  arboles(site,[[5.324,9.334,8.212,'extendida'],[-12.607,6.662,7.884],[11.174,16.118,6.965,'jacaranda']])
  for(const [u,v] of [[-9.667,17.74],[12.997,4.17]])farola(site,u,v)
  const seat=banco(site,-10.236,9.876,Math.PI/2)
  banco(site,-10.236,7.881,Math.PI/2,false)
  site.banco={seat,access:p(-9.109,9.876),face:p(-2.635,4.921)}
}

export function* plazaCarlosCano(world,eje){
  const {city}=world,primero=city.streetProps.length
  const site=forecourt(world,eje,city.survey?plaza:local,city.survey?47:29,229)
  settleGarden(city,primero)
  yield
  return site.banco
}
