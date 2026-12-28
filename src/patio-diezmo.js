import { portadaDiezmo } from './arco-diezmo.js'
import { casasPatio } from './casas-diezmo.js'
import { linkFootpaths } from './enlaces-pie.js'
import { forecourt } from './forecourt.js'
import { buganvilla, mata } from './levante-jardin.js'
import { offset } from './math.js'
import { castillo } from './molinos-plan.js'
import { polvorin } from './polvorin.js'
import { M } from './mesh.js'
import { connectStreet, walkingPath } from './paseos.js'
import { arboles, solado } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { teatrillo } from './teatro-diezmo.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const barrio='El Diezmo',patio='Patio del Diezmo',plaza='Plaza del Diezmo'

function tinaja({m,at,prop,rng},u,v,r,color=0x9f4f33){
  prop(u,v,r,r*2)
  at(u,v,0,()=>{
    m.post(0,0,0,1.56*r,.654*r,color,M.plaster,12,r)
    m.post(0,1.33*r,0,.286*r,1.061*r,color,M.plaster,12)
    for(let i=0;i<5;i++){
      const x=Math.cos(2.4*i)*r*.58,z=Math.sin(2.4*i)*r*.63,h=(1.74+rng()*.825)*r
      m.tube([0,1.34*r,0],[x,h,z],.024,.016,0x6a7645,M.plaster,4)
      mata(m,x,h,z,.699*r,i%2?0xdf2348:0xff9aa1,rng)
    }
  })
}

function suelo(site){
  const {city,m,p,h,y,at,rng}=site
  const real=city.survey
  const eje=real?20.952:0,v=real?24.541:19.637
  if(real){
    const borde=[[-4.818,-7.12],[13.93,-13.8],[29.21,-13.94],[29.11,14.86],[25.184,29.68],
      [15.372,29.68],[14.279,17.21],[1.028,17.21],[-5.384,11.632]]
    paving(site,borde,0xc3b7a8,M.plaster,.039,3.54,[],.796)
    surface(site,borde,.039)
    arboles(site,[[13.427,-5.424,5.73],[1.264,6.232,5.491],[3.307,13.513,5.752]])
    at(5.739,16.463,0,()=>buganvilla(m,0,.014,0,-1,rng))
    for(const args of [[7.235,16.491,.208],[8.216,16.445,.263,0x29627d],[15.696,25.663,.295],
      [18.929,2.658,.219],[2.114,-4.937,.228,0x3c7581],[24.433,26.317,.321]])tinaja(site,...args)
  }else{
    solado(site,[[-13.49,-13.7],[13.62,-13.7],[13.62,16.18],[4.483,16.18],[4.483,27.7],
      [-4.554,27.7],[-4.554,16.18],[-13.49,16.18]],0xcdbeab,M.paving,.039,4.963)
    arboles(site,[[9.924,-2.682,5.81],[-9.936,-8.948,5.811],[3.443,.374,5.276]])
    at(-2.797,4.416,-Math.PI/2,()=>buganvilla(m,0,.014,0,-1,rng))
    tinaja(site,-2.776,5.279,.293,0x29627d)
  }
  for(const s of [-1,1]){
    const u=eje+s*1.61
    ribbon(site,[[u,v-6.994],[u,v+4.933]],.274,0xc0ad8e,M.paving,.053)
  }
  // Un cable tendido entre las dos fachadas sobre las macetas.
  const a=[eje-3.35,5.18,v-3.85],b=[eje+.415,4.286,v-4.1],c=[eje+3.46,4.316,v-4.5]
  for(const [l,r] of [[a,b],[b,c]])m.tube(l,r,.014,.014,0x372f2e,M.rubber,4)
  city.fixture(p(eje,v-4.1),y+h(eje,v-4.1)+3.477,.652)
}

export function* patioDiezmo(world){
  const real=world.city.survey
  const origen=real?polvorin:castillo, a=origen[2]
  const p=(u,v)=>offset(origen,u,v,a)
  const arco=real?p(20.952,24.541):p(0,19.637)
  portadaDiezmo(world,[...arco,a])
  yield
  forecourt(world,origen,suelo,real?41:35,298)
  yield
  const puertas=yield* casasPatio(world.city,p)
  yield
  yield* paseo(world,p,a,puertas)
}

