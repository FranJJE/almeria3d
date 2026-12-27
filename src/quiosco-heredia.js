import { forecourt } from './forecourt.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { seatHeight } from './mobiliario.js'

// El lado redondeado mira a la plaza. Ajustar el tramo recto a los
// 8,70 m² de la ficha municipal, sin contar el banco ni la marquesina.
const r=1.16,fondo=(8.7-Math.PI*r*r/2)/(2*r),eje=.84,trasera=eje-fondo
const cal=0xf2eee3,gris=0xc9c7bc,marmol=0xe1d9cb,granito=0x323535,carmesi=0x95222a
const secciones=16
function curva(radio){
  return Array.from({length:secciones+1},(_,i)=>{
    const a=i*Math.PI/secciones
    return [radio*Math.cos(a),eje+radio*Math.sin(a)]
  })
}
function planta(radio){
  return [[-radio,trasera],[radio,trasera],...curva(radio)]
}

// Desarrollar el revestimiento alrededor del testero. Una sola
// coordenada de textura para todo el perímetro mantiene la veta
// continua en la curva y el color uniforme también en el motor CPU.
function faja(m,perfil,y,top,color,mat,tapa){
  let u=0
  for(let i=perfil.length-1;i>=0;i--){
    const [x,z]=perfil[i],[a,b]=perfil.at(i-1),v=u+Math.hypot(a-x,b-z)/3
    m.quad([x,y,z],[a,y,b],[a,top,b],[x,top,z],color,mat,[u,0,v,(top-y)/3])
    u=v
  }
  if(tapa)m.polygon(perfil,top,tapa,mat)
}

// Frente de mármol con remate de granito negro. El punto central del
// banco emplea la misma animación que los bancos corridos de interior.
function asiento({city,p,a,y,m}){
  const radio=r+.557,perfil=curva(radio)
  faja(m,perfil,-.218,seatHeight-.071,marmol,M.marble)
  faja(m,curva(radio+.022),seatHeight-.075,seatHeight,granito,M.marble,granito)
  city.solidShape(perfil.map(q=>p(...q)),seatHeight)
  const banco=city.prop('wall',...p(0,eje+r+.315),a+Math.PI,.239,seatHeight)
  banco.pew=true
  banco.y=y
  for(let i=0;i<=secciones;i+=2){
    const ang=Math.PI*(i/secciones-.5)
    m.at(pose(0,0,eje,ang),()=>{
      m.box(0,.224,radio,.009,.348,.016,gris,M.marble)
      m.box(0,.759,r,.013,.599,.016,0x958c7e,M.marble)
    })
  }
}

// Postigos planos plegados siguiendo el testero curvo de la antigua
// venta de prensa. Las lamas metálicas quedan en los dos lados largos.
function postigos(m){
  for(let i=0;i<8;i++){
    const ang=Math.PI*((i+.5)/8-.5),w=.445
    m.at(pose(0,0,eje,ang),()=>{
      m.box(0,1.724,1.122,w+.008,1.209,.057,0x988f81,M.metal)
      m.box(0,1.724,1.151,w-.028,1.182,.035,cal,M.metal)
      paño(m,0,1.721,1.171,w-.076,1.126,i%3?0xe1e0d9:0xd9d8d1,M.metal)
      m.box(-w/2,1.724,1.148,.021,1.227,.061,gris,M.metal)
      if(i%2)m.box(w*.35,1.352,1.19,.018,.113,.035,granito,M.metal)
    })
  }
}

function persiana(m){
  const w=fondo-.536,h=1.223
  paño(m,0,1.72,.012,w,h,gris,M.metal)
  for(let i=0;i<16;i++){
    const z=1.126+i*.074
    paño(m,0,z,.019,w-.012,.018,0xa39e96,M.metal)
    paño(m,0,z+.022,.019,w-.012,.016,cal,M.metal)
  }
  m.box(0,1.144,.034,w,.082,.054,0x9e9991,M.metal)
  m.box(0,1.145,.073,.105,.054,.029,granito,M.metal)
  m.box(0,1.075,.118,w+.048,.044,.289,granito,M.marble)
  m.box(0,.495,.067,w,.988,.176,marmol,M.marble)
  for(let j=1;j<5;j++)paño(m,(j/5-.5)*w,.534,.162,.016,1.024,0xb4a995,M.marble)
  for(const s of [-1,1]){
    m.box(s*(w+.273)*.5,1.765,.057,.261,1.503,.136,carmesi,M.metal)
    m.box(s*w/2,1.727,.084,.037,1.193,.147,0x751621,M.metal)
  }
  // Ala horizontal de hormigón y junta oscura en el canto.
  m.box(0,2.489,.487,fondo+.134,.144,1.081,cal,M.plaster)
  m.box(0,2.573,1.022,fondo+.164,.035,.067,0x988f81,M.metal)
  m.box(0,2.703,.063,1.563,.237,.076,0xa12a37,M.cloth)
}

export function quioscoHeredia(world,origen){
  forecourt(world,origen,site=>{
    const {m,p,city,soffit}=site,perfil=planta(r)
    faja(m,perfil,-.246,1.082,marmol,M.marble)
    faja(m,planta(r+.056),1.061,1.114,granito,M.marble,granito)
    faja(m,planta(r-.066),1.115,2.384,gris,M.metal)
    faja(m,planta(r+.088),2.322,2.627,cal,M.plaster,cal)
    faja(m,planta(r+.05),2.617,2.942,carmesi,M.metal)
    faja(m,planta(r+.104),2.922,2.986,gris,M.metal,0xb8b3a5)
    city.solidShape(perfil.map(q=>p(...q)),2.986)
    asiento(site)
    postigos(m)
    const mitad=(trasera+eje)/2
    for(const s of [-1,1]){
      m.at(pose(s*r,0,mitad,-s*Math.PI/2),()=>persiana(m))
      soffit(s*(r+.523),mitad,1.046,fondo+.12,2.417)
    }
    m.at(pose(0,0,trasera,Math.PI),()=>{
      m.box(0,1.096,.041,1.106,2.371,.136,0x8e1e26,M.metal)
      m.box(0,1.094,.12,.934,2.266,.057,cal,M.metal)
      m.box(.362,1.031,.176,.107,.041,.086,granito,M.metal)
      for(const s of [-1,1]){
        m.box(s*.873,1.831,.021,.424,.717,.064,granito,M.metal)
        for(let i=0;i<8;i++)m.box(s*.873,1.549+i*.081,.064,.412,.037,.081,gris,M.metal)
      }
    })
  },6,184)
}
