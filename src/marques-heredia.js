import { breakfast } from './churreria.js'
import { forecourt } from './forecourt.js'
import { frentesHeredia } from './frentes-heredia.js'
import { macizoFlor } from './jardineria-alcazaba.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { papelera } from './mobiliario.js'
import { paseoBurros } from './paseo-burros.js'
import { connectStreet } from './paseos.js'
import { flores } from './plazas.js'
import { quioscoHeredia } from './quiosco-heredia.js'
import { paving, ribbon, surface } from './suelo.js'
import { freeTable } from './terraza.js'
import { mesaCalle } from './terrazas-centro.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const suelo=.029,caliza=0xd4c4ae,franja=0x928982,metal=0x313336
const nombre='Plaza del Marqués de Heredia',barrio='Centro'
const baldosa=[[42.131,21.35],[69.578,22.099],[51.41,70.28],[50.714,73.009],
  [47.9,84.8],[41,84.47],[29.184,81.397],[26.79,80.921],[36.46,43.72]]
const reducida=[[45.19,10.392],[52.456,10.578],[62.819,10.741],[55.67,18.922],
  [52.804,18.979],[45.19,12.631]]

// El eje es el mismo que usa el paseo de las Estrellas. Las franjas
// arrancan en la boca de la plaza y atraviesan la calle Martínez Campos.
function pavimento(site,local){
  const planta=local?reducida:baldosa
  paving(site,planta,caliza,M.paving,suelo,5.276,[],1.148)
  surface(site,planta,suelo)
  const banda=(a,b)=>ribbon(site,[a,b],.652,franja,M.marble,suelo+.014)
  if(local){
    banda([46.137,13.512],[60.091,13.772])
    return
  }
  for(let i=0;i<11;i++){
    const u=41.728-i*1.39,v=23.276+i*5.427
    const oeste=i<9?68.978-i*2.013:50.33-(i-9)*1.313
    banda([u,v],[oeste,v+(oeste-u)*.027])
  }
}

// Conservar los dos bancos y los troncos de la cartografía. Los
// alcorques se abren a ambos lados de la senda longitudinal.
function jardin(site){
  const {p,city}=site
  // El alcorque de Lachambre queda entre el primer ventanal y el
  // bordillo. La copa se recorta para librar la fachada y la calzada.
  const joven=city.prop('tree',...p(18.901,81.737),0,.105,4.619)
  Object.assign(joven,{copa:'redonda',anchoCopa:1.291,y:city.land.base(joven.x,joven.z)+.106})
  site.at(18.901,81.737,.2,()=>{
    site.m.box(0,.098,0,.589,.053,.563,franja,M.marble)
    site.m.floor(0,.13,0,.502,.49,0x64583d,M.dirt)
  })
  for(const [u,v] of [[42.61,49.9],[49.38,24.8],[42.27,46.67],[40.6,53.5],
    [33.83,78.61],[44.15,67.34],[44.22,39.32],[49.04,39.13],[47.37,28.4]]){
    const [x,z]=p(u,v)
    const obj=city.obstacles.cell(x,z).find(o=>Math.hypot(x-o.x,z-o.z)<.078)
    if(!obj)continue
    if(obj.type==='tree'){
      obj.copa='redonda'
      obj.height=Math.min(5.42,obj.height)
      obj.anchoCopa=1.986
    }
    if(obj.type==='bench')obj.finish={family:'prefabricado',paint:0xc2b39e}
    obj.y=city.land.base(obj.x,obj.z)+suelo
  }
  for(const [u,v,w,d] of [[44.22,39.32,2.52,3.813],[49.04,39.13,2.611,3.571],
    [42.27,46.67,2.467,3.12],[48.86,46.78,2.478,3.114],[40.6,53.5,2.57,3.62],
    [46.42,59.11,2.737,3.161],[39.03,59.14,2.51,3.061],[37.466,65.11,2.617,3.764],
    [44.15,67.34,2.494,2.862],[35.67,70.91,2.437,2.878],[43.763,77.257,3.217,3.89]]){
    const q=(x,z)=>offset([u,v],x,z,.253)
    const caja=(ancho,fondo)=>[q(-ancho/2,-fondo/2),q(ancho/2,-fondo/2),q(ancho/2,fondo/2),q(-ancho/2,fondo/2)]
    const borde=caja(w,d)
    paving(site,borde,0xe9decd,M.marble,.071)
    paving(site,caja(w-.293,d-.304),0x6c834b,M.grass,.089)
    surface(site,borde,.087)
    const color=v>76?0xd31a30:v>54?0xfef1de:0xdfdac9
    for(const s of [-1,1]){
      flores(site,q(.241*w*s,.694-d/2),q(.241*w*s,d/2-.694),color,0x41733f)
      for(const t of [-1,1]){
        const [x,z]=q(.223*w*s,t*(d/2-.48))
        macizoFlor(site.m,x,site.h(x,z)+.137,z,.478,color,site.rng)
      }
    }
  }
  // Travesías oscuras de listones en el paso de los parterres.
  for(let i=0;i<6;i++){
    const v=40.737+i*5.606,u=57.957-v*.264
    const q=(x,z)=>offset([u,v],x,z,.253)
    ribbon(site,[q(0,-1.194),q(0,1.194)],2.172,0xa18b72,M.iroko,.066)
  }
}

