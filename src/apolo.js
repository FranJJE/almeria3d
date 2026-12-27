import { orbera } from './ejes-centro.js'
import { aEscala, edificio, replantear } from './fincas.js'
import { forecourt } from './forecourt.js'
import { horquillas } from './horquillas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, parcela, volumen } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { aticoApolo, portadaApolo, puertasApolo } from './portada-apolo.js'
import { oculo } from './portadas.js'
import { jardineraApolo } from './orbera.js'
import { connectStreet } from './paseos.js'
import { salaApolo } from './sala-apolo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { ventana } from './ventanas.js'

const rojo=0x853331,cal=0xeee7d9,piedra=0xe6cfb2,metal=0xa9a7a5
const alto=8.039,ancho=17.68,centro=-2.666,ala=6.172,paso=1.694

function marquesina(m,cota,detalle){
  const u=ala
  paño(m,u,3.718,.038,5.324,8.589,piedra,M.marble,[0,0,1.52,2.4])
  for(const x of [-1.645,0,1.645]){
    const v=u+x
    puertasApolo(m,v,cota(v),1.304,3.449,detalle)
    paño(m,v,5.537,.071,1.265,1.983,0xacc0bf,M.window)
    oculo(m,v,6.522,.078,.602,piedra,0xabbcbb,detalle,true)
    for(const j of [-1,0,1])m.box(v+.607*j,5.538,.101,.054,1.977,.057,cal,M.metal)
    for(const y of [5.156,5.84,6.522])m.box(v,y,.12,1.241,.065,.069,cal,M.metal)
    if(detalle){
      m.box(v,6.801,.094,.05,.569,.053,cal,M.metal)
      m.box(v,5.218,.174,1.352,.042,.063,rojo,M.metal)
      for(const s of [-1,1])m.box(v+s*.584,4.931,.168,.034,.567,.062,rojo,M.metal)
    }
  }
  m.box(u,3.897,1.273,5.344,.191,.135,rojo,M.metal)
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=u+paso*i
    m.tube([x,4.982,.064],[x,3.96,1.258],.048,.048,rojo,M.metal,5)
    m.box(x,3.946,.674,.066,.059,1.219,rojo,M.metal)
  }
  if(detalle){
    for(const [i,t] of ['ENTRADA','DE','PÚBLICO'].entries())
      letters(m,t,[u+paso*(i-1),3.688,.092],[1,0],i===1?.43:1.291,.184,rojo)
    // Casquillos de anclaje y herrajes sobre el canto del vidrio.
    for(const i of [-1.5,-.5,.5,1.5]){
      const x=u+paso*i
      m.box(x,4.939,.104,.11,.327,.088,metal,M.metal)
      m.box(x,3.899,1.356,.092,.218,.048,0x622128,M.metal)
      for(const h of [3.844,3.963])m.tube([x,h,1.374],[x,h,1.406],.022,.022,metal,M.metal,6)
    }
    for(const x of [-paso,0,paso]){
      m.box(u+x,3.961,.678,1.565,.045,.045,metal,M.metal)
      m.box(u+x,3.82,.313,.684,.043,.115,0xffe6c6,M.lamp)
    }
    for(let i=0;i<4;i++)m.box(u+(i-1.5)*1.677,8.434,.072,.054,.887,.059,rojo,M.metal)
    m.box(u,8.866,.067,5.181,.05,.057,metal,M.metal)
  }
}

// Conservar el reflejo y la transparencia en los tres paños inclinados,
// también desde el paso de cebra. La cámara queda bajo el canto exterior.
function cristales(world,f){
  const {city}=world,{x,z,yaw,w}=f,s=w/ancho
  const y=city.land.base(x,z),g=new Mesh(32)
  g.at(pose(x,y,z,yaw),()=>aEscala(g,0,0,0,s,()=>{
    for(let i=-1;i<=1;i++){
      const a=ala+(i-.5)*paso,b=a+paso
      g.quad([a,3.964,1.268],[b,3.964,1.268],[b,4.987,.075],[a,4.987,.075],0xa6c2ac,M.balustrade)
      paño(g,ala+1.645*i,4.9,.168,1.142,.594,0x9dbeb6,M.autoGlass)
      paño(g,ala+1.677*i,8.448,.064,1.594,.754,0xb0c3c0,M.autoGlass)
    }
  }))
  const p=offset([x,z],ala*s,.649*s,yaw)
  world.attachLandmark(...p,g,9.78,187,0,false,true)
  city.addCeiling(...p,5.325*s,1.322*s,yaw,y+3.803*s)
}

