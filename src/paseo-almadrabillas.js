import { places } from './almeria.js'
import { miradoresCable, pieCable } from './cable-plan.js'
import { linkFootpaths } from './enlaces-pie.js'
import { offset } from './math.js'
import { explanadaAlmadrabillas } from './memorial.js'
import { walkingPath } from './paseos.js'

// Enlazar la acera del parque y la cala sin cortar las filas de columnas.
// El acceso a las tolvas discurre por encima, en el tablero del cargadero.
export function* paseoAlmadrabillas(city){
  const plaza=city.vistasBarrio.get('Las Almadrabillas')
  const entrada=plaza?.get('PuertaCable'),playa=plaza?.get('PlayaCable'),memorial=plaza?.get('Tolerancia')
  if(!entrada?.streetWalk || !playa?.streetWalk || !memorial?.streetWalk)return
  const p=(u,v)=>offset(explanadaAlmadrabillas,u,v,explanadaAlmadrabillas[2])
  const real=city.survey
  const lugar={...(city.entrances.get(34)||places[34])},puerta=lugar.access
  const orilla=real?'Cala de las Almadrabillas':'Playa de las Almadrabillas'
  const explanada='Explanada de las Almadrabillas'
  const acera=p(-1.051,-13.394),giro=p(17.25,-13.394),esquina=p(17.25,-7.41)
  const paso=walkingPath(memorial.access)
  if(real){
    paso.leg(explanada,acera,giro,esquina,puerta)
    paso.leg(orilla,p(19.62,22.94),[110,881],[89,883],playa.access)
  }else{
    paso.leg(explanada,acera,p(14.215,-13.394),puerta)
    paso.leg(orilla,p(14.72,12.433),p(-1.051,12.433),playa.access)
  }
  const {points,edges}=paso
  const ruta=memorial.parkWalk=playa.parkWalk={points,edges,activity:'PaseoAlmadrabillas',hour:12.45,
    from:'Monumento a la Tolerancia',to:'Playa de las Almadrabillas',
    hint:'Rodea el memorial de los deportados y sigue el borde de la explanada hasta la arena',
    aliases:'Mauthausen Gusen 142 columnas deportados Cable Inglés cargadero Club de Mar'}
  const junto=walkingPath(playa.streetWalk.points[0])
  if(real)junto.leg(explanada,p(19.62,-21.54),giro,esquina,puerta)
  else junto.leg(explanada,puerta)
  if(junto.edges.length)lugar.streetWalk=junto
  else {
    // En el plano local la red llega justo a la plaza.
    lugar.streetWalk=walkingPath([135,851])
    lugar.streetWalk.leg(explanada,puerta)
  }
  city.entrances.set(34,lugar)
  const vias=[memorial,playa,lugar].map(v=>v.streetWalk)
  yield* linkFootpaths(city,[ruta],[],vias,()=>false)
  yield
  const coche=real?[143.33,741.4]:[161.77,797.09]
  const alParque=walkingPath(coche)
  if(real)alParque.leg(explanada,[139.25,752.45],[139.25,754.09],[132.69,772.13],p(-1.051,-22.3),acera,memorial.access)
  else alParque.leg(explanada,acera,memorial.access)
  memorial.streetWalk.leadIn=alParque
  const aPlaza=walkingPath(coche)
  if(real)aPlaza.leg(explanada,[140.59,750.21],[141.41,751.85],[133.21,770.71],
    [129.93,788.75],[129.11,814.17],giro,esquina,puerta)
  else aPlaza.leg(explanada,[138.12,837.88],puerta)
  lugar.streetWalk.leadIn=aPlaza
  const aPlaya=walkingPath(coche)
  aPlaya.leg(explanada,...aPlaza.points.slice(1))
  aPlaya.leg(orilla,...points.slice(points.indexOf(puerta)+1))
  playa.streetWalk.leadIn=aPlaya
  for(const v of [memorial,lugar,playa])v.continueOnFoot=true

  // Seguir el paseo a lo largo de la rampa, sin subir por el costado
  // del muro de sillería. El mirador comparte esta primera parte a pie.
  const comienzo=real?[392.05,693.54]:[400.56,707.18]
  const rampa=walkingPath(comienzo),nombre='Acceso al Cable Inglés'
  if(real)rampa.leg(nombre,[399.89,698.49],[420.39,709.15],[421.78,714.4],pieCable,entrada.access)
  else rampa.leg(nombre,[397.7,718.7],entrada.access)
  entrada.streetWalk.leadIn=rampa
  entrada.continueOnFoot=true
  const pie=walkingPath(comienzo)
  pie.leg(nombre,...rampa.points.slice(1),places[1].access)
  const acceso=walkingPath(entrada.streetWalk.points[0])
  acceso.leg(nombre,...entrada.streetWalk.points.slice(1),places[1].access)
  city.entrances.set(1,{...places[1],streetWalk:{...acceso,leadIn:pie},continueOnFoot:true})
  city.entrances.set(33,{...places[33],views:miradoresCable,continueOnFoot:true})
}
