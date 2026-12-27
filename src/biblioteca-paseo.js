import { nearest } from './math.js'
import { linkFootpaths, footAccess } from './enlaces-pie.js'
import { walkingPath, connectStreet } from './paseos.js'

export function* paseoBiblioteca(city,forma){
  const {p,real,mapa}=forma
  const vistas=city.vistasBarrio.get('Oliveros')
  const inicio=vistas.get(real?'HermanosMachado':'Machado23'),portal=vistas.get('Machado23')
  const entrada=vistas.get('EntradaVillaespesa'),banco=vistas.get('BancoVillaespesa')
  const frente=vistas.get('Villaespesa'),sala=vistas.get('CurvaVillaespesa')
  if(!inicio || !entrada || !frente || !portal || !banco)return

  const cruce=real?p(14.43,3.456):p(8.844,1.755)
  const cancel=p(...forma.cancel),pie=p(...forma.pie),descanso=p(...forma.descanso)
  const acera=real?p(21.33,3.395):p(11.211,1.706)
  const nombre=real?'Calle Hermanos Machado':'Avenida de la Estación'
  const {points,edges,leg}=walkingPath(inicio.access)
  const opuesta=real?frente.access:p(8.844,18.43)
  const pasos=[[opuesta,cruce]]
  if(real){
    // Junto a Diputación los aparcamientos en línea se intercalan con
    // el arbolado. Pasar por el lado de las casas y rodear el aparcabicis.
    leg(nombre,p(81.721,-.724),p(76.147,-.984),p(69.19,.019),portal.access,p(45.019,.946))
    leg('Sala de lectura',p(43.744,2.966),p(40.367,3.245),p(38.803,3.661),banco.access)
  }else{
    const paso=[p(37.872,-1.186),p(30.251,3.916)]
    pasos.push(paso)
    leg('Calle Maestro Serrano',...paso)
    leg(nombre,p(25.231,2.237),p(21.735,1.734),banco.access)
  }
  leg('Naranjos de la biblioteca',acera,cancel)
  leg('Escalera de la biblioteca',pie,descanso,entrada.access)
  const onCrossing=(x,z)=>pasos.some(paso=>nearest(x,z,...paso).d<1.24)
  const paseo={points,edges,activity:'PaseoVillaespesa',hour:12.327,onCrossing,
    from:real?'Diputación':'Hermanos Machado, 23',to:'Biblioteca Villaespesa',
    hint:'Pasa por el banco de lectura, entra entre los naranjos y sube a la puerta de cristal.',
    aliases:'Oliveros Biblioteca Pública Provincial Francisco Villaespesa Hermanos Machado naranjos'}
  const ramales=[['Rampa de la biblioteca',cancel,...mapa(forma.rampa),descanso],
    [nombre,acera,cruce]]
  if(!real)ramales.push([nombre,opuesta,frente.access])
  const calles=[]
  for(const acceso of new Set([inicio.access,portal.access,cruce,opuesta])){
    const vista={description:nombre,access:acceso}
    connectStreet(city,vista)
    if(vista.streetWalk)calles.push(vista.streetWalk)
  }
  yield* linkFootpaths(city,[paseo],ramales,calles,onCrossing)
  for(const vista of [inicio,portal,entrada,banco,sala,frente]){
    if(!vista)continue
    const streetWalk=footAccess(city,{access:vista.access,district:true})
    if(streetWalk)Object.assign(vista,{streetWalk,continueOnFoot:true})
  }
  inicio.parkWalk=entrada.parkWalk=paseo
}