function lienzo(m,w,h,base,detalle){
  const n=Math.floor(w/5.24)
  paño(m,0,h-1.378,.021,w,2.117,0x993937)
  m.box(0,h-.107,.101,w,.212,.31,cal,M.marble)
  for(let k=0;k<n;k++){
    const u=w*((k+.5)/n-.5)
    ventana(m,u,h-1.312,.064,1.562,1.334,cal,0x4d5656,detalle)
    if(detalle && base+4.22<h-2.502)ventana(m,u,base+3.145,.052,1.058,2.084,cal,0x39464d,true)
  }
}

function apolo(m,b,city,detalle,puerta,s){
  return volumen(m,b,city,piedra,({i,x,z,w,yaw,wall,base,low})=>{
    if(i!==puerta){
      wall()
      if(w>9 && i!==puerta+1)lienzo(m,w,b.height,base,detalle)
      return
    }
    const y=city.land.base(x,z)
    const cota=u=>(city.land.base(...offset([x,z],u*s,0,yaw))-y+.124)/s
    wall(-w/2,w/2,low,b.height,piedra,M.marble)
    aEscala(m,0,base,0,s,()=>{
      m.at(pose(centro,0,0),()=>{
        portadaApolo(m,u=>cota(centro+u),detalle)
        aticoApolo(m,detalle)
      })
      marquesina(m,cota,detalle)
    })
  },b.height,0xb59a81)
}

export function teatroApolo(world){
  const {city}=world
  const nombre='Teatro Apolo'
  let x=199.31,z=-69.09
  if(city.survey){
    const teatro=parcela(city,x,z,nombre)
    if(!teatro || contorno(teatro).length!==6)return
    // Compartir la medianera con el 29 y reservar el ensanche frente
    // a las taquillas. Se conserva el fondo común con la otra manzana.
    const p=contorno(teatro)
    replantear(city,teatro,[...p.slice(0,4),orbera(179.74,-10.48),orbera(197.41,-10.77)])
    x=teatro.cx
    z=teatro.cz
  }
  const b=edificio(city,{barrio:'Centro',key:'Apolo',nombre,aliases:['Teatro Apolo de Almería','Obispo Orberá 27'],
    real:[x,z,4,[5.782,19.594,-.217,-1.147]],local:[185.14,-70.03,1,[-4,16,-.228]],
    ancho,alto,dibuja:apolo,hora:15.88})
  if(b){
    const f=frente(contorno(b),city.survey?4:1)
    b.height+=city.land.base(f.x,f.z)-city.land.base(b.cx,b.cz)
    cristales(world,f)
    entradaApolo(world,f)
  }
}

// El público accede por la marquesina de la derecha. La vista general
// conserva su acera al otro lado de Orberá y el paso de San Leonardo.
function entradaApolo(world,f){
  const {city}=world,real=!!city.survey
  const p=(u,v)=>offset([f.x,f.z],u*f.w/ancho,v,f.yaw)
  const access=p(ala,1.661),carAccess=real?orbera(254.5,-.151):[147,-36]
  if(!real)forecourt(world,[f.x,f.z,f.yaw],site=>{
    // En el trazado simplificado la explanada se prolonga hasta el Mercado.
    site.patch(-1.322,10.206,21.173,20.649,0xc3896e,M.tile,-.065,3.512)
    site.patch(-1.322,1.779,17.294,3.342,0xdcae97,M.paving,-.032,4.785)
    horquillas(site,-7.062,4,5.494,-.065)
    jardineraApolo(site,-.93,5.615)
  },30,325)
  if(city.collision(...access,.36))return
  const sala=salaApolo(city,access,f.yaw)
  const vista={key:'MarquesinaApolo',description:'Entrada de público · Teatro Apolo',roomId:sala.id,access,
    face:p(ala,-3.107),pitch:-.28,hour:20.64,carAccess,continueOnFoot:true,
    nombres:['Marquesina del Apolo','Entrada del Teatro Apolo','Teatro Apolo de Almería']}
  if(real)connectStreet(city,vista,carAccess,orbera(254.5,-7.315),orbera(194.77,-7.315))
  else connectStreet(city,vista,carAccess,p(7.5,6.99))
  vistaBarrio(city,'Centro',vista)
  Object.assign(sala,{streetWalk:vista.streetWalk,carAccess,continueOnFoot:true})
  for(const u of [-4.81,0,4.81])city.fixture(p(centro+u,.625),city.land.base(...p(centro+u,0))+4.938,1.771)
  city.fixture(p(centro,1.173),city.land.base(...access)+9.509,1.472)
  city.fixture(p(ala,.789),city.land.base(...access)+3.471,2.489)
}
