import { casaCafe, confiteria } from './confiteria-rita.js'
import { linkFootpaths } from './enlaces-pie.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { bounds, distance, nearest, offset } from './math.js'
import { M } from './mesh.js'
import { connectStreet, walkingPath } from './paseos.js'
import { arboles, flores, plaza, solado } from './plazas.js'
import { postal } from './postales.js'
import { nuevoQuiosco } from './quioscos-centro.js'
import { ribbon, walkway } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'

const nombre='Plaza de Santa Rita',calle='Calle Santos Zárate',tienda='Panadería Santa Rita'
const giro=Math.atan2(14.19,-6.79),mitad=Math.hypot(14.19,6.79)/2
// Eje X a lo largo de la confitería hacia Santos Zárate. En el plano
// aproximado la manzana tiene un paso a San Leonardo detrás del quiosco.
const plan={
  real:[340.035,-251.795,giro],local:[370.035,-265.795,giro],
  borde:[[12.23,25.06],[13.88,0],[mitad,0],[-mitad,0],[-10.86,0],[3.15,18.36],[9.51,26.66],[11.38,26.58]]
}

function manzana(city,p){
  let b,cafe,i,j,t
  if(city.survey){
    const casa=fincasCentro(city)
    b=casa(344.655,-250.205)
    cafe=casa(354.44,-245.765)
    const fila=b?.facades?.get(0)
    t=fila?.find(t=>t.title===tienda)
    if(!t || fila.length!==1 || b.facades.size!==1 || contorno(b).length!==9 ||
      distance(contorno(b)[8],p(-mitad,0))>.04 || distance(contorno(b)[0],p(mitad,0))>.04)return
    i=8
    j=8
    // La ficha de la panadería señalaba el lateral. Guardar la pared
    // anterior para reconocer también las partidas con ese destino.
    t.anterior={nombre:t.title,p:t.wall}
    colocar(t,b,i,mitad+4.877,mitad+7.019)
    b.facades=new Map([[i,[t]]])
  }else{
    const edificio=(points,height)=>{
      city.addBuilding({points,height,levels:3,type:'apartments'},bounds(points))
      return city.buildings.at(-1)
    }
    const a=p(mitad,0),d=p(-mitad,0),e=p(mitad+.746,-10.076),f=p(-mitad+1.754,-7.919)
    b=edificio([a,e,f,d],9.856)
    cafe=edificio([e,p(mitad+1.036,-17.598),p(-mitad+2.214,-16.099),f],9.856)
    i=3
    j=0
    t=alta(city,b,i,mitad+4.877,mitad+7.019,'bakery',tienda,'1',undefined,nombre)
  }
  Object.assign(t,{street:nombre,number:'1',nombres:['Confitería Santa Rita','Plaza Santa Rita 1','Santos Zárate 1'],
    aliases:'panadería confitería medias lunas empanadillas'})
  b.rita=[i-1,i,0]
  b.modelo=confiteria
  if(cafe && !cafe.facades?.size && contorno(cafe).length>j){
    const f=frente(contorno(cafe),j)
    if(Math.abs(f.w-7.53)<.1){
      cafe.cafeRita=j
      cafe.modelo=casaCafe
    }
  }
  for(const u of [-2.667,1.514,5.948]){
    const q=p(u,.687)
    city.fixture(q,city.land.base(...q)+3.22,.58)
  }
  return t
}

function prensa(m,detalle){
  const blanco=0xfffaea,tinta=0x343d49
  for(let k=0;k<2;k++){
    const y=.953+.521*k
    m.box(0,y,.19,3.126,.069,.346,0xaeaaa0,M.metal)
    for(let i=0;i<7;i++){
      const x=(i-3)*.433,c=[0x147572,0x325594,0xbd352f,0x75315e,0xd18d37][(k*2+i)%5]
      paño(m,x,y+.274,.127,.392,.472,blanco)
      paño(m,x,y+.437,.136,.392,.107,c)
      if(!detalle)continue
      postal(m,(i+3*k)%8,x,y+.265,.138,.333)
      for(let j=0;j<3;j++)paño(m,x,y+.086+j*.031,.14,.341,.012,tinta)
    }
  }
  letters(m,'PRENSA Y REVISTAS',[0,2.136,.19],[1,0],2.549,.188,blanco)
}

