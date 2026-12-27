import { linkFootpaths } from './enlaces-pie.js'
import { frente } from './levante-arquitectura.js'
import { nearest, offset } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'

export const senderoFischer=[[2.93,16.874],[4.41,16.393],[8.798,13.804],[9.727,5.117],
  [9.147,-2.521],[9.61,-16.77],[9.635,-22.16],[6.313,-25.016],[1.18,-26.788],[-2.02,-27.09]]
export const salidaFischer=[[2.93,16.874],[.122,23.72],[4.994,39.16],[6.39,48.91]]
export const escalerasArmonia=[salidaFischer.at(-1),[16.89,47.37],[19.6,50.21],[23.563,51.842]]

// La calle Armonía acaba en la escalera de la finca. Al salir por allí
// se llega a las casas de la Caridad sin rodear el complejo docente.
export function* paseoFischer(city){
  const plaza=city.vistasBarrio?.get('Plaza de Toros')
  const villa=plaza?.get('VillaCecilia'),casas=plaza?.get('Caridad')
  if(!villa || !casas)return
  const b=city.buildingAt(-51.31,-1023.64)
  if(b?.name!=='Cortijo Fischer' || b.points.length!==19)return
  const f=frente(b.points,5),g=frente(b.points,14)
  const p=(u,v)=>offset([f.x,f.z],u,v,f.yaw),q=(u,v)=>offset([g.x,g.z],u,v,g.yaw)
  const paseo=walkingPath(villa.access)
  const acera=p(49.935,88.583),paso=p(53.507,90.746)
  const puntos=lista=>lista.slice(1).map(([x,z])=>p(x,z))
  paseo.leg('Villa Cecilia',...puntos(salidaFischer))
  paseo.leg('Escalera de Armonía',...puntos(escalerasArmonia))
  paseo.leg('Calle Armonía',p(24.77,55.892),p(27.351,57.22),p(54.82,70.836),
    p(56.335,71.407),p(57.53,72.7))
  paseo.leg('Paseo de la Caridad',p(54.299,79.52),p(52.62,83.63),p(51.292,86.425),acera)
  paseo.leg('Paso de la Caridad',paso,casas.access)
  const lateral=['Jardines de Villa Cecilia',villa.access,...puntos(senderoFischer)]
  const escalera=['Galería del jardín',lateral.at(-1),q(0,2.104),q(0,.693)]
  connectStreet(city,casas,paso)
  connectStreet(city,villa,[-70.74,-995.57])
  villa.continueOnFoot=true
  city.net.assignCrossings([paso])
  const cruces=[[acera,casas.access],[villa.streetWalk.points[0],[-67.738,-995.57]]]
  const onCrossing=(x,z)=>cruces.some(([a,b])=>nearest(x,z,a,b).d<1.46)
  const plan=villa.parkWalk=casas.parkWalk={points:paseo.points,edges:paseo.edges,
    activity:'PaseoFischer',hour:15.41,from:'Villa Cecilia',to:'Paseo de la Caridad',onCrossing,
    aliases:'Cortijo Fischer Armonía casas de puerta y ventana',
    hint:'Baja por las escaleras de Armonía hasta las casas del Paseo de la Caridad'}
  const calles=[villa.streetWalk,casas.streetWalk,walkingPath(p(16.89,47.37))]
  yield* linkFootpaths(city,[plan],[lateral,escalera],calles,onCrossing)
}
