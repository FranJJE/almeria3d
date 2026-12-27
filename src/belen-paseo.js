import { nearest, offset } from './math.js'
import { rambla as p } from './ejes-centro.js'
import { ejeJuegos, juegosRambla } from './ejes-rambla.js'
import { walkingPath, connectStreet } from './paseos.js'
import { footAccess, linkFootpaths } from './enlaces-pie.js'
import { vistaBarrio } from './vistas-barrio.js'

// El andén gira después de Paco Aquino. En la plaza se bordea el área
// de juegos por el este, por dentro de los bancos de la pérgola.
const juegos=(u,v)=>offset(juegosRambla,u+ejeJuegos(v),v,juegosRambla[2])
const avenida='Avenida Federico García Lorca'
const cruce='Calle Poeta Paco Aquino'

export function* paseoBelen(city){
  const centro=city.vistasBarrio.get('Centro'),altamira=city.vistasBarrio.get('Altamira')
  const inicio=centro.get('Obelisco'),plaza=altamira.get('PlazaRambla'),santos=centro.get('SantosZarate')
  if(!inicio || !plaza || !santos)return
  const punta=p(-.184,-64.25),rampa=p(-8.704,-113.62),agua=p(-8.62,-146.766)
  const explanada=p(4.723,-189.661)
  const {leg,points,edges}=walkingPath(inicio.access)
  leg('Parterres de la Rambla',punta,p(-3.882,-65.964),p(-8.643,-70.885))
  leg('Rampa de la cascada',p(-8.718,-92.447),rampa,p(-8.68,-129.684),agua)

  // Los pasos de las dos calzadas no están enfrentados. La isleta
  // permite cambiar de alineación sin meterse en el carril bici.
  const sur=p(-9.908,-155.487),norte=p(-3.815,-172.449)
  leg('Fuente del Obelisco',p(-9.908,-152.669),sur)
  leg(cruce,p(-9.908,-159.692),p(-9.908,-161.837),p(-9.428,-162.254),
    p(-4.263,-162.254),p(-3.815,-162.687),p(-3.815,-166.186),norte)
  leg('Fuente triangular',p(-3.818,-179.732),p(1.531,-185.425),explanada)
  leg('Plaza de los Niños',p(5.624,-197.184))
  for(const v of [56,47,38,29,20,13.306])leg('Pérgolas de la Rambla',juegos(6.981,v))
  leg('Plaza de los Niños',plaza.access)

  const pasos=points.slice(points.indexOf(sur),points.indexOf(norte)+1)
  const onCrossing=(x,z)=>pasos.some((q,i)=>i && nearest(x,z,pasos[i-1],q).d<=1.463)
  const paseo={points,edges,onCrossing,activity:'PaseoBelen',hour:12.638,
    from:'Obelisco',to:'Plaza de los Niños',
    hint:'Sube junto a los parterres de la fuente y cruza Paco Aquino por los dos pasos de peatones',
    aliases:'Rambla de Belén Santos Zárate Federico García Lorca cascada palmeras Paco Aquino 18 de Julio'}

  const vista=(barrio,key,description,access,face,pitch,hour,extra)=>vistaBarrio(city,barrio,
    {key,description,access,face,pitch,hour,...extra})
  vista('Centro','ParterreBelen','Rambla · Parterres de la fuente',punta,p(0,-120),-.094,12.518)
  vista('Centro','CascadaBelen','Rambla · Rampa de la cascada',rampa,p(-.769,-124.322),-.172,14.424)
  vista('Centro','AgujaBelen','Obelisco II · Estanque superior',agua,p(.154,-137.784),-.338,18.667)
  vista('Altamira','FuenteTriangular','Rambla · Fuente triangular',explanada,p(-3.879,-190.474),-.079,13.856)
  const banco=city.features.cell(532.21,-186.45).find(o=>o.type==='bench' && Math.hypot(o.x-532.21,o.z+186.45)<.12)
  if(banco)vista('Altamira','BancoBelen','Plaza de los Niños · Banco de la pérgola',
    offset([banco.x,banco.z],0,-.897,banco.yaw),juegos(-.741,39),-.092,13.785,{seat:banco})

  const caminos=[],ramales=[[avenida,agua,p(-1.914,-149.038),p(6.43,-150.193),santos.access]]
  const entrada=(vista,calle,calzada,...paso)=>{
    const puerta={description:calle,access:vista}
    connectStreet(city,puerta,calzada,...paso)
    if(puerta.streetWalk)caminos.push(puerta.streetWalk)
  }
  entrada(inicio.access,avenida,p(-18.78,-57.84),p(-12.992,-59.743),p(-6.421,-59.65))
  entrada(rampa,avenida,p(-18.642,-113.64),p(-12.42,-113.658))
  entrada(agua,avenida,p(-18.556,-147.462),p(-12.312,-147.215))
  entrada(santos.access,cruce,p(9.985,-159.703))
  entrada(explanada,avenida,p(19.77,-183.18),p(13.13,-183.195),p(9.71,-185.321))
  entrada(plaza.access,avenida,p(12.85,-248.694),p(6.121,-247.553),juegos(6.981,13.306))
  yield* linkFootpaths(city,[paseo],ramales,caminos,onCrossing)
  for(const lugar of [inicio,santos,plaza,centro.get('ParterreBelen'),centro.get('CascadaBelen'),
    centro.get('AgujaBelen'),altamira.get('FuenteTriangular'),altamira.get('BancoBelen')]){
    if(!lugar)continue
    const streetWalk=footAccess(city,{access:lugar.access,district:true})
    if(!streetWalk)continue
    Object.assign(lugar,{streetWalk,continueOnFoot:true,carAccess:streetWalk.points[0]})
  }
  inicio.parkWalk=plaza.parkWalk=paseo
}