function* paseo(world,p,a,puertas){
  const {city}=world,real=city.survey
  const coche=real?p(20.913,35.86):[1688.256,-517.821]
  const paso=real?p(20.798,24.541):p(0,19.637)
  const fuera=real?p(18.537,30.892):p(-.655,28.735)
  const umbral=real?p(19.538,28.227):p(-.417,24.869)
  const casa=real?p(19.752,15.151):p(-.47,9.583)
  const vuelta=real?p(15.407,11.885):p(.343,5.576)
  const patioAbierto=real?p(13.398,4.809):p(-1.084,.771)
  // El extremo occidental de la plaza cae casi un metro en cuatro.
  // El carro queda en la parte llana, con paso por detrás hacia el 2A.
  const tablado=real?p(10.717,13.418):p(-.985,-8.818)
  const giro=real?a+Math.PI:a
  const publico=offset(tablado,0,3.456,giro)
  teatrillo(world,tablado,giro)
  yield
  const inicio=real?[p(18.768,35.11)]:[[1679.854,-522.898]]
  const entrada=[...inicio,fuera,umbral,paso]
  const recodo=[...entrada,casa,vuelta]
  const calle=[...recodo,patioAbierto]
  const hastaSombra=real?[p(9.42,-.685),p(5.858,-1.259),p(5.294,4.234),p(10.591,6.373)]:[p(-1.238,-2.671)]
  const desdeCalle=(v,via)=>{
    Object.assign(v,{carAccess:coche,continueOnFoot:true})
    if(v.key)v.roadside=[...paso,-.137]
    connectStreet(city,v,...via)
    return v
  }
  const alta=(datos,via)=>{
    if(vistaBarrio(city,barrio,desdeCalle(datos,via)))return city.vistasBarrio.get(barrio).get(datos.key)
  }
  const arco=alta({key:'ArcoDiezmo',description:'El arco del Castillo del Diezmo',
    access:fuera,face:paso,pitch:-.144,hour:11.81,aliases:'polvorín portada de piedra'},inicio)
  const fin=alta({key:'Titeres',description:'El corralón de los títeres',
    access:publico,face:tablado,pitch:-.014,hour:17.232,
    activityInfo:{group:'games',icon:'bell',title:'La cabra y el sombrero',venue:'Títeres · '+barrio,
      hint:'Toca la campanilla en cada peldaño para que la cabra rescate el sombrero del titiritero.',
      aliases:'función marionetas títeres teatro patio castillo polvorín corralón El Diezmo'}},[...recodo,real?p(12.844,10.108):patioAbierto])
  alta({key:'CasaRosa',description:'La casa rosa del patio',access:casa,
    face:real?p(23.217,20.781):p(2.546,15.17),pitch:-.095,hour:16.279},entrada)
  alta({key:'PatioDiezmo',description:'Las casas del Patio del Diezmo',access:patioAbierto,
    face:real?p(11.62,-9.331):p(0,17.989),pitch:-.089,hour:15.523},recodo)
  alta({key:'FarolDiezmo',description:'El farol sobre la portada',access:real?p(22.674,30.846):p(1.09,26.332),
    face:paso,pitch:-.177,hour:20.537},real?[p(23.303,35.11)]:inicio)
  if(!arco || !fin)return
  const ruta=walkingPath(fuera)
  ruta.leg('Arco del Diezmo',umbral,paso)
  ruta.leg(patio,casa,vuelta,patioAbierto)
  ruta.leg(plaza,...hastaSombra,publico)
  const visita=arco.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,
    activity:'PaseoDiezmo',from:'Arco del Diezmo',to:'Corralón de los títeres',hour:arco.hour,
    hint:'Pasa bajo el farol, cruza el patio de las casas y busca el teatro de títeres.',
    aliases:'castillo polvorín patio marionetas teatro El Diezmo'}
  for(let i=1;i<ruta.points.length;i++)
    rotuloPasaje(city,barrio,ruta.edges[i-1].road.name,ruta.points[i-1],ruta.points[i],1.348)
  for(const {t,access} of puertas){
    const n=parseInt(t.number,10)
    const via=n===21?[...inicio,fuera,umbral]:n===1||n===20?entrada:n===2||n===19?recodo:calle
    // El portal 13 queda detrás del ficus. Entrar por el mismo lado del
    // árbol que para el 14 deja el tramo entero libre hasta la puerta.
    const camino=n>=13 && n<=17?[...via,p(16.13,.172)]:n>=9 && n<=12?[...via,p(8.524,-1.808)]:via
    t.arrival=desdeCalle({access,face:t.face,pitch:-.142},camino)
  }
  yield
  const calles=[arco.streetWalk,fin.streetWalk].filter(Boolean)
  // El acceso al patio es de plataforma única. Fuera del recinto se vuelve
  // a pedir una acera o un paso de peatones para retomar la marcha.
  const compartido=(x,z)=>{
    if(!real)return false
    const [u,v]=offset([0,0],x-polvorin[0],z-polvorin[1],-a)
    return u> -4.5 && u<24.76 && v> -6.94 && v<29.542
  }
  yield* linkFootpaths(city,[visita],[],calles,compartido)
}
