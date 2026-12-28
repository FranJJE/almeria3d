import { bajosInfancia } from './bajos-infancia.js'
import { bloquesInfancia } from './bloques-darrical.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { patiosInfancia } from './patios-infancia.js'
import { mesaPeonza } from './peonza.js'
import { rotuloPasaje } from './vistas-barrio.js'

const barrio='Ciudad Jardín',hour=13.124
const mesaReal=[1414.482,781.883,-.068]
const mesaLocal=[1313.724,791.824,.021]

function completo(zona,farmacia,banco,{mesa,juego,extra}){
  // De la farmacia sale una acera continua por detrás de los coches.
  // El paso norte de Mercado da la vuelta al bloque de la Infancia.
  const comienzo=[1432.855,753.428],patio=[1456.477,752.416]
  const sorbas=[[1475.789,751.88],[1476.12,762.551],[1475.072,772.25],[1473.03,781.21]]
  const balcones=[1454.62,782.908],plaza=[1424.75,783.85]
  const albox=[[1409.618,789.716],[1409.68,794.09],[1410.759,805.33],[1412.51,826.536]]
  const vuelta=[[1428.82,754.82],[1422.88,756.326],[1412.77,756.704],farmacia.access]
  const desdeDarrical=[[1423.09,747.62],[1427.68,747.016],[1428.82,754.82]]
  const desdeSantander=[[1389.523,785.694],[1394.012,785.41],[1394.224,794.479],[1404.52,795.462],[1407.42,789.32]]
  const desdeJacinto=[[1414.59,851.04],[1413.981,844.311],[1412.94,832.669]]
  const mercado=[[1430.15,783.43],plaza]
  const inicio=zona.vista('PatioDarrical','El jardín detrás de Darrícal, 8 y 10',comienzo,[1446.32,760.06],-.114,desdeDarrical)
  zona.vista('BalconesInfancia','Balcones azules de la plaza de la Infancia',balcones,[1445.689,776.12],-.371,
    [[1475.99,730.6],[1475.16,736.57],...sorbas])
  zona.vista('PlazaInfancia','Plaza de la Infancia · Antiguo autoservicio',plaza,[1415.154,773.196],-.117,
    [...desdeSantander,[1414.969,786.48]])
  zona.vista('Peonza','Mesa de la plaza de la Infancia',juego,mesa,.387,desdeSantander,extra)
  const fin=zona.vista('BancoPatios','Las palmeras de Albox entre Adra y Cantoria',banco.access,banco.face,-.105,
    desdeJacinto,{seat:banco.seat})
  if(!inicio || !fin)return
  const p=walkingPath(comienzo)
  p.leg('Patio de Darrícal',patio,...sorbas.slice(0,2))
  p.leg('Calle Sorbas',...sorbas.slice(2))
  p.leg('Mercado',balcones,...mercado)
  p.leg('Plaza de la Infancia',juego)
  p.leg('Calle Albox',...albox,fin.access)
  return {p,inicio,fin,ramales:[['Acera de la farmacia',comienzo,...vuelta]]}
}

function local(zona,farmacia,banco,{mesa,juego,extra}){
  const paso=[1304.513,783.143],comienzo=[1307.566,783.128],plaza=[1308.81,795.931]
  const desdeDarrical=[[1310.922,771.133],[1310.839,775.361],[1309.03,779.582]]
  const juntoFarmacia=[1308.69,788.991]
  const inicio=zona.vista('PatioDarrical','El patio de las 500 Viviendas',comienzo,[1315.351,783.227],-.158,desdeDarrical)
  zona.vista('PlazaInfancia','Plaza de la Infancia · Antiguo autoservicio',plaza,[1314.093,799.81],-.132,
    [...desdeDarrical,comienzo,juntoFarmacia])
  zona.vista('Peonza','Mesa de la plaza de la Infancia',juego,mesa,.387,
    [...desdeDarrical,comienzo,juntoFarmacia,plaza],extra)
  const fin=zona.vista('BancoPatios','Jardín de las 500 Viviendas',banco.access,banco.face,.15,
    [...desdeDarrical,comienzo,[1312.574,786.233]],{seat:banco.seat})
  if(!inicio || !fin)return
  const p=walkingPath(comienzo)
  p.leg('Plaza de la Infancia',juntoFarmacia,plaza,juego)
  p.leg('Jardín de las 500 Viviendas',[1316.046,792.339],fin.access)
  return {p,inicio,fin,ramales:[['Acera de la farmacia',comienzo,paso,farmacia.access]]}
}

export function* paseoInfancia(world){
  const {city}=world,real=!!city.survey
  const farmacia=city.vistasBarrio.get(barrio)?.get('Farmacia500')
  if(!farmacia?.parkWalk)return
  yield* bloquesInfancia(city)
  yield* bajosInfancia(world)
  yield
  const banco=yield* patiosInfancia(world)
  yield
  const lugar=real?mesaReal:mesaLocal
  const extra=mesaPeonza(world,lugar)
  const mesa=lugar.slice(0,2),juego=offset(mesa,0,1.336,lugar[2])
  const zona=paseoBarrio(city,barrio,hour)
  const datos=(real?completo:local)(zona,farmacia,banco,{mesa,juego,extra})
  if(!datos)return
  const {p,inicio,fin,ramales}=datos
  const ruta=inicio.parkWalk=fin.parkWalk={points:p.points,edges:p.edges,hour,activity:'PaseoInfancia',
    from:'Patio de Darrícal',to:real?'Palmeras de Albox':'Jardín de las 500 Viviendas',
    hint:real?'Rodea los bloques por Mercado y busca la mesa de la peonza antes de entrar al paseo de las palmeras.':
      'Busca el rótulo del autoservicio y la peonza antes de descansar junto al jardín.',
    aliases:'500 Viviendas Quinientas Viviendas Sorbas Cantoria Adra plaza de la Infancia'}
  for(let i=1;i<p.points.length;i++)rotuloPasaje(city,'500 Viviendas',null,p.points[i-1],p.points[i],6.34)
  ramales.push(['Paseo de Darrícal',...farmacia.parkWalk.points])
  yield* zona.enlazar(ruta,[],ramales)
}