function jardinera(site,u,v){
  const {m,at,rect}=site
  at(u,v,0,()=>{
    m.box(0,.162,0,2.722,.312,.948,0x99583e,M.metal)
    m.box(0,.536,0,2.616,.508,.843,0x356333,M.grass)
  })
  rect(u,v,2.722,.948,.79)
  flores(site,[u-1.073,v],[u+1.073,v],0xe07977,0x487343)
}

function plazoleta(site,borde,entrada){
  const {city,p,tree,m,at,prop}=site
  solado(site,borde,0xe6d7bf,M.paving,.044,2.665)
  ribbon(site,borde,.195,0xa69682,M.marble,.065,true)
  for(const u of [-.012,8.782]){
    const v=u>1?24.48:13.104
    ribbon(site,[[u,.088],[u,v]],.212,0xd1bb9c,M.tile,.058)
  }
  if(!city.survey){
    // Solo a pie. El itinerario no altera la red de coches ni sus índices.
    walkway(site,[[10.36,-15.473],[10.36,8.77]],4.247,0xe6d7bf,M.paving,.03)
    walkway(site,[[10.21,-1.956],[21.69,-1.407],[23.878,-8.783],[23.869,-15.26]],
      3.29,0xd7c3a9,M.tile,.023)
    walkway(site,[[23.869,-15.26],...entrada.slice(1).reverse().map(([x,z])=>
      offset([0,0],x-site.x,z-site.z,-site.a))],2.343,0xd7c3a9,M.tile,.023)
    tree(5.31,17.119,'tree',8.838)
    tree(10.075,14.06,'lamp',4.738)
    tree(7.085,19.917,'lamp',4.738)
  }
  for(const [u,v] of [[-.923,7.863],[7.488,7.86],[10.168,22.578]])jardinera(site,u,v)
  arboles(site,[[4.06,9.129,5.066],[5.616,14.015,8.358]],'extendida')
  // Farolas de travesaño negro, con la luz a ambos lados del fuste.
  for(const u of [-3.565,9.891]){
    at(u,7.86,0,()=>{
      m.box(0,2.071,0,.108,4.217,.108,0x353639,M.metal)
      m.box(0,4.221,0,1.874,.155,.252,0x32353a,M.metal)
      for(const s of [-1,1])m.box(.491*s,4.134,0,.794,.043,.203,0xffecc0,M.lamp)
    })
    prop(u,7.86,.078,4.238)
    const q=p(u,7.86)
    city.fixture(q,city.land.base(...q)+4.107,1.11)
  }
  site.banco=tree(5.883,12.137,'bench',.881,0)
  tree(8.012,16.325,'bench',.884,.194)
  const tela=0xf5ebd6
  site.cafe=mesaCalle(site,2.314,5.316,Math.PI/2,0,true,tela,.107)
  mesaCalle(site,5.344,5.316,Math.PI/2,1,false,tela,.107)
}

