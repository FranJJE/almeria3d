import { linen } from './brisa.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { maceta, paño } from './levante-arquitectura.js'
import { buganvilla, naranjo } from './levante-jardin.js'
import { ventana } from './levante-puche-norte.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'

const cal=0xfffaeb,fondo=0xefe1c9,azul=0x2d6871,rojo=0xa35033,aluminio=0xc8c0ab
const alto=6.282,medio=alto/2,peldanos=18,huella=.321,arriba=2.484,giro=arriba+peldanos*huella
const ancho=2.707,fila=ancho/2,profundo=giro+2.812

// El descansillo superior queda sobre el zócalo de la casa, fuera de
// la acera. Los dos tramos ocupan franjas distintas de la misma caja.
// Dibujo, apoyo de los pies y pasamanos usan las mismas contrahuellas.
function escalera({m,rect,city,a,p,y,h}){
  const inferior=walkLevel(city,...p(-fila,arriba-.051))-y
  function losa(x,z,w,d,nivel){
    m.box(x,nivel/2-.667,z,w,nivel+1.168,d,fondo,M.plaster)
    m.box(x,nivel-.081,z,w+.009,.162,d+.008,cal,M.marble)
    city.addStep(...p(x,z),w,d+.001,a,y+nivel)
  }
  losa(0,(giro+profundo)/2,ancho*2,profundo-giro,medio)
  losa(fila,arriba/2,ancho,arriba,alto)
  for(const s of [-1,1]){
    const x=s*fila,base=s<0?inferior:alto
    const nivel=i=>base+(medio-base)*i/peldanos
    for(let i=0;i<peldanos;i++){
      const z=arriba+(i+.5)*huella,top=nivel(s<0?i+1:i)
      losa(x,z,ancho,huella,top)
      m.box(x,top+.006,z+s*(huella/2-.037),ancho-.024,.014,.052,rojo,M.paint)
    }
    const punto=(k,u)=>[u,nivel(k)+.999,arriba+k*huella]
    for(const u of [s*.123,s*(ancho-.193)]){
      m.tube(punto(0,u),punto(peldanos,u),.035,.035,azul,M.metal,7)
      for(let k=0;k<=peldanos;k+=3)m.post(u,nivel(k)-.157,arriba+huella*k,1.176,.033,azul,M.metal,6)
    }
    rect(s*(ancho-.089),arriba/2+profundo/2,.132,profundo-arriba,alto+1)
  }
  m.box(0,medio/2-.374,giro/2,.143,medio+.749,giro,cal,M.plaster)
  m.box(0,alto+.067,arriba/2,.162,1.892,arriba,cal,M.plaster)
  m.box(0,alto+1.041,arriba/2,.211,.108,arriba,rojo,M.brick)
  rect(0,giro/2,.187,giro,alto+1.14)
  // El peto sigue la zanca para que la cámara vea los peldaños de
  // vuelta al girar y la calle al llegar arriba.
  for(let i=0;i<peldanos;i++){
    const z=arriba+(i+.5)*huella,top=alto-medio*(i+.5)/peldanos+.778
    m.box(0,(medio+top)/2,z,.17,top-medio,huella+.002,cal)
    m.box(0,top-.041,z,.199,.085,huella+.011,rojo,M.brick)
  }
  m.box(0,medio-.056,(giro+arriba)/2,.152,.646,giro-arriba,cal)
  const z=.106
  m.box(fila,alto+.315,z,ancho,.697,.217,cal)
  m.box(fila,alto+.703,z,ancho+.045,.082,.268,rojo,M.brick)
  m.box(fila,alto+1.022,z,ancho,.062,.069,azul,M.metal)
  for(const dx of [-1,0,1])m.post(fila+dx*1.14,alto+.683,z,.342,.035,azul,M.metal,7)
  rect(fila,z,ancho,.252,alto+1.07)
  rect(ancho-.064,arriba/2,.192,arriba+.097,alto+1.11)
  rect(0,profundo-.076,ancho*2,.183,alto)
  m.box(0,4.117,profundo,ancho*2,10.924,.277,cal)
  m.box(0,9.636,profundo,ancho*2,.183,.334,rojo,M.brick)
  m.at(pose(0,medio,profundo-.165,Math.PI),()=>{
    for(const s of [-1,1])ventana(m,s*1.301,1.684,1.43,1.224,8+s,true,true)
    m.box(0,2.911,.13,.659,.154,.246,0xffdb94,M.lamp)
    paño(m,0,.718,.034,1.037,.427,azul)
    letters(m,'5 · 6',[0,.718,.046],[1,0],.948,.327,cal)
  })
  city.fixture(p(0,profundo-.598),y+medio+2.911,.786)
  const tram=-fila
  for(const s of [-1,1]){
    const u=tram+s*1.24
    m.box(u,h(u,arriba)/2-.18,arriba/2,.061,.649,arriba,rojo,M.brick)
  }
}

