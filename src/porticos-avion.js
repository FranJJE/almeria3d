import { linkFootpaths } from './enlaces-pie.js'
import { replantear } from './fincas.js'
import { forecourt } from './forecourt.js'
import { numero } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { contorno, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { nearest, pose } from './math.js'
import { M } from './mesh.js'
import { connectStreet, walkingPath } from './paseos.js'
import { columna } from './portadas.js'
import { ventana } from './ventanas.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const crema=0xffeed0,marfil=0xfff8e6,forja=0x32353b,terracota=0xb5664a,piedra=0xc4a989
const origen=[1374.43,-1139.46,1.399865],ancho=5.371,fondo=5.832,vuelo=-1.24
const calle='Calle Avión',plaza='Plaza Cuevas de Almanzora'
const casas=[
  [1384.7,-1138.7,'40C'],[1385.5,-1133.8,'40B'],[1389,-1128.4,'40A'],[1387.7,-1122.9,'4']
]

function terraza(m,x,y){
  m.box(x,y+.086,vuelo,ancho,.172,.322,crema,M.marble)
  m.box(x,y+.938,vuelo,ancho,.132,.284,crema,M.marble)
  for(const u of [x-ancho/2,x])m.box(u,y+.486,vuelo,.219,.974,.256,piedra,M.ashlar)
  for(let i=0;i<16;i++){
    const u=x+((i+.5)/16-.5)*ancho
    m.post(u,y+.156,vuelo,.14,.08,piedra,M.marble,7,.056)
    m.post(u,y+.281,vuelo,.241,.052,crema,M.marble,7,.099)
    m.post(u,y+.519,vuelo,.346,.099,crema,M.marble,7,.051)
  }
}

// Las viviendas quedan retiradas detrás de la terraza. Las rejas
// delanteras separan el acceso al garaje de los peldaños de cada casa.
function portico(site,j,numeroCasa){
  const {m,h,city,p,rect}=site
  const x=(j+.5)*ancho,y=h(x,vuelo),alto=3.506,techo=alto-.182
  const derecha=j===0 || j===3?-1:1,puerta=x+derecha*1.482
  const garaje=x-derecha*1.143,centro=x+derecha*.219
  const largo=fondo+vuelo
  m.box(x,alto-.08,vuelo-largo/2,ancho+.003,.215,largo+.451,crema,M.plaster)
  m.box(x,alto-.119,vuelo,ancho,.258,.476,piedra,M.marble)
  m.box(x,alto-.219,vuelo+.267,ancho,.041,.035,crema,M.marble)
  terraza(m,x,alto)
  const base=h(centro,vuelo)
  for(const u of [x-ancho*.5,centro]){
    m.box(u,base+.457,vuelo,.392,1.213,.395,terracota,M.buffBrick)
    columna(m,u,base+1.031,vuelo,techo-base-1.024,.153,marfil,true)
  }
  m.at(pose(centro,base,vuelo+.127),()=>{
    numero(m,0,1.774,numeroCasa,0x345268)
    m.box(0,1.319,.123,.209,.277,.062,marfil,M.metal)
    for(let i=0;i<4;i++)paño(m,0,1.341-i*.027,.158,.147,.01,forja)
  })
  reja(m,garaje,y+.593,vuelo-.035,2.617,1.22,forja)
  m.box(garaje,y+.893,vuelo-.062,2.593,.032,.066,forja,M.metal)
  m.box(puerta,y+.36,vuelo-.176,2.208,.913,.205,terracota,M.buffBrick)
  reja(m,puerta,y+1.171,vuelo-.077,2.168,.771,forja)
  m.box(puerta,y+.837,vuelo+.005,1.096,1.712,.081,0x53342c,M.iroko)
  for(let k=0;k<8;k++)m.box(puerta+(k-3.5)*.131,y+.831,vuelo+.057,.113,1.48,.037,0x724a37,M.iroko)
  // Vado circular y placa del timbre en la cancela peatonal.
  m.tube([puerta,y+1.35,vuelo+.062],[puerta,y+1.35,vuelo+.091],.148,.148,0xc43232,M.metal,16)
  m.tube([puerta,y+1.35,vuelo+.091],[puerta,y+1.35,vuelo+.095],.121,.121,0x28588d,M.metal,16)
  m.tube([puerta-.085,y+1.261,vuelo+.111],[puerta+.085,y+1.439,vuelo+.111],.019,.019,0xc43232,M.metal,6)
  for(let k=0;k<6;k++){
    const a=vuelo-.392-k*.409,b=y+k*.171
    m.box(puerta,b+.035,a,2.064,.216,.423,piedra,M.marble)
    m.box(puerta,b+.14,a,2.128,.051,.451,marfil,M.marble)
  }
  const pared=x-ancho*.5
  m.box(pared,y+1.221,-4.29,.213,2.88,3.368,terracota,M.buffBrick)
  m.box(pared,y+.424,-2.433,.236,1.24,2.496,crema,M.plaster)
  m.box(centro,y+.472,-3.53,.174,1.31,4.445,crema,M.plaster)
  m.box(garaje,y+.763,-fondo+.048,2.579,1.566,.046,0x3c393b,M.shutter)
  if(j!==1)maceta(m,puerta-.714,y+1.093,-3.766,.268,j?0xdb5a87:0xff9b58)
  m.box(centro,techo-.02,-3.832,.711,.039,.088,0xffebb2,M.lamp)
  city.fixture(p(centro,-3.832),site.y+techo-.234,.361)
  rect(x,vuelo-largo/2,ancho,largo+.409,3.412)
}

function casa(m,b,city,detalle){
  const {derecha}=b.avion
  return volumen(m,b,city,terracota,({i,wall,base,low,w})=>{
    wall(-w/2,w/2,low,b.height,i===0?terracota:0xdb9571,M.buffBrick)
    if(i!==0)return
    const u=derecha*1.376
    paño(m,u,base+1.513,.019,1.189,2.119,0x573525,M.iroko)
    ventana(m,-u,base+2.013,.05,1.859,1.136,crema,0x424859,detalle,2)
    if(detalle)reja(m,-u,base+2.017,.196,1.942,1.214,forja)
    m.box(0,b.height-.166,.081,w,.219,.204,crema,M.ashlar)
    for(const s of [-1,1]){
      const x=s*w*.234
      ventana(m,x,b.height-1.682,.047,1.361,1.81,crema,0x395064,detalle)
      const h=s===derecha?.644:1.291
      m.box(x,b.height-.759-h/2,.132,1.277,h,.056,0xdbcab9,M.shutter)
      if(detalle)reja(m,x,b.height-2.013,.264,1.438,1.122,forja)
    }
  })
}

export function* porticosAvion(world){
  const {city}=world,finca=fincasCentro(city)
  const bloques=casas.map(([x,z])=>finca(x,z))
  if(bloques.some(b=>!b || b.minHeight || b.facades || contorno(b).length!==6))return
  const lugar=forecourt(world,origen,site=>{
    const {m,patch}=site
    patch(10.576,-.429,21.761,1.712,0xcd9d84,M.paving,.021)
    for(const [j,[,,n]] of casas.entries())portico(site,j,n)
    const x=ancho*4,y=site.h(x,vuelo)
    m.box(x,y+.495,vuelo,.416,1.196,.416,terracota,M.buffBrick)
    columna(m,x,y+1.071,vuelo,2.26-y,.158,marfil,true)
    m.box(x,3.999,vuelo,.25,.999,.315,crema,M.ashlar)
    m.box(x,y+.429,-3.669,.212,1.377,4.694,terracota,M.buffBrick)
    reja(m,x-1.296,y+1.429,-5.671,2.413,.787)
    m.box(x-.034,2.678,vuelo+.217,1.419,.383,.082,0x294975,M.tile)
    letters(m,'PZA. CUEVAS',[x-.034,2.734,vuelo+.261],[1,0],1.213,.143,marfil)
    letters(m,'DE ALMANZORA',[x-.034,2.572,vuelo+.261],[1,0],1.297,.142,marfil)
  },24,185)
  yield
  const {p}=lugar
  const carAccess=p(7.783,3.883),paso=p(11.311,-.303)
  const salida=p(11.311,3.8),cruce=p(2.812,3.8)
  for(const [j,b] of bloques.entries()){
    const puntos=contorno(b),a=j*ancho,derecha=j===0 || j===3?-1:1
    // En el extracto los porches están recortados de forma distinta
    // en cada casa. Conservar la parte trasera de las cuatro parcelas.
    const trasera=j===2?[...puntos.slice(3),puntos[0]]:j===3?puntos.slice(1,3):puntos.slice(0,2)
    replantear(city,b,[p(a,-fondo),p(a+ancho,-fondo),...trasera])
    b.avion={derecha}
    b.modelo=casa
    const u=ancho/2+derecha*1.376,[,,n]=casas[j]
    const t=alta(city,b,0,u-.617,u+.617,'door','',n,null,j===3?plaza:calle)
    const acceso=p(a+u,-.303)
    if(t){
      t.aliases=j===3?'Plaza Cuevas del Almanzora 4':calle+' 40 '+n.at(-1)
      t.arrival={access:acceso,face:p(a+u,vuelo),pitch:-.212,carAccess,continueOnFoot:true}
      if(j<2)connectStreet(city,t.arrival,cruce,p(2.812,-.303))
      else connectStreet(city,t.arrival,salida,paso)
      rotuloPasaje(city,'San Luis',t.street+', '+n,p(a+u,vuelo),acceso,2.116)
    }
    yield
  }
  const vista={key:'PorticosAvion',description:'Columnas de la calle Avión · San Luis',
    aliases:'Pórticos Plaza Cuevas de Almanzora',access:p(18.731,-.303),face:p(10.662,-5.414),
    hour:15.527,pitch:-.177,carAccess,continueOnFoot:true}
  connectStreet(city,vista,salida,paso)
  if(vistaBarrio(city,'San Luis',vista))yield* paseoSanLuis(city,p)
}

// Los paseos de Avión y de Mirlo comparten el rodeo del toldo verde.
export const pasoCasas=[[1333.789,-1112.848],[1334.763,-1108.825],[1335.736,-1104.801]]
export const entradaCuevas=[[1353.68,-1132.91],[1346.47,-1131.897]]
export const haciaCasas=[[1344.673,-1126.531],[1344.524,-1123.167],[1343.372,-1118.42],
  [1342.66,-1117.06],[1339.426,-1115.443]]
export const jacarandas=[[1340.824,-1131.894],[1339.448,-1137.288],[1340.285,-1139.46]]
export const alTablero=[1344.61,-1140.214]

function* paseoSanLuis(city,p){
  const vistas=city.vistasBarrio.get('San Luis')
  const inicio=vistas.get('PorticosAvion'),centro=vistas.get('Almanzora'),fin=vistas.get('Damas')
  if(!inicio?.streetWalk || !centro?.streetWalk || !fin?.streetWalk)return
  const este=p(2.812,-.303),medio=p(2.812,3.8),oeste=p(2.812,8.25)
  city.net.assignCrossings([medio,centro.streetWalk.points[0]])
  const ruta=walkingPath(inicio.access),giro=entradaCuevas.at(-1)
  ruta.leg(calle,p(11.311,-.303),este)
  ruta.leg('Paso de peatones',medio,oeste)
  ruta.leg(plaza,[1363.86,-1135.18],centro.access,...entradaCuevas)
  // Dejar la palmera a la derecha y el pie del toldo a la izquierda.
  ruta.leg('Jacarandas',...jacarandas)
  ruta.leg('Mesa de damas',alTablero,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,
    activity:'PaseoSanLuis',from:'Columnas de la calle Avión',to:'Damas de San Luis',hour:15.527,
    hint:'Pasa frente a los portales, cruza por el paso de peatones y busca el tablero bajo el toldo verde',
    aliases:'Plaza Cuevas del Almanzora San Luis Camino de los Nardos damas columnas soportales'}
  const casas={key:'CasasAvion',description:'Casas escalonadas de la calle Avión',hour:13.21,
    access:[1336.64,-1113.074],face:[1330.42,-1113.888],pitch:-.157,carAccess:[1334.221,-1108.692],
    continueOnFoot:true}
  connectStreet(city,casas,pasoCasas[1],pasoCasas[0])
  const balaustrada={key:'BalaustradaAvion',description:'Balaustrada de Avión desde la plaza',
    access:p(3.721,8.675),face:p(6.981,-2.14),pitch:-.135,hour:15.92,carAccess:inicio.carAccess,
    continueOnFoot:true}
  connectStreet(city,balaustrada,medio,oeste)
  const calles=[inicio.streetWalk,centro.streetWalk,fin.streetWalk],enlaces=[]
  if(balaustrada.streetWalk && vistaBarrio(city,'San Luis',balaustrada))calles.push(balaustrada.streetWalk)
  if(casas.streetWalk && vistaBarrio(city,'San Luis',casas)){
    calles.push(casas.streetWalk)
    enlaces.push([calle,casas.access,...haciaCasas.toReversed(),giro])
  }
  yield* linkFootpaths(city,[paseo],enlaces,calles,(x,z)=>nearest(x,z,este,oeste).d<1.46 ||
    nearest(x,z,pasoCasas[0],pasoCasas[2]).d<1.239)
}
