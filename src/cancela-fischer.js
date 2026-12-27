import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { diamondRail, panel } from './viviendas.js'

const ocre=0xdeb777,borde=0xf0d4a3,hierro=0x35312b,gris=0xa79d89

function machon({at,m,rect},x,z,entrada=false){
  const w=entrada?.58:.423,h=entrada?2.945:2.748
  at(x,z,0,()=>{
    m.box(0,.098,0,w+.047,1.278,w+.045,gris,M.ashlar)
    m.box(0,(h+.71)/2,0,w,h-.71,w,ocre)
    m.box(0,.735,0,w+.093,.099,w+.093,borde,M.marble)
    m.box(0,h-.193,0,w+.087,.116,w+.088,borde)
    m.box(0,h-.07,0,w+.16,.135,w+.169,ocre)
    m.box(0,h+.031,0,w+.201,.092,w+.208,borde,M.marble)
    if(!entrada)return
    // Señales circulares en las dos jambas de la entrada de vehículos.
    m.tube([0,2.067,.289],[0,2.067,.33],.217,.217,0xe6e1d3,M.metal,16)
    m.tube([0,2.067,.331],[0,2.067,.347],.191,.191,0xb5392d,M.paint,16)
    panel(m,0,2.031,.354,.269,.073,0xfef1de)
    panel(m,0,.977,.305,.357,.244,0x52483e,M.metal)
    for(let i=0;i<5;i++)panel(m,0,1.023+i*.031,.319,.226,.016,0xa09484,M.metal)
  })
  rect(x,z,w,w,h+.07)
}

function tapia(s,a,b){
  const {at,m,rect}=s,dx=b[0]-a[0],dz=b[1]-a[1]
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=Math.hypot(dx,dz)
  const yaw=Math.atan2(dz,dx)
  at(x,z,yaw,()=>{
    m.box(0,.039,0,w,1.431,.294,gris,M.ashlar)
    m.box(0,.922,0,w,.433,.266,ocre)
    for(const y of [.744,1.142])m.box(0,y,0,w,.097,.347,borde,M.marble)
    for(const y of [1.328,2.363])m.box(0,y,0,w,.054,.072,hierro,M.metal)
    const n=Math.floor(w/.131)
    for(let i=1;i<n;i++){
      const u=w*(i/n-.5)
      m.box(u,1.867,0,.032,1.454,.036,hierro,M.metal)
      m.post(u,2.534,0,.137,.049,hierro,M.metal,4,.001)
    }
  })
  rect(x,z,w,.299,2.626,yaw)
}

function hoja(s,x){
  const {at,m,rect}=s,yaw=Math.sign(x)*Math.PI/2
  at(x,0,yaw,()=>{
    const w=2.395,u=-Math.sign(x)*w/2
    m.at(pose(u,0,0,0),()=>{
      m.box(0,.44,0,w,.695,.064,hierro,M.metal)
      for(const q of [-1,1]){
        m.box(q*(w/2-.046),1.417,0,.097,2.631,.114,hierro,M.metal)
        m.box(q*.567,.432,0,1.041,.513,.097,0x49453d,M.metal)
      }
      for(const h of [.786,1.098,2.429,2.781])m.box(0,h,0,w,.073,.082,hierro,M.metal)
      for(let j=1;j<16;j++)m.box((j-8)*.149,1.824,0,.039,2.057,.042,hierro,M.metal)
      for(const h of [.834,2.484])diamondRail(m,0,h,.024,w-.107,.266,hierro)
    })
  })
  rect(x,-1.198,.099,2.396,2.813)
}

// El acceso de la finca se ve antes de la bifurcación que lleva a la
// Escuela de Idiomas. El portillo contiguo deja pasar a pie por la derecha.
export function cancelaFischer(world){
  forecourt(world,[-76.449,-1053.803,2.5748],s=>{
    const {at,m,tree,patch}=s
    for(const lado of [-1,1]){
      const x=lado*2.849
      machon(s,x,0,true)
      hoja(s,lado*2.527)
      let a=lado<0?[x,0]:[4.956,0]
      if(lado>0){
        machon(s,...a)
        patch(3.915,0,1.471,4.918,0xcac0ad,M.paving,-.041)
        at(4.956,0,0,()=>{
          panel(m,0,1.433,.236,.361,.278,0x314862,M.metal)
          letters(m,'125',[0,1.571,.248],[1,0],.257,.169)
        })
      }
      for(let i=1;i<=4;i++){
        const b=[a[0]+lado*4.328,a[1]+(lado<0?-.935:0)]
        tapia(s,a,b)
        machon(s,...b)
        a=b
      }
    }
    for(const [x,z,r] of [[-8.456,-4.581,8.885],[-13.175,-8.053,9.361],[-4.984,-8.841,7.823],[11.643,-4.11,7.256]])
      tree(x,z,'tree',r)
  },26,214)
}
