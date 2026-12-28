import { offset } from './math.js'
import { pasoReal } from './paseo-jovellanos.js'
import { walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// La cara escrita del Pingurucho mira al lado de las Claras. Desde la
// arquería atravesar la plaza por el mismo vano que en la visita al 7.
function coloraos(city,vistas){
  const plaza=city.entrances.get(7),paso=plaza?.streetWalk
  if(!paso || !plaza.coloraos)return
  const {face,access}=plaza.coloraos
  const ruta=walkingPath(paso.points[0])
  ruta.leg('Plaza de la Constitución',...paso.points.slice(1),access)
  const {points,edges}=ruta
  if(!vistaBarrio(city,'Centro',{key:'Coloraos',description:'Monumento a los Coloraos · Plaza Vieja',
    aliases:['Pingurucho','Mártires de la Libertad','Columna de los Coloraos'],face,access,pitch:-.293,
    hour:12.45,carAccess:plaza.carAccess,streetWalk:{points,edges},continueOnFoot:true}))return
  return vistas.get('Coloraos')
}

// Los dos recorridos comparten las aceras de Mariana y los pasos de
// Lectoral Sirvent y Jovellanos. La primera coordenada enlaza con Real.
export function pasoMariana(mariana){
  const p=(i,t,d)=>offset(mariana[i].a,d,-t,mariana[i].yaw)
  return {
    tiendas:[pasoReal[0],[-196.6,-64.62],[-217.09,-55.47]],
    esquina:p(0,3.54,2.426),
    acera:[p(0,9,1.764),p(0,27,1.739),p(0,30.77,1.773),p(1,4,1.692),p(1,11,1.979),p(2,1.281,2.227)],
    escalera:[[-252.14,-22.33],[-256.66,-28.33],[-259.41,-30.29]]
  }
}

export function paseoTiendas(city,vistas){
  const inicio=vistas.get('Amalia'),refugios=vistas.get('Refugios'),flores=vistas.get('PlazaFlores')
  const calles=city.net.names,mariana=calles.get('Calle Mariana')?.edges
  const portico=vistas.get('Santiago')?.arcos
  if(!inicio || !refugios || !flores || !mariana?.[0]?.road.casco || !portico)return
  const fin=coloraos(city,vistas)
  if(!fin)return
  const ruta=walkingPath(inicio.access)
  // Bordear el quiosco por el norte, sin rozar la barra ni los veladores.
  ruta.leg('Plaza Manuel Pérez García',[-30.707,-185.511],[-31.363,-188.99],[-37.968,-187.704],[-42.085,-186.65],
    refugios.access,[-55.778,-185.263],[-61.08,-182.52],[-69.614,-175.92])
  ruta.leg('Calle de las Tiendas',[-78.61,-166.91],[-82.68,-162.42],[-90.32,-157.43],
    [-95.05,-154.06],[-116.25,-132.83],[-118.8,-130.31])
  ruta.leg('Pórtico de Santiago',...portico)
  ruta.leg('Calle de Hernán Cortés',[-108.96,-118.99],[-102.662,-110.878],[-100.322,-108.572])
  // Cruzar antes de la curva de Siloy y dejar la terraza a la derecha.
  ruta.leg('Calle Siloy',[-104.161,-104.556],[-105.62,-97.74],[-105.26,-94.408],
    [-104.551,-92.202],[-105.091,-90.517])
  ruta.leg('Plaza de las Flores',[-106.369,-89.799],[-106.483,-86.656],[-108.359,-83.12],flores.access)
  ruta.leg('Calle Azara',[-112.41,-74.3],[-133.6,-78.85],[-155.04,-84.25],[-163.11,-90.74])
  const {tiendas,esquina,acera,escalera}=pasoMariana(mariana)
  ruta.leg('Calle de las Tiendas',...tiendas)
  ruta.leg('Calle Jovellanos',esquina)
  ruta.leg('Calle Mariana',...acera)
  ruta.leg('Escalera de Mariana',...escalera)
  ruta.leg('Plaza de la Constitución',...fin.streetWalk.points)
  const {points,edges}=ruta
  inicio.parkWalk=fin.parkWalk={points,edges,activity:'PaseoTiendas',from:'Kiosco Amalia',to:'Plaza Vieja',
    hint:'Pasa bajo los arcos de Santiago, cruza la plaza de las Flores y sube por Mariana hasta los Coloraos',
    aliases:'Puerta de Purchena calle de las Tiendas Manuel Pérez García Refugios Azara Jovellanos Ayuntamiento plaza de la Constitución Pingurucho'}
}
