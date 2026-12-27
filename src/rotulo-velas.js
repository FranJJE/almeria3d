import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { vistaBarrio } from './vistas-barrio.js'

const rojo=0xd51d32,blanco=0xfff9ea

// Aros recortados en caliza, con canto por dentro y por fuera. Los huecos
// dejan ver la plaza al acercarse a las letras desde cualquiera de los lados.
function aro(m,x,y,r,c,a=0,b=TAU){
  const n=Math.ceil((b-a)*4)
  const punto=(i,t,z)=>{
    const u=a+(b-a)*i/n
    return [x+t*Math.cos(u),y+t*Math.sin(u),z]
  }
  for(let i=0;i<n;i++){
    const cara=(j,z)=>[punto(j,r,z),punto(j,r-.249,z)]
    const [l,h]=cara(i,.152),[p,q]=cara(i+1,.152)
    const [u,v]=cara(i,-.152),[s,t]=cara(i+1,-.152)
    m.quad(l,p,q,h,c,M.marble)
    m.quad(s,u,v,t,c,M.marble)
    m.quad(u,s,p,l,c,M.marble)
    m.quad(t,v,h,q,c,M.marble)
    if(b-a===TAU)continue
    if(i===0)m.quad(u,l,h,v,c,M.marble)
    if(i===n-1)m.quad(s,t,q,p,c,M.marble)
  }
}

function tomate(m){
  m.ellipsoid(0,.622,0,.672,.646,.611,0xe7192c,M.metal,24,13)
  m.post(0,1.219,0,.224,.059,0x44692b,M.metal,8,.028)
  for(let i=0;i<7;i++)m.at(pose(0,1.303,0,i*TAU/7),()=>{
    const p=[0,-.116,.361+i%2*.049],a=[0,.011,0],b=[0,-.034,.149]
    for(const s of [-1,1]){
      const l=[s*.081,-.034,.137]
      m.tri(a,b,l,0x739336,M.metal,[s*.3,.94,0])
      m.tri(l,b,p,0x52822b,M.metal,[s*.3,.92,.19])
    }
  })
}

function letras(m){
  const barra=(x,h,c,y=0,w=.249)=>m.box(x,y+h/2,0,w,h,.297,c,M.marble)
  barra(-5.344,1.76,rojo)
  for(const y of [.128,1.645])m.box(-5.344,y,0,.582,.243,.303,rojo,M.marble)
  m.at(pose(-4.031,0,0),()=>tomate(m))
  for(const [x,c] of [[-2.548,rojo],[4.914,blanco]]){
    aro(m,x,.637,.651,c)
    barra(x+.527,.639,c)
  }
  barra(-1.502,1.794,rojo)
  // Los dos arcos de la m comparten el pie central.
  for(const x of [-.586,.473])aro(m,x,.633,.652,rojo,0,Math.PI)
  for(const x of [-1.113,-.057,1.001])barra(x,.636,rojo)
  aro(m,1.959,.634,.65,blanco,-.052,TAU-.714)
  m.box(1.971,.698,0,1.251,.192,.301,blanco,M.marble)
  barra(2.94,.643,blanco)
  aro(m,3.456,.642,.641,blanco,Math.PI/2,Math.PI)
  barra(3.77,1.276,blanco)
  m.at(pose(3.89,1.622,0,0,0,-.738),()=>m.box(0,0,0,.235,.548,.296,blanco,M.marble))
}

function peana({rect,city,p,m,h}){
  const alto=Math.max(h(-5.745,0),h(5.745,0),0)+.183
  m.box(0,alto-.254,0,11.632,.452,.743,0x31343a,M.metal)
  m.box(0,alto-.03,0,11.666,.06,.794,0x46484a,M.metal)
  m.at(pose(0,alto,0,Math.PI),()=>letras(m))
  rect(0,0,11.621,.772,alto+1.703)
  for(const u of [-4.749,0,4.749]){
    m.box(u,alto-.074,-.39,.51,.044,.023,0xffdfae,M.lamp)
    city.fixture(p(u,-.495),city.land.base(...p(u,0))+.274,.128)
  }
}

export function rotuloVelas(world,centro){
  const {p,city}=forecourt(world,centro,peana,7,231)
  vistaBarrio(city,'Oliveros',{key:'TomateVelas',description:'I love Almería · Tomate de las Velas',
    aliases:['Tomate de Almería','I tomate Almería','Letras de las Velas'],
    access:p(2.468,-9.298),face:p(.168,-.021),pitch:.051,hour:13.928})
}
