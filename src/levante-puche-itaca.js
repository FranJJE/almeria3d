import { M } from './mesh.js'
import { bounds, offset, pose } from './math.js'
import { letters } from './lettering.js'
import { arco, contorno, frente, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { cal } from './levante-jardin.js'

const añil=0x284f75,agua=0x289994,rojo=0xc34333,oro=0xf2bc36,gris=0x636669
const colores=[agua,oro,rojo,0xb44375,0x709a44,0x4792ba]
const focosOeste=[0],focosEste=[-4.51,2.84]

function apliques(m,y,focos){
  for(const x of focos){
    m.box(x,y-.154,.232,.061,.071,.448,gris,M.metal)
    m.box(x,y-.154,.45,.75,.112,.269,añil,M.metal)
    m.box(x,y-.218,.45,.69,.031,.222,cal,M.lamp)
  }
}

function pintada(m,texto,x,y,w,h,color){
  letters(m,texto,[x+.041,y-.052,.061],[1,0],w,h,0x502e34)
  letters(m,texto,[x,y,.073],[1,0],w,h,color)
}

// Un árbol de huellas pintadas, en el extremo de la pared que mira
// a la pista. Las ramas se abren alrededor del hueco enrejado.
function arbol(m){
  const rama=(x,y,r,u,v,s)=>{
    m.quad([x-r,y,.034],[x+r,y,.034],[u+s,v,.034],[u-s,v,.034],0x69402e,M.plaster)
  }
  rama(0,.27,.54,.07,.63,.199)
  rama(.07,.63,.2,-.13,1.836,.251)
  for(let i=-2;i<=2;i++){
    const x=i*.584,y=2.918-Math.abs(i)*.348
    rama(-.108,1.523,.177,x*.593,y-.306,.081)
    rama(x*.593,y-.306,.081,x,y,.015)
    for(let j=0;j<11;j++){
      const a=j*2.4,r=Math.sqrt(j+1)*.168
      m.at(pose(x+r*Math.cos(a),y+r*Math.sin(a),.048,0,0,a),()=>{
        paño(m,0,0,0,.104,.168,colores[(i*2+4+j)%colores.length])
      })
    }
  }
}

function hueco(m,x,y,w,h,detail){
  paño(m,x,y,.048,w+.208,h+.172,0xb9ac94)
  paño(m,x,y,.054,w,h,0x3f5159,M.window)
  if(!detail)return
  reja(m,x,y,.126,w,h,0xb8b4ac)
  m.box(x,y,.121,w,.057,.061,gris,M.metal)
  m.box(x,y-h*.5,.13,w+.188,.108,.267,cal,M.marble)
}

function puerta(m,x,y,w,detail){
  paño(m,x,y+1.168,.041,w+.241,2.573,0x564f4b)
  paño(m,x,y+1.125,.055,w,2.418,0x738281,M.metal)
  if(!detail)return
  paño(m,x,y+1.179,.067,w-.116,2.323,0x929e9b,M.siding,[0,0,w,1])
  m.box(x,y+1.166,.084,.056,2.38,.074,gris,M.metal)
  for(const s of [-1,1])m.box(x+s*.115,y+1,.136,.046,.289,.076,cal,M.metal)
  m.box(x,y+2.538,.199,w+.389,.127,.483,cal,M.plaster)
}

function itaca(m,b,city,detail){
  return volumen(m,b,city,0xfdf7ef,({i,w,base,wall})=>{
    wall()
    paño(m,0,base+.058,.014,w,.618,0x7d7770)
    if(i===4){
      if(detail)apliques(m,b.height,focosEste)
      pintada(m,'UNIDOS POR',-4.485,base+3.026,5.967,1.267,rojo)
      pintada(m,'EL CAMBIO',-4.637,base+2.053,5.267,1.25,oro)
      letters(m,'ÍTACA',[1.197,base+1.36,.046],[1,0],2.198,.811,añil)
      letters(m,'ASOCIACIÓN',[1.197,base+.891,.046],[1,0],2.161,.436,agua)
      hueco(m,3.239,base+1.247,1.546,1.804,detail)
      if(detail){
        // Vela sobre las olas y copa de color en la mitad derecha.
        m.tri([.759,base+2.123,.042],[1.539,base+2.123,.042],[1.394,base+2.842,.042],añil)
        m.tri([.424,base+2.117,.042],[.878,base+2.117,.042],[1.159,base+2.62,.042],agua)
        for(let j=-5;j<=5;j++)paño(m,1.121+j*.174,base+1.948+.042*Math.sin(j),.046,.18,.108,agua)
        m.at(pose(5.917,base,0),()=>arbol(m))
      }
    }else if(i===3){
      for(const x of [-3.627,2.568]){
        paño(m,x,base+.865,.032,1.823,1.724,0x777e7a)
        arco(m,x,base+1.726,.038,.003,.909,0x777e7a,12)
        if(detail)arco(m,x,base+1.726,.054,.913,.128,0xd1ab7d)
      }
    }else if(i===2){
      puerta(m,-1.96,base,1.804,detail)
      hueco(m,1.604,base+1.596,2.208,1.249,detail)
      letters(m,'ASOCIACIÓN ÍTACA',[0,base+3.058,.064],[1,0],6.584,.704,añil)
    }else if(i===5 || i===0){
      for(const s of [-1,1])hueco(m,w*.233*s,base+1.731,1.556,1.202,detail)
    }
    if(detail)m.box(0,b.height-.083,.041,w+.159,.174,.198,cal,M.plaster)
  },b.height,0xd59d86)
}

function impulso(m,b,city,detail){
  return volumen(m,b,city,0xe3ce9f,({i,w,base,wall})=>{
    wall()
    paño(m,0,base+.038,.017,w,.617,0x918575)
    paño(m,0,b.height-.657,.02,w,1.317,cal)
    if(i===1){
      if(detail)apliques(m,b.height,focosOeste)
      letters(m,'EL PUCHE',[0,b.height-.633,.066],[1,0],5.026,1.159,añil)
      pintada(m,'IMPULSA2',-.791,base+2.029,3.456,.742,rojo)
      pintada(m,'SIEMPRE',.094,base+1.498,2.944,.659,oro)
      pintada(m,'JUNTOS',1.112,base+.914,2.374,.655,agua)
    }else if(i===3)puerta(m,0,base,2.53,detail)
    else if(i===0 || i===5){
      letters(m,'CENTRO VECINAL',[0,b.height-.684,.067],[1,0],w-.673,1.019,añil)
      for(const s of [-1,1])hueco(m,w*.268*s,base+1.569,1.808,1.148,detail)
      if(i===0)puerta(m,0,base,1.91,detail)
    }else if(i===4)for(let k=-1;k<=1;k++)hueco(m,3.3*k,base+1.977,1.71,.616,detail)
    if(detail){
      m.box(0,b.height-.064,.071,w+.132,.143,.242,cal,M.plaster)
      m.box(0,b.height-1.288,.085,w+.049,.096,.226,cal,M.marble)
    }
  },b.height,0x9e9a93)
}

// Antiguos vestuarios de la calle Mar de Alborán. Conservar su retranqueo
// y el paso entre las dos huellas. En el plano local se trazan con el mismo
// orden de caras para que los dos murales vuelvan a dar a la cancha.
export function pabellones(city,p){
  let oeste,este
  if(city.survey){
    oeste=parcela(city,2894.9,-420.6,'')
    este=parcela(city,2909.4,-420.5,'')
    if(![oeste,este].every(b=>b?.type==='public' && b.points.length===6))return false
  }else{
    const crear=huella=>{
      const points=huella.map(([x,z])=>p(x,z))
      city.addBuilding({points,type:'public',height:3.895},bounds(points))
      return city.buildings.at(-1)
    }
    oeste=crear([[-12.6,-35],[-12.6,-21.6],[-7.2,-21.6],[-7.2,-23.6],[-4.2,-23.6],[-4.2,-35]])
    este=crear([[13.8,-31.8],[5.8,-31.8],[5.8,-34.6],[-1.8,-34.6],[-1.8,-20.7],[13.8,-20.7]])
  }
  oeste.modelo=impulso
  este.modelo=itaca
  for(const [b,i,focos] of [[oeste,1,focosOeste],[este,4,focosEste]]){
    const {x,z,yaw}=frente(contorno(b),i)
    const h=city.land.base(...(b.datum||[b.cx,b.cz]))+b.height-.218
    for(const u of focos)city.fixture(offset([x,z],u,.45,yaw),h,1.178)
  }
  return true
}
