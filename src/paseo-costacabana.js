import { casaLuxor } from './casa-luxor.js'
import { casasMilton } from './casas-milton.js'
import { montarCometa } from './cometa-modelo.js'
import { playaCostacabanaLocal } from './costacabana.js'
import { linkFootpaths } from './enlaces-pie.js'
import { jardinLuxor, origenLuxor } from './jardin-luxor.js'
import { lagarto } from './lagarto.js'
import { heading, nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const barrio='Costacabana',luxor='Avenida de Luxor',dickens='Calle Charles Dickens',milton='Calle Milton'
const marinera='Paseo de la Marinera'
const cometa={id:'Cometa',group:'sea',title:'Volar la cometa',icon:'kite',venue:'Playa de Costacabana',
  aliases:'cometa volar aros vuelo pasarela arena viento',
  hint:'Lleva la cometa al centro de los cinco aros. Al completar la serie puedes seguir volando.'}

function vista(city,v,coche,...via){
  v.carAccess=coche
  v.continueOnFoot=true
  connectStreet(city,v,...via)
  if(v.streetWalk && vistaBarrio(city,barrio,v))return city.vistasBarrio.get(barrio).get(v.key)
}

function terraza(world,p,cruce,calles,desvio){
  const {city}=world,local=lagarto(world,origenLuxor)
  if(!local)return
  const {silla,t}=local,coche=p(-18.349,14.04)
  const acceso=p(-22.251,9.717),paso=p(-22.251,7.114)
  const mesas=vista(city,{key:'CafeLagarto',access:silla.cafe.stand,face:p(-26.01,6.531),
    description:'Un café en la terraza de El Lagarto',pitch:-.093,hour:17.264,seat:silla,
    activityInfo:{group:'cafe',icon:'cafe',title:'Un café en El Lagarto',venue:'Avenida de Luxor, 61 · Costacabana',
      hint:'Entra por la derecha del muro azul y busca una silla libre bajo el toldo verde.',
      aliases:'Costacabana terraza avenida de Luxor 61 El Lagarto'}},
  coche,cruce[1],cruce[0],acceso,paso,p(-25.761,7.114),p(-28.079,7.114))
  const fachada=vista(city,{key:'TerrazaLagarto',description:'El toldo de El Lagarto · Avenida de Luxor, 61',
    access:p(-19.523,9.666),face:p(-26.831,6.297),pitch:-.129,hour:14.163},
  coche,cruce[1],cruce[0])
  if(mesas)calles.push(mesas.streetWalk)
  if(fachada){
    const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=fachada
    t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
    calles.push(streetWalk)
    desvio.push([luxor,cruce[0],access,acceso])
  }
}

export function* paseoCostacabana(world){
  const {city}=world,mar=city.bajadaMilton
  if(!city.survey){
    const p=yield* playaCostacabanaLocal(world)
    const playa=vista(city,{key:'Cometa',description:'Cometa en la playa de Costacabana',
      access:p(0,128.751),face:p(3.71,140.58),pitch:.061,hour:16.87,activityInfo:cometa},
    p(5.123,0),p(0,0),p(0,5.723),p(0,97.813))
    if(playa)montarCometa(world,playa,heading(playa.access,p(0,144)))
    return
  }
  if(!mar)return
  const puerta=casaLuxor(city)
  if(!puerta)return
  const p=yield* jardinLuxor(world)
  const {portales,silla}=yield* casasMilton(world,p,origenLuxor[2])
  const cruce=[p(-13.817,9.614),p(-13.817,14.09),p(-13.817,18.652)]
  city.net.assignCrossings([cruce[1]])
  const coche=p(80.171,-39.374),acera=p(75.892,-35.879)
  const inicio=vista(city,{key:'CasaLuxor',description:'Casa Luxor · Avenida Brighton, 92',
    access:p(76.035,-32.382),face:p(72.626,-37.845),pitch:-.111,hour:15.527,
    aliases:'Costacabana apartamentos Charles Dickens',nombres:['Casa Luxor','El Hotel de Costacabana']},
  coche,p(80.264,-35.879),acera)
  const galeria=vista(city,{key:'GaleriasLuxor',description:'Las terrazas de Casa Luxor',
    access:p(63.358,-22.68),face:p(48.615,-35.983),pitch:-.185,hour:16.818},
  coche,p(80.264,-35.879),acera,p(74.232,-37.431),p(70.386,-37.431),p(68.471,-33.276))
  const jardin=vista(city,{key:'PiscinaLuxor',description:'Jardín y piscina de Casa Luxor',
    access:p(-13.746,-5.431),face:p(-17.602,-26.469),pitch:-.064,hour:14.575,aliases:'El Hotel'},
  p(-8.63,14.215),cruce[1],cruce[0],p(-13.817,-.461))
  const paseo=mar(21.86,2.525),pie=mar(0,2.525)
  const fin=vista(city,{key:'BajadaMilton',description:'Pasarela de Milton · Playa de Costacabana',
    access:mar(0,21.746),face:mar(3.215,35.486),pitch:.069,hour:18.413,
    aliases:'Paseo de la Marinera vuelo cometa',activityInfo:cometa},
  [7481.431,295.636],mar(0,0),pie,mar(0,6.182))
  if(!inicio || !fin)return
  montarCometa(world,fin,heading(fin.access,mar(0,35.486)))
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=inicio
  puerta.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  const ruta=walkingPath(inicio.access),aceraMilton=p(4.37,65.411)
  ruta.leg(dickens,p(75.032,-22.322),p(73.823,-6.61),p(73.519,-.416),p(72.991,8.48),p(72.601,9.43),p(71.14,9.738))
  ruta.leg(luxor,p(55.48,9.737),p(37.331,9.719),p(12.611,9.694),p(1,9.664),cruce[0])
  ruta.leg('Paso de peatones de Luxor',...cruce)
  ruta.leg(milton,p(2.458,18.802),p(4.526,20.699),p(5.078,24.017),p(4.816,43.775),
    aceraMilton,p(3.876,85.47),p(3.138,104.411),p(3.31,110.66),mar(29.112,2.525))
  ruta.leg(marinera,paseo,pie)
  ruta.leg('Pasarela de Milton',mar(0,6.182),fin.access)
  const recorrido=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,
    activity:'PaseoCostacabana',from:'Casa Luxor',to:'Playa de Costacabana',hour:inicio.hour,
    hint:'Baja por Dickens, gira por la avenida de Luxor y sigue por Milton hasta las tablas de la playa',
    aliases:'Costacabana Brighton El Hotel calle Charles Dickens paseo de la Marinera Milton playa pasarela'}
  for(let i=1;i<ruta.points.length;i++)rotuloPasaje(city,barrio,ruta.edges[i-1].road.name,ruta.points[i-1],ruta.points[i],1.273)
  const desvio=jardin?[[jardin.description,cruce[0],...jardin.streetWalk.points.slice(2)]]:[]
  if(galeria)desvio.push([galeria.description,inicio.access,...galeria.streetWalk.points.slice(1)])
  const esquina=vista(city,{key:'EsquinaLuxor',description:'La esquina de Dickens y la avenida de Luxor',
    access:p(58.089,18.999),face:p(66.212,6.148),pitch:-.142,hour:15.812},
  p(62.751,14.387),p(57.524,14.273))
  const palmera=vista(city,{key:'Milton',description:'Los jardines de la calle Milton',
    access:p(4.915,69.027),face:p(.172,56.121),pitch:-.068,hour:16.791},
  p(9.511,60.381),p(9.473,65.442),aceraMilton)
  const calles=[inicio,fin,galeria,jardin,esquina,palmera].map(v=>v?.streetWalk).filter(Boolean)
  if(silla){
    const patio=vista(city,{key:'CafeAmigos',access:silla.cafe.stand,face:p(42.21,6.123),
      description:'Un café en el patio de Los Amigos',pitch:-.066,hour:15.812,seat:silla,
      activityInfo:{group:'cafe',icon:'cafe',title:'Un café en Los Amigos',venue:'Avenida de Luxor, 79 · Costacabana',
        hint:'Cruza la cancela del muro rojo y gira a la izquierda hacia las mesas bajo la cubierta blanca.',
        aliases:'Costacabana terraza avenida de Luxor 79 Los Amigos'}},
    p(52.365,14.028),p(48.51,14.126),p(48.51,9.746),p(48.51,6.12))
    if(patio){
      calles.push(patio.streetWalk)
      desvio.push([patio.description,p(48.51,9.746),p(48.51,6.12),patio.access])
    }
  }
  for(const t of portales)calles.push(t.arrival.streetWalk)
  terraza(world,p,cruce,calles,desvio)
  yield
  yield* linkFootpaths(city,[recorrido],desvio,calles,(x,z)=>nearest(x,z,cruce[0],cruce[2]).d<1.393)
}
