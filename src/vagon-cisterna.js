import { forecourt } from './forecourt.js'
import { M, tint } from './mesh.js'

const oxido=0x8e5840,pardo=0x65443b,acero=0x443b39,hierro=0x302d2c
const radio=1.328,eje=2.835

// El tramo de vía y la cisterna no siguen cada ondulación del parque.
// El balasto se hunde hasta el suelo y conserva horizontales los carriles.
function via({m,rect,patch}){
  patch(0,0,14.873,3.54,0x897462,M.dirt,.022,2.4)
  m.box(0,-.076,0,13.811,.384,2.748,0x826957,M.rock)
  for(let i=-10;i<=10;i++)m.box(i*.641,.122,0,.243,.134,2.51,0x523c2f,M.iroko)
  for(const s of [-1,1]){
    m.box(0,.239,s*.837,13.637,.16,.089,pardo,M.metal)
    m.box(0,.315,s*.837,13.637,.053,.138,0x9e7759,M.metal)
  }
  rect(0,0,13.595,2.744,.313)
  rect(0,0,10.674,2.669,4.291)
  for(const s of [-1,1])rect(s*5.716,0,.768,2.196,1.56)
}

function bastidor({m}){
  for(const s of [-1,1]){
    m.box(0,1.347,s*1.168,10.811,.258,.128,acero,M.metal)
    m.box(0,1.484,s*1.157,10.891,.064,.239,oxido,M.metal)
    m.box(0,1.287,s*.437,10.81,.314,.174,hierro,M.metal)
    const u=s*3.423
    m.box(u,1.106,0,2.719,.233,2.12,hierro,M.metal)
    for(const x of [u-.884,u+.884]){
      m.tube([x,.756,-1.161],[x,.756,1.161],.104,.104,acero,M.metal,9)
      for(const d of [-1,1]){
        const rueda=(z,w,r,c)=>m.tube([x,.756,z*d],[x,.756,(z+w)*d],r,r,c,M.metal,16)
        rueda(.717,.049,.454,hierro)
        rueda(.752,.178,.414,acero)
        rueda(.913,.038,.328,hierro)
        m.box(x,.794,1.06*d,.31,.267,.233,pardo,M.metal)
      }
    }
    for(const d of [-1,1]){
      const z=1.138*d
      m.box(u,.973,z,2.501,.148,.119,pardo,M.metal)
      for(let j=0;j<4;j++)m.box(u,.718+j*.046,z,1.051+j*.18,.037,.155,
        j%2?acero:oxido,M.metal)
      m.box(u,.791,z,.156,.238,.188,acero,M.metal)
      for(const t of [-1,1])
        m.tube([u+.744*t,.815,z],[u+.59*t,.984,z],.05,.05,acero,M.metal,5)
    }
  }
  for(const x of [-3.764,-1.44,1.44,3.764]){
    m.box(x,1.47,0,.357,.182,2.44,pardo,M.metal)
    for(const s of [-1,1])m.tube([x,1.486,s*1.172],[x,2.01,s*.958],.146,.146,acero,M.metal,4)
  }
}

function cuba({m}){
  // Fondos abombados, soldaduras de los paños y dos bocas de llenado.
  const tramo=(a,b,r,t,c,tapas=false)=>m.tube([a,eje,0],[b,eje,0],r,t,c,M.metal,32,tapas)
  tramo(-4.52,4.52,radio,radio,oxido)
  for(const s of [-1,1]){
    tramo(s*4.52,s*4.62,radio,1.261,0x966950)
    tramo(s*4.62,s*4.705,1.261,.968,0x755044)
    tramo(s*4.705,s*4.766,.968,.431,0x684d44)
    tramo(s*4.766,s*4.774,.431,.394,pardo,true)
    for(const x of [1.124,3.381,4.467])tramo(s*x,s*(x+.035),1.338,1.338,0x755143)
    const x=s*.357,r=s>0?.151:.232
    m.post(x,4.087,0,.178,r,pardo,M.metal,14)
    m.post(x,4.24,0,.055,r+.024,acero,M.metal,14)
  }
  // Las dos cubas pequeñas, con sus cinchas, están en el testero de poniente.
  for(const s of [-1,1]){
    const deposito=(a,b,r,c)=>m.tube([-4.967,1.914,a*s],[-4.967,1.914,b*s],r,r,c,M.metal,14)
    deposito(.075,1.251,.302,pardo)
    deposito(1.233,1.26,.261,acero)
    for(const z of [.286,.991]){
      deposito(z,z+.05,.317,0x93654e)
      m.box(-4.981,1.574,s*(z+.025),.642,.104,.063,acero,M.metal)
    }
  }
}

