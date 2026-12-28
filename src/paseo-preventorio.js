import { salaEspacioDos } from './arte-espacio.js'
import { aceraCano, aceraGalerias } from './barcelona-plan.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { plazaCarlosCano } from './plaza-carlos-cano.js'
import { hotelMedina, porticoPreventorio } from './portico-preventorio.js'
import { districtRooms } from './rooms.js'

const hora=15.82,galerias='Galerías de la plaza de Barcelona'
const uno=[[763.924,478.526],[761.04,474.85],[757.987,472.44]]
const dos=[uno[2],[755.163,469.837],[752.107,465.907]]
const cruceRonda=[[684.828,414.174],[688.61,413.89],[693.24,412.42]]
const salida=[[737.597,528.95],[736.544,525.571],[735.49,522.191]]
const travesia=[[743.419,518.355],[741.854,514.225],[740.288,510.095]]
const ronda=[[695.108,474.552],[692.668,469.961],[690.227,465.369]]

export function* paseoPreventorio(world){
  const {city}=world,real=city.survey
  const zona=city.vistasBarrio?.get('Oliveros'),espacio=zona?.get('Espacio2'),inicio=zona?.get('Darsenas')
  if(!inicio?.streetWalk || !city.station?.desdeDarsenas || !espacio || !city.preventorio)return
  const esp=city.preventorio,{eje}=esp,p=(u,v)=>offset(eje,u,v,eje[2])
  // Desde la unión de los dos edificios se entra por el Preventorio.
  // El acceso antiguo a Espacio 2 conserva la señal de salida.
  const {puerta,yaw,camino:portico}=real?porticoPreventorio(world,esp.b):esp
  if(real){
    hotelMedina(city)
    city.addCeiling(...offset(esp.puerta,0,1.119,esp.yaw),6.781,2.38,esp.yaw,city.land.base(...esp.puerta)+3.441)
    city.fixture(offset(esp.puerta,0,.957,esp.yaw),city.land.base(...esp.puerta)+3.279,.599)
    yield
  }
  const banco=yield* plazaCarlosCano(world,eje)
  const {llegar,vista,enlazar}=paseoBarrio(city,'Oliveros',hora)
  const acceso=offset(puerta,0,1.174,yaw),cruces=real?[uno,dos,cruceRonda]:
    [city.station.desdeDarsenas.slice(-3),salida,travesia,ronda]
  const patio=real?[718.033,433.736]:p(-12.233,14.286)
  const mirador=real?aceraGalerias.at(-3):[709,392]
  const camino=walkingPath(inicio.access),ramales=[]
  // Salir por el vestíbulo. Conservar las puertas de la terminal y la
  // ruta desde el taxi tal como se trazaron para el paseo de estaciones.
  camino.leg('Estación Intermodal',...city.station.desdeDarsenas)
  if(real){
    camino.leg('Plaza de la Estación',[724.587,517.573],[730.665,508.323],[738.754,499.993],
      [746.22,493.276],[753.314,487.25],[759.694,482.044],...uno,...dos)
  }else camino.leg('Acceso a la Estación',...salida,...travesia)
  const entrada=real?[uno[1],uno[2],dos[1],dos[2],[750.697,460.337]]:
    [travesia[1],travesia[2],[747.83,485.371],p(-4.812,19.768)]
  const bajo=p(-4.952,7.636)
  const jardin=[offset(esp.puerta,0,1.174,esp.yaw),[741.438,462.786],p(6.212,11.464)]
  const atrio=real?[...entrada,...jardin]:entrada
  const desdeRonda=[cruceRonda[1],cruceRonda[2],aceraGalerias.at(-2)]
  const desdeCano=[...desdeRonda,...aceraCano]
  llegar(espacio,atrio)
  const desde=real?[...desdeCano,patio,portico[3]]:[...entrada,espacio.access,bajo]
  const puertaArte=vista('PuertaArte','Entrada al Museo de Arte de Almería',acceso,puerta,-.174,desde,
    {roomId:districtRooms.arte,aliases:['Entrada de Espacio 2','Museo de Arte','CAMA']})
  if(!puertaArte)return
  salaEspacioDos(city,puerta,yaw,puertaArte.carAccess)
  Object.assign(city.rooms.get(districtRooms.arte),{streetWalk:puertaArte.streetWalk,continueOnFoot:true})
  const placa=real?[p(-6.556,9.229),p(-9.585,5.36),p(-11.783,-2.061)]:[p(-7.815,13.139)]
  const bancos=[...atrio,espacio.access,...placa]
  vista('BancoPreventorio','Banco del jardín del Preventorio',banco.access,banco.face,-.21,bancos,{seat:banco.seat})
  const salidaPlaza=real?[p(-15.251,-7.374),p(-17.562,-10.984),p(-17.041,-15.521),p(-11.337,-16.915),...portico]:[[751.465,458.354]]
  const plaza=vista('CarlosCano','Plaza Carlos Cano y el Preventorio',patio,real?p(-2.482,-11.017):p(-3.877,.166),-.232,
    real?desdeCano:[...bancos,banco.access,...salidaPlaza])
  if(real){
    vista('CartelArte','Espacio 2 · Cartel de la exposición',entrada.at(-1),[753.937,450.523],-.208,entrada.slice(0,-1))
    camino.leg('Espacio 2',entrada.at(-1),...jardin,espacio.access)
    camino.leg('Antiguo Preventorio',...placa,banco.access,...salidaPlaza,patio)
    camino.leg('Plaza Carlos Cano',...aceraCano.slice().reverse())
    camino.leg('Carretera de Ronda',aceraGalerias.at(-2),mirador)
    ramales.push([galerias,...aceraGalerias.slice(0,-2)])
  }else{
    camino.leg('Espacio 2',...entrada.slice(2),espacio.access)
    ramales.push(['Entrada a Espacio 2',espacio.access,bajo,acceso])
    camino.leg('Jardín del museo',...placa,banco.access,...salidaPlaza,patio)
    camino.leg('Plaza de la Estación',[720.528,481.112],[705.768,471.272],[704.128,471.272],...ronda)
    camino.leg('Plaza de Barcelona',[700.8,458.42],[707.36,441.2],[710.64,426.44],
      [711.46,418.24],[713.1,411.68],[709.82,396.1],mirador)
  }
  const fin=vista('RondaBarcelona','Desde Ronda hacia la plaza de Barcelona',mirador,real?[682,388]:[692.73,372.61],-.128,
    real?desdeRonda:[[702.078,353.93],[711.246,355.642],[714.927,356.889],
      [715.911,360.334],[717.266,368.427],[718.632,377.11],[715.173,378.032],[713.927,380.25],[712.35,385.827]])
  if(!fin || !plaza)return
  const ruta=inicio.parkWalk=fin.parkWalk={points:camino.points,edges:camino.edges,hour:hora,
    activity:'PaseoPreventorio',from:'Dársenas de la Intermodal',to:'Plaza de Barcelona',
    aliases:'Oliveros estación de autobuses Ronda Museo de Arte Espacio 2 Carlos Cano Preventorio',
    hint:real?'Sal por el vestíbulo, cruza hacia el museo y sube por la rampa del jardín. Bajo los arcos gira a la izquierda hacia la plaza':
      'Sal por el vestíbulo, cruza hacia el museo y busca el banco junto al jardín. Continúa por la acera hasta la plaza'}
  yield* enlazar(ruta,cruces,ramales)
}
