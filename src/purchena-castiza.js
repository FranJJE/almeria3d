import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { bounds, offset, pose } from './math.js'
import { M } from './mesh.js'
import { surface } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'

const bronce=0x5b3931,cobre=0xb77848,laton=0xffdb94,caliza=0xe0cdb3

function barra(m,t,w,detalle){
  // Los perfiles y la barra sobresalen del acero corten sin cubrir la
  // cartela de los Refugios en la cara de la calle estrecha.
  const a=w-.528,nivel=3.093
  for(const s of [-1,1])m.box(s*(w-.264)/2,1.851,-.237,.264,4.658,.476,caliza,M.marble)
  m.box(0,.353,-.254,a,1.428,.507,bronce,M.metal)
  m.box(0,1.077,-.186,w-.412,.103,.569,bronce,M.marble)
  m.box(0,nivel+.55,-.254,w,1.105,.517,caliza,M.marble)
  paño(m,0,2.088,-.411,a,2.045,0x966746,M.grocers,[.163,.006,.858,.235])
  m.box(0,nivel+.489,.042,w-.441,.528,.126,bronce,M.metal)
  letters(m,t.title,[0,nivel+.496,.126],[1,0],4.026,.564,0xf5c587,null,M.backlit)
  m.box(0,nivel-.081,.271,w-.387,.075,.59,bronce,M.metal)
  for(let k=-2;k<=2;k++){
    const x=k*1.117
    m.post(x,2.788,-.106,.266,.017,cobre,M.metal,5)
    m.ellipsoid(x,2.658,-.106,.138,.136,.138,laton,M.lamp,8,4)
  }
  if(!detalle)return
  for(let i=0;i<2;i++){
    const y=1.514+.488*i
    m.box(0,y,-.294,a-.075,.037,.204,cobre,M.metal)
    for(let k=-11;k<=11;k++){
      const x=k*.235,v=(k+i*5+12)%4
      const c=[0x524234,0x825049,0x406149,0x655646][v]
      paño(m,x,y+.136,-.256,.112,.257,c,M.metal)
      paño(m,x,y+.296,-.274,.052,.11,c,M.metal)
      paño(m,x,y+.13,-.242,.109,.089,laton)
    }
  }
  for(const s of [-1,1]){
    const x=s*2.452
    m.box(x,1.26,-.182,.667,.262,.312,0x484441,M.metal)
    paño(m,x,1.252,-.015,.419,.146,0x8db6bc,M.glass)
  }
}

function veladores(site){
  const {m,patch,at,prop}=site
  // Eje del GPS entre v=3.3 y 4.3. Las sillas se abordan desde esa
  // franja y los pies de las sombrillas quedan al otro lado de la mesa.
  patch(6.02,6.195,7.528,3.669,0xd4c4ae,M.paving,.032,2.716)
  surface(site,[[2.256,4.361],[9.784,4.361],[9.784,8.029],[2.256,8.029]],.032)
  for(let k=0;k<3;k++){
    const u=3.609+2.404*k,v=6.01
    mesaCalle(site,u,v,Math.PI/2,k===1?0:1,null,0xc3a17b,.067)
    const z=7.065,c=k===1?0xf9ede0:0x413b39
    prop(u,z,.068,2.836)
    at(u,z,0,()=>{
      m.post(0,-.045,0,2.931,.047,bronce,M.metal,6)
      const pico=[0,2.876,0]
      const puntos=[[-1.171,2.531,.853],[1.171,2.531,.853],[1.171,2.531,-2.486],[-1.171,2.531,-2.486]]
      for(let j=0;j<4;j++){
        const a=puntos[j],b=puntos[(j+1)%4]
        m.tri(a,b,pico,c,M.cloth)
        m.tube([0,2.799,0],a,.017,.017,bronce,M.metal,4,false)
        m.quad([a[0],2.452,a[2]],[b[0],2.452,b[2]],b,a,c,M.cloth)
      }
    })
  }
}

// La antigua barra de Oasis está adosada al testero de poniente del
// pabellón. El primer tramo del muro corresponde a los aparcabicis.
export function castiza(world,museo,t){
  const {city}=world
  const q=contorno(museo),{yaw,w}=frente(q,2),p=(u,v)=>offset(q[2],u,v,yaw)
  const l=2.814,r=w-.136,fondo=.514
  const points=[p(l,fondo),p(r,fondo),p(r,0),p(l,0)]
  city.addBuilding({points,type:'commercial',height:4.22,levels:1},bounds(points))
  const b=city.buildings.at(-1)
  Object.assign(colocar(t,b,0,.027,r-l-.027),{street:'Plaza Manuel Pérez García',number:'10',
    arrival:{access:p(7.783,3.468),face:t.face,pitch:-.116,carAccess:[-74.01,-175.41]},aliases:'Terraza Taberna Oasis'})
  b.facades=new Map([[0,[t]]])
  b.modelo=(m,b,city,detalle)=>{
    m.at(pose(t.wall[0],city.land.base(...t.wall),t.wall[1],yaw),()=>barra(m,t,r-l,detalle))
    return true
  }
  city.fixture(p(6.171,.986),city.land.base(...t.wall)+2.607,.652)
  forecourt(world,[...q[2],yaw],veladores,14,146)
}
