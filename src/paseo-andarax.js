import { places } from './almeria.js'
import { parkView } from './arrivals.js'
import { accesoLocal, accesoNorte, cactus, cactusLocal, camino, desdeTemplete, islote, merendero, merenderoLocal,
  orillaLocal, parqueLocal, parras, parrasLocal, paseoEste, paseoNorte, paseoOeste, sombra, templeteLocal, templeteReal } from './andarax-plan.js'
import { footAccess, linkFootpaths } from './enlaces-pie.js'
import { distance, nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const barrio='Vega de Acá'
const boveda=[3026.33,1667.92]

function paseoReal(r,lugar){
  r.leg('Puente de madera',...islote.slice(1),lugar.access)
  r.leg('Paseo del lago',...paseoOeste)
  r.leg('Camino del Sauce',...desdeTemplete.slice(7,-1).reverse())
  r.leg('Templete de Música',...desdeTemplete.slice(0,7).reverse())
}

function paseoLocal(r){
  r.leg('Pasarela del lago',[3058,1640],orillaLocal[32])
  r.leg('Paseo del lago',...orillaLocal.slice(16,32).reverse(),accesoLocal[0])
  r.leg('Templete de Música',...accesoLocal.slice(1))
}

// Unir las dos mitades de la vuelta al lago, las escaleras y los caminos
// del parque canino. Los coches se quedan fuera del recinto.
export function* paseoAndarax(city){
  const local=!city.survey
  const zona=city.districtViews?.get(barrio),via=city.vega.andarax.walk
  const angulo=key=>zona?.angles?.find(v=>v.key===key)
  const orilla=angulo('Orilla'),sur=angulo('Sur')
  if(!via || !orilla || !sur)return
  const sitio=city.entrances.get(21)||places[21]
  const templete=local?{...parkView('Templete',false),access:accesoLocal.at(-1),face:templeteLocal}:angulo('Templete')
  if(local)zona.angles.push(templete)
  const vistas={Templete:templete,Orilla:orilla}
  const ramas=[],puntos=[]
  const nuevo=(key,description,access,face,pitch,aliases)=>{
    const view={key,description,access,face,pitch,aliases,hour:15.632}
    puntos.push(view)
    return view
  }
  const puente=nuevo('PuenteAndarax',local?'Pasarela del lago':'Puente de madera del Andarax',
    local?sitio.access:islote[0],local?sitio.face:sitio.access,-.034,['estanque','isla','patos'])
  const sobreTemplete=local?templeteLocal:templeteReal
  nuevo('QuioscoMusica','Subir al templete del Andarax',sobreTemplete,templete.access,.134,['quiosco','escenario','música'])
  const banco=city.vega.andarax.banco
  if(banco){
    const acceso=banco.entrada.at(-1)
    nuevo('BancoTemplete','Banco a la sombra del templete',acceso,sobreTemplete,-.079,['banco','música','pérgola']).seat=banco.seat
    ramas.push(['Pérgola del templete',local?accesoLocal[5]:desdeTemplete[2],...banco.entrada])
  }
  const arroyo=local?parrasLocal:parras
  const bajoFlores=sombra(arroyo[0],arroyo[1])
  nuevo('Buganvillas','Pérgola del Andarax',bajoFlores,arroyo[0],-.077,['buganvilla','pérgola','sombra'])
  const mesas=local?merenderoLocal:merendero,jardin=local?cactusLocal:cactus
  const [u,v]=mesas.at(-1),[x,z]=jardin.at(-1)
  nuevo('Merendero','Merendero del Andarax',mesas.at(-1),[u-14,v-10],-.051,['barbacoas','mesas','picnic'])
  nuevo('Cactus','Jardín de Cactus',jardin.at(-1),[x+5.45,z+6.07],.013,['chumberas','vegetación','cactáceas'])
  ramas.push(['Jardín de Cactus',...jardin])
  const ruta=walkingPath(puente.access)
  const coche=sitio.carAccess
  let entrada
  if(local){
    paseoLocal(ruta)
    entrada=sur
    connectStreet(city,entrada,coche)
    ramas.push(['Entrada sur',sur.access,[3013.38,1991],parqueLocal[0]],
      ['Merendero del Andarax',...mesas],
      ['Paseo del lago',sitio.access,...orillaLocal.slice(0,17),orilla.access],
      ['Camino de las buganvillas',parrasLocal[0],bajoFlores,parrasLocal[1]],
      ['Escalera del templete',templete.access,[3043.17,1771.01],templeteLocal])
  }else{
    paseoReal(ruta,sitio)
    entrada=nuevo('NorteAndarax','Entrada de Jaúl Bajo',accesoNorte[2],[3026.34,1398.5],-.066,
      ['puerta norte','parque del Andarax','Camino del Sauce'])
    connectStreet(city,entrada,coche,...accesoNorte.slice(0,2))
    const sauce=camino(city,'Camino del Sauce')
    const plaza=sauce?.findIndex(p=>distance(p,cactus[0])<.08)
    if(plaza>=0)ramas.push(['Camino del Sauce',sur.access,[2951.4,2592.19],...sauce.slice(plaza,-1).reverse()])
    vistas.Isla=parkView('Isla',false)
    vistas.Patos=parkView('Patos',false)
    ramas.push(['Camino del Sauce',...accesoNorte.slice(2),...paseoNorte.slice(1)],
      ['Paseo del lago',...paseoEste,orilla.access],
      ['Isla del lago',islote[0],vistas.Isla.access,vistas.Patos.access],
      ['Camino de la Sequoia',sitio.access,[2976,1493.47],...merendero],
      ['Camino de las buganvillas',parras[0],bajoFlores,...parras.slice(1)],
      ['Escalera del templete',templete.access,boveda,templeteReal])
  }
  const paso=(x,z)=>nearest(x,z,coche,local?sur.access:accesoNorte[0]).d<1.836 ||
    city.vega.onCrossing?.(x,z)
  const paseo=puente.parkWalk=templete.parkWalk={points:ruta.points,edges:ruta.edges,onCrossing:paso,
    activity:'PaseoAndarax',from:puente.description,to:'Templete de Música',hour:15.632,
    hint:'Cruza la pasarela, busca el mirador de la orilla sur y sigue hasta la escalinata del templete.',
    aliases:'Parque del Andarax orilla patos paseo del lago estanque puente de madera Vega de Acá'}
  const acceso={...sitio,views:vistas}
  city.entrances.set(21,acceso)
  yield* linkFootpaths(city,[paseo,via],ramas,[entrada.streetWalk],paso)
  city.vega.andarax.senderos=city.footpaths.find(r=>r.onCrossing===paso).net
  // Los recorridos de llegada nacen en la calle. Desde un banco o desde
  // Trufa el GPS puede tomar el enlace corto sin volver a la puerta.
  for(const v of new Set([acceso,...Object.values(vistas),...puntos,entrada])){
    v.carAccess=coche
    if(v!==entrada)v.streetWalk=footAccess(city,{access:v.access,district:true})||v.streetWalk
    v.continueOnFoot=!!v.streetWalk
    yield
  }
  for(const v of puntos)vistaBarrio(city,barrio,v)
  rotuloPasaje(city,barrio,'Pérgola del Andarax',arroyo[0],arroyo.at(-1),2.71)
  rotuloPasaje(city,barrio,'Templete de Música',templete.access,sobreTemplete,5.25)
  if(!local)rotuloPasaje(city,barrio,'Puente de madera del Andarax',islote[0],acceso.access,3.55)
}
