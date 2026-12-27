import { M } from './mesh.js'
import { pose } from './math.js'
import { playground, schoolBasket, schoolGoals } from './courts.js'
import { paño } from './levante-arquitectura.js'
import { cal } from './levante-jardin.js'

const acero=0x9ba5a6,azul=0x286b85,rojo=0xbe523e,arena=0xd4bd9f
const ancho=40,fondo=20,altura=.014

function torreta({m,rect,city,p,y},x,z){
  m.at(pose(x,0,z,z>0?Math.PI:0),()=>{
    m.box(0,.122,0,.587,.296,.592,arena,M.ashlar)
    m.post(0,.217,0,9.748,.136,acero,M.metal,9,.069)
    m.box(0,9.868,0,1.738,.075,.121,acero,M.metal)
    for(const s of [-1,1]){
      m.tube([0,9.451,0],[.644*s,9.829,0],.024,.024,acero,M.metal,5)
      m.at(pose(.734*s,10.031,0,-s*.277,.872),()=>{
        m.box(0,0,0,.582,.414,.164,0x535f64,M.metal)
        m.box(0,0,.089,.51,.334,.021,cal,M.lamp)
      })
    }
  })
  rect(x,z,.58,.58,9.97)
  city.fixture(p(x,z),y+9.91,1.267)
}

function banquillo({m,rect,soffit},x){
  const c=x<0?azul:rojo,z=-12.411
  m.at(pose(x,0,z),()=>{
    for(const s of [-1,1]){
      const u=2.484*s
      m.box(u,1.092,-.54,.088,2.24,.085,c,M.metal)
      m.tube([u,1.525,-.539],[u,2.186,.398],.037,.037,c,M.metal,6)
      rect(x+u,z-.54,.112,.119,2.198)
    }
    m.box(0,2.248,.088,5.194,.126,1.521,c,M.metal)
    m.box(0,2.185,.793,5.194,.129,.072,cal,M.metal)
    m.box(0,.269,0,4.728,.097,.097,acero,M.metal)
    for(const s of [-1,1])m.box(s*1.72,.167,0,.153,.333,.274,acero,M.metal)
    for(let i=-3;i<=3;i++){
      const u=i*.622
      m.box(u,.407,0,.56,.132,.467,c,M.seat)
      m.at(pose(u,.452,-.179,0,-.17),()=>m.box(0,.191,0,.563,.46,.107,c,M.seat))
    }
  })
  rect(x,z,4.735,.511,.932)
  soffit(x,z+.088,5.194,1.521,2.185)
}

// Las dos filas dejan delante una meseta entera para los pies y para
// levantarse. La escalera ocupa el ancho del graderío, sin saltos laterales.
function grada({m,rect,city,p,y,a}){
  const w=36.98,alto=.157
  const escalon=(i,z0,z1)=>{
    const h=altura+alto*i,d=z1-z0,z=(z0+z1)/2
    m.box(0,h/2,z,w,h,d,i%2?0xd4c0aa:0xdecbb7,M.ashlar,false)
    m.floor(0,h+.006,z0+.051,w,.102,i===4 || i===7?azul:cal,M.stripe)
    city.addStep(...p(0,z),w,d+.001,a,y+h)
  }
  for(let i=0;i<3;i++){
    escalon(i+1,11.44+i*.401,11.44+(i+1)*.401)
    escalon(i+5,15.281+i*.388,15.281+(i+1)*.388)
  }
  escalon(4,12.643,15.281)
  escalon(7,16.445,18.271)
  const baranda=[[11.521,1.059],[12.714,1.568],[15.271,1.568],[16.541,2.082],[18.226,2.082]]
  for(const s of [-1,1]){
    const x=s*w/2
    let inicio
    for(const [z,h] of baranda){
      m.post(x,0,z,h,.048,azul,M.metal,7)
      const fin=[x,h,z]
      if(inicio)m.tube(inicio,fin,.046,.046,azul,M.metal,7)
      inicio=fin
    }
    rect(x,14.861,.101,6.759,2.08)
  }
  m.box(0,.717,18.215,w,1.661,.191,arena,M.plaster)
  m.box(0,1.528,18.215,w,.086,.238,cal,M.marble)
  rect(0,18.215,w,.215,1.557)
  const banco=(u,v)=>{
    const b=city.prop('bench',...p(u,v),a,.47,.497)
    b.finish={family:'prefabricado',paint:u<0?azul:rojo}
    return b
  }
  for(const s of [-1,1]){
    for(const u of [2.26,4.41,8.48,10.63,16.58])banco(s*u,14.586)
    for(const u of [3.33,7.36,11.43,16.91])banco(s*u,17.549)
  }
  const asiento=banco(14.43,14.586)
  asiento.neighbourhood='El Puche'
  return asiento
}

// En esta pista se comparten las porterías con las canastas. Las
// dimensiones del aro son las que usa el balón en cada lanzamiento.
export function cancha(site){
  const {m,city,p,x,z,y,a,rect}=site
  city.land.solado(...p(0,2.6),51.2,33.2,a)
  m.box(0,altura-.192,2.6,51.2,.384,33.2,0xd39883,M.plaster)
  city.addStep(...p(0,2.6),51.2,33.2,a,y+altura)
  playground(m,ancho,fondo,false,{court:0xc5796b,border:0xc68776,area:0xad594f})
  schoolGoals(rect,0,0,ancho,0)
  city.addStep(x,z,ancho,fondo,a,y+schoolBasket.floor)
  city.pistaPuche={kind:'school',x,z,yaw:a,s:1,w:ancho/2,d:fondo/2,y:y+schoolBasket.floor,
    rim:ancho/2-schoolBasket.inset,rimY:y+schoolBasket.y}
  city.courts.push(city.pistaPuche)
  for(const s of [-1,1]){
    banquillo(site,s*19.817)
    torreta(site,s*13.842,-12.806)
    torreta(site,s*20.034,14.583)
    m.at(pose(s*25.55,0,2.6,Math.PI/2),()=>{
      m.box(0,.156,0,33.2,.688,.18,arena,M.plaster)
      // Desde la grada se ve muy de perfil y de cerca. Separar los
      // barrotes evita el moaré de una textura recortada en escorzo.
      for(let j=-74;j<=74;j++)paño(m,j*.222,2.509,0,.043,4.059,acero,M.metal)
      for(let j=0;j<=10;j++)m.box(-16.596+j*3.319,2.491,0,.088,4.166,.088,acero,M.metal)
      for(const h of [2.48,4.54])m.box(0,h,0,33.2,.062,.07,acero,M.metal)
    })
    rect(s*25.55,2.6,.18,33.2,4.54)
  }
  m.box(0,.203,19.162,51.2,.856,.186,arena,M.plaster)
  paño(m,0,1.543,19.162,51.2,1.858,acero,M.rail,[0,0,36,1])
  m.box(0,2.47,19.162,51.2,.084,.085,acero,M.metal)
  rect(0,19.162,51.2,.186,2.47)
  return grada(site)
}
