import { bloquesTagarete } from './bloques-tagarete.js'
import { bodegaLima } from './bodega-lima.js'
import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { tagarete } from './plazas-plan.js'

const barrio='Ciudad Jardín'
const taller=[[1302.364,625.483],[1301.946,620.772],[1301.529,616.06]]
const ferrocarril=[[1258.37,629.235],[1258.107,624.792],[1257.843,620.35]]
const locomotora=[[1250.643,600.888],[1250.192,596.32],[1249.741,591.752]]
const calleLima=[[1268.874,549.44],[1267.323,545.31],[1265.772,541.18]]
const frentePlaza=[[1250.491,608.756],[1249.013,604.738],[1247.535,600.719]]

// Los coches en batería dejan libre el acceso al 13 y la acera junto a
// la fachada. La explanada del plano local se reduce a la propia plaza.
function estacionamiento(world){
  forecourt(world,[1254.415,576.97,-.108],({patch,bays})=>{
    patch(-8.174,0,12.235,25.228,0x948e87,M.road,-.047,5.117)
    for(const z of [-7.534,7.534])bays(-4.873,z,-Math.PI/2,4,2.472,.845)
  },21,187)
}

export function* paseoTagarete(world){
  const {city}=world
  const real=city.survey,finca=fincasCentro(city)
  const banco=city.vistasBarrio.get(barrio)?.get('Tagarete')
  if(!banco)return
  const lima61=bodegaLima(city,finca)
  if(!lima61)return
  const {p:q,t,portal:portal57}=lima61
  const locales=bloquesTagarete(city,finca)
  if(real)estacionamiento(world)
  yield
  const hour=16.321,{llegar,vista,enlazar}=paseoBarrio(city,barrio,hour)
  const origen=real?tagarete.real:tagarete.local
  const p=(u,v)=>offset(origen,u,v,origen[2])
  const lima=real?calleLima:frentePlaza
  const toneles=q(real?-4.231:-.81,1.411)
  const fin=vista('BodegaVicente','Los barriles de la calle Lima',q(0,1.419),q(.072,0),-.137,
    [lima[1],lima[2],toneles],{aliases:['Bodega Ank Vicente','Lima 61','Tagarete']})
  if(!fin)return
  const asociar=(ficha,v)=>{
    if(!ficha || !v)return
    const {access,face,pitch,streetWalk,carAccess,continueOnFoot}=v
    ficha.arrival={access,face,pitch,streetWalk,carAccess,continueOnFoot}
  }
  asociar(t,fin)
  if(portal57){
    const ang=Math.atan2(portal57.dz,portal57.dx)
    const acceso=offset(portal57.wall,0,1.31,ang)
    portal57.arrival=llegar({description:'Calle Lima, 57',access:acceso,face:portal57.face,pitch:-.119},[lima[1],lima[2]])
  }
  let inicio=banco
  const salida=real?[p(-2.038,-2.709),p(-2.398,-5.32),p(-3.23,-8.409)]:
    [p(-2.152,-2.646),p(-2.213,-5.089),p(-1.938,-7.485)]
  const entrada=[p(3.384,7.672),p(-1.973,7.64),p(-1.93,2.084),p(-1.591,-1.322)]
  llegar(banco,real?[ferrocarril[1],ferrocarril[2],...entrada]:[lima[1],lima[0],...salida.slice().reverse()])
  if(real)inicio=vista('TallerVargas','El taller de Ferrocarril',[1300.95,616.46],[1298.46,611.91],-.223,
    [taller[1],taller[2]],{aliases:['Talleres Vargas Castillo','Ferrocarril 85']})
  if(!inicio)return
  const camino=walkingPath(inicio.access)
  if(real){
    const portal=[1277.459,615.878]
    asociar(locales.taller,inicio)
    const vecinos=vista('PortalTagarete','Ferrocarril, 83',portal,[1275.117,613.61],-.221,
      [ferrocarril[1],ferrocarril[2],p(4.378,8.094),[1266.188,616.61]])
    asociar(locales.ochentaYTres,vecinos)
    camino.leg('Calle Ferrocarril',[1299.716,614.707],portal,[1266.188,616.61],p(4.378,8.094),ferrocarril[2])
    camino.leg('Plazoleta del Tagarete',...entrada,banco.access)
  }
  camino.leg('Los bancos de la plaza',...salida)
  if(real){
    const paso=[1254.431,590.559],entrada=[locomotora[1],locomotora[2],paso]
    const portal=[1253.016,577.555],esquina=[1251.499,560.631],acera=[1257.458,554.784]
    vista('Locomotora','La esquina de Locomotora',salida.at(-1),[1264.764,589.87],-.326,
      [locomotora[1],locomotora[0]])
    const trece=vista('Moratin13','Los bloques de Moratín',portal,[1254.437,577.312],-.117,entrada,
      {aliases:['Leandro Fernández de Moratín 13','Vagón']})
    asociar(locales.trece,trece)
    vista('CalleLima','Los miradores de la calle Lima',acera,q(0,0),-.14,[lima[1],lima[0],[1268.843,551.235]])
    camino.leg('Calle Locomotora',...locomotora)
    camino.leg('Leandro Fernández de Moratín',paso,portal,esquina,acera,[1268.843,551.235])
  }
  camino.leg('Calle Lima',...lima,toneles,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:camino.points,edges:camino.edges,hour,
    activity:'PaseoTagarete',from:real?'Taller de Ferrocarril':'Plazoleta del Tagarete',to:'Bodega Ank Vicente',
    aliases:'Tagarete Lima Locomotora Vagón Moratín',
    hint:real?'Pasa entre los bancos, cruza Locomotora y rodea el bloque hasta los tres arcos de Lima':
      'Sal de la plazoleta por detrás del banco y cruza a los tres arcos de la bodega'}
  yield* enlazar(paseo,real?[taller,ferrocarril,locomotora,lima]:[lima])
}