function testeros({m}){
  for(const s of [-1,1]){
    m.box(s*5.024,1.487,0,.89,.124,2.491,acero,M.metal)
    m.box(s*5.391,1.313,0,.157,.427,2.516,pardo,M.metal)
    for(const d of [-1,1]){
      const z=d*.867
      m.box(s*5.465,1.261,z,.102,.353,.4,acero,M.metal)
      for(const [x,t,r,c] of [[5.493,5.863,.133,pardo],[5.803,6.03,.099,acero]])
        m.tube([s*x,1.261,z],[s*t,1.261,z],r,r,c,M.metal,10)
      m.box(s*6.026,1.261,z,.077,.376,.337,0x714f42,M.metal)
    }
    m.box(s*5.614,1.334,0,.386,.134,.133,hierro,M.metal)
    m.tube([s*5.758,1.332,0],[s*5.621,.862,0],.059,.063,acero,M.metal,6)
    const tubo=[[5.49,1.36,.448],[5.827,1.36,.448],[5.918,1.158,.407],[5.768,.906,.341],[5.41,.84,.249]]
    for(let i=1;i<tubo.length;i++){
      const punto=([x,y,z])=>[s*x,y,s*z]
      m.tube(punto(tubo[i-1]),punto(tubo[i]),.053,.053,hierro,M.rubber,7)
    }
  }
  // Plataforma abierta y escalera estrecha abrazada al otro extremo.
  for(const s of [-1,1]){
    m.post(5.383,1.438,1.16*s,1.121,.031,acero,M.metal,6)
    m.tube([5.383,2.559,1.16*s],[5.383,2.559,0],.035,.035,pardo,M.metal,7)
    const z=-.43+.23*s
    m.box(4.888,2.853,z,.118,2.718,.052,0x7e5849,M.metal)
    m.tube([4.888,4.214,z],[4.341,4.214,z],.027,.027,acero,M.metal,6)
    m.tube([4.888,3.345,z],[5.027,3.4,z],.021,.021,pardo,M.metal,5)
    m.post(5.027,3.398,z,.901,.021,pardo,M.metal,6)
    m.tube([5.027,4.299,z],[4.437,4.299,z],.021,.021,pardo,M.metal,5)
  }
  for(let i=0;i<9;i++)
    m.tube([4.894,1.721+i*.301,-.66],[4.894,1.721+i*.301,-.2],.019,.019,hierro,M.metal,6)
}

function detalle({m,rng}){
  // Pequeñas coladas de óxido que se estrechan hacia abajo sobre la chapa.
  for(const s of [-1,1])for(let i=0;i<72;i++){
    const u=(rng()-.5)*8.822,t=rng()*1.699-.805,b=rng()*.257+.048,w=rng()**3*.134+.007
    const p=(x,a)=>[x,eje+1.334*Math.sin(a),s*1.334*Math.cos(a)]
    const c=tint(oxido,.746+rng()*.486)
    m.quad(p(u,t),p(u+w,t),p(u+w*.434,t-b),p(u+w*.32,t-b),c,M.metal,undefined,[0,Math.sin(t),s*Math.cos(t)])
  }
  for(const s of [-1,1]){
    for(const x of [-4.259,-3.726]){
      m.box(x,1.325,s*1.237,.477,.155,.026,0x785545,M.metal)
      for(const t of [-1,1])m.box(x+.19*t,1.329,s*1.257,.038,.036,.027,0xb49675,M.metal)
    }
    const a=1.12*s
    m.tube([0,.951,.667*s],[0,.951,a],.097,.097,pardo,M.metal,9)
    m.tube([0,.951,a],[0,.951,1.233*s],.132,.132,acero,M.metal,9)
    m.tube([0,.951,1.125*s],[.25,1.122,1.125*s],.023,.023,oxido,M.metal,6)
  }
}

export function* vagonCisterna(world,lugar){
  forecourt(world,lugar,site=>{
    via(site)
    bastidor(site)
    cuba(site)
    testeros(site)
  },8.7,281)
  yield
  forecourt(world,lugar,detalle,7.3,52)
}
