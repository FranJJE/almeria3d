import { orbera } from './ejes-centro.js'
import { linkFootpaths } from './enlaces-pie.js'
import { nearest, offset } from './math.js'
import { mercado } from './mercado-central.js'
import { connectStreet, walkingPath } from './paseos.js'

// La calle atraviesa el anillo de Ulpiano Díaz. Desde la entrada de
// Aguilar de Campoo se sale al norte por la rampa de la nave central.
export function* paseoMercado(city){
  const vistas=city.vistasBarrio?.get('Centro')
  const casa=vistas?.get('AguilarCampoo'),puerta=city.entrances.get(14),nave=vistas?.get('NaveMercado')
  const mesa=vistas?.get('TerrazaMercado'),cafe=vistas?.get('CafeMercado')
  if(!casa || !puerta?.streetWalk || !nave || !mesa?.streetWalk || !cafe?.streetWalk)return
  const p=(u,v)=>offset(mercado,u,v,mercado[2])
  const plaza='Calle Circunvalación Ulpiano Díaz',centro='Mercado Central'
  const pie=p(-38.8,0),cruce=p(0,0),norte=p(0,-24),esquina=p(-35,-24)
  const ruta=walkingPath(casa.access)
  ruta.leg('Calle Aguilar de Campoo',puerta.access)
  ruta.leg('Escalinata del Mercado Central',pie,nave.access)
  ruta.leg(centro,cruce,norte)
  ruta.leg(plaza,esquina,mesa.access)
  connectStreet(city,casa)
  connectStreet(city,nave,pie)
  if(!casa.streetWalk || !nave.streetWalk)return
  casa.parkWalk=mesa.parkWalk={points:ruta.points,edges:ruta.edges,activity:'PaseoMercado',
    from:'Casa de Pedro Plaza',to:'Terraza de Ulpiano Díaz',
    hint:'Sube los escalones, pasa entre los puestos y sal por la rampa de la izquierda',
    aliases:'Mercado Central abastos plaza Aguilar de Campoo pescadería cafetería'}
  yield

  // Usar el mismo paso de peatones de Orberá que lleva del Apolo
  // a la escuela de música. Al salir del coche se toma la acera de Juan Lirola.
  const garbin=[211.14,-104.54],acera=p(90.99,-53.76)
  const entrada=orbera(191.93,-7.315),salida=orbera(191.93,6.392)
  const orilla=p(42.19,-12.64),este=p(41,0),barra=p(0,12.193)
  for(const punto of [puerta,nave,cafe,mesa]){
    const llegada=walkingPath(garbin)
    llegada.leg('Calle Juan Lirola',acera,p(84.31,-47.73),p(65.75,-30.97),p(58.93,-24.81))
    llegada.leg('Rambla Obispo Orberá',entrada)
    llegada.leg('Paso de peatones',salida)
    llegada.leg('Rambla Obispo Orberá',orbera(171.51,6.392),orilla)
    if(punto===mesa){
      llegada.leg(plaza,p(30.92,-20.15),p(21.26,-22.18),norte,esquina,mesa.access)
    }else{
      llegada.leg('Calle García Alix',este)
      llegada.leg(centro,cruce)
      if(punto===cafe)llegada.leg(centro,barra,cafe.access)
      else llegada.leg(centro,nave.access)
      if(punto===puerta)llegada.leg('Escalinata del Mercado Central',pie,puerta.access)
    }
    punto.streetWalk.leadIn=llegada
    punto.continueOnFoot=true
  }
  // La boca de Purchena desplaza el punto de llegada al centro del carril.
  const paseo=walkingPath([5.196,-185.028])
  paseo.leg('Puerta de Purchena',[29.5,-112.75])
  paseo.leg('Paseo de Almería',[33.6,-81.59],[40.16,-32.39],casa.access)
  casa.streetWalk.leadIn=paseo
  casa.continueOnFoot=true
  const cruces=(x,z)=>nearest(x,z,entrada,salida).d<1.6 || nearest(x,z,garbin,acera).d<1.8
  const caminos=[casa,puerta,nave,mesa,cafe].map(v=>v.streetWalk)
  yield* linkFootpaths(city,[ruta],[[centro,cruce,barra,cafe.access]],caminos,cruces)
}
