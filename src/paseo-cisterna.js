import { places } from './almeria.js'
import { pieCable } from './cable-plan.js'
import { offset } from './math.js'
import { parqueEstacion } from './parque-estacion.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { vagonCisterna } from './vagon-cisterna.js'
import { rotuloPasaje } from './vistas-barrio.js'

const barrio='Las Almadrabillas',parque='Parque de la Estación',hour=15.45

function trazado(real,vagon,{pista,columpio,descanso}){
  const junto=(u,v)=>offset(vagon,u,v,vagon[2])
  const inicio=junto(8.76,real?3.034:5.76),testero=junto(-9.46,3.81)
  const via=[inicio,junto(4.278,real?3.174:4.28),junto(-2.187,3.62),testero]
  const {access:juego}=columpio
  if(real){
    const camino=[[610.03,673.74],[604.27,672.93],[596.31,673.84],[587.995,668.152],
      [584.096,666.271],[582.492,664.148],[580.43,664.476],[577.086,665.765],[575.536,665.468],[574.116,663.96],[571.447,664.627],juego]
    const paseo=[[569.778,665.171],[568.268,664.994],[567.84,665.786],[563.224,668.156],[554.429,669.793],[541.755,673.331],
      [534.316,675.751],[527.337,677.412],pista.access]
    const jardin=[[513.801,678.13],[501.306,683.911],[487.97,689.843],[475.217,693.457],descanso.access]
    const llegada=[[466.221,703.171],[456.116,705.963],[441.843,709.934],[424.715,714.215],[421.78,714.4],pieCable]
    // Las tres visitas del extremo oriental comparten el paso junto
    // al ramal ciclista que baja desde la estación.
    const sierra=[[607.516,686.34],[608.636,691.418],[609.756,696.496]]
    const poniente=[[440.15,721.4],[441.85,728.98],[442.97,733.51]]
    const paso=[sierra[1],sierra[0],[606.858,680.193],[605.646,675.219]]
    return {via,camino,paseo,jardin,llegada,cruces:[sierra,poniente],desde:[
      [...paso,camino[0],...via.slice(1).reverse()],
      [...paso,camino[0]],
      [...paso,...camino.slice(1,-1)],
      [[521.98,710.625],[520.631,704.524],[520.687,696.706],[521.773,688.637],[522.369,677.512]],
      [poniente[1],poniente[0],[439.24,717],...llegada.slice(0,3).reverse()]
    ]}
  }
  // En el plano aproximado Maestro Serrano y Hermanos Machado separan
  // el jardín de la rampa corta. Se cruzan al norte del nudo y al oeste.
  const interior=[[458.06,702.011],[454.082,701.362],[450.105,700.714]]
  const serrano=[[411.817,699.841],[407.696,700.949],[403.575,702.056]]
  const machado=[[400.813,703.615],[399.188,708.851],[397.563,714.088]]
  const camino=[[515.331,680.799],[508.113,681.74],[502.663,683.882],[498.381,680.692],[496.1,680.669],
    [492.87,681.822],[491.296,681.709],[489.708,680.38],[487.138,681.224],juego]
  const paseo=[[485.593,682.186],[484.022,682.095],[483.69,682.932],[480.46,685.933],[476.199,687.374],pista.access]
  const jardin=[[467.173,688.955],[460.65,696.579],...interior,descanso.access]
  const llegada=[[426.479,702.013],[419.784,700.038],[415.422,699.171],...serrano,...machado,[397.7,718.7]]
  const calle=[[547.711,651.508],[548.277,657.541],[545.239,661.745]]
  const parque=[[456.328,687.592],[461.144,688.419],[465.275,687.233]]
  return {via,camino,paseo,jardin,llegada,cruces:[interior,serrano,machado],desde:[
    calle,[...calle,...via.slice(0,-1)],[...parque,pista.access,...paseo.slice(0,-1).reverse()],parque,
    [[454.082,701.362],interior[2]]
  ]}
}

export function* paseoCisterna(world){
  const {city}=world,real=!!city.survey
  const fin=city.vistasBarrio.get(barrio)?.get('PuertaCable')
  if(!fin?.streetWalk)return
  // Se separa la vía del árbol de la hilera sur y del carril bici.
  const vagon=real?[626.84,667.74,-.204]:[534,671.2,-.337]
  yield* vagonCisterna(world,vagon)
  const entorno=yield* parqueEstacion(world,vagon)
  const {pista,columpio,descanso}=entorno
  const {via,camino,paseo,jardin,llegada,cruces,desde}=trazado(real,vagon,entorno)
  const zona=paseoBarrio(city,barrio,hour)
  const entrada=zona.vista('VagonCisterna','Antiguo vagón cisterna · Escalera y topes',
    via[0],offset(vagon,3.434,0,vagon[2]),-.134,desde[0],{aliases:'tren vía ferrocarril Parque de la Estación'})
  zona.vista('Traviesas','Las traviesas del parque de la Estación',via.at(-1),vagon.slice(0,2),-.09,desde[1])
  if(!real)columpio.seat.swingPark='el parque de la Estación'
  zona.vista('ColumpioEstacion','Columpios del parque de la Estación',columpio.access,columpio.face,.154,
    desde[2],{seat:columpio.seat,activityInfo:{group:'games',icon:'swing',title:'Columpiarse en el parque de la Estación',
      aliases:'columpios balanceo parque infantil',hint:'Siéntate y toma impulso entre las vías y la rayuela.'}})
  zona.vista('RayuelaEstacion','Rayuela amarilla de la Estación',pista.access,pista.face,.271,desde[3],{
    rayuela:pista,activityInfo:{group:'games',icon:'rayuela',title:'La rayuela amarilla',
      venue:parque+' · '+barrio,aliases:'saltar piedra cielo Cable Inglés',
      hint:'Lanza la piedra y salta de ida y vuelta por la pista amarilla del parque.'}})
  zona.vista('BancoCargadero','Entre las palmeras y el cargadero',descanso.access,
    real?[455.63,701.136]:[418.189,696.44],.121,desde[4],{seat:descanso.seat})
  if(!entrada)return
  const p=walkingPath(entrada.access)
  p.leg('Vagón cisterna',...via.slice(1))
  p.leg('Juegos del parque de la Estación',...camino)
  p.leg('Rayuela amarilla',...paseo)
  p.leg(parque,...jardin)
  p.leg('Acceso al Cable Inglés',...llegada,fin.access)
  const ruta=entrada.parkWalk=fin.parkWalk={points:p.points,edges:p.edges,hour,activity:'PaseoCisterna',
    from:'Vagón cisterna',to:'Puerta del Cable Inglés',
    aliases:'cargadero parque de la Estación Alquife traviesas tren vías columpios',
    hint:'Pasa por la zona de juegos y las palmeras. Al final de la rampa puedes subir al Cable y seguir hasta el mar.'}
  for(let i=1;i<=p.points.indexOf(descanso.access);i++)rotuloPasaje(city,barrio,parque,p.points[i-1],p.points[i],4.7)
  const enlace=['Entrada del cargadero',fin.access,places[1].access]
  yield* zona.enlazar(ruta,cruces,[enlace])
}