// Dos crujías flanquean el hueco de la escalera. Los petos de las
// terrazas y el cableado corren en paralelo a los frentes de los dúplex.
function lados({m,rect,h,p,city,y}){
  const w=4.233
  for(const s of [-1,1]){
    const x=s*(ancho+w/2),top=s<0?12.546:10.321
    const d=s<0?.069:.16
    m.box(x,top/2-.596,d+5.351,w,top+1.192,10.702,cal,M.plaster)
    rect(x,d+5.351,w,10.702,top)
    m.box(x,top-.034,d+5.351,w+.062,.143,10.815,fondo,M.marble)
    m.at(pose(x,0,d,Math.PI),()=>{
      const base=h(x,0)
      for(let i=0;i<3;i++){
        const level=i?i*medio:base
        ventana(m,0,level+1.677,1.734,1.474,s+i+9,true,i===0)
        if(i!==1)continue
        m.box(0,level-.036,.279,w-.082,.178,.736,fondo,M.marble)
        paño(m,0,level+.445,.629,w-.19,.919,azul,M.rail,[0,0,w/2,1])
        for(const lado of [-1,1])m.box(lado*(w/2-.14),level+.391,.315,.124,1.032,.644,cal)
        m.box(0,level+.913,.625,w-.135,.082,.102,azul,M.metal)
        maceta(m,1.307,level+.041,.362,.187)
      }
      if(s<0)ventana(m,.891,10.976,.921,1.12,3,true,false)
      m.box(0,alto+.14,.053,w,.153,.143,cal)
      m.tube([-w/2,alto-.104,.078],[w/2,alto-.104,.078],.029,.029,azul,M.rubber,5)
      if(s>0){
        m.box(-1.6,2.347,.13,.077,.736,.161,aluminio,M.metal)
        m.box(-1.6,2.646,.255,.377,.119,.488,0xffdf9a,M.lamp)
        city.fixture(p(x+1.6,-.485),y+2.647,.653)
      }
    })
    m.at(pose(s*ancho,0,1.27,s*Math.PI/2),()=>{
      const cota=s<0?h(-ancho,1.27):alto
      m.box(0,cota+1.195,.078,1.206,2.39,.152,azul,M.metal)
      for(const i of [0,1,2])paño(m,0,cota+.515+i*.557,.16,.982,.384,0x52888a,M.iroko)
      m.box(.416,cota+.91,.202,.125,.052,.113,aluminio,M.metal)
    })
  }
}

