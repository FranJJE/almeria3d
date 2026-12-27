import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const giro=.366
const eje=(u,v)=>offset([-814.11,255.32],u,v,giro)
const piedra=0xceb997,claro=0xeedec1,blanco=0xf5f2e7,bronce=0x31564f,granito=0x50443e
const barrio='Casco histórico'

function discobolo({m,rect}){
  m.box(0,-.061,0,1.883,.681,1.648,piedra,M.ashlar)
  m.box(0,.438,0,1.475,.341,1.241,claro,M.marble)
  m.box(0,.994,0,1.193,.825,1.019,blanco,M.marble)
  m.box(0,1.448,0,1.221,.082,1.034,claro,M.marble)
  // Los anclajes y la huella de la placa desaparecida en 2026.
  m.box(0,1.022,.511,.643,.34,.014,0x897e72,M.granito)
  for(const s of [-1,1])for(const k of [-1,1])
    m.box(s*.288,1.021+k*.141,.523,.031,.034,.017,granito,M.metal)
  rect(0,0,1.883,1.648,1.533)
  m.at(pose(0,1.491,0,-.21),()=>{
    m.box(0,.043,0,.811,.095,.571,bronce,M.metal)
    const barra=(p,q,r,t)=>m.tube(p,q,r,t,bronce,M.metal,9)
    const union=(p,r)=>m.ellipsoid(...p,r,r,r,bronce,M.metal,9,5)
    barra([-.253,.073,-.121],[-.194,.837,-.142],.102,.067)
    const a=[-.124,.808,-.004],b=[.137,.942,.037],c=[.295,1.139,.057]
    const rodilla=[.317,.581,.207],tobillo=[.01,.219,.182]
    barra(a,rodilla,.139,.085)
    barra(rodilla,[.128,.394,.174],.08,.089)
    barra([.128,.394,.174],tobillo,.086,.057)
    barra(tobillo,[.194,.142,.248],.064,.047)
    barra([-.16,.811,-.084],[.034,.516,-.101],.133,.092)
    barra([.034,.516,-.101],[-.313,.291,-.135],.085,.054)
    barra([-.313,.291,-.135],[-.348,.103,-.187],.053,.035)
    m.ellipsoid(...a,.163,.147,.152,bronce,M.metal,11,6)
    barra(a,b,.129,.124)
    barra(b,c,.134,.172)
    m.ellipsoid(...c,.165,.149,.206,bronce,M.metal,10,5)
    barra(c,[.445,1.248,.093],.116,.081)
    m.ellipsoid(.499,1.314,.108,.103,.139,.103,bronce,M.metal,10,6)
    barra([.443,1.136,-.014],[.444,.884,-.021],.064,.052)
    barra([.444,.884,-.021],[.386,.648,.061],.052,.033)
    union([.37,.647,.063],.052)
    const hombro=[.241,1.198,.209],codo=[-.014,1.31,.173],mano=[-.325,1.452,.187]
    barra(hombro,codo,.08,.056)
    barra(codo,mano,.059,.034)
    union(hombro,.089)
    union(mano,.051)
    barra([-.421,1.434,.157],[-.396,1.433,.198],.143,.151)
  })
}

function navarro({m,rect}){
  m.box(0,.061,0,1.723,.737,1.295,piedra,M.marble)
  m.box(0,1.092,.014,1.333,1.618,.909,claro,M.marble)
  m.box(0,1.457,-.291,1.372,1.914,.419,piedra,M.marble)
  m.box(0,1.892,.263,1.336,.136,.716,blanco,M.marble)
  letters(m,'CARLOS',[0,1.338,.483],[1,0],.754,.165,granito)
  letters(m,'NAVARRO RODRIGO',[0,1.124,.483],[1,0],1.061,.193,granito)
  rect(0,0,1.734,1.318,2.77)
  m.post(0,1.963,.187,.221,.324,blanco,M.marble,14,.399)
  m.ellipsoid(0,2.186,.145,.457,.172,.251,blanco,M.marble,12,6)
  m.ellipsoid(0,2.267,.154,.235,.258,.184,blanco,M.marble,11,6)
  m.ellipsoid(0,2.532,.179,.176,.237,.189,blanco,M.marble,12,8)
  m.ellipsoid(0,2.394,.257,.117,.127,.121,claro,M.marble,10,5)
  for(const s of [-1,1])m.tube([.189*s,2.333,.263],[.037*s,2.093,.393],.053,.033,claro,M.marble,6)
}

function marco(site){
  const {m,h,rng,tree}=site
  const area=[[-3.618,-1.571],[3.618,-1.571],[3.618,1.434],[-3.618,1.434]]
  paving(site,area,0x7d8848,M.grass,.026)
  surface(site,area,.026)
  ribbon(site,area,.149,piedra,M.ashlar,.026,true,.081)
  for(const s of [-1,1]){
    tree(s*2.868,-.395,'palm',8.881+rng()*1.514)
    for(let i=0;i<6;i++){
      const u=s*(1.462+i*.351),v=.842
      m.ellipsoid(u,h(u,v)+.237,v,.294,.209+rng()*.114,.303,0x5c803a,M.grass,6,3)
      if(i%2===0)m.ellipsoid(u,h(u,v)+.423,v,.142,.096,.209,0xcc5269,M.plaster,6,3)
    }
  }
}

