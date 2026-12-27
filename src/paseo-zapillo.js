import { alongBeach, localBeach } from './carmen-plan.js'
import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { palmeral, puntoBano } from './paseo-mar.js'
import { vistaBarrio } from './vistas-barrio.js'

// El lado de la arena está separado de la franja de bicicletas. En el
// plano local el eje peatonal se acerca más a los edificios de poniente.
export function* paseoDelZapillo(city){
  const barrio='El Zapillo',paseo='Paseo Marítimo Carmen de Burgos'
  const vistas=city.vistasBarrio?.get(barrio),torres=vistas?.get('TresTorres'),mesa=vistas?.get('TerrazaSantaClara')
  if(!torres || !mesa)return
  const real=city.survey,p=localBeach,q=alongBeach
  const oeste=real?-151.505:-183.43
  const frente=u=>q(u,real?1.353:u< -140?.4:u<0?1.35:3.546)
  const calle=frente(oeste),cafe=frente(real?-147.63:-181.96)
  const rampa=frente(puntoBano),boca=q(puntoBano,8.32),sombra=q(puntoBano,22.3)
  const tramo=walkingPath(torres.access)
  tramo.leg('Las Tres Torres',calle)
  tramo.leg(paseo,cafe,frente(-103.41),frente(-46.2),frente(17.9),frente(85.4),frente(palmeral),rampa)
  tramo.leg('El Palmeral',boca,sombra)
  const ruta={points:tramo.points,edges:tramo.edges,activity:'PaseoZapillo',
    from:'Las Tres Torres',to:'Playa accesible de El Palmeral',hour:12.15,
    hint:'Vuelve al paseo desde la arena. Sigue junto al mar y gira por la pasarela hasta la sombra',
    aliases:'Zapillo Paseo Marítimo Carmen de Burgos playa pasarela sillas anfibias Santa Clara'}
  torres.parkWalk=ruta
  const accesos=[]
  const acceso=(v,parada,previo,nuevo=true)=>{
    v.continueOnFoot=true
    v.carAccess=parada
    v.streetWalk.leadIn=previo
    accesos.push(v.streetWalk)
    if(nuevo)vistaBarrio(city,barrio,v)
  }
  // En la cartografía incluida, desde Costa del Sol se sale por el
  // paso de Isla Cristina. El camino local entra entre las torres.
  const coche=real?p(-177.6,-40):p(-207.93,-1.22)
  const isla=p(-177.2,-34.65),finIsla=p(-178.04,-8.92),cruce=frente(-177.99)
  const salir=(nombre,...puntos)=>{
    const pie=walkingPath(coche)
    if(real)pie.leg('Calle Isla Cristina',isla,finIsla,cruce)
    pie.leg(nombre,...puntos)
    return pie
  }
  acceso(torres,coche,salir(paseo,calle,torres.access),false)
  acceso(mesa,coche,salir(paseo,calle,cafe,mesa.access),false)
  const calles=[[paseo,cafe,mesa.access]]
  if(real){
    const pasarela=frente(-222.58),playmar=q(-222.58,11.31)
    const bloque={key:'Playmar',description:'Playmar desde el paseo marítimo',
      access:playmar,face:p(-233.64,-25.94),hour:14.17,pitch:-.201,aliases:'Playmar Zapillo'}
    const acera={key:'IslaCristina',description:'Isla Cristina hacia el mar',
      access:isla,face:finIsla,hour:15.16,pitch:-.133,aliases:'Costa del Sol Las Tres Torres'}
    connectStreet(city,bloque,pasarela)
    connectStreet(city,acera,isla)
    acceso(bloque,coche,salir(paseo,pasarela,playmar))
    const directo=walkingPath(coche)
    directo.leg('Calle Isla Cristina',isla)
    acceso(acera,coche,directo)
    calles.push(['Calle Isla Cristina',isla,finIsla,cruce],[paseo,pasarela,cruce,calle])
  }
  yield
  const parada=p(puntoBano,real?-16.6:-44.8)
  for(const [key,description,access,face,pitch] of [
    ['PasarelaBano','Pasarela al punto de playa accesible',boca,sombra,.142],
    ['BanoPalmeral','Bajo el toldo de El Palmeral',sombra,q(puntoBano,44),.085]
  ]){
    const lugar={key,description,access,face,pitch,hour:13.12,aliases:'El Zapillo aseos adaptados tarima silla anfibia playa accesible'}
    if(access===sombra)lugar.parkWalk=ruta
    connectStreet(city,lugar,rampa,boca)
    const pie=walkingPath(parada)
    pie.leg('El Palmeral',rampa,boca,access)
    acceso(lugar,parada,pie)
  }
  const crucePie=(x,z)=>nearest(x,z,parada,rampa).d<1.4 || real && nearest(x,z,coche,isla).d<1.4
  yield* linkFootpaths(city,[ruta],calles,accesos,crucePie)
}
