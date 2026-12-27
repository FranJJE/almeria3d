import { cervantesLocal } from './cervantes.js'
import { homenajes, placa } from './estrellas.js'
import { forecourt } from './forecourt.js'
import { casasFamaLocal } from './frente-villaespesa.js'
import { marquesHeredia } from './marques-heredia.js'
import { Grid, heading, offset, pose } from './math.js'
import { M } from './mesh.js'
import { papelera } from './mobiliario.js'
import { nivelPaseo } from './paseo.js'
import { connectStreet, walkingPath } from './paseos.js'
import { villaespesaLocal } from './plazas-plan.js'
import { paving, ribbon, surface } from './suelo.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

// Desde el Paseo de Almería hacia Pablo Cazard. U crece al oeste y V
// hacia las fachadas de la derecha. Las dos hileras se leen al avanzar.
const real=[57.43,296.64,Math.atan2(6.42,-51.42)],nivel=.052
const regreso=[
  [45.35,-2.67],[42.05,-2.67],[38.75,-2.67],[35.45,-2.67],[32.15,-2.67],[28.85,-2.67],
  [25.55,-2.67],[17.61,-2.67],[14.44,-2.67],[11.27,-3.15],
  [8.14,-4.43],[5.01,-5.84],[2.59,-5.84],[-.54,-5.84]
]
function posicion(i,local){
  if(i<26)return [local?12.35+i*2.15:4.86+i*2.45,1.29]
  // Dejar la puerta del Cervantes entre las placas, también en el
  // plano reducido, para que la acción de entrar no oculte la lectura.
  if(local)return [i<36?49.32-(i-26)*2.48:18.89-(i-36)*2.47,-2.67]
  return regreso[i-26]
}

function solar(site,local){
  const borde=local?[[8.9,5.04],[69.55,5.04],[75.77,-2.38],[75.77,-7.2],[8.9,-7.2]]:
    [[1.51,4.52],[45.78,4.52],[46.53,4.5],[58.11,4.5],[77.4,4.5],
      [77.87,.12],[65.48,-6.97],[11.04,-6.48],[10.98,-8.11],[5.42,-7.87],[1.51,-7.87]]
  paving(site,borde,0xbac4cc,M.tile,nivel,6.75,[],1.147)
  surface(site,borde,nivel)
}

// Las bandas del pavimento cambian de dirección en la boca de la
// plaza. La acera del número 8 sigue el chaflán hasta Martínez Campos.
function encuentro(site,local){
  const borde=local?[[52.392,4.935],[63.863,4.935],[62.819,10.741],[52.456,10.578]]:
    [[46.29,4.373],[77.417,4.373],[77.437,8.587],[74.13,9.808],[69.578,22.099],[42.131,21.35]]
  paving(site,borde,0xd4c4ae,M.paving,.029,5.276,[],1.133)
  surface(site,borde,.029)
  const banda=(a,b)=>ribbon(site,[a,b],.652,0x928982,M.marble,.043)
  if(local){
    banda([52.798,7.872],[63.212,8.107])
    // En el plano reducido la torre está retranqueada respecto del
    // Paseo. Llevar las baldosas hasta el cristal del cajero.
    const acera=[[12.143,13.21],[14.137,13.21],[14.137,25.072],[12.143,25.072]]
    paving(site,acera,0xdbc0a5,M.tile,.046,3.8,[],.982)
    surface(site,acera,.046)
    return
  }
  for(const [a,b] of [
    [[45.893,6.998],[77.339,7.836]],[[44.508,12.41],[72.921,13.182]],[[43.112,17.844],[70.824,18.596]]
  ])banda(a,b)
}

function arbolado({city,p,a,m,h,prop,y}){
  // Ficus en el eje, después de la puerta. Se dejan libres la fila de
  // estrellas y la embocadura de Martínez Campos.
  for(const [i,u] of [30.74,36.64,42.54,48.44,55.94,61.84].entries()){
    const v=-.897
    const t=city.prop('tree',...p(u,v),a+Math.PI/2,.237,6.64+i%3*.271)
    Object.assign(t,{copa:'ficus',poda:true,anchoCopa:2.56,y:y+h(u,v)+nivel,alcorque:true})
  }
  for(const u of [12.42,28.27,45.46,58.927]){
    const v=-.954
    const t=city.prop('lamp',...p(u,v),a,.091,5.297)
    t.y=city.land.base(t.x,t.z)+nivel
    t.finish={family:'acero',paint:0x282e32}
  }
  for(const u of [29.326,63.26]){
    const v=-.946
    prop(u,v,.276,.96)
    m.at(pose(u,h(u,v)+nivel,v),()=>papelera(m,0x535654,0x303335))
  }
}

function horquillas({m,h,rect},inicio){
  // Seis U de acero sin placas publicitarias en la fachada norte.
  const metal=0xbcbbb6
  for(let i=0;i<6;i++){
    const u=inicio+i*.922,v=3.063
    rect(u,v,.056,1.047,.852)
    m.at(pose(u,h(u,v)+nivel,v),()=>{
      for(const s of [-1,1]){
        m.post(0,-.013,s*.49,.023,.054,metal,M.metal,9)
        m.post(0,0,s*.49,.735,.022,metal,M.metal,8)
        let a=[0,.735,s*.49]
        for(let j=1;j<=4;j++){
          const t=j*Math.PI/8,b=[0,.735+.122*Math.sin(t),s*(.368+.122*Math.cos(t))]
          m.tube(a,b,.022,.022,metal,M.metal,7,false)
          a=b
        }
      }
      m.tube([0,.857,-.368],[0,.857,.368],.022,.022,metal,M.metal,8,false)
    })
  }
}

