import { places } from './almeria.js'
import { linkFootpaths } from './enlaces-pie.js'
import { aparcarHoya, enHoya, enParque } from './hoya-plan.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// El plano de los parterres gira con la muralla. Sólo la conexión con
// la calle se proyecta sobre la red original. Ningún eje de tráfico
// atraviesa los jardines ni se usa la pista privada para aparcar.
export const balcon=[185,-21],plazoleta=[76.2,-37.4]
export const balsaBaja=[138.27,-49.36]
const cruce=[91.14,-60.611],paseo=[17.685,-60.611],huerto=[34.61,-79.923]
const origen=[185,6],entrada=[193,6],poniente=[21.508,-3.464]
const vieja=enParque(places[29].access)
const dique=[entrada,origen,balcon]
const explanada=[balcon,[171.2,-28.3],[155,-38.611],[132.87,-39.631],vieja,
  [108.963,-38.51],[93.497,-39.7],plazoleta]
const entreRoales=[plazoleta,[82.5,-45.42],[91.14,-50.417],cruce]
const paratas=[balcon,[185,-59.2],[161.425,-60.117],[155.48,-60.511],[137.131,-60.601],cruce,paseo]
const riego=[explanada[3],[136.388,-44.12],balsaBaja,[151.184,-49.316],[155.48,-50.247],paratas[3]]
const gacelas=[origen,[144.441,3.765],[116.189,2.1],[89.355,1.336],[43.771,-.557],poniente]
const cauce=[poniente,[21.508,-13.76],[17.685,-28.74],[17.685,-44.3],paseo,[17.685,-79.569],huerto]
const contorno=[plazoleta,[62.627,-34.378],[54.971,-24.101],[41.147,-20.347],[32.528,-19.927],cauce[1]]
const alta=[huerto,[34.61,-96.89],[24.47,-96.834]]
export const sendasHoya=[
  [dique,3.991],[explanada,3.784],[entreRoales,2.837],[riego,2.648],[paratas,3.161],
  [gacelas,3.12],[cauce,2.662],[contorno,2.483],[alta,2.343]
]

const mapear=uv=>enHoya(...uv)
export function* paseoHoya(city){
  const vistas=city.vistasBarrio.get('La Hoya'),primera=vistas?.get('Hercules')
  const fuente=vistas?.get('Partidor'),alberca=vistas?.get('AlbercaAlta')
  if(!primera || !fuente || !alberca)return
  const p=city.net.nearest(...enHoya(209,6),{walk:true,radius:5,filter:e=>e.road.name==='Calle Luna'})
  if(!p)return
  const puerta=[p.x,p.z]
  // Conservar exactamente cada punto de llegada. Un viaje de ida y
  // vuelta entre los dos sistemas de coordenadas redondearía el extremo.
  const partidor=enParque(fuente.access),final=enParque(alberca.access)
  const accesos=new Map([[partidor,fuente.access],[final,alberca.access],[vieja,places[29].access]])
  const punto=uv=>accesos.get(uv)||mapear(uv)
  const hasta=(...tramos)=>{
    const camino=walkingPath(puerta)
    for(const [nombre,puntos] of tramos)camino.leg(nombre,...puntos.map(punto))
    return camino
  }
  const alDique=['Balcón de la Hoya',dique],alParque=['Explanada de la Hoya',explanada]
  const aLasParatas=['Paseo de las Paratas',paratas.slice(0,-1)]
  const alPartidor=['Gran partidor',[[91.14,-79.831],[74.236,-79.886],partidor]]
  const aLaAlta=['Alberca alta',[[42.41,-79.881],...alta,final]]
  const hastaBaja=hasta(alDique,['Explanada de la Hoya',explanada.slice(0,4)],['Alberca baja',riego.slice(0,3)])
  const inicio=hasta(alDique),jardines=hasta(alDique,alParque)
  const alAgua=hasta(alDique,aLasParatas,alPartidor)
  const aLaAlberca=hasta(alDique,aLasParatas,alPartidor,aLaAlta)
  const coche={carAccess:aparcarHoya,continueOnFoot:true}
  Object.assign(fuente,coche,{streetWalk:alAgua})
  Object.assign(alberca,coche,{streetWalk:aLaAlberca})
  const lugar=places[29],alBancal=hasta(alDique,['Explanada de la Hoya',explanada.slice(0,5)])
  // La ficha general del barrio y el hito 29 comparten la esquina de
  // Patio Rey Moro. La de Hércules pertenece ya al casco histórico.
  city.entrances.set(29,{...lugar,carAccess:[-497.4,4.52],continueOnFoot:true,face:enHoya(73.31,-40.126),pitch:-.119,hour:15.774,
    previousParking:lugar.carAccess,streetWalk:alBancal})
  const nueva=(key,description,acceso,frente,pitch,hour,streetWalk,aliases)=>
    vistaBarrio(city,'La Hoya',{key,description,aliases,access:mapear(acceso),face:mapear(frente),pitch,hour,...coche,streetWalk})
  nueva('BalconHoya','Balcón de la Hoya · entrada por la calle Luna',balcon,[125,-31],-.023,10.416,inicio,['Jardines Mediterráneos'])
  nueva('Explanada','Jardines de la Hoya · explanada entre los roales',plazoleta,[94.606,-65.197],-.155,13.114,jardines,['Jardines Mediterráneos'])
  nueva('AlbercaBaja','Jardines de la Hoya · alberca baja',balsaBaja,[141.251,-55.138],-.138,11.413,hastaBaja)

  // En el extremo opuesto, la puerta de la muralla es el final del
  // paseo de las Gacelas. El recinto de fauna queda fuera del paseo.
  const oeste={access:mapear(poniente),description:'Paseo de las Gacelas'}
  connectStreet(city,oeste,mapear([21.508,4.081]))
  const otras=[
    ['Explanada de la Hoya',...entreRoales],['Paseo de las Gacelas',...gacelas],
    ['Paratas de la Hoya',...cauce],['Paseo de las Paratas',cruce,paseo],
    ['Alberca baja',...riego.slice(2)],['Roales de la Hoya',...contorno]
  ].map(([nombre,...uv])=>[nombre,...uv.map(mapear)])
  // Compartir los ramales entre las llegadas evita rodear por la calle
  // para ir desde la alberca alta al partidor, o de un banco al siguiente.
  yield* linkFootpaths(city,[],otras,[jardines,hastaBaja,aLaAlberca,oeste.streetWalk],()=>false)
  const ruta=walkingPath(primera.access)
  const vina=city.net.names.get('Calle Viña').edges
  ruta.leg('Calle Viña',[-439.117,-9.084],[-445.315,-8.114],...vina.slice(1).reverse().map(e=>e.a))
  ruta.leg('Calle Luna',puerta)
  for(const [nombre,puntos] of [alDique,alParque,['Roales de la Hoya',entreRoales],alPartidor,aLaAlta])
    ruta.leg(nombre,...puntos.map(punto))
  const {points,edges}=ruta
  primera.parkWalk=alberca.parkWalk={points,edges,activity:'PaseoHoya',from:'Calle Hércules',to:'Alberca alta de la Hoya',
    hint:'Sube por la calle Viña, cruza la explanada y sigue el agua hasta la alberca al pie de la muralla',
    aliases:'Jardines Mediterráneos de la Hoya balates gran partidor roales paratas calle Luna Jayrán Alcazaba'}
}
