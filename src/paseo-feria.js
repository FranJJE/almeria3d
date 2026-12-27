import { porLaPortada } from './accesos-feria.js'
import { places } from './almeria.js'
import { linkFootpaths } from './enlaces-pie.js'
import { gate, parcelaNoria, wheel } from './goleta-plan.js'
import { distance } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const barrio='La Goleta'
const calleCasetas=[2902.151,236],kioscos=[2938,236],sur=[2938,625.9]
const desvio=[2986,parcelaNoria[1]]

// La red del plano real conserva las calzadas de servicio. Una partida
// puede reanudarse en un paso, pero no se corta por el medio de la calle.
function cruce(x,z){
  return Math.abs(z-236)<2.1 && Math.abs(x-2925.91)<3.87 ||
    Math.abs(x-2942)<2.1 && Math.abs(z-256.8)<3.87 ||
    Math.abs(x-2938)<2.1 && [363.6,462.3,543].some(v=>Math.abs(z-v)<3.87) ||
    Math.abs(z-desvio[1])<2.1 && Math.abs(x-2991.78)<3.87 ||
    Math.abs(x-desvio[0])<1.6 && Math.abs(z-637.62)<3.87 ||
    Math.abs(z-sur[1])<1.81 && Math.abs(x-2923)<6.27 ||
    x>2817 && x<2837 && Math.abs(z-633.1+(x-2825.11)*.137)<1.81
}

function paseo(origen,destino,ruta,activity,from,to,hint,aliases){
  const {points,edges}=ruta
  origen.parkWalk=destino.parkWalk={points,edges,activity,from,to,hint,aliases,
    hour:origen.hour,onCrossing:cruce}
  return origen.parkWalk
}

// Desde la calle Árbol del Paraíso se puede entrar por el lado sur,
// entre el carril bici y la rotonda de Zapillo. Los dos últimos tramos
// se comparten con quienes llegan desde la portada y las mesas.
function porZapillo(city,vista,...final){
  const inicio=[2825.18,633.12]
  connectStreet(city,vista,inicio,[2850,629.7],[2908,629.7],[2908,sur[1]],sur,...final)
  if(vista.streetWalk){
    vista.carAccess=vista.streetWalk.points[0]
    vista.continueOnFoot=true
  }
}

function desdePortada(city,entrada,inicio,noria,fin){
  const ruta=walkingPath(inicio.access)
  ruta.leg(inicio.description,entrada.p,calleCasetas)
  ruta.leg('Puestos de la Feria',kioscos)
  if(city.survey){
    // Rodear el árbol de Nueva Andalucía y volver al paseo entre las
    // dos filas. Doblar por el límite sur de la manzana de adultos.
    ruta.leg('Nueva Andalucía',[2938,248.5],[2942,252.2],[2942,261.5],[2938,266.4])
    ruta.leg('Paseo de la Feria',[2938,311],[2938,408],[2938,535],sur)
    const giro=[noria.access[0],sur[1]]
    ruta.leg('Cabo de Gata',giro,noria.access)
    porZapillo(city,noria,giro)
    porZapillo(city,fin,giro,noria.access,desvio)
    ruta.leg('La Chanca · Pescadería',desvio)
  }else{
    ruta.leg('Puestos de la Feria',[3036,236])
    ruta.leg('Atracciones',noria.access)
    porLaPortada(city,noria,...ruta.points.slice(2,-1))
    porLaPortada(city,fin,...ruta.points.slice(2))
  }
  ruta.leg(fin.description,fin.access)
  const hint=city.survey?'Cruza la portada y sigue las señales de la rueda hasta las atracciones de adultos':
    'Pasa bajo los balcones, sigue los arcos de luces y gira a la derecha al final de los puestos'
  return paseo(inicio,fin,ruta,'PaseoFeria',inicio.description,fin.description,hint,
    'recinto ferial puestos atracciones farolillos La Goleta')
}