function mobiliario({m,p,city,y,at,h,prop,rect}){
  // Fuste sencillo con dos luminarias opuestas, entre las copas.
  for(const [u,v] of [[56.63,31.29],[49.723,43.735],[44.894,54.734],[41.18,67.512]]){
    const alto=4.923
    at(u,v,.253,()=>{
      m.post(0,-.076,0,alto+.369,.069,metal,M.metal,7)
      m.post(0,-.072,0,.662,.137,metal,M.metal,8,.112)
      for(const s of [-1,1]){
        m.box(s*.536,alto,0,1.072,.083,.073,metal,M.metal)
        m.box(s*1.177,alto+.022,0,.485,.148,.299,metal,M.metal)
        m.box(s*1.177,alto-.061,0,.411,.052,.273,0xffefce,M.lamp)
      }
    })
    prop(u,v,.121,alto)
    city.fixture(p(u,v),y+h(u,v)+alto-.119,.644)
  }
  for(const [u,v] of [[52.798,35.583],[43.471,51.446],[41.971,79.48]]){
    at(u,v,.244,()=>papelera(m,metal,metal))
    prop(u,v,.241,1.056)
  }
  for(let i=0;i<4;i++){
    const u=57.56-.583*i,v=36.122+1.586*i
    at(u,v,.364,()=>m.box(0,.179,0,.48,.644,.484,0xbfb8ab,M.marble))
    rect(u,v,.48,.484,.531,.364)
  }
}

// La mesa se nivela a la altura de sus patas, dejando el lado de salida
// en la franja peatonal. El plato y los bocados se comparten con Santiago.
function desayuno({m,p,y,a,h,city,rect},u,v,ang){
  const nivel=h(u,v)+.073
  m.at(pose(u,nivel,v,ang),()=>{
    m.box(0,-.148,0,1.51,.296,2.24,caliza,M.paving)
    breakfast(m,false)
  })
  city.addStep(...p(u,v),1.51,2.24,a+ang,y+nivel)
  rect(u,v,.943,2.041,1.05,ang)
  return freeTable(city,p(u,v),y+nivel,a+ang,{order:'churros'})
}

function mesas(site){
  // Los toldos de La Uva Roja y de Ópera Prima dejan un pasillo al
  // portal del 8, otro junto a los locales y libre el eje de la calle.
  for(const [i,[u,v,toldo]] of [[52.123,24.074,1],[55.908,25.298,1],[50.3,27.989],
    [54.19,28.906],[49.287,31.87,1],[53.216,32.752,1],[48.268,35.64],[52.22,36.64],
    [57.345,42.863],[55.818,46.79],[54.387,50.442]].entries()){
    mesaCalle(site,u,v,i<8?.244:Math.PI+.356,i,toldo?true:null,toldo?0xfff7e8:0x423e37,.062)
  }
  mesaCalle(site,48.66,62.589,.513,1,true,0xeee3d2,.062)
  return desayuno(site,47.298,66.352,Math.PI+.52)
}

function rincones(city,p,local,silla,cafe){
  const carAccess=local?[54.5,265.4]:[65.47,220.11]
  const paso=(vista,...tramo)=>{
    if(vistaBarrio(city,barrio,{...vista,carAccess}))
      connectStreet(city,city.vistasBarrio.get(barrio).get(vista.key),...tramo.map(q=>p(...q)))
  }
  const desdeEstrellas=[[0,1.123],[55.274,1.29],[56.541,9.281]]
  const acceso=local?p(57.876,10.582):p(45.356,73.364)
  paso({key:'MarquesHeredia',description:nombre+' · Quiosco de los Refugios',
    access:acceso,face:local?p(53.134,14.861):p(38.854,76.466),hour:10.45,pitch:.016,
    nombres:[nombre,'Marqués de Heredia','Plaza Marqués de Heredia','Plaza de los Burros','Quiosco de Marqués de Heredia'],
    aliases:'kiosco de prensa Guillermo Langle refugios plaza de los burros Conde Ofalia'},
  ...(local?desdeEstrellas:[[32.194,72.777],[34.61,72.985],[37.571,72.797]]))
  const access=silla.cafe.stand
  const desayuno=local?[...desdeEstrellas,[60.129,12.467]]:[[33.215,68.836],[40.13,69.275],[47.73,69.494]]
  paso({key:'ChurrosColon',description:'Churros en la plaza de los Burros',access,seat:silla,
    face:offset(access,7.36,4.61,silla.yaw),hour:10.159,pitch:.14,
    aliases:'Terraza del Colón churrería café chocolate plaza Marqués de Heredia'},
  ...desayuno)
  if(cafe){
    // La calle de Antonio Ledesma acaba junto a la plaza. Desde el
    // Paseo, compartir el cruce entre parterres con la mesa del Colón.
    cafe.arrival={description:'Cafetería Colón · Plaza de los Burros',access:p(49.93,66.052),
      face:cafe.face,carAccess:[11.96,214.937],pitch:-.084}
    connectStreet(city,cafe.arrival,...desayuno.map(q=>p(...q)),p(49.729,68.731))
  }
  if(!local)rotuloPasaje(city,barrio,nombre,p(52.047,23.12),p(37.281,78.463),11.132)
}

export function* marquesHeredia(world,origen,local){
  const {city}=world,a=origen[2],p=(u,v)=>offset(origen,u,v,a)
  const cafe=local?null:yield* frentesHeredia(city)
  forecourt(world,origen,site=>pavimento(site,local),local?67:99,226)
  yield
  const quiosco=local?p(53.134,14.861):p(38.854,76.466)
  quioscoHeredia(world,[...quiosco,a-Math.PI+(local?.223:.253)])
  yield
  let silla
  if(local){
    // Gerona corta en diagonal el solar del plano reducido.
    forecourt(world,origen,site=>{silla=desayuno(site,57.133,13.463,Math.PI+.5)},62,169)
  }else{
    forecourt(world,origen,site=>{
      jardin(site)
      mobiliario(site)
    },97,214)
    yield
    forecourt(world,origen,site=>{silla=mesas(site)},88,194)
  }
  rincones(city,p,local,silla,cafe)
  yield
  yield* paseoBurros(city,p,local)
}
