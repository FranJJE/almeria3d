import { fincasCentro } from './locales-centro.js'
import { codoValente } from './valente-plan.js'
import { offset } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { compasPuras } from './puras-cervantes.js'
import { atrioPuras } from './puras-atrio.js'
import { temploPuras } from './puras-templo.js'
import { casaValente, entornoValente } from './puras-valente.js'

const zona='Casco histórico',calle='Calle José Ángel Valente'
const acera=e=>(v,u=0)=>offset(e.a,u,-v,e.yaw)

// Hay un codo de casi 90° al pie de la torre. Cruzar de frente hacia
// los impares, seguir su acera y volver a cruzar ante los balcones.
function ruta(city){
  if(city.survey){
    const tramos=city.net.names.get('Calle José Angel Valente')?.edges
    if(tramos?.length!==7)return
    const [poeta,tapia]=tramos.slice(3,5).map(acera)
    const nave=acera({a:codoValente,yaw:tramos.at(-1).yaw})
    const paseo=walkingPath(nave(6.114,-4.227))
    paseo.leg('Monasterio de las Puras',nave(4.413,-3.427),nave(4.413,2.331),tapia(25.898,1.727))
    paseo.leg(calle,tapia(23.843,1.685),tapia(5.046,1.773),tapia(2.473,2.315),tapia(.217,2.979),
      poeta(24.332,2.761),poeta(21.981,1.567),poeta(18.266,1.611),poeta(8.43,1.721))
    paseo.leg('Casa del Poeta',poeta(8.43,-2.241))
    return {paseo,a:nave(6.114),b:poeta(8.43)}
  }
  // En la retícula local las dos puertas se miran desde ambas aceras.
  const e=city.net.names.get('Calle de la Reina')?.edges.find(e=>Math.hypot(e.a[0]+334.58,e.a[1]-91.58)<.14)
  if(!e)return
  const p=acera(e),paseo=walkingPath(p(39.114,3.763))
  paseo.leg('Calle de la Reina',p(22.221,3.763))
  paseo.leg('Casa del Poeta',p(22.221,-3.767))
  return {paseo,a:p(39.114),b:p(22.221)}
}

function visitas(city,entrada,poeta,{paseo,a,b}){
  const {points,edges}=paseo
  const parkWalk={points,edges,activity:'PaseoPuras',hour:13.618,
    from:'Monasterio de las Puras',to:'Casa del Poeta',
    hint:city.survey?'Gira junto a la torre y sigue los balcones hasta la casa ocre. Cruza para ver el número 7':
      'Sigue la acera hacia el norte y cruza a la altura de la casa ocre',
    aliases:'Convento de las Puras calle José Ángel Valente Casa del Poeta Catedral'}
  const comun={parkWalk,continueOnFoot:true,hour:parkWalk.hour}
  const monasterio={...comun,key:'LasPuras',description:'Monasterio de las Puras',
    nombres:['Convento de las Puras','Iglesia de las Puras','Monasterio de la Purísima Concepción'],
    aliases:['Torre mudéjar','José Ángel Valente','Portada barroca'],
    access:points[0],face:entrada.p(city.survey?-3.579:-1.35,.147),pitch:city.survey?-.474:-.426,carAccess:a}
  const casa={...comun,key:'CasaValente',description:'Casa del Poeta · José Ángel Valente',
    nombres:['Casa del Poeta','Casa Museo José Ángel Valente','Casa de José Ángel Valente',
      ...(city.survey?[]:['José Ángel Valente 7'])],
    aliases:['Casa del Poeta José Ángel Valente','Casa Valente','Calle General Castaños'],
    access:points.at(-1),face:poeta.p(0,.121),pitch:-.278,carAccess:b}
  for(const punto of [monasterio,casa]){
    connectStreet(city,punto,punto.carAccess)
    vistaBarrio(city,zona,punto)
  }
  if(poeta.ficha){
    const {access,face,pitch,carAccess,streetWalk}=casa
    poeta.ficha.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot:true}
  }
}

export function* puras(world){
  const {city}=world,real=!!city.survey,finca=fincasCentro(city)
  const nave=real?finca(-330.36,76.92):finca(-339.36,129.33)
  const torre=real?nave:finca(-335.38,119.62)
  const casa=real?finca(-365.56,113.11):finca(-355.34,111.42)
  const camino=ruta(city)
  if(!nave || !torre || !casa || !camino)return
  const entrada=temploPuras(city,nave,torre)
  yield
  const poeta=casaValente(city,casa,real?5:3)
  if(real)entornoValente(city,finca)
  yield
  atrioPuras(world,entrada)
  visitas(city,entrada,poeta,camino)
  yield
  if(real)compasPuras(world,finca)
}
