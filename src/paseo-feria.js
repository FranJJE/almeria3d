import { porLaPortada } from './accesos-feria.js'
import { pasoAparcamiento, salidaAparcamiento } from './aparcamiento-feria.js'
import { enlacesInfantiles, pasoInfantil, porLasBarracas } from './calle-infantil.js'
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
function cruce(x,z,real){
  return pasoAparcamiento(x,z,real) || pasoInfantil(x,z,real) ||
    Math.abs(z-236)<2.1 && Math.abs(x-2925.91)<3.87 ||
    Math.abs(x-2942)<2.1 && Math.abs(z-256.8)<3.87 ||
    Math.abs(x-3003.66)<2.1 && Math.abs(z-462.5)<3.88 ||
    Math.abs(x-2938)<2.1 && [363.6,462.3,543].some(v=>Math.abs(z-v)<3.87) ||
    Math.abs(z-desvio[1])<2.1 && Math.abs(x-2991.78)<3.87 ||
    Math.abs(x-desvio[0])<1.6 && Math.abs(z-637.62)<3.87 ||
    Math.abs(z-sur[1])<1.81 && Math.abs(x-2923)<6.27 ||
    x>2817 && x<2837 && Math.abs(z-633.1+(x-2825.11)*.137)<1.81
}

function paseo(origen,destino,ruta,activity,from,to,hint,aliases){
  const {points,edges}=ruta
  origen.parkWalk=destino.parkWalk={points,edges,activity,from,to,hint,aliases,hour:origen.hour}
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
  // El pasamanos de la rampa termina a 25 cm de la ventanilla. El giro
  // a los cacharros queda en la plaza, antes de llegar al pasamanos.
  const [x,z]=fin.access
  const quiebro=city.survey?[x-1.865,z]:[x-1.21,z-.128]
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
    porZapillo(city,fin,giro,noria.access,desvio,quiebro)
    ruta.leg('La Chanca · Pescadería',desvio)
  }else{
    ruta.leg('Puestos de la Feria',[3036,236])
    ruta.leg('Atracciones',noria.access)
    porLaPortada(city,noria,...ruta.points.slice(2,-1))
    porLaPortada(city,fin,...ruta.points.slice(2),quiebro)
  }
  ruta.leg(fin.description,quiebro,fin.access)
  const hint=city.survey?'Cruza la portada y sigue las señales de la rueda hasta las atracciones de adultos':
    'Pasa bajo los balcones, sigue los arcos de luces y gira a la derecha al final de los puestos'
  return paseo(inicio,fin,ruta,'PaseoFeria',inicio.description,fin.description,hint,
    'recinto ferial puestos atracciones farolillos La Goleta')
}

// La salida del aparcamiento y la calle infantil forman parte del mismo
// paseo. Se puede volver a la mesa desde las barracas por el cruce común.
function hastaElCastillo(city,entrada,inicio,fin){
  const ruta=walkingPath(inicio.access)
  ruta.leg(...salidaAparcamiento(city,entrada))
  ruta.leg('Portada de la Feria',entrada.p)
  porLasBarracas(ruta)
  return paseo(inicio,fin,ruta,'PaseoInfantil','Aparcamiento del Estadio','Feria infantil',
    'Sigue las flechas del patito. Cruza la portada y gira a la derecha junto a la churrería para llegar al castillo.',
    'feria infantil barracas patitos hinchable tómbola puestos Estadio de los Juegos Mediterráneos')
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

// El pasillo interior une el frente de la taquilla con la lona del
// Látigo. Se puede desandar sin volver al cruce con Cabo de Gata.
function puestosDeAdultos(city,taquilla,calles){
  const [x,z]=taquilla.access
  const antes=taquilla.streetWalk.points.slice(0,-1)
  const salida=[antes.at(-1)[0],z+(city.survey?-5.75:5.75)]
  const giro=[x,city.survey?598.175:305.6]
  const pista=city.survey?[3013.91,giro[1]]:[3062.75,309.29]
  const vistas=[
    {key:'Cacharros',description:'Cacharros de la Feria',access:giro,
      face:city.survey?[3024,609.354]:[3079,296.5],pitch:-.396,
      aliases:['La Cárcel XXL','Gigant Maxx','atracciones de adultos']},
    {key:'Latigo',description:'Látigo Macareno',access:pista,
      face:city.survey?[3023,591.526]:[3070,316.77],pitch:-.167,
      aliases:['atracciones de adultos','cacharros','recinto ferial']}
  ]
  // En el plano incluido se puede continuar hacia Costacabana sin
  // atravesar la lona del Látigo ni la estructura del Ratón.
  if(city.survey){
    const oeste=[2997.47,569.724],barco=[2997.47,504.39]
    vistas.push(
      {key:'AutosFeria',description:'Coches de choque',access:[3010.646,oeste[1]],
        pasos:[oeste],face:[3021.45,561.387],pitch:-.14,aliases:['autos de choque','pista de la Feria']},
      {key:'BarcaFeria',description:'Barca vikinga',access:[3001.275,barco[1]],
        pasos:[oeste,barco],face:[3011.66,520.8],pitch:-.239,aliases:['barco de la Feria']},
      {key:'RatonVacilon',description:'Ratón Vacilón',access:[3003.66,453.025],
        pasos:[oeste,barco,[2997.47,467.654],[3003.66,467.654],[3003.66,457.37]],
        face:[3021.35,479.65],pitch:-.139,aliases:['montaña rusa','Costacabana','Feria']},
      {key:'JetStar',description:'Jet Star',access:[2953.173,621.53],
        pasos:[[2953.173,sur[1]]],face:[2967.9,602.51],pitch:-.114,aliases:['montaña rusa','Cabo de Gata','Feria']})
  }
  const camino=[...antes,salida,giro]
  for(const {pasos=[],...vista} of vistas){
    const arranque=vista.key==='JetStar'?antes.slice(0,antes.indexOf(sur)+1):camino
    connectStreet(city,vista,...arranque,...pasos)
    vista.hour=21.6
    vista.carAccess=taquilla.carAccess
    vista.continueOnFoot=true
    if(vista.streetWalk && vistaBarrio(city,barrio,vista))calles.push(vista.streetWalk)
  }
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
  const enlaces=enlacesInfantiles(city)
  for(const k of ['PuestosFeria','ChurrosFeria','AparcamientoFeria','BarracasFeria','FeriaInfantil']){
    const tramo=vistas.get(k)?.streetWalk
    if(tramo)calles.push(tramo)
  }
  if(city.latigoFerial)puestosDeAdultos(city,fin,calles)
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
  const aparcamiento=vistas.get('AparcamientoFeria'),infantil=vistas.get('FeriaInfantil')
  if(aparcamiento && infantil)paseos.push(hastaElCastillo(city,entrada,aparcamiento,infantil))
  const onCrossing=(x,z)=>cruce(x,z,city.survey)
  for(const paseo of paseos)paseo.onCrossing=onCrossing
  yield* linkFootpaths(city,paseos,enlaces,calles,onCrossing)
  noria.streetWalk.canJoin=streetWalk.canJoin
}
