import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// Tramo compartido por los itinerarios de las Tiendas y Plaza Vieja.
export const pasoReal=[[-188.28,-65.92],[-180.45,-40.06],[-181.74,-32.83]]

// El mural está en Azara. Hay que retroceder hasta el cruce de Real
// para verlo por encima de los tejados, con sitio para girar hacia el sur.
export function* paseoJovellanos(city,mural,taberna){
  const barrio='Centro',vistas=city.vistasBarrio?.get(barrio),puga=vistas?.get('CasaPuga')
  if(!puga?.streetWalk || !mural || !taberna)return
  const carAccess=[-186.12,-26.985]
  const real='Calle Real',plaza='Fuente de la plazuela',calle='Calle Jovellanos'
  const [cruce,bajada,fuente]=pasoReal
  const esquina=[-188.21,-31.49],acera=[-191.13,-27.77],salida=[-185.271,-29.416]
  if(!vistaBarrio(city,barrio,{...mural,key:'MuralSirena',hour:12.46,carAccess,
    aliases:'Almacenes en la medianera de Azara desde la calle de las Tiendas'}))return
  if(!vistaBarrio(city,barrio,{key:'BolaJovellanos',access:fuente,face:[-180.389,-30.267],
    description:'La bola de piedra y los veladores de Jovellanos',
    aliases:'Fuente esférica en el encuentro de Real y Jovellanos',carAccess,pitch:.176,hour:14.11}))return
  const inicio=vistas.get('MuralSirena'),bola=vistas.get('BolaJovellanos')
  const ruta=walkingPath(inicio.access)
  ruta.leg('Calle de las Tiendas',cruce)
  ruta.leg(real,bajada)
  ruta.leg(plaza,fuente,esquina)
  // Cruzar de frente una sola vez. La acera de los impares conduce
  // a la taberna sin volver a pisar la calzada ni meterse en Lope de Vega.
  ruta.leg(calle,acera,puga.access)
  const paseo=inicio.parkWalk=puga.parkWalk={points:ruta.points,edges:ruta.edges,
    activity:'PaseoJovellanos',from:'Mural de La Sirena',to:'Casa Puga',
    hint:'Baja por Real hasta la fuente. Cruza Jovellanos y sigue la acera hasta Casa Puga',
    aliases:'mural La Sirena Real Plazuela Jovellanos 7 Casa Puga Tiendas'}
  for(const punto of [inicio,bola]){
    connectStreet(city,punto,punto===inicio?cruce:[-182.73,-35.2])
    if(!punto.streetWalk)return
    const llegada=walkingPath(carAccess)
    llegada.leg(calle,salida,fuente)
    if(punto===inicio)llegada.leg(real,bajada,cruce,inicio.access)
    punto.streetWalk.leadIn=llegada
    punto.continueOnFoot=true
  }
  const crucePie=(x,z)=>nearest(x,z,esquina,acera).d<1.38 || nearest(x,z,carAccess,salida).d<1.5 ||
    nearest(x,z,puga.carAccess,puga.access).d<1.42
  yield* linkFootpaths(city,[paseo],[[plaza,fuente,taberna.access]],
    [inicio.streetWalk,bola.streetWalk,puga.streetWalk],crucePie)
}
