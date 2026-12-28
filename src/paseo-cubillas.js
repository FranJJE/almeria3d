import { torresCubillas } from './cubillas.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { patiosCubillas } from './patios-cubillas.js'
import { roypa } from './roypa.js'
import { portalesSantiago } from './santiago-bloques.js'

const barrio='Nueva Andalucía',hora=10.247,calle='Calle Catedrático Ignacio Cubillas'
const aleixandre='Calle Poeta Vicente Aleixandre',santiago='Calle Santiago'
const cubillas=[[1181.503,-14.824],[1188.462,-15.804],[1195.422,-16.785]]
const cruce=[[1287.658,28.285],[1295.131,27.618],[1302.603,26.951]]
const oeste=[[1225.453,11.255],[1231.416,9.624],[1237.379,7.993]]
const este=[[1269.05,9.65],[1274.763,8.518],[1280.476,7.386]]
const lateral=[[1327,21.789],[1321.7,21.789]]

// Los extremos se añaden a la red de los parques para enlazar también
// los patios escolares y las dos terrazas por los pasos de la avenida.
export function* paseoCubillas(world,plan){
  const {city}=world,real=city.survey
  if(!plan.rink || !plan.padre || !plan.plaza)return
  torresCubillas(city)
  yield
  portalesSantiago(city)
  yield
  const banco=yield* patiosCubillas(world)
  yield
  const bar=roypa(world)
  if(!bar?.mesa)return
  yield
  const {p,mesa,t,zeus}=bar
  const {vista:crear,calles:llegadasAPie}=paseoBarrio(city,barrio,hora)
  const inicio=real?[1160.473,-9.822]:[1192.447,-28.715]
  const paso=real?[cubillas[1],cubillas[0]]:[oeste[1],oeste[0],[1211.449,13.314],[1199.677,12.493],[1197.176,-18.814]]
  const primero=crear('Cubillas','Las casas en cruz de Cubillas',inicio,real?[1179.246,-15.86]:[1203.446,-36.747],
    -.249,paso,{aliases:['Ignacio Cubillas 13','Poeta Blas Otero']})
  const bancoDesde=real?[1221.14,-47.233]:[1252.653,9.117]
  const camino=walkingPath(inicio),ramales=[]
  if(real){
    const portal=[1196.537,-15.176],torres=[1194.923,-43.273]
    const entrada=[cubillas[1],cubillas[2],portal,[1193.358,-31.123],torres]
    const rejas=[1245.41,-2.09],travesia=[1239.59,-44.5]
    crear('PortalCubillas','Las terrazas del número 4',portal,[1200.35,-18.761],-.248,entrada.slice(0,2))
    crear('JardinCubillas','Entre los bloques de Cubillas',torres,[1209.765,-67.07],-.231,entrada.slice(0,-1))
    crear('Aleixandre','Los portales de Vicente Aleixandre',rejas,[1252.817,16.98],-.227,
      [[1247.93,43.26],[1247.875,38.55],[1250.84,38.05],[1247.89,16.21]])
    camino.leg('Pasaje de Blas Otero',[1173.501,-12.493],cubillas[0])
    const borde=[1207.773,-45.527]
    camino.leg(calle,...entrada,borde,bancoDesde,travesia)
    crear('BancoCubillas','El banco entre los naranjos',banco.access,banco.face,-.11,
      [...entrada,borde,bancoDesde],{seat:banco.seat})
    camino.leg(aleixandre,rejas,[1247.89,16.21],[1250.84,38.05])
    camino.leg('Avenida Padre Méndez',[1262.407,38.51],[1284.178,38.578],cruce[0])
    camino.leg(santiago,cruce[1],cruce[2])
    ramales.push(['Calle Poeta Blas Otero',[1125.97,-10.45],[1130.493,-5.917],inicio])
  }else{
    const portal=[1243.74,9.069]
    crear('PortalCubillas','Los balcones de los patios',portal,[1238.865,-10.54],-.221,[oeste[1],oeste[2]])
    camino.leg('Patios de Nueva Andalucía',...paso.slice(1).reverse(),oeste[1],oeste[2],portal)
    crear('BancoCubillas','El banco entre los naranjos',banco.access,banco.face,-.16,
      [oeste[1],oeste[2],portal,bancoDesde],{seat:banco.seat})
    camino.leg('Pasaje de los bloques',bancoDesde,[1257.887,9.141],...este,[1298.987,7.206],[1313.441,10.431],[1317.18,13.33])
    ramales.push(['Jardines de Padre Méndez',[1166.036,30.591],[1168.322,14.012],[1189.26,12.98],[1199.677,12.493]])
  }
  const acceso=p(-2.342,-.727),mostrador=p(1.944,0)
  const llegadas=real?[cruce[1],cruce[2]]:lateral
  const esquina=crear('Roypa','La barra del Roypa',mostrador,p(4.491,.042),-.081,[...llegadas,acceso,p(-.858,0)],{
    aliases:['Padre Méndez 111','Cafetería Roypa']})
  const fin=crear('ChurrosRoypa','Churros en la esquina de Santiago',mesa.cafe.stand,p(.708,-2.836),.331,
    [...llegadas,acceso],{seat:mesa,activityInfo:{group:'cafe',icon:'cafe',venue:'Roypa · Padre Méndez',
      hint:'Desayuna bajo el toldo del Roypa. Busca en la barra la bandeja y las fichas para contar las docenas.',
      aliases:'café churros Roypa desayuno terraza'}})
  if(!primero || !esquina || !fin)return
  if(t){
    const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=esquina
    t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
    const asador=crear('Zeus','El asador de Santiago',p(1.993,-5.769),zeus.face,-.071,llegadas)
    if(asador){
      const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=asador
      zeus.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
    }
  }
  camino.leg('Cafetería Roypa',acceso,fin.access)
  const paseo=primero.parkWalk=fin.parkWalk={points:camino.points,edges:camino.edges,hour:hora,
    activity:'PaseoCubillas',icon:'market',onCrossing:plan.onCrossing,from:'Cubillas',to:'Roypa',
    aliases:'Nueva Andalucía Vicente Aleixandre Padre Méndez Santiago churros cafetería',
    hint:'Pasa por los patios de las casas en cruz y busca la terraza del Roypa en la esquina de Santiago'}
  plan.cubillas={paseo,ramales,llegadasAPie}
}
