import { forecourt } from './forecourt.js'
import { ejeHoya, enHoya, gradasHoya, mediaEscalera, paratas } from './hoya-plan.js'
import { mata } from './levante-jardin.js'
import { esparto } from './levante-cite.js'
import { TAU, random, seedAt } from './math.js'
import { M, tint } from './mesh.js'
import { agave } from './nature.js'
import { plazoleta, sendasHoya } from './paseo-hoya.js'
import { paving, ribbon } from './suelo.js'

const travertino=0xe6c398,albero=0xf5dfbd,grava=0xf2daac,roca=0xd7b28b
// Los macizos rodean una explanada circular. Los del extremo del dique
// son pequeños, salvo el óvalo junto al camino de las Gacelas.
const roales=[
  [14.2,-46.5,2.1,2.77],[30.15,-41.43,8.17,8.931],[43.245,-44.71,2.68,3.911],
  [52.887,-43.177,8.311,6.45],[41.714,-34.617,3.157,3.319],[29.824,-28.894,5.772,1.764],
  [45.717,-27.831,3.976,3.337],[57.303,-34.82,3.76,3.741],[67.439,-22.927,3.796,3.43],
  [59.017,-21.736,2.316,4.111],[70.169,-15.884,5.749,1.987],[79.697,-20.127,4.434,3.846],
  [83.639,-13.091,5.869,1.819],[91.684,-23.754,4.927,2.628],[94.058,-15.427,4.115,3.143],
  [98.644,-29.703,5.854,4.275],[98.949,-46.735,4.229,3.141],[103.091,-17.214,2.896,5.684],
  [108.039,-32.157,2.283,2.826],[108.879,-46.379,3.386,3.6],[111.444,-22.278,3.041,4.932],
  [116.711,-15.782,2.854,6.118],[118.726,-30.447,3.241,2.327],[120.384,-45.274,5.691,4.622],
  [126.836,-29.167,2.998,4.619],[125.673,-15.583,3.885,4.851],[130.231,-44.434,2.359,1.873],
  [133.806,-27.716,2.573,6.118],[137.346,-16.741,4.615,3.276],[140.881,-33.114,3.953,2.972],
  [144.766,-25.056,4.693,2.786],[152.539,-30.733,3.1,3.034],[152.657,-14.761,11.548,8.841],
  [160.41,-25.628,2.935,2.257],[161.936,-45.627,3.456,6.13],[149.123,-44.045,2.672,1.376],
  [140.944,-44.238,1.93,2.115],[169.547,-39.856,2.497,4.201],[54.37,-9.41,12.422,5.798],
  [32.581,-10.433,5.726,4.457],[10.682,-17.416,3.827,10.842],[102.728,-6.871,6.12,3.156]
]

// Las depresiones de drenaje se reconocen por sus perímetros irregulares.
// La grava, las plantas y sus bordes se amoldan al terreno sin escalón.
export function roal(s,u,v,a,b,tono,parque=false){
  const {h,m,rng}=s
  const punto=(t,r)=>{
    const d=r*(1+.119*Math.sin(3*t+tono)+.053*Math.cos(4*t))
    return [u+a*d*Math.cos(t),v+b*d*Math.sin(t)]
  }
  const contorno=Array.from({length:22},(_,i)=>punto(TAU*i/22,1))
  const fondo=parque?(tono%2?0xa7906d:0xc2a674):tono%2?0xc6a571:0xe6c78c
  paving(s,contorno,fondo,M.dirt,parque?.025:-.023,4.855,[],1.818)
  ribbon(s,contorno,.109,0xd5b28a,M.ashlar,parque?.021:-.029,true,.081)
  const n=parque?Math.min(89,Math.ceil(1.11*a*b)+4):Math.round(1.871*a*b)
  for(let i=0;i<n;i++){
    const [x,z]=punto(2.4*i,.854*Math.sqrt((i+.31)/n))
    const y=h(x,z)+.043,t=.49+rng()*.429
    if(i%11===1)agave(m,x,y,z,.626+rng()*.616,rng,false)
    else if(i%13===0)mata(m,x,y,z,t*.832,tono%2?0xb5a6ed:0xedb34f,rng)
    else if(i%5===0)esparto(m,x,y,z,.54+rng()*.612,rng)
    else m.ellipsoid(x,y,z,t,t*.654,t*.848,
      i%3?tint(0x69783c,.717+rng()*.427):tint(roca,.912+rng()*.139),M.plaster,5,3)
  }
}

function plazoletaCentral(s){
  const n=64,anillo=r=>Array.from({length:n},(_,i)=>[Math.cos(TAU*i/n)*r,Math.sin(TAU*i/n)*r])
  paving(s,anillo(12.866),0xf0cd91,M.dirt,.012,3.426,[],1.624)
  ribbon(s,anillo(12.962),.416,travertino,M.ashlar,.014,true)
  ribbon(s,anillo(13.266),.169,0xffecc8,M.marble,.016,true)
}

function dibujo(sitio,puntos,w){
  const {h,m}=sitio
  // La lámina de grava acompaña las rampas. En las escaleras queda
  // por debajo de las huellas, incluso entre dos muestras de la cinta.
  const traza={m,on:(u,v,t)=>{
    const gradas=paratas.some(([z],i)=>Math.abs(v-z)<mediaEscalera+1.647 && Math.abs(u-gradasHoya(i))<1.891)
    return [u,h(u,v)+t-(gradas?.31:0),v]
  }}
  ribbon(traza,puntos,w+.294,travertino,M.ashlar,-.031)
  ribbon(traza,puntos,w,albero,M.dirt,-.013)
}

export function* roalesHoya(world){
  const a=ejeHoya[2]
  forecourt(world,[...enHoya(...plazoleta),a],plazoletaCentral,17,359)
  yield
  const suelo=[[7.879,-1.31],[8.143,-49.23],[15.841,-52.717],[94.173,-52.224],[138.155,-51.896],
    [169.22,-49.946],[176.92,-32.991],[174.17,-2.671],[128.147,-.725],[47.271,-3.873]]
  forecourt(world,ejeHoya,s=>paving(s,suelo,grava,M.dirt,-.061,4.471,[],2.676),199,487)
  yield
  // Dividir los jardines por zonas permite omitir las matas del otro
  // extremo del parque y reduce la espera al recuperar una partida.
  for(let i=0;i<roales.length;i+=3){
    const grupo=roales.slice(i,i+3)
    const [x,z]=grupo[0],radio=Math.max(...grupo.map(([u,v,w,d])=>Math.hypot(u-x,v-z)+Math.max(w,d)*1.241))+2.6
    forecourt(world,[...enHoya(x,z),a],s=>{
      for(const [u,v,w,d] of grupo){
        roal({...s,rng:random(seedAt(u,v))},u-x,v-z,w,d,Math.round(u+v),true)
      }
    },radio,264)
    if(i%6===3)yield
  }
  for(const [i,[puntos,w]] of sendasHoya.entries()){
    forecourt(world,ejeHoya,s=>dibujo(s,puntos,w),204,421)
    if(i%3===2)yield
  }
}
