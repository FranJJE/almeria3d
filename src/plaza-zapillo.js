import { balancin } from './barrios-norte-amatisteros.js'
import { tapiz, torres, valla } from './comercios-norte-juegos.js'
import { linkFootpaths } from './enlaces-pie.js'
import { fachadasTejar } from './fachadas-tejar.js'
import { nearest } from './math.js'
import { M } from './mesh.js'
import { connectStreet, walkingPath } from './paseos.js'
import { arboles, plaza, solado } from './plazas.js'
import { puestosZapillo } from './puestos-zapillo.js'
import { ribbon } from './suelo.js'
import { desayuno, mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'

const barrio='El Zapillo',nombre='Plaza del Zapillo',manuel='Calle Manuel Sánchez'
const atrio={
  real:[1370,1443.5,Math.atan2(-3,7.6)],local:[1367.59,1469.54,.251],
  borde:[[-4.531,3.664],[-4.028,.116],[4.042,.116],[4.514,3.662],[7.471,2.658],[11.279,-.558],
    [16.142,-7.39],[18.612,-5.188],[7.646,8.796],[2.014,15.46],[-4.263,7.982],[-6.84,4.129]],
  reducido:[[-7.76,.11],[7.76,.11],[7.76,6.077],[-7.76,6.077]]
}
const placeta={
  real:[1363,1522,.726],local:[1366,1493,.25],
  borde:[[-13.117,-8.439],[6.278,-9.084],[14.833,-8.86],[14.838,13.867],[-13.116,13.867]],
  reducido:[[-5.758,-7.825],[5.803,-7.825],[5.163,3.52],[3.72,9.34],[-5.758,9.34]]
}

function puerta(site,borde){
  const {p,city,tree}=site
  solado(site,borde,0xe2c7af,M.tile,.033,2.137)
  ribbon(site,borde,.178,0xb46a59,M.paving,.054,true)
  const real=city.survey
  tree(real?6.919:-5.149,4.915,'bench',.913,real?-.968:0)
  if(real)tree(9.747,.892,'bench',.937,-.741)
  for(const u of [-2.117,2.117]){
    const q=p(u,.478)
    city.fixture(q,city.land.base(...q)+3.914,.758)
  }
}

function buzon({at,m,prop},x,z){
  const amarillo=0xfcc138
  at(x,z,0,()=>{
    m.post(0,-.116,0,.224,.348,0xa78325,M.metal,12)
    m.post(0,.086,0,1.175,.273,amarillo,M.metal,16)
    m.post(0,1.236,0,.102,.318,amarillo,M.metal,16)
    m.post(0,1.337,0,.125,.318,amarillo,M.metal,16,.174)
    m.box(0,1.117,.252,.363,.079,.063,0x2a2a27,M.metal)
    m.box(0,.85,.271,.217,.254,.023,0xfffcf6,M.metal)
    for(let i=0;i<4;i++)m.box(0,.794+i*.041,.287,.179,.012,.014,0x253758,M.metal)
  })
  prop(x,z,.312,1.464)
}

function rincones(site,borde){
  const {city,tree,p}=site
  solado(site,borde,0xdac6a8,M.paving,.009,3.286)
  ribbon(site,borde,.189,0xb36a55,M.tile,.032,true)
  if(city.survey){
    for(const u of [-1.117,2.553])
      ribbon(site,[[u,-8.453],[u,13.612]],.219,0xb06858,M.paving,.035)
    const juegos=[[-11.514,-5.911],[-5.142,-5.911],[-3.167,-3.676],[-3.167,5.83],[-11.514,5.83]]
    tapiz(site,juegos,0x8e5742,[[-7.18,-2.217,2.77,0x4c9587],[-8.724,1.682,1.64,0xd49d42]])
    valla(site,juegos,[0,0,2.396,0,1.873])
    torres(site,-7.427,-2.281)
    balancin(site,-5.149,3.617,-.387,0x309eb1)
    arboles(site,[[3.397,-1.16,7.631],[4.132,5.018,8.071],[-8.167,8.611,7.464]],'extendida')
    tree(-2.444,-2.931,'bench',.888,Math.PI/2)
    site.banco=tree(-2.238,3.913,'bench',.888,Math.PI/2)
    tree(-1.832,9.613,'lamp',4.72)
    tree(.971,-6.652,'lamp',4.72)
    buzon(site,13.363,13.361)
    mesaCalle(site,6.095,-2.875,0,1,true,0xdde8e7,.101)
    mesaCalle(site,5.96,3.337,0,3,false,0xdde8e7,.106)
    site.mesa=desayuno(site,6.107,.282,0)
    site.puesto=p(12.017,-6.884)
    site.centro=p(1.09,-3.113)
  }else{
    arboles(site,[[2.755,6.944,7.44],[-4.268,-1.141,6.762]],'extendida')
    tree(-4.493,6.823,'lamp',4.62)
    site.banco=tree(-1.714,6.658,'bench',.888,0)
    site.mesa=desayuno(site,1.854,3.651,0)
    site.puesto=p(2.359,-7.385)
    site.centro=p(-2.307,.935)
  }
  if(site.banco)site.banco.neighbourhood=barrio
}

export function* plazaZapillo(world){
  const {city}=world,real=city.survey
  if(!city.vistasBarrio?.get(barrio)?.has('PioX'))return
  const templo=plaza(world,atrio,puerta,25,196)
  yield
  const site=plaza(world,placeta,rincones,29,233)
  const t=puestosZapillo(site)
  if(!t)return
  yield
  fachadasTejar(city)
  yield
  const {p,banco,mesa,centro,puesto}=site
  const inicio=templo.p(0,real?6.039:3.379),fin=real?p(-1.094,3.913):p(-1.714,5.519)
  const norte=real?[[1369.445,1454.441],[1368.222,1456.792],[1366.998,1459.142]]:
    [[1364.55,1474.39],[1363.55,1478.45],[1362.55,1482.51]]
  const sur=real?[[1360.257,1499.538],[1358.459,1501.522],[1356.668,1503.5]]:norte
  const acera=real?[[1371.629,1463.29],[1369.363,1474.27],[1365.521,1484.144],[1362.834,1494.137]]:[]
  const acceso=real?[[1359.285,1506.031],p(-7.661,-7.153),p(-1.598,-7.384),p(.619,-5.091)]:
    [p(-4.516,-5.745),p(-1.824,-4.317)]
  const camino=real?[sur[2],...acceso]:[norte[2],...acceso]
  const enlaces=[]
  function vista(key,description,access,face,pitch,desde,extra={}){
    const v={key,description,access,face,pitch,hour:11.366,carAccess:desde[0],continueOnFoot:true,...extra}
    connectStreet(city,v,...desde)
    if(!vistaBarrio(city,barrio,v))return
    if(v.streetWalk)enlaces.push(v.streetWalk)
    return city.vistasBarrio.get(barrio).get(key)
  }
  const portada=vista('AtrioPio','Atrio de San Pío X',inicio,templo.p(0,.33),-.274,[norte[1],norte[0]],
    {aliases:['Parroquia San Pío X','Lucernario','Calle Manuel Sánchez']})
  const desde=[sur[1],...camino]
  const plazaVista=vista('PlazaZapillo',nombre,centro,real?p(6.78,1.018):p(1.181,-1.515),-.051,desde,
    {aliases:['Plaza Zapillo','Calle Villaricos']})
  if(real){
    vista('CalleTejar','Por Tejar hacia Villaricos',acera[1],[1363.74,1498.376],-.152,
      [norte[1],norte[2],acera[0]],{aliases:['Edificio Berenguel','Joyería Benavides']})
    vista('JuegosZapillo','El tobogán de la plaza del Zapillo',p(-7.317,7.284),p(-6.984,-2.088),-.021,
      [...desde,centro,p(.254,7.448)],{aliases:['Juegos infantiles']})
    vista('BuzonZapillo','El buzón y el quiosco junto a la parada',p(11.917,14.895),p(12.254,10.876),-.09,
      [...desde,centro,p(.825,6.724),p(2.093,10.447),p(6.758,11.419),p(10.169,12.926)],{aliases:['Quiosco Rosita','Kiosco Rosita']})
  }
  const puestoRuta=real?[...desde,p(3.421,-7.645),p(8.823,-7.519)]:
    [norte[1],norte[2],p(-4.009,-6.576),p(-.321,-7.319)]
  const puestoVista=vista('Refresqueria','Refresquería de la plaza del Zapillo',puesto,t.face,-.123,puestoRuta,
    {aliases:['Tienda Francis','Plaza del Zapillo 6']})
  if(puestoVista){
    const {access,face,carAccess,pitch,streetWalk,continueOnFoot}=puestoVista
    t.arrival={access,face,carAccess,pitch,streetWalk,continueOnFoot}
  }
  const final=banco && vista('BancoZapillo','Bajo los árboles del Zapillo',fin,centro,-.119,[...desde,centro],{seat:banco})
  vista('ChurrosZapillo','Desayuno en la plaza del Zapillo',mesa.cafe.stand,[mesa.x,mesa.z],.074,
    [...desde,centro,real?p(2.425,.565):p(-.524,2.762)],{seat:mesa,
      activityInfo:{group:'cafe',icon:'cafe',venue:nombre,hint:'Prueba los churros junto a la refresquería.'}})
  if(!portada || !final || !plazaVista)return
  const ruta=walkingPath(inicio)
  ruta.leg(manuel,...norte)
  if(real){
    ruta.leg('Calle Tejar',...acera)
    ruta.leg('Calle Villaricos',...sur)
  }
  ruta.leg(nombre,...acceso,centro,fin)
  const paseo=portada.parkWalk=final.parkWalk={points:ruta.points,edges:ruta.edges,hour:11.366,activity:'PaseoTejar',
    from:'San Pío X',to:nombre,aliases:'Calle Tejar Villaricos parroquia',
    hint:real?'Cruza Manuel Sánchez y baja por Tejar hasta la plaza del Zapillo':'Cruza Manuel Sánchez y sigue hasta el banco del quiosco'}
  const pasos=real?[norte,sur]:[norte]
  city.net.assignCrossings(pasos.map(c=>c[1]))
  const paso=(x,z)=>pasos.some(c=>nearest(x,z,c[0],c[2]).d<1.047)
  yield* linkFootpaths(city,[paseo],[],enlaces,paso)
}
