import { forecourt } from './forecourt.js'
import { along, distance, inside, pose } from './math.js'
import { M, tint } from './mesh.js'
import { paving } from './suelo.js'

const chapa=0x9ca7a9,alambre=0xa9acac,gris=0xb9ae9d

// Dos familias de alambres inclinados usan la misma trama recortada
// que las rejas de una ventana. Sólo hacen falta cuatro vértices por cara.
function paño(m,a,b){
  const d=Math.hypot(b[0]-a[0],b[2]-a[2]),n=[(a[2]-b[2])/d,0,(b[0]-a[0])/d]
  for(const s of [-1,1]){
    const vertice=([x,y,z],u,h)=>m.vertex([x+s*.004*n[0],y+h,z+s*.004*n[2]],n,
      alambre,M.rail,(u+s*h)*1.885,h,1)
    const i=vertice(a,0,.071)
    vertice(b,d,.071)
    vertice(b,d,1.996)
    vertice(a,0,1.996)
    m.index(i,i+1,i+2)
    m.index(i,i+2,i+3)
  }
}

function valla({m,on},p){
  let a=p.at(-1)
  for(const b of p){
    const tramos=Math.ceil(distance(a,b)/3.432)
    for(let i=0;i<tramos;i++){
      const c=on(...along(a,b,i/tramos)),f=on(...along(a,b,(i+1)/tramos))
      const [x,y,z]=c
      m.post(x,y-.176,z,2.284,.035,chapa,M.metal,6)
      const alto=(q,h)=>[q[0],q[1]+h,q[2]]
      for(const h of [.052,1.987])m.tube(alto(c,h),alto(f,h),.011,.011,chapa,M.metal,4,false)
      if(!i || i===tramos-1){
        const [u,v]=!i?[c,f]:[f,c]
        m.tube(alto(u,1.861),u.map((t,j)=>t+(v[j]-t)*.327),.028,.028,chapa,M.metal,5)
      }
      paño(m,c,f)
    }
    a=b
  }
}

// Quedan losas, cimentaciones y arranques de pared a distintas alturas.
// Conservar la pendiente del terreno incluido, sin levantar la futura plaza.
function restos(site,p){
  const {m,rng,on,h}=site
  const tramo=(a,b,alto,ancho,color)=>{
    const d=distance(a,b),n=Math.ceil(d/2.016),yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
    for(let i=0;i<n;i++){
      const v=alto*(.839+rng()*.261),t=d/n
      const u=along(a,b,(i+.5)/n)
      m.at(pose(...on(...u),yaw),()=>{
        m.box(0,(v-.578)/2,0,t+.021,v+.578,ancho,tint(color,.936+rng()*.124),M.stone)
        m.box(0,v,0,t+.022,.108,ancho+.037,gris,M.stone)
      })
    }
  }
  tramo([-17.87,39.14],[-9.031,38.316],1.36,.497,0xc0ad99)
  tramo([-18.26,32.88],[-9.392,32.22],.49,.348,0xa77256)
  for(const x of [-17.742,-13.962,-10.16])
    tramo([x,39.081],[x-.421,33.136],1.151,.327,0xded1bb)
  tramo([-19.534,15.763],[-10.925,18.781],.883,.386,0xa87156)
  tramo([-19.173,11.971],[-12.748,13.079],.26,.368,0xccbaa2)
  tramo([-16.485,-8.51],[-7.719,-1.504],1.241,.548,0xb8a38e)
  tramo([-12.554,-13.179],[-5.34,-7.12],.411,.375,0xc5ac91)
  tramo([-3.661,-24.339],[5.171,-16.11],.771,.45,0xcdaa86)
  tramo([6.186,-31.84],[11.216,-26.91],.357,.268,0xa27159)
  const colores=[0xc9ac8c,0x998276,0xdbcab5,0xa55d3b,0xcd9874,0xab9e91]
  for(let i=0;i<466;i++){
    const x=rng()*42-21,z=rng()*86-43
    if(!inside(x,z,p))continue
    const a=.104+rng()**4*.93,b=.121+a*rng(),v=.095+a*.315
    m.at(pose(x,h(x,z)-.079,z,rng()*Math.PI),()=>{
      m.box(0,0,0,a,v,b,colores[i%colores.length],i%4?M.rock:M.plaster)
    })
  }
}

export function* solarAlmanzor(world){
  const contorno=world.city.solarHercules
  if(!contorno)return
  const origen=[-425,-60,0],p=contorno.map(([x,z])=>[x-origen[0],z-origen[1]])
  forecourt(world,origen,s=>{
    // Losas y hormigón en el espacio entre las dos calles. El paño
    // se corta antes del bordillo de Almanzor y del cierre de obra.
    paving(s,[[-18.928,44.831],[-8.838,44.054],[-8.697,53.79],[-17.984,55.287]],
      0xc3b39f,M.paving,-.052,3.368,[],1.227)
    paving(s,p,0xbfaa92,M.dirt,-.017,4.23,[],1.614)
    valla(s,p)
  },57,249)
  yield
  forecourt(world,origen,s=>restos(s,p),57,265)
}