// El frente que se ve al salir de Ítaca tiene huecos estrechos,
// antepechos de obra y terrazas alternas sobre Mar de Alborán.
function alboran(site){
  const {m,h,at,rng,rect,patch,city,p,y}=site
  const anchoCasa=4.233
  for(const s of [-1,1]){
    const x=s*(ancho+anchoCasa/2),z=(s<0?.069:.16)+10.702
    const base=h(x,z)
    m.at(pose(x,0,z,0),()=>{
      paño(m,0,base+.231,.024,anchoCasa,.826,s>0?azul:rojo,M.porcelain,[0,0,3,.6])
      for(let j=0;j<(s>0?3:4);j++){
        const cota=j?medio*j:base
        const terraza=j===(s<0?2:1)
        if(terraza){
          ventana(m,0,cota+1.23,1.658,2.117,7,true)
          m.box(0,cota-.054,.513,anchoCasa,.183,1.122,cal)
          m.box(0,cota+.427,1.079,anchoCasa,.795,.147,cal)
          m.box(0,cota+.894,1.081,anchoCasa,.07,.111,azul,M.metal)
          for(const d of [-1,1]){
            m.box(1.996*d,cota+.399,.577,.194,.966,1.141,cal)
            m.box(1.942*d,cota+1.757,1.056,.073,1.919,.071,azul,M.metal)
          }
          m.box(0,cota+2.722,.611,anchoCasa,.177,1.212,cal)
          maceta(m,s*1.173,cota+.058,.496,.318)
          if(s>0)continue
          m.box(0,cota+2.279,1.102,3.951,.022,.023,azul,M.metal)
          for(let k=0;k<4;k++){
            const l=k*.889-1.742
            linen(m,[l,cota+2.294,1.105],[l+.772,cota+2.294,1.105],k%2?.918:1.203,
              [0x476c94,0xdead45,cal,0xc96b63][k])
          }
        }else for(const d of [-1,1])ventana(m,d*.893,cota+1.647,1.113,1.376,5+j+d,true,!j)
      }
    })
  }
  m.at(pose(0,0,profundo+.147,0),()=>{
    for(let j=0;j<3;j++){
      const cota=j*medio
      ventana(m,.992,cota+1.744,1.499,1.326,5+j,true,!j)
      if(j)ventana(m,-1.056,cota+1.682,.761,1.017,7+j,true)
      else paño(m,-1.056,1.086,.027,1.261,2.44,azul,M.iroko)
    }
    m.box(-1.053,2.449,.191,1.671,.149,.397,cal,M.marble)
    m.box(-1.052,2.621,.173,.285,.182,.269,0xffdb94,M.lamp)
  })
  city.fixture(p(-1.052,profundo+.669),y+2.601,.697)
  if(!city.survey)return
  patch(12.012,15.459,52.988,5.091,0xf5dfbe,M.tile,-.036)
  at(-4.121,11.632,0,()=>buganvilla(m,0,0,0,-1,rng))
  rect(-4.121,11.632,.322,.32,2.271)
  // Patios de las dos casas bajas junto al giro de la calle. Los
  // zócalos se escalonan para conservar la pendiente del paso de fuera.
  for(const [x,z,c] of [[22.705,11.452,azul],[30.071,11.313,rojo]]){
    at(x,z,0,()=>{
      m.box(0,.841,0,7.355,2.327,.219,cal)
      m.box(0,2.043,0,7.393,.088,.271,rojo,M.brick)
      paño(m,0,.222,.117,7.295,.703,c,M.porcelain,[0,0,4,.611])
      paño(m,-1.987,1.009,.148,1.347,2.362,c,M.shutter)
      m.box(-1.987,2.227,.146,1.682,.167,.43,cal)
      paño(m,1.397,1.444,.138,2.432,.753,c,M.rejilla,[0,0,13,5])
      m.box(1.397,1.023,.21,2.661,.109,.352,cal)
      for(const d of [-1,1])maceta(m,1.397+d*.714,1.103,.297,.183)
    })
    rect(x,z,7.355,.23,2.181)
  }
  naranjo(site,37.635,9.295,1.026)
}

// La ruta evita el tabique central aun al reanudarse en un rellano.
export function escaleraPuche(world,origen){
  const {p}=forecourt(world,origen,site=>{
    lados(site)
    escalera(site)
    alboran(site)
  },world.city.survey?43:17,297)
  return [p(-fila,-.53),p(-fila,arriba-.417),p(-fila,giro+1.38),p(fila,giro+1.38),p(fila,.802)]
}