export function* santaRita(world){
  const {city}=world,real=city.survey
  const origen=real?plan.real:plan.local,p=(u,v)=>offset(origen,u,v,giro)
  const pan=manzana(city,p)
  if(!pan)return
  yield
  const quiosco=nuevoQuiosco(city,p(21.41,-14.005),.494,{
    nombre:'Quiosco Santa Rita',calle,rotulo:'SANTA RITA',color:0x266960,exponer:prensa,alias:'kiosko prensa revistas'})
  const puesto=quiosco && city.frontage.at(-1)
  const entrada=real?[[335.076,-237.165],p(19.79,-1.61)]:
    [[393.3,-213.237],[391.73,-218.786],[393.841,-221.363],[391.184,-230.191],[386.753,-235.372],[377.427,-236.02]]
  const site=plaza(world,plan,(s,borde)=>plazoleta(s,borde,entrada),35,232)
  yield
  const banco=site.banco
  if(banco)banco.neighbourhood='Centro'
  const desde=p(23.027,-10.305),sur=p(19.79,-1.61),norte=p(10.89,-2.06)
  const salida=[p(23.269,-8.746),p(21.998,-3.474)]
  const esquina=p(9.815,1.134),puerta=p(5.948,2.367),ventana=p(.811,2.391)
  const haciaBanco=[p(-4.451,2.563),p(-3.166,5.096),p(-2.898,7.99),p(-2.411,9.584),p(.983,10.88)]
  const sombra=p(5.883,11.056)
  const cruce=[norte,esquina,puerta],via=real?[]:[desde,...salida,sur]
  const calles=[]
  function vista(key,description,access,face,pitch,hour,camino,extra={}){
    const v={key,description,access,face,pitch,hour,carAccess:entrada[0],continueOnFoot:true,...extra}
    connectStreet(city,v,...(real && key!=='QuioscoRita'?[entrada[0]]:entrada),...camino)
    if(!vistaBarrio(city,'Centro',v))return
    if(v.streetWalk)calles.push(v.streetWalk)
    return city.vistasBarrio.get('Centro').get(key)
  }
  const inicio=puesto && vista('QuioscoRita','Quiosco Santa Rita · Santos Zárate',desde,puesto.face,-.09,15.37,
    real?[...salida].reverse():[],{aliases:['Prensa','Kiosco Santa Rita']})
  const entradaPan=vista('ConfiteriaRita','Confitería Santa Rita · Entrada',puerta,pan.face,-.165,15.37,
    [...via,norte,esquina],{aliases:[tienda,'Medias lunas','Plaza Santa Rita 1']})
  for(const [t,v] of [[pan,entradaPan],[puesto,inicio]]){
    if(!v)continue
    const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
    t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  }
  vista('SantaRita',nombre,p(-1.579,10.231),p(-.296,0),-.221,15.37,
    [...via,...cruce,ventana,...haciaBanco.slice(0,-1)],{aliases:['Santa Rita','Calle Alcalde Muñoz','Santos Zárate']})
  const fin=banco && vista('BancoRita','Bajo los árboles de Santa Rita',sombra,p(4.06,0),-.083,17.15,
    [...via,...cruce,ventana,...haciaBanco],{seat:banco})
  vista('CafeRita','Un café en la plaza de Santa Rita',site.cafe.cafe.stand,p(2.314,5.316),.021,10.41,
    [...via,...cruce,p(3.505,2.614)],{seat:site.cafe,
      activityInfo:{group:'cafe',icon:'cafe',venue:nombre,hint:'Siéntate bajo la sombrilla junto a la confitería.'}})
  if(!inicio || !fin)return
  const ruta=walkingPath(desde)
  ruta.leg('Quiosco de Santa Rita',...salida,sur)
  ruta.leg(real?'Paso de Santos Zárate':nombre,norte)
  ruta.leg(tienda,esquina,puerta,ventana)
  ruta.leg(nombre,...haciaBanco,sombra)
  const paseo=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,hour:15.37,
    activity:'PaseoSantaRita',from:'Quiosco Santa Rita',to:'Banco de la plaza',
    aliases:'Alcalde Muñoz confitería panadería Santos Zárate',
    hint:'Pasa por el toldo verde de la confitería y rodea las mesas hasta el banco de la plaza'}
  if(real)city.net.assignCrossings([entrada[0]])
  const paso=(x,z)=>real?nearest(x,z,sur,norte).d<1.346:nearest(x,z,entrada[0],entrada[1]).d<1.242
  yield* linkFootpaths(city,[paseo],[],calles,paso)
}
