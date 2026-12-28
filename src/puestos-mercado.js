import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose, random } from './math.js'
import { M, tint } from './mesh.js'

const acero=0xb3b6b5,aluminio=0xdddedc,negro=0x282728,papel=0xfaf9ee
const frutas=[0xd94a25,0xfbc323,0xf58412,0x83a739,0x7d464d,0xcd2e23]
const campo=[0x92ad47,0x367439,0xdf3423,0xe7be31,0x5d9733,0x693449]
const pan=[0xecad58,0xcf883c,0x9d5429,0xc3763f,0xe3aa6c,0xeabb76]
const encurtidos=[0x738a39,0xb3a63b,0x899336,0x596227,0x74393a,0xac8245]

// El panel de metacrilato cuelga de la ménsula junto a la isla. El
// identificador se lee por las dos caras y queda por encima de la vista.
export function cartelPuesto(m,x,z,n,tipo,nombre){
  m.box(x-.817,2.067,z,.071,4.134,.089,acero,M.metal)
  m.box(x,4.115,z,1.719,.105,.094,acero,M.metal)
  m.box(x+.039,3.187,z,1.555,1.744,.029,papel,M.plaster)
  for(const s of [-1,1]){
    const t=(texto,u,y,w,h,color=negro)=>letters(m,texto,[x+s*u,y,z+s*.023],[s,0],w,h,color)
    t(String(n),.388,3.784,.718,.669)
    t(tipo,.031,3.259,1.37,.235)
    if(nombre)t(nombre,.066,2.968,1.382,.216,0x5e5552)
    m.box(x-s*.508,2.582,z+.019*s,.107,.176,.007,0x485f50,M.plaster)
    m.box(x-s*.508,2.689,z+.019*s,.165,.04,.007,0xb99c55,M.plaster)
    t('ALMERÍA',-.064,2.583,.623,.108,0x6a6b63)
  }
}

export function jamones(m,n,x,y,z){
  m.box(x+(n-1)*.177,y,z,n*.366,.062,.054,negro,M.metal)
  for(let i=0;i<n;i++){
    const u=x+i*.354,h=y-.658-.061*Math.sin(i*9.258)
    const c=i%3?0xb4703b:0x9b562e
    m.tube([u,y,z],[u,h+.286,z],.021,.021,negro,M.metal,4,false)
    m.tube([u-.048,h+.379,z],[u,h,z],.051,.131,c,M.plaster,6,false)
    m.ellipsoid(u,h-.093,z,.148,.258,.107,tint(c,1.151),M.plaster,6,4)
    m.tube([u-.036,h+.334,z],[u-.028,h+.207,z],.082,.103,i%2?negro:0x873235,M.cloth,6,false)
    paño(m,u,h+.004,z+.12,.105,.118,0xf2eee2)
  }
}

function balanza(m){
  m.box(0,1.038,0,.725,.154,.521,aluminio,M.metal)
  m.box(0,1.178,.037,.587,.053,.452,acero,M.chrome)
  m.post(-.281,1.1,-.162,.579,.035,negro,M.metal,6)
  m.box(-.123,1.618,-.157,.488,.218,.135,negro,M.metal)
  paño(m,-.126,1.623,-.081,.407,.128,0x3c5852)
  letters(m,'1.250',[-.118,1.62,-.064],[1,0],.367,.138,0xbae6b6)
  for(let i=0;i<5;i++)paño(m,(i-2)*.103,1.044,.269,.079,.062,i<3?negro:0x9b4431)
}

function precio(m,x,y,z,texto){
  m.box(x,y-.127,z,.032,.321,.031,negro,M.metal)
  m.box(x,y,z,.35,.226,.025,negro,M.plaster)
  letters(m,texto,[x,y+.01,z+.022],[1,0],.303,.175,papel)
}

