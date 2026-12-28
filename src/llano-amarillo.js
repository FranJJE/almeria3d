import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { arboles, plaza, senda } from './plazas.js'
import { districtEntry } from './rincones.js'

const barrio='Los Ángeles',nombre='Mercado de Los Ángeles'
const caballero=[[377.247,-761.296],[382.687,-763.173],[388.127,-765.05]]
const lopan=[[382.976,-806.277],[381.06,-811.539],[379.145,-816.802]]
const llano=[[345.037,-874.995],[347.732,-879.835],[350.428,-884.675]]
const sur=[caballero[2],[389.454,-770.778],[386.858,-777.495],[381.868,-786.478],[378.721,-794.535],
  [376.518,-797.687],[379.22,-800.48],[381.758,-803.871],lopan[0]]
const norte=[lopan[2],[376.302,-821.394],[375.327,-831.646],[376.694,-836.72],
  [375.349,-842.678],[369.883,-848.661],[363.434,-855.888],[357.6,-861.613],
  [349.823,-865.73],[344.981,-870.279],llano[0]]

// Conservar despejada la banda roja de la bici. La senda peatonal se
// interrumpe al cruzarla y reaparece al otro lado hasta la calle Lopán.
function paseoRambla(world){
  return plaza(world,{real:[367,-818,0]},site=>{
    const local=([x,z])=>[x-site.x,z-site.z]
    for(const tramo of [sur.slice(0,6),sur.slice(7),norte])
      senda(site,tramo.map(local),2.139,0xe3c7a6,M.paving,.021,0xb67764)
    const copas=[[394,-766],[390.564,-778.614],[388.869,-790.168],[377.721,-791.977],
      [376.788,-803.448],[389.714,-805.568],[384.773,-818.644],[373.571,-823.051],[373.936,-830.884],
      [380.146,-829.187],[368.293,-833.856],[362.033,-843.153],[377.953,-844.183],
      [371.262,-853.324],[358.517,-849.182],[365.238,-860.415],[357.914,-865.726],
      [351.124,-869.837],[341.029,-870.514],[334.527,-874.352],[338.568,-881.229]]
    arboles(site,copas.map((q,i)=>[...local(q),7.673+1.037*(i%3)]),'extendida')
    for(const q of [[383.51,-775.71],[378.57,-823.125],[371.727,-844.211],[348.116,-869.232]])
      site.tree(...local(q),'lamp',4.72)
    site.banco=site.tree(...local([379.136,-827.531]),'bench',.891,-1.571)
    if(site.banco)site.banco.neighbourhood=barrio
  },81,193)
}

export function* llanoAmarillo(world){
  const {city}=world,sala=city.abastosAngeles
  if(!sala?.scale)return
  const {p,real,scale}=sala
  const plazaVista=city.vistasBarrio.get(barrio)?.get('MercadoAngeles')
  if(!plazaVista)return
  const {llegar,vista,enlazar}=paseoBarrio(city,barrio,11.67)
  const calle=real?[llano[1],llano[2]]:[p(0,17.704)]
  llegar(plazaVista,calle)
  const via=real?[p(-5.869,7.618),p(-5.869,1.437),p(-5.869,-2.059)]:[p(0,1.406),p(0,-2.256)]
  const corredor=real?[p(-5.869,-12.608),p(4.893,-14.327),p(5.321,-22.796),p(5.391,-30.57)]:[p(.036,-10.65)]
  const interior=[...calle,plazaVista.access,...via]
  const pescados=real?p(-2.611,-4.074):p(-.255,-3.917)
  vista('LonjaAngeles','La pescadería de Los Ángeles',pescados,
    real?p(.82,-7.351):p(-3.48,-7.354),-.027,interior,{aliases:['Puestos de pescado','Plaza de abastos de Los Ángeles']})
  const pan=real?p(4.893,-14.327):p(-.36,-11.19)
  vista('NaveAngeles','Bajo los lucernarios del mercado',pan,real?p(.117,-6.966):p(3.128,-5.431),-.093,
    real?[...interior,corredor[0]]:interior,{aliases:['Panadería','Mercado de barrio']})
  const fin=vista('BalanzaAngeles','La balanza de Los Ángeles',scale.access,scale.face,.052,
    [...interior,...corredor],{scale,activityInfo:{group:'games',icon:'scale',venue:nombre,
      hint:'Prepara tres pedidos de fruta bajo los lucernarios y vuelve a la plaza.',
      aliases:'Pesar fruta Llano Amarillo El peso justo frutería'}})
  if(!fin)return
  let inicio=plazaVista
  if(real){
    const site=paseoRambla(world)
    yield
    const parada=city.transit.find(s=>s.ref===281)
    if(!parada)return
    inicio=vista('RamblaAngeles','Rambla · Humilladero · Línea 18',[379.836,-756.947],[378.814,-753.163],-.074,
      [caballero[1],caballero[0]],{aliases:[parada.name,'Parada 281','Fernández Caballero','Línea 18']})
    const entrada=[lopan[1],...norte.slice(0,2)]
    if(site.banco)vista('BancoLopan','El paseo de Lopán',[378.018,-827.531],[375.931,-838.651],-.063,entrada,{seat:site.banco})
    vista('LlanoAmarillo','La rambla de los árboles',norte[8],p(.37,1.06),-.103,
      [llano[1],...norte.slice(9).reverse()],{aliases:['Rambla del Humilladero','Llano Amarillo']})
    vista('FrutaAngeles','El toldo de la plaza',p(-14.412,8.936),p(-14.618,4.417),-.045,calle)
  }
  if(!inicio)return
  const camino=walkingPath(inicio.access)
  if(real){
    camino.leg('Calle Fernández Caballero',...caballero)
    camino.leg('Paseo de la rambla',...sur)
    camino.leg('Calle Lopán',...lopan)
    camino.leg('Llano Amarillo',...norte)
    camino.leg('Paso del mercado',...llano,plazaVista.access)
  }
  camino.leg(nombre,...via)
  camino.leg('Pescadería y frutería',...corredor,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:camino.points,edges:camino.edges,hour:11.67,
    activity:'PaseoAngeles',from:real?'Rambla · Humilladero':'Plaza de abastos',to:'Balanza de Los Ángeles',
    aliases:'Llano Amarillo Mercado Los Ángeles línea 18 pescado',
    hint:real?'Cruza desde la parada, recorre la rambla y sube por la izquierda hasta el puesto de fruta':
      'Pasa entre el pescado y el pan y sigue hasta la balanza del fondo'}
  scale.salida={goal:districtEntry(barrio,inicio.key),label:real?'Al bus':'A la plaza'}
  yield* enlazar(paseo,real?[caballero,lopan,llano]:[[p(0,12.919),calle[0],p(0,22.189)]])
}