function macetasCirculo({m,h,prop}){
  // La terraza acaba en la balaustrada. A su lado siguen sobre el
  // pavimento tres macetones de barro con olivos pequeños.
  const v=-8.471
  for(const [i,u] of [-.581,-1.39,-2.212].entries()){
    const y=h(u,v)+nivelPaseo
    prop(u,v,.322,1.86)
    m.post(u,y-.016,v,.494,.246,0xb76041,M.plaster,12,.337)
    for(const j of [.097,.268,.419])m.post(u,y+j,v,.027,.275+j*.168,0xa4563e,M.plaster,12)
    m.post(u,y+.445,v,.075,.357,0xd58455,M.plaster,12)
    m.post(u,y+.521,v,.016,.308,0x6a5845,M.dirt,12)
    m.post(u,y+.51,v,.718,.066,0x695b47,M.bark,7,.044)
    for(let k=0;k<8;k++){
      const a=k*2.4+i,x=u+.214*Math.cos(a),z=v+.218*Math.sin(a),c=k%2?0x648149:0x516438
      m.tube([u,y+.688,v],[x,y+1.28,z],.024,.018,0x645644,M.bark,5,false)
      m.ellipsoid(x,y+1.37+.043*k,z,.269,.406,.257,c,M.grass,7,5)
    }
  }
}

function visitas(city,p,local){
  const carAccess=local?[54.5,265.4]:[65.47,220.11]
  const inicio=p(local?10.3:2.45,1.29),fin=p(local?10.19:-1.719,local?-2.67:-5.84)
  const calle='Calle Poeta Villaespesa',titulo='Paseo de la Fama'
  const vista=(key,description,access,face,pitch,nombres)=>{
    if(!vistaBarrio(city,'Centro',{key,description,access,face,pitch,carAccess,nombres,hour:15.42}))return
    const v=city.vistasBarrio.get('Centro').get(key)
    if(local)connectStreet(city,v,p(0,1.123),p(8.7,1.13))
    return v
  }
  const ida=vista('PaseoFama',titulo+' · Poeta Villaespesa',inicio,p(14,1.09),.272,[titulo,'Paseo de las Estrellas','Estrellas de cine','FICAL','Poeta Villaespesa',calle,'Fama'])
  const vuelta=vista('EstrellasCervantes','Estrellas de cine · Teatro Cervantes',fin,p(11.27,-3.15),.298)
  if(!ida || !vuelta)return
  rotuloPasaje(city,'Centro',titulo,p(local?10:4,-1.126),p(68,-1.126),4.59)
  const ruta=walkingPath(inicio)
  ruta.leg(titulo,p(68.86,1.29))
  ruta.leg(calle,p(69.77,.36),p(69.77,-1.7),p(68.86,-2.67))
  ruta.leg('Teatro Cervantes',p(17.61,-2.67))
  if(!local)ruta.leg('Círculo Mercantil',...regreso.slice(8,12).map(q=>p(...q)))
  ruta.leg(titulo,fin)
  ida.parkWalk=vuelta.parkWalk={points:ruta.points,edges:ruta.edges,activity:'PaseoFama',
    from:titulo,to:'Teatro Cervantes',hint:'Sigue las dos filas de estrellas y acércate a una para leerla',
    aliases:'cine FICAL artistas estrellas Poeta Villaespesa'}
  city.estrellas=new Map()
  city.placas=new Grid(5)
  for(const [i,{year,name}] of homenajes.entries()){
    const [u,v]=posicion(i,local),sign=i<26?1:-1
    const face=p(u,v),access=p(u-.762*sign,v)
    const key='Estrella'+name.normalize('NFD').replace(/[^a-zA-Z]/g,'')
    const [x,z]=face,y=city.land.base(x,z)+(u<1.6?nivelPaseo:nivel)
    const star={x,z,y,yaw:heading(access,face),pitch:1.482,name,year,placa:true}
    city.placas.insert(star,{x0:x,z0:z,x1:x,z1:z},1.53)
    const view={key,description:name+' · '+year+' · '+titulo,nombres:[name],aliases:'estrella de cine',
      p:access,access,face,pitch:.749,carAccess,rincon:true,star}
    if(local)connectStreet(city,view,p(0,1.123),p(8.7,1.13),p(9.81,v))
    city.estrellas.set(key,view)
  }
}

export function* paseoFama(world){
  const {city}=world,local=city.map.source==='local'
  if(!local && !city.survey)return
  const origen=local?villaespesaLocal:real
  const p=(u,v)=>offset(origen,u,v,origen[2])
  forecourt(world,origen,site=>{
    solar(site,local)
    encuentro(site,local)
    arbolado(site)
    horquillas(site,local?13.17:3.71)
    if(!local)macetasCirculo(site)
  },86,266)
  yield
  if(local){
    yield* casasFamaLocal(city,p)
    forecourt(world,origen,site=>cervantesLocal(site,nivel),81,629)
    yield
  }
  for(let i=0;i<homenajes.length;i+=8){
    const tramo=homenajes.slice(i,i+8)
    const [x,z]=posicion(i+(tramo.length>>1),local)
    forecourt(world,[...p(x,z),origen[2]],site=>{
      for(const [j,homenaje] of tramo.entries()){
        const [u,v]=posicion(i+j,local)
        placa(site,u-x,v-z,i+j<26?1:-1,u<1.6?nivelPaseo:nivel,homenaje)
      }
    },30,76)
    yield
  }
  visitas(city,p,local)
  yield
  yield* marquesHeredia(world,origen,local)
}
