import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { agave } from './nature.js'
import { paving, ribbon, surface } from './suelo.js'

const cal=0xe9e0ca,gris=0x9c9387,hierro=0x656765

function banco({tree,city},x,z,giro){
  const b=tree(x,z,'bench',.518,giro)
  if(!b)return
  b.finish={family:'prefabricado',paint:0xc9bbab}
  b.y=city.land.base(b.x,b.z)+.039
  city.solid(b.x,b.z,1.972,.578,b.yaw,.463)
}

// Desde el Parque se ven la franja de hierba y los bancos escalonados.
// La acera de poniente deja paso continuo hacia el paso de la Vía Parque.
function borde(site){
  const {m,h,tree,rng,patch,at,rect}=site
  const zona=[[-18.098,-21.673],[-23.279,-20.004],[-30.621,-14.162],[-33.459,23.377],
    [-31.622,27.331],[-26.086,30.119],[-17.919,30.718],[-17.828,26.689],[-18.798,-17.817]]
  paving(site,zona,0xe5c7b1,M.paving,.029,5.267)
  surface(site,zona,.029)
  const verde=[[-30.757,-13.528],[-24.438,-10.492],[-24.496,26.892],[-30.731,25.351],[-32.788,22.932]]
  paving(site,verde,0x718649,M.grass,.061,4.217)
  ribbon(site,verde,.186,cal,M.marble,.044,true,.063)
  for(const z of [-8.648,4.693,14.578,23.638]){
    const palma=tree(-29.43,z,'palm',8.628+rng()*2.214)
    if(palma)palma.alcorque=true
  }
  for(const z of [-7.615,5.526,19.843])for(let i=-1;i<=1;i++){
    const u=-26.991+i*.681,v=z+rng()*1.14
    agave(m,u,h(u,v)+.094,v,1.137+rng()*.242,rng,true)
  }
  at(-27.099,-.917,-Math.PI*.5,()=>{
    m.box(0,.691,0,8.118,1.429,.46,cal,M.marble)
    m.box(0,1.443,0,8.219,.107,.562,0xf4eee2,M.marble)
    for(const s of [-1,1])m.box(s*3.771,.241,0,.423,.542,.883,gris,M.marble)
  })
  rect(-27.099,-.917,.55,8.173,1.557)
  for(const z of [11.497,16.513,21.529])banco(site,-23.567,z,Math.PI/2)
  for(const s of [-1,1]){
    patch(s*16.176,-18.751,3.319,5.143,0x7d8c51,M.grass,.074)
    agave(m,16.307*s,h(16.307*s,-18.481)+.103,-18.481,.968,rng,true)
    for(let i=0;i<3;i++)
      patch(s*(13.754+.39*i),-12.914,.091,4.933,gris,M.marble,.075)
  }
}

function baranda({m,rect,h}){
  // La rambla continúa bajo el vial. El pretil cierra el borde del
  // tablero y separa el último rellano de la calzada elevada.
  const v=30.112
  for(let i=-10;i<=10;i++){
    const x=i*1.387,y=h(x,v)
    m.post(x,y-.149,v,1.257,.036,hierro,M.metal,6)
    if(i===-10)continue
    const u=x-1.387,b=h(u,v)
    m.quad([u,b-.866,v],[x,y-.866,v],[x,y+.074,v],[u,b+.074,v],gris,M.marble)
    for(const d of [.144,.521,.981,1.071])
      m.tube([u,b+d,v],[x,y+d,v],.026,.026,hierro,M.metal,5,false)
  }
  rect(0,v,27.798,.143,1.146)
}

export function aceraPueblos(world,eje){
  forecourt(world,eje,site=>{
    borde(site)
    baranda(site)
  },51,326)
}
