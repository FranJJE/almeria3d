import { linkFootpaths } from './enlaces-pie.js'
import { casaAzara, lateralHotel, munoz, puertaAzara } from './fachadas-azara.js'
import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { nearest, offset } from './math.js'
import { M } from './mesh.js'
import { connectStreet, walkingPath } from './paseos.js'
import { encuadrar } from './portales-tiendas.js'
import { ribbon } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const azara='Calle Azara',plaza='Plaza de las Flores'
const quiebros=[[-126,-77.367],[-133.6,-78.85],[-155.04,-84.25],[-163.11,-90.74]]

function losas(site){
  const {m,x,z,at,prop}=site
  const eje=[[-122.924,-76.55],...quiebros.slice(0,-1),[-161.72,-89.646]]
  const tramo=eje.map(([u,v])=>[u-x,v-z])
  ribbon(site,tramo,4.14,0xc0b4a1,M.paving,-.025)
  ribbon(site,tramo,.463,0xeedbc0,M.marble,-.012)
  ribbon(site,tramo,.112,0xa79784,M.stone,-.007)
  for(const [u,v] of [tramo[1],tramo[3]])at(u,v,.236,()=>{
    m.floor(0,.002,0,.485,.512,0x444141,M.metal)
    for(let i=-3;i<=3;i++)m.floor(i*.061,.007,0,.033,.458,0x716966,M.metal)
  })
  // El tiesto se ciñe a la esquina redondeada del número 3.
  const u=-135.98-x,v=-77.998-z
  at(u,v,.281,()=>{
    m.box(0,.258,0,.462,.621,.494,0x524a43,M.metal)
    m.box(0,.564,0,.501,.068,.524,0x85694d,M.metal)
    m.post(0,.542,0,1.121,.046,0x805f44,M.bark,7)
    m.ellipsoid(0,1.746,0,.451,.389,.464,0x477441,M.grass,8,6)
    for(let i=0;i<8;i++)m.ellipsoid(.379*Math.sin(i*2.39),1.616+i*.035,.358*Math.cos(i*2.39),
      .182,.168,.185,i%2?0x35623c:0x527b44,M.grass,7,4)
  })
  prop(u,v,.277,2.104)
}

export function* paseoAzara(world,finca){
  const {city}=world,hotel=finca(-137,-89.29),roja=finca(-143.86,-72.86)
  const fila=hotel?.facades?.get(0),tienda=fila?.find(t=>t.title==='Muñoz Jamones y embutidos')
  if(!tienda || fila.length!==1 || !roja || roja.facades?.has(4))return
  const vistas=city.vistasBarrio.get('Centro'),fin=vistas.get('BolaJovellanos')
  const marquesina=vistas.get('MarquesinaTorreluz'),flores=vistas.get('PlazaFlores')
  if(!marquesina?.streetWalk || !flores || !fin)return
  const lados=hotel.frentesCentro??=[]
  lados[0]=lados[14]=lateralHotel
  ;(roja.frentesCentro??=[])[4]=casaAzara
  Object.assign(colocar(tienda,hotel,0,14.861,22.58),{modelo:munoz,number:'2',
    nombres:['Jamones Muñoz','Embutidos Muñoz']})
  const portal=alta(city,roja,4,8.068,10.312,'door','','3',puertaAzara,azara)
  for(const [b,i,u,h] of [[roja,4,1.914,3.8],[hotel,0,-6.69,4.087],[hotel,0,3.11,2.973]]){
    const {x,z,yaw}=frente(contorno(b),i)
    const luz=offset([x,z],u,.814,yaw)
    city.fixture(luz,city.land.base(...luz)+h,.478)
  }
  forecourt(world,[-142,-81,0],losas,23,172)
  yield
  encuadrar(city,tienda,20.36,1.653,18.761,-.229)
  encuadrar(city,portal,6.712,1.723,9.206,-.241)
  const {x,z,yaw}=frente(contorno(hotel),1)
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const acceso=[-99.55,-96.446],esquina=p(-8.18,3.54)
  const vista={key:'SombrillasTorreluz',access:p(13.62,3.331),face:p(4.252,1.948),pitch:-.154,
    description:'Entre el Nuevo Torreluz y las sombrillas',hour:12.45,carAccess:acceso,
    continueOnFoot:true,aliases:'Plaza de las Flores hacia Azara junto a la taberna'}
  connectStreet(city,vista,acceso,[-104.15,-96.21],[-107.119,-96.31])
  if(!vista.streetWalk || !vistaBarrio(city,'Centro',vista))return
  const inicio=vistas.get(vista.key),ruta=walkingPath(inicio.access)
  // Camino interior de la terraza, entre las mesas y la marquesina.
  // El paseo largo de las Tiendas pasa al otro lado, junto a Siloy.
  ruta.leg(plaza,p(9,2.37),p(1,2.36),p(-4,2.59),esquina)
  ruta.leg(azara,...quiebros)
  ruta.leg('Calle de las Tiendas',[-188.28,-65.92])
  ruta.leg('Calle Real',[-180.45,-40.06])
  ruta.leg('Fuente de la plazuela',fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,
    activity:'PaseoAzara',from:'Plaza de las Flores',to:'Fuente de Jovellanos',hour:vista.hour,
    hint:'Pasa bajo la marquesina del hotel, gira por Azara y sigue las Tiendas hasta la bajada de Real',
    aliases:'Sombrillas Nuevo Torreluz Taberna Azara Muñoz Juanjo Tiendas Real plazuela bola de piedra Jovellanos'}
  const cruce=(x,z)=>nearest(x,z,acceso,[-104.15,-96.21]).d<1.484
  const noche={key:'FarolesAzara',description:'Azara de noche, entre el 2 y el 3',
    access:[-140.857,-80.762],face:[-133.336,-79.688],hour:21.459,pitch:-.192,
    carAccess:marquesina.carAccess,continueOnFoot:true}
  connectStreet(city,noche,marquesina.carAccess,quiebros[0],quiebros[1])
  vistaBarrio(city,'Centro',noche)
  yield* linkFootpaths(city,[paseo],[[plaza,flores.access,marquesina.access,esquina]],
    [inicio.streetWalk,marquesina.streetWalk],cruce)
}
