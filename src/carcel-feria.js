import { letters } from './lettering.js'
import { M } from './mesh.js'
import { TAU, pose } from './math.js'
import { bulbs } from './portada-luces.js'
import { azul, balaustres, blanco, cartel, cielo, noche, oro, plata, rosa, taquilla, tarima, verde } from './pista-feria.js'

const eje=11.94,radio=9.52,plano=.325,lila=0x9c2987

// El brazo gira delante de la torre. Una segunda articulación en la
// punta mantiene el suelo de la jaula paralelo al de la plataforma.
function torre(m,w,d){
  tarima(m,w,d,azul,cielo)
  for(const s of [-1,1]){
    const pie=[s*3.59,.563,-3.831],codo=[s*.371,eje,-1.272]
    m.tube(pie,codo,.423,.351,azul,M.metal,6)
    m.tube([s*3.446,.643,-3.442],[s*.23,eje,-.907],.107,.11,cielo,M.lamp,5,false)
    m.tube([s*2.83,.56,-1.561],codo,.29,.26,0x293cc1,M.metal,6)
    m.tube([s*2.776,.83,-1.261],[s*.29,eje,-.78],.092,.092,s<0?verde:rosa,M.lamp,5,false)
    m.box(s*3.442,.794,-2.671,1.128,.48,3.682,noche,M.metal)
  }
  m.box(0,eje,-1.49,2.073,1.683,2.005,azul,M.metal)
  m.tube([0,eje,-2.756],[0,eje,plano],.513,.513,plata,M.metal,12)
  m.box(0,eje+.84,-1.387,2.334,.134,2.315,verde,M.lamp)
  for(const s of [-1,1]){
    m.post(s*4.62,.572,d/2-.72,2.987,.099,azul,M.metal,6)
    m.post(s*11.69,.572,d/2-.72,4.217,.094,azul,M.metal,6)
    m.box(s*11.69,4.63,d/2-.72,.801,.466,.316,blanco,M.lamp)
  }
  cartel(m,'LA CÁRCEL',0,3.531,d/2-.72,9.814,1.203,lila)
}

function detalle(m,w,d){
  balaustres(m,w,d,azul,verde)
  taquilla(m,9.58,d/2-1.82,.262,lila,oro)
  for(let i=0;i<5;i++){
    const u=3.325-.564*i,v=-3.626+.465*i
    m.tube([-u,1.65+i*1.93,v],[u,1.65+i*1.93,v],.156,.156,plata,M.metal,5)
  }
  for(const s of [-1,1]){
    m.box(0,.797+s*.096,d/2-.203,8.084,.188,.051,noche,M.metal)
    for(let i=-5;i<=5;i++)bulbs(m,i*.729,.797+s*.096,d/2-.158,.681,.164,(i*s)%2?rosa:cielo)
  }
}

function brazo(m){
  m.box(0,-.74,0,.701,2*(radio-.74),.68,azul,M.metal)
  m.box(0,-radio,.517,.518,.812,1.237,azul,M.metal)
  for(const s of [-1,1]){
    m.box(s*.35,-.74,0,.086,2*(radio-.74),.735,verde,M.lamp)
    for(let i=0;i<9;i++){
      const y=-radio+1.013+i*1.957,col=[verde,cielo,oro][i%3]
      bulbs(m,0,y,s*.357,.644,1.947,col,.11)
    }
  }
  m.tube([0,0,-.351],[0,0,.791],.877,.877,noche,M.metal,14)
  m.tube([0,0,.797],[0,0,.974],.733,.733,oro,M.lamp,14)
  m.box(0,radio-1.773,0,4.893,.667,.974,lila,M.metal)
  for(const s of [-1,1]){
    const b=radio-1.773
    bulbs(m,0,b,.5*s,4.88,.595,oro)
    m.box(s*2.451,b,0,.126,.816,1.061,verde,M.lamp)
    m.tube([s*2.173,b-.217,0],[0,b-2.214,0],.061,.061,plata,M.metal,5,false)
  }
  m.tube([0,-radio,-.442],[0,-radio,1.245],.335,.335,plata,M.metal,9)
}

function cabina(m){
  m.box(0,-1.091,0,7.23,.244,2.417,lila,M.metal)
  m.box(0,.037,-1.128,7.102,2.198,.219,azul,M.metal)
  m.box(0,1.087,0,7.244,.123,2.432,blanco,M.metal)
  m.box(0,-.601,-.298,6.982,.61,.898,lila,M.cloth)
  m.box(0,-.265,-.298,6.896,.109,.86,oro,M.cloth)
  for(let i=-14;i<=14;i++){
    m.box(i*.25,.052,1.138,.061,2.049,.055,blanco,M.metal)
    if(i%2===0)m.box(i*.25,-.251,.706,.05,1.459,.05,plata,M.metal)
  }
  for(const s of [-1,1]){
    const u=s*3.529
    m.box(u,.031,0,.09,2.096,2.383,0xb52c68,M.metal)
    for(const dy of [-1,1])m.box(u,dy*.97,0,.117,.157,2.41,blanco,M.lamp)
    for(const y of [-.477,0,.477])m.box(u,.074+y,0,.118,.074,2.41,cielo,M.lamp)
    m.box(0,1.084,s*1.219,7.26,.152,.036,blanco,M.lamp)
    bulbs(m,0,-1.034,s*1.217,7.19,.235,rosa)
    m.box(0,.06,s*1.162,7.23,.077,.072,oro,M.lamp)
  }
  m.floor(0,-1.221,0,7.19,2.365,rosa,M.bulbs,[0,0,51,14])
  m.box(0,1.52,-.092,2.584,.851,.124,lila,M.metal)
  for(const s of [-1,1])letters(m,'XXL',[0,1.58,-.092+s*.075],[s,0],2.362,1.189,blanco,null,M.backlit)
}

const fase=t=>{
  const a=t*TAU/8.14+1.207
  return a-.192*Math.sin(a)
}
function* moviles(matriz,parte){
  parte(brazo,525,t=>matriz(0,eje,plano,0,fase(t)))
  yield
  parte(cabina,525,t=>{
    const a=fase(t)
    return matriz(radio*Math.sin(a),eje-radio*Math.cos(a),plano+2.104)
  })
  yield
}

export const carcel={ancho:27.232,fondo:11.673,alto:23.6,alcance:525,estructura:torre,detalle,moviles}