function cajon(m,x,k,colores,rng){
  const c=colores[k%6],panes=colores===pan,olivas=colores===encurtidos
  m.box(x,1.064,1.174,.988,.162,.883,olivas?acero:0x51412e,M.metal)
  for(const s of [-1,1])m.box(x,1.167,1.187+s*.413,.991,.107,.042,olivas?aluminio:0xb8844b,M.iroko)
  const filas=olivas?1:panes?2:3,columnas=panes?5:4
  if(olivas){
    for(let i=0;i<2;i++){
      const u=x+(i-.5)*.484
      m.post(u,1.127,1.257,.188,.207,aluminio,M.metal,9,.227)
      m.post(u,1.298,1.257,.032,.202,colores[(k+i)%6],M.plaster,9)
      m.tube([u,1.285,1.223],[u+.09,1.521,1.135],.024,.012,acero,M.metal,4)
    }
  }
  for(let j=0;j<filas;j++){
    for(let i=0;i<columnas;i++){
      const u=x+((i+.5)/columnas-.5)*.936+(rng()-.5)*.048
      const v=1.45-j*.249+(rng()-.5)*.052
      const t=olivas?.067:.093+(rng()-.4)*.038,y=olivas?1.325:1.209+j*.064+rng()*.024
      const largo=panes?2.283:colores===campo && k%2?1.658:1.124
      m.ellipsoid(u,y,olivas?1.261:v,t,panes?t*.71:t*1.13,largo*t,tint(c,.882+rng()*.218),M.plaster,5,3)
      if(!olivas && !panes && j===1 && i%2===0)
        m.ellipsoid(u+.067,y+.135,v-.069,t,t*.988,t,tint(c,1.047),M.plaster,5,3)
    }
  }
  precio(m,x+.047,1.528,1.486,(1+k%4)+','+(k%2?'95':'50'))
}

export function islaMercado(m,n,rng){
  const olivas=n===35,panes=n===30,verde=n%3===0 || n===27
  const frutasVerduras=verde?'HORTALIZAS':'FRUTERÍA'
  const titulo=olivas?'ENCURTIDOS':panes?'PANADERÍA':n===26?'FRUTERÍA · VERDULERÍA':frutasVerduras
  const nombre=olivas?'JOSÉ RUMÍ':n===26?'PACO ANDÚJAR':''
  const productos=olivas?encurtidos:panes?pan:verde?campo:frutas
  // El vendedor ocupa el espacio libre entre las dos bancadas.
  for(const s of [-1,1]){
    const z=s===1?1.149:-1.291,d=s===1?.88:.592
    m.box(0,.462,z,5.494,.868,d,acero,M.metal,false)
    m.box(0,.07,z,5.466,.103,d+.037,0x585956,M.metal,false)
    m.box(0,.917,z,5.595,.117,d+.122,aluminio,M.metal)
    for(let j=-2;j<=2;j++){
      const x=j*1.076
      if(s>0)paño(m,x,.487,1.595,1.054,.653,0xc5c6c5,M.metal)
      else m.box(x,.737,-1.596,.327,.055,.046,0x727476,M.metal)
    }
    m.box(s*2.568,.477,-.107,.354,.874,1.728,acero,M.metal,false)
    m.box(s*2.571,.92,-.107,.382,.076,1.766,aluminio,M.metal)
  }
  for(let i=0;i<4;i++)cajon(m,(i-1.855)*1.063,n+i,productos,rng)
  m.at(pose(2.226,0,1.218),()=>balanza(m))
  for(let i=0;i<7;i++){
    const x=(i-3)*.743,k=(i+n)%6
    m.box(x,1.041,-1.286,.713,.162,.52,i%2?0xa57447:0x755f43,M.iroko)
    for(let j=-1;j<2;j++)m.ellipsoid(x+j*.219,1.137+rng()*.052,-1.279,.133,.137,.166,productos[k],M.plaster,5,3)
  }
  cartelPuesto(m,-1.516,1.348,n,titulo,nombre)
}

export function islasMercado(m,gap=5.04,fila=[-2.5,-1.5,-.5,.5,1.5,2.5].map(i=>i*6.13)){
  const rng=random(33)
  for(const s of [-1,1])for(const [i,z] of fila.entries()){
    const n=24+2*i+(s>0?1:0)
    m.at(pose(s*gap,0,z,s*Math.PI/2),()=>islaMercado(m,n,rng))
  }
}
