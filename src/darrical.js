import { linkFootpaths } from './enlaces-pie.js'
import { jardinDarrical } from './jardin-darrical.js'
import { distance, nearest, offset } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

// La fila está al norte de Darrícal. En la acera del quiosco el
// estacionamiento cortaría el paso peatonal entre las dos calles de servicio.
const mapas={
  real:{fila:[1402.26,731.32],inicio:[1395.12,729.412],esquina:[1380.483,731.557],
    paso:[1381.275,743.071],cebra:[1380.88,737.32],final:[1408.975,755.09]},
  local:{fila:[1301.48,766.562],inicio:[1294.34,764.299],esquina:[1288.806,764.956],
    paso:[1288.59,775.139],cebra:[1288.68,770.66],final:[1298.34,782.996]}
}

export function filaDarrical(city,paradas){
  if(!city.vistasBarrio?.get('Ciudad Jardín')?.has('TaxisDarrical'))return
  const {fila}=city.survey?mapas.real:mapas.local
  const i=paradas.findIndex(p=>distance(p,[1407.52,739.55])<1)
  if(i>=0)paradas[i]=fila
  else paradas.push(fila)
  return fila
}

export function* paseoDarrical(world,origen,ramales,calles){
  const {city}=world
  const barrio='Ciudad Jardín',real=!!city.survey
  const p=(u,v)=>offset(origen,u,v,origen[2])
  const farmacia=city.frontage.find(t=>t.kind==='pharmacy' && t.street==='Plaza del Niño Jesús')
  const matias=city.vistasBarrio?.get(barrio)?.get('Matias')
  if(!farmacia || !matias){
    yield* linkFootpaths(city,[],ramales,calles,()=>false)
    return
  }
  const {fila,inicio,esquina,paso,cebra,final}=real?mapas.real:mapas.local
  // La acera norte y la farmacia comparten barrio, aunque el centro
  // de Cortijo Grande quede más cerca que el de Ciudad Jardín.
  rotuloPasaje(city,'500 Viviendas',null,esquina,final,real?21:15)
  const pasos=[[esquina,paso]]
  if(real)pasos.push([[1382.96,742.81],[1388.42,742.11]],[p(.301,1.923),final])
  const cruce=(x,z)=>pasos.some(([a,b])=>nearest(x,z,a,b).d<1.78)
  city.net.assignCrossings(real?[cebra,p(.31,5.32)]:[cebra])
  // Desde el vial de la plaza se llega por las dos cebras sin dejar
  // el coche en el carril por el que tiene que incorporarse el taxi.
  const taxi={key:'TaxisDarrical',description:'Parada de taxis de Darrícal',
    aliases:'Taxi 500 Viviendas Plaza del Niño Jesús',hour:12.24,pitch:-.116,
    access:inicio,face:fila,carAccess:real?[1385.97,747.34]:[1283.66,770.56],continueOnFoot:true}
  const botica={key:'Farmacia500',description:'Plaza del Niño Jesús · Frente de la farmacia',
    aliases:'Darrícal Quinientas Viviendas',access:final,face:farmacia.face,pitch:-.083,hour:15,
    carAccess:real?p(4.73,5.42):p(5.94,-7.18),continueOnFoot:true}
  const banco=jardinDarrical(world)
  banco.carAccess=taxi.carAccess
  yield
  const ruta=walkingPath(inicio)
  ruta.leg('Calle Darrícal',esquina,cebra,paso)
  if(real)ruta.leg('Plaza del Niño Jesús',[1385.46,742.38],[1392.06,741.911])
  else matias.carAccess=taxi.carAccess
  ruta.leg('Kiosko Matías',matias.access,p(5.94,-2.984),p(5.94,1.017))
  ruta.leg('Terraza del Kiosko Matías',p(4.27,1.923),p(.301,1.923))
  ruta.leg('Plaza del Niño Jesús',final)
  const paseo=taxi.parkWalk=botica.parkWalk={points:ruta.points,edges:ruta.edges,
    activity:'PaseoDarrical',from:'Taxis de Darrícal',to:'Farmacia 500 Viviendas',hour:11.32,
    hint:'Cruza por el paso de peatones y pasa entre las mesas de Matías hasta la farmacia',
    aliases:'Plaza del Niño Jesús quiosco kiosco 500 viviendas'}
  connectStreet(city,taxi,cebra,esquina)
  connectStreet(city,banco,cebra,esquina,...(real?[]:[inicio]))
  if(real)connectStreet(city,botica,p(.31,5.32))
  else connectStreet(city,botica,botica.carAccess,p(5.94,1.017),p(4.27,1.923),p(.301,1.923))
  for(const punto of [taxi,botica,banco]){
    if(vistaBarrio(city,barrio,punto) && punto.streetWalk)calles.push(punto.streetWalk)
  }
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=botica
  farmacia.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  yield* linkFootpaths(city,[paseo],ramales,calles,cruce)
}
