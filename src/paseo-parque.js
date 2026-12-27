import { places } from './almeria.js'
import { linkFootpaths } from './enlaces-pie.js'
import { nearest, offset } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'

// El andén del Parque Viejo y los estanques del Nuevo tienen ejes
// distintos. Se enlazan en la Marina junto a la glorieta de los Peces.
export function* paseoSalmeron(city){
  const real=city.survey
  const casco=city.vistasBarrio.get('Casco histórico'),centro=city.vistasBarrio.get('Centro')
  const inicio=city.vistasBarrio.get('La Chanca')?.get('Chafarinas')
  const disco=casco?.get('Discobolo'),busto=casco?.get('BustoNavarro')
  const alameda=casco?.get('Alameda'),plaza=casco?.get('PlazaMarina')
  const templete=centro?.get('TempleteParque'),delfines=centro?.get('Delfines')
  const remador=centro?.get('Remador'),letras=centro?.get('Jardinera')
  const vistas=[inicio,disco,alameda,busto,plaza,templete,delfines,remador,letras]
  if(vistas.some(v=>!v))return
  const eje=real?[-271.565,474.805]:[-282.628,490.879]
  const n=(u,v)=>offset(eje,u,v,.6028)
  const viejo=(city.entrances.get(13)||places[13]).access
  const ruta=walkingPath(inicio.access),cruces=[],ramales=[]
  const peces=city.entrances.get(32)||places[32]
  if(real)city.entrances.set(32,{...peces,carAccess:[-247,456]})
  else {
    // Mover la foto desde el borde interior de la rotonda a la Marina.
    const access=[-295,476.5]
    city.entrances.set(32,{...peces,access,face:[-270,478],pitch:-.099,carAccess:[-294.54,463]})
    ramales.push(['Glorieta de los Peces',plaza.access,access])
  }
  if(real){
    ruta.leg('Parque Viejo',[-814.11,255.32],[-752.18,279.03],[-625.43,327.08],disco.access,alameda.access,viejo)
    ruta.leg('Plaza de la Marina',[-335.92,438.21],busto.access,plaza.access)
    const p=(u,v)=>offset([-814.11,255.32],u,v,.366)
    const norte=[-272.79,449.71],isleta=[-258.22,454.61],salida=[-249.14,456.64]
    ruta.leg('Glorieta de los Peces',p(571.752,-2.729),p(572.552,-11.313),norte,isleta,salida,
      peces.access,[-254.51,486.16],n(23,-1.7))
    cruces.push([norte,isleta],[isleta,salida],[n(245,0),n(265,0)])
  }else{
    // La rotonda del plano local se alarga por la Reina Regente.
    // Rodearla por el exterior del lado del puerto, sin pisar el anillo.
    const cerca=[-822,292.1],paso=[-286.79,500.637],salida=[-277.31,503.44]
    ruta.leg('Parque Viejo',cerca,[-694,316],disco.access,alameda.access,viejo)
    ruta.leg('Plaza de la Marina',[-376,448],busto.access,[-308,481],plaza.access)
    ruta.leg('Glorieta de los Peces',[-305.21,487.43],[-300.4,491.64],[-290.45,491.65],
      [-286.86,495.741],paso,salida,[-267.18,503.4],n(23,-1.7))
    cruces.push([inicio.access,cerca],[paso,salida])
  }
  ruta.leg('Parque Nuevo',n(95,-1.7),templete.access,n(131.808,0),n(162,0),n(178,0))
  ruta.leg('Fuente de los Delfines',n(181,7.287),delfines.access,n(237,7.287),n(245,0))
  ruta.leg('Fuente del Remador',n(265,0),n(266.3,7.287),remador.access,n(302.4,7.287))
  ruta.leg('Letras de Almería',n(307.3,1),n(331.1,1),n(332.53,4.06),letras.access)
  const {points,edges}=ruta
  const paseo=inicio.parkWalk=letras.parkWalk={points,edges,activity:'PaseoSalmeron',hour:11.421,
    from:'Estanque de Chafarinas',to:'Letras de Almería',
    hint:'Pasea bajo los ficus, cruza la Marina y sigue por el templete entre los dos estanques',
    aliases:'Parque Nicolás Salmerón parque viejo parque nuevo fuente de los peces Discóbolo Delfines Remador'}
  // Compartir el recorrido al marcar un solo estanque desde otra
  // fuente. El resto de salidas sigue conectado al viario de la ciudad.
  connectStreet(city,inicio)
  const paso=(x,z)=>cruces.some(([a,b])=>nearest(x,z,a,b).d<1.294)
  yield* linkFootpaths(city,[paseo],ramales,vistas.map(v=>v.streetWalk).filter(Boolean),paso)
}
