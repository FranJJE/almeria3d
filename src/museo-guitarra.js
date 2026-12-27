import { forecourt } from './forecourt.js'
import { rosette } from './guitarra.js'
import { horquillas } from './horquillas.js'
import { contorno, frente } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { guitarRoom } from './luteria.js'
import { offset, pose } from './math.js'
import { M, tint } from './mesh.js'
import { districtView, mappedBlock } from './parcelas.js'
import { districtRooms } from './rooms.js'
import { nombreMuseo, portonMuseo } from './rotulo-guitarra.js'

const name='Museo de la Guitarra',ivory=0xfff3d9,stone=0xf0dfc7,iron=0x39271f
const oxide=0x744434,steel=0x513328,glass=0x4c575c
const barrio='Casco histórico',dintel=3.092,altura=9.583
const locales=[[-308.36,256.41],[-318.54,254.19],[-328.35,250.79],[-338.42,248.19]]

function ventana(m,x,y,w,h){
  m.box(x,y,.098,w,h,.025,iron,M.metal)
  m.box(x,y,.121,w-.152,h-.156,.024,glass,M.glass)
  for(const s of [-1,1]){
    m.box(x+s*w/2,y,.243,.047,h+.058,.351,steel,M.metal)
    m.box(x,y+s*h/2,.247,w,.038,.363,steel,M.metal)
  }
}

function panel(m,x,y){
  m.at(pose(x,y,.108),()=>{
    m.box(0,0,0,1.173,2.273,.106,iron,M.metal)
    m.box(0,0,.066,1.096,2.2,.034,0x263344,M.paint)
    m.at(pose(-.173,-.091,.089),()=>{
      m.tube([0,0,-.011],[0,0,.001],.321,.321,0x281e19,M.plaster,32)
      rosette(m,.319,false)
    })
    for(let i=0;i<6;i++)m.box((i-2.5)*.084,0,.111,.011,2.17,.012,0xf0ad68,M.metal)
    letters(m,'TORRES',[0,.773,.132],[1,0],.967,.246,ivory)
  })
}

function placas(site,suelo,puerta){
  const {m,w,height,level}=site
  const sill=suelo+dintel
  const bottom=Math.min(level(-w/2),level(w/2),level(0))-.484
  const n=Math.max(1,Math.round(w/1.524)),step=w/n
  // Las juntas coinciden con la sillería aunque la rasante baje
  // hasta el torreón. Dejar el hueco del portal en el último paño.
  const metal=(a,b,k)=>{
    if(b-a<.025)return
    const x=(a+b)/2,d=b-a-.012,low=suelo+.491
    m.box(x,(low+bottom)/2,.049,d,low-bottom,.089,tint(oxide,.831),M.metal)
    m.box(x,(low+sill)/2,.049,d,sill-low-.012,.089,tint(oxide,.992+.065*Math.sin(k*2.7)),M.metal)
  }
  for(let i=0;i<n;i++){
    const a=step*i-w/2,b=a+step,u=(a+b)/2
    if(puerta==null)metal(a,b,i)
    else{
      metal(a,Math.min(b,puerta-1.225),i)
      metal(Math.max(a,puerta+1.225),b,i)
    }
    const h=(height-sill)/5
    for(let j=0;j<5;j++)m.box(u,sill+h*(j+.5),-.04,step-.012,h-.013,.231,
      tint(stone,.994+.043*Math.cos(i*3+j)),M.plaster)
  }
  m.box(0,sill,.082,w,.053,.131,iron,M.metal)
  m.box(0,height-.064,.026,w,.132,.148,ivory,M.plaster)
}