function estatua(world,real,local,dibujo,ficha,u,v){
  const {city}=world,origen=city.survey?real:local
  const [x,z]=eje(...origen)
  if(city.collision(x,z,.921) || city.net.surface(x,z,.965))return
  const primero=city.streetProps.length
  const s=forecourt(world,[x,z,giro],site=>{
    if(city.survey)marco(site)
    dibujo(site)
  },9,183)
  settleGarden(city,primero)
  Object.assign(ficha,{access:s.p(u,v),face:s.p(-1.417,.114),pitch:-.099,hour:15.432})
  connectStreet(city,ficha)
  vistaBarrio(city,barrio,ficha)
}

function pergamino({m,h,rect}){
  const y=h(25.647,-6.398)
  m.at(pose(25.647,y,-6.398,-.628),()=>{
    m.box(0,.073,0,2.632,.76,1.983,piedra,M.ashlar)
    m.at(pose(0,.553,0,0,.114),()=>{
      const cobre=0x438079
      m.box(0,0,0,1.923,.088,1.742,cobre,M.metal)
      for(const s of [-1,1])m.tube([-1.023,.014,s*.889],[1.023,.014,s*.889],.122,.122,cobre,M.metal,11)
      letters(m,'FUENTE DE LOS PECES',null,null,1.526,.116,0x244841,(u,v)=>[u,.056,-.637-v])
      for(let j=0;j<4;j++)for(let i=0;i<5;i++)
        m.box(0,.052,j*.321+i*.048-.474,i<4?1.622:1.168,.009,.019,0x36554e,M.metal)
    })
  })
  rect(25.647,-6.398,2.652,2.021,.76,-.628)
}

function marina(site){
  const {p,tree}=site
  const calle=[[-38.04,-.414],[-31,.436],[-24.25,1.654],[-19.218,2.361],[-15.251,3.376],[-10,3.218],[-6.563,3.628],[.33,4.562],[11.717,5.115],[17.165,7.268]]
  walkway(site,calle,3.781,0xe2c69f,M.paving,.126)
  walkway(site,[[-23,1.788],[-16,-3.68],[-2.81,-4.89],[5.27,-1.837],[11.977,5.216]],2.33,0xe9d2ac,M.paving,.063)
  const entrada=[[19.057,-11.274],[24.228,-11.274],[25.738,-1.621],[16.273,7.435],[9.827,4.619],[18.671,-4.942]]
  paving(site,entrada,claro,M.paving,.11,3.892,[],1.117)
  surface(site,entrada,.11)
  walkway(site,[[14.28,5.772],[21.752,-2.729],[22.552,-11.313]],3.136,claro,M.paving,.143)
  for(const [x,z] of [[-21.984,6.363],[-9.158,-.967],[6.316,8.762],[11.628,-3.219]]){
    const borde=Array.from({length:18},(_,i)=>[x+3.142*Math.cos(TAU*i/18),z+1.958*Math.sin(TAU*i/18)])
    paving(site,borde,0x7b934a,M.grass,.067)
    ribbon(site,borde,.136,piedra,M.marble,.033,true,.099)
    surface(site,borde,.067)
    tree(x,z,'palm',10.285)
  }
  for(const [u,v] of [[-31,-4.82],[-16,-8.332],[-6,-7.583],[5,-7.731],[16,-6.587]]){
    const obj=tree(u,v,'tree',12.954)
    if(obj)obj.copa='extendida'
  }
  pergamino(site)
}

export function* monumentosParque(world){
  const {city}=world
  estatua(world,[303.247,-5.988],[315.614,9.847],discobolo,
    {key:'Discobolo',description:'Discóbolo · Parque Viejo',nombres:['Discóbolo de Mirón','Discóbolo de Talleres Oliveros']},
    1.64,city.survey?6.474:4.229)
  yield
  estatua(world,[534.923,-.853],[540.385,22.633],navarro,
    {key:'BustoNavarro',description:'Busto de Navarro Rodrigo · Parque Viejo',
      nombres:['Carlos Navarro Rodrigo','Busto de Carlos Navarro Rodrigo']},-2.502,5.275)
  yield
  if(city.survey){
    const inicio=city.streetProps.length
    forecourt(world,[...eje(550,0),giro],marina,44,241)
    settleGarden(city,inicio)
  }
  const ficha={key:'PlazaMarina',description:'Plaza de la Marina · Fuente de los Peces',
    nombres:['Plaza de la Marina','Glorieta de los Peces','Plaza de la Marina de Almería'],
    access:city.survey?eje(565.717,6.581):eje(554.603,29.476),face:[-269.74,469.25],pitch:-.073,hour:16.468}
  connectStreet(city,ficha,...(city.survey?[eje(550.473,4.628)]:[]))
  vistaBarrio(city,barrio,ficha)
  yield
}
