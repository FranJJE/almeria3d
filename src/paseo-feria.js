import { porLaPortada } from './accesos-feria.js'
import { places } from './almeria.js'
import { linkFootpaths } from './enlaces-pie.js'
import { gate, wheel } from './goleta-plan.js'
import { distance } from './math.js'
import { walkingPath } from './paseos.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const barrio='La Goleta'

// El plano real conserva las calles de servicio y el carril bici.
// Para retomar el paseo en medio de un cruce hay que seguir su eje.
function cruce(x,z){
  return Math.abs(z-236)<2.1 && (Math.abs(x-2925.91)<3.87 || Math.abs(x-2971.58)<3.87) ||
    Math.abs(x-3020.176)<2.1 && Math.abs(z-257.42)<3.87 ||
    Math.abs(z-286.5)<2.22 && Math.abs(x-3049.41)<4.518
}

export function* paseoFeria(city){
  if(!city.wheel || !city.survey && city.map.source!=='local')return
  const entrada=city.entrances.get(63)||places[63],lugar=city.entrances.get(64)||places[64]
  // La pendiente de la mota queda justo detrás de la antigua cámara.
  // Encuadrar la rueda completa desde el rellano previo a la bajada.
  const mirador=city.survey?{access:[3029.34,286.81],pitch:-.241}:{access:lugar.access,pitch:lugar.pitch}
  if(distance(entrada.p,gate)>.1 || distance(lugar.p,wheel)>.1)return
  const {access,face,pitch}=entrada
  const inicio={key:'PortadaFeria',description:'Portada de la Feria',access,face,pitch,hour:21.6,
    aliases:['Casa de las Mariposas','recinto ferial','farolillos']}
  const fin={key:'Taquilla',description:'Taquilla de la noria',access:city.wheel.entry,
    face:lugar.face,pitch:-.22,hour:21.6,aliases:['atracciones','cabinas','recinto ferial']}
  const casetas=[2902.151,236],cruceSur=[2938,236],giro=city.survey?3020.176:3036
  const ruta=walkingPath(access)
  ruta.leg(inicio.description,entrada.p,casetas)
  ruta.leg('Puestos de la Feria',cruceSur,[giro,236])
  // Doblar antes del carril bici y seguir entre las dos calles
  // oblicuas del ferial. Solo se cruza el carril frente a la noria.
  if(city.survey)ruta.leg('Atracciones',[giro,261.4],[3023.4,268.55])
  ruta.leg('Atracciones',mirador.access)
  const noria={...lugar,...mirador,description:lugar.name}
  porLaPortada(city,noria,...ruta.points.slice(2,-1))
  porLaPortada(city,fin,...ruta.points.slice(2))
  if(!fin.streetWalk || !noria.streetWalk)return
  ruta.leg(fin.description,fin.access)

  // El hito 64 conserva la vista de conjunto. La actividad «Subir a la
  // noria» llega a la misma ventanilla que el paseo, incluso en coche.
  const {streetWalk,carAccess,continueOnFoot}=fin
  const Cabina={access:fin.access,face:fin.face,pitch:fin.pitch,streetWalk,carAccess,continueOnFoot}
  city.entrances.set(64,{...noria,views:{...noria.views,Cabina,Noria:mirador}})
  inicio.carAccess=carAccess
  inicio.continueOnFoot=true
  inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,activity:'PaseoFeria',
    from:inicio.description,to:fin.description,hour:inicio.hour,
    hint:'Pasa bajo los balcones, sigue los arcos de luces y gira a la derecha al final de los puestos',
    onCrossing:cruce,aliases:'recinto ferial puestos atracciones farolillos La Goleta'}
  vistaBarrio(city,barrio,inicio)
  vistaBarrio(city,barrio,fin)
  rotuloPasaje(city,barrio,'Puestos de la Feria',[2929,236],[giro,236],6.26)
  for(let i=0;i<ruta.edges.length;i++)if(ruta.edges[i].road.name==='Atracciones')
    rotuloPasaje(city,barrio,'Atracciones',ruta.points[i],ruta.points[i+1],4.15)
  yield
  const vistas=city.vistasBarrio.get(barrio)
  const calles=[streetWalk,...['Caseta','CasetaMunicipal'].map(k=>vistas.get(k)?.streetWalk).filter(Boolean)]
  yield* linkFootpaths(city,[],[],calles,cruce)
  inicio.parkWalk.canJoin=noria.streetWalk.canJoin=streetWalk.canJoin
}