function piel(site,tramo,longitud,portal){
  const {m,base,w,level,point,yaw,city}=site
  const {desde,ancho}=tramo,hasta=desde+ancho
  const fondo=portal.y-base
  const oeste=tramo===portal.tramo,x=oeste?w/2-portal.distancia:null
  placas(site,fondo,x)
  nombreMuseo(m,desde,hasta,longitud,fondo+dintel-.606)
  // Los cinco pares de huecos se concentran al oeste. El cartel
  // vertical y la ventana saliente marcan los dos extremos del alzado.
  for(const s of [5.401,7.733,10.914,13.245,15.577]){
    const u=longitud-s-desde-w/2
    if(Math.abs(u)>w/2)continue
    ventana(m,u,fondo+5.183,1.114,2.409)
    ventana(m,u,fondo+8.065,1.114,1.339)
  }
  if(!desde)ventana(m,0,fondo+5.256,Math.min(w-.351,2.843),2.585)
  if(oeste){
    panel(m,w/2-2.07,fondo+5.226)
    portonMuseo(m,x,fondo,dintel)
    city.fixture(point(x,.343),portal.y+2.886,1.933)
    // Cuatro apoyos en U entre la puerta y la casa de la esquina.
    const rect=(u,v,d,h,top)=>city.solid(...point(u,v),d,h,yaw,top)
    horquillas({m,h:level,rect},w/2-3.61,4,1.516,.035)
  }
  for(let i=0;i<w-1.27;i+=3.943){
    const u=-w/2+i+1.109
    if(oeste && Math.abs(u-x)<1.76)continue
    const y=level(u,.644)+.035
    m.post(u,y-.015,.644,.023,.104,iron,M.metal,10)
    m.post(u,y+.009,.644,.004,.079,0xffddb5,M.lamp,10)
  }
}

// En la planta real el frente gira en siete paños entre la torre
// y la esquina. El plano aproximado agrupa cuatro solares de Unión.
export function* guitarMuseum(world){
  const {city}=world,real=!!city.survey
  if(!real && city.map.source!=='local')return
  const edificios=[],tramos=[]
  let longitud=0
  for(const [x,z] of real?[[-312.47,285.33]]:locales){
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.15 && t.name===(real?name:''))
    if(!b || b.modelled || b.modelo || b.minHeight || b.passages || b.holes?.length)return
    const p=contorno(b),caras=[]
    for(let i=0;i<p.length;i++){
      const cara=frente(p,i)
      if(cara.yaw>-2.47)continue
      const tramo={...cara,desde:longitud,ancho:cara.w}
      longitud+=cara.w
      caras.push(tramo)
      tramos.push(tramo)
    }
    edificios.push({b,caras})
  }
  if(!tramos.length || tramos.at(-1).w<9)return
  const tramo=tramos.at(-1),distancia=6.412
  const origen=offset([tramo.x,tramo.z],tramo.w/2-distancia,0,tramo.yaw)
  const point=(u,v)=>offset(origen,u,v,tramo.yaw)
  const y=city.land.base(...point(0,.255))+.03
  const portal={point,yaw:tramo.yaw,y,tramo,distancia}
  for(const {b,caras} of edificios){
    const receso=(w,a)=>caras.includes(tramo) && a===tramo.yaw && w===tramo.w?1.244:0
    const height=y+altura-city.land.base(b.cx,b.cz)
    if(!mappedBlock(world,b.cx,b.cz,b.name,{height,color:0xbbad97,light:.3,recess:receso},site=>{
      const cara=caras.find(t=>t.yaw===site.yaw && t.w===site.w)
      if(cara)piel(site,cara,longitud,portal)
      else if(site.w>2.42){
        site.m.box(0,height-.109,.04,site.w,.2,.131,ivory,M.plaster)
        if(site.yaw>0)for(const h of [2.91,6.1,9.21])
          site.m.box(0,h,.042,site.w*.719,.548,.049,steel,M.metal)
      }
    }))return
    yield
  }
  // Completar con losas el espacio entre el camino cartografiado, el
  // zócalo de acero y el muro de la Catedral, por debajo de los peldaños.
  forecourt(world,[...origen,tramo.yaw],({patch})=>{
    if(real)patch(-8.23,4.118,49.754,8.828,0xdcceba,M.tile,-.068,3.8)
    else patch(-11.677,4.025,41.678,8.531,0xdcceba,M.tile,-.068,3.8)
  },43,396)
  // En el plano local una calle sin acera separa las palmeras de la
  // torre oeste. Continuar el pavimento de la plaza hasta la Unión.
  if(!real)forecourt(world,[-340.732,183,0],({patch})=>{
    patch(0,-5.847,8.314,50.221,0xe3ceaf,M.tile,-.065,3.8)
    patch(-.711,-33.283,27.635,4.651,0xe3ceaf,M.tile,-.065,3.8)
    patch(1.462,30.683,11.284,22.841,0xe3ceaf,M.tile,-.065,3.8)
  },51,385)
  guitarRoom(city,portal,name)
  const access=real?[-317,263.43]:point(-3.784,6.041)
  districtView(city,barrio,name,access,origen,-.183,{
    roomId:districtRooms.guitar,aliases:'guitarra museo musica arte cuerdas taller luteria ronda beato diego ventaja antonio de torres'
  })
}
