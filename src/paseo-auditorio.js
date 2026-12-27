import { places } from './almeria.js'
import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// El paseo lateral sale bajo la columnata. El de la plaza de las Madres
// llega desde el otro lado y comparte el patio con este último tramo.
export function* paseoAuditorio(city,patio,plaza){
  const sala=city.rooms.get(15),vista=city.entrances.get(15)||places[15]
  const real=city.survey,p=(u,v)=>sala.point(u,v)
  const puerta=sala.doors[0].slice(0,2),jardin=patio.access
  const primera=real?p(-37.11,4.52):[jardin[0],jardin[1]-14.78]
  const giro=patio.streetWalk.points.at(-2),lateral=real?p(-25.78,36.27):p(-29.5,37.5)
  const eje=p(-1.3,40.5),acceso=p(0,34)
  const explanada='Plaza de Alfredo Kraus',palmas='Patio de palmeras'
  const camino=walkingPath(primera)
  camino.leg(palmas,jardin,giro)
  camino.leg(explanada,lateral,eje)
  camino.leg('Entrada del Auditorio',acceso,puerta)
  const ruta={points:camino.points,edges:camino.edges,activity:'PaseoAuditorio',
    from:'Patio de palmeras',to:'Puertas del Maestro Padilla',hour:15.36,
    hint:'Pasa entre las palmeras hasta la plaza. Bajo la marquesina, entra por el centro al patio de butacas',
    aliases:'Auditorio Maestro Padilla columnas puertas plaza Alfredo Kraus piano'}
  const carAccess=vista.carAccess||vista.access,parada=real?p(-1.66,59.91):p(-.89,78.77)
  const vestibulo={key:'PuertasPadilla',description:'Bajo la marquesina del Auditorio',access:puerta,
    face:p(-14.67,27.7),pitch:-.19,hour:15.62}
  const columnata={key:'ColumnataPadilla',description:'Columnata del Maestro Padilla',access:primera,
    face:jardin,pitch:-.086,hour:13.9}
  const visitar=(v,...pasos)=>{
    const acera=walkingPath(parada)
    acera.leg(explanada,vista.access,...pasos,v.access)
    connectStreet(city,v,vista.access,...pasos)
    v.streetWalk.leadIn=acera
    Object.assign(v,{continueOnFoot:true,carAccess,parkWalk:ruta})
    vistaBarrio(city,'Nueva Almería',v)
  }
  visitar(columnata,eje,lateral,giro,jardin)
  visitar(vestibulo,eje,acceso)
  Object.assign(sala,{streetWalk:vestibulo.streetWalk,carAccess,continueOnFoot:true})
  const enlaces=[[explanada,plaza.access,eje]]
  for(const [x,z] of sala.doors.slice(1)){
    const [u]=sala.local(x,z)
    enlaces.push(['Entrada del Auditorio',acceso,p(u,34),[x,z]])
  }
  const cruce=(x,z)=>nearest(x,z,parada,vista.access).d<2.1
  yield* linkFootpaths(city,[ruta],enlaces,[columnata.streetWalk,vestibulo.streetWalk],cruce)
}