function hastaConciertos(city,mirador,escenario){
  const ruta=walkingPath(mirador.access)
  if(city.survey){
    // Acceso oriental. La cancela coincide con la banda de focos que
    // atraviesa la pista y lleva al centro, bajo las torres de sonido.
    ruta.leg('La Chanca · Pescadería',desvio,[2986,650],[2986,city.pistaFerial[1]])
    ruta.leg('Acceso lateral',city.pistaFerial.slice(0,2))
  }else{
    ruta.leg('Atracciones',[3036,311],[3036,408],[3036,535],[3036,649])
    ruta.leg('Casetas de la Feria',escenario.streetWalk.points[0])
    ruta.leg('Entrada a conciertos',...escenario.streetWalk.points.slice(1,-1))
  }
  ruta.leg('Escenario',escenario.access)
  return paseo(mirador,escenario,ruta,'PaseoConciertos','Noria de la Feria','Recinto de conciertos',
    city.survey?'Baja por La Chanca – Pescadería y cruza la puerta lateral hasta la pista':
      'Sigue las palmeras hasta el giro hacia las luces del escenario',
    'recinto ferial La Goleta conciertos música taquilla cantante escenario')
}

export function* paseoFeria(city){
  if(!city.wheel || !city.survey && city.map.source!=='local')return
  const entrada=city.entrances.get(63)||places[63],lugar=city.entrances.get(64)||places[64]
  if(distance(entrada.p,gate)>.1 || distance(lugar.p,city.survey?parcelaNoria:wheel)>.1)return
  const {access,face,pitch}=entrada
  const inicio={key:'PortadaFeria',description:'Portada de la Feria',access,face,pitch,hour:21.6,
    aliases:['Casa de las Mariposas','recinto ferial','farolillos']}
  const fin={key:'Taquilla',description:'Taquilla de la noria',access:city.wheel.entry,
    face:lugar.face,pitch:-.22,hour:21.6,aliases:['atracciones','cabinas','recinto ferial']}
  const noria={...lugar,description:lugar.name}
  if(city.survey)noria.access=[lugar.access[0],parcelaNoria[1]]
  const ruta=desdePortada(city,entrada,inicio,noria,fin)
  if(!fin.streetWalk || !noria.streetWalk)return

  // El hito 64 conserva la vista de conjunto. La actividad «Subir a la
  // noria» llega a la misma ventanilla que el paseo, incluso en coche.
  const {streetWalk,carAccess,continueOnFoot}=fin
  const Noria={access:noria.access,pitch:noria.pitch}
  const Cabina={access:fin.access,face:fin.face,pitch:fin.pitch,streetWalk,carAccess,continueOnFoot}
  city.entrances.set(64,{...noria,views:{...noria.views,Cabina,Noria}})
  const vistas=city.vistasBarrio.get(barrio),casetas=['Caseta','CasetaMunicipal'].map(k=>vistas.get(k))
  inicio.carAccess=casetas[0]?.carAccess||entrada.carAccess
  connectStreet(city,inicio,inicio.access)
  inicio.continueOnFoot=true
  vistaBarrio(city,barrio,inicio)
  vistaBarrio(city,barrio,fin)
  rotuloPasaje(city,barrio,'Puestos de la Feria',[2929,236],[city.survey?3020.176:3036,236],6.26)
  if(city.survey)rotuloPasaje(city,barrio,'Paseo de la Feria',[2938,265],sur,5.83)
  else rotuloPasaje(city,barrio,'Atracciones',[3036,236],noria.access,4.15)
  yield
  const calles=[streetWalk,...casetas.map(v=>v?.streetWalk).filter(Boolean)]
  const paseos=[ruta],escenario=vistas.get('Conciertos')
  if(escenario?.streetWalk){
    const salida={...Noria,key:'Atracciones',description:'Atracciones de la Feria',
      aliases:['noria panorámica','conciertos','recinto ferial'],hour:21.6,
      face:noria.face,carAccess,streetWalk:noria.streetWalk,continueOnFoot}
    paseos.push(hastaConciertos(city,salida,escenario))
    vistaBarrio(city,barrio,salida)
    calles.push(escenario.streetWalk)
    const cantante=city.encuentros?.find(p=>p.person.key==='Cantante')
    if(cantante?.streetWalk)calles.push(cantante.streetWalk)
    yield
  }
  yield* linkFootpaths(city,paseos,[],calles,cruce)
  noria.streetWalk.canJoin=streetWalk.canJoin
}
