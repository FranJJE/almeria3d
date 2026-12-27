import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { forecourt } from './forecourt.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { portalSolis } from './portales-solis.js'
import { ventana } from './ventanas.js'

const cal=0xfff0da,aluminio=0xd4cfc5,forja=0x332f2f,mostaza=0xe7b56e

// Un paño central estrecho separa las dos galerías de persianas.
// Los cuatro niveles superiores siguen el mismo ritmo bajo la azotea.
function torre({m,i,w,y,top,cota,detalle}){
  const planta=top-27.741,alto=3.032
  paño(m,0,(y+top)/2,0,w,top-y,mostaza)
  m.box(0,top-.116,.104,w,.199,.276,0xd7ae76,M.marble)
  if(i===5)return
  paño(m,0,(y+planta)/2,.021,w,planta-y,0xb09279,M.ashlar,[0,0,w/4.235,1.103])
  m.box(0,planta-.113,.183,w,.216,.513,0x77543b,M.iroko)
  for(const [x,u,c] of [[-6.186,4.383,0x717271],[2.421,3.519,0x777e81],[6.71,2.964,0x645649]]){
    const base=cota(x),h=planta-base-.55
    paño(m,x,base+h/2,.067,u,h,c,M.shutter,[0,0,u,h])
    m.box(x,base+h,.066,u+.157,.119,.201,cal,M.marble)
  }
  const b=cota(-1.668)
  ventana(m,-1.668,(b+planta-.326)/2,.071,2.299,planta-.326-b,0x785a44,0x383c3e,detalle,2,true)
  numeroPlaza(m,-.231,b+2.274,'3')
  if(detalle)farolPared(m,-w/2+.299,planta-.276,.024)
  for(let j=0;j<9;j++){
    const v=planta+j*alto
    for(const s of [-1,1]){
      const x=5.487*s,a=6.362
      m.box(x,v+alto/2,.16,a,alto,.412,0xbf9662,M.plaster)
      paño(m,x,v+1.516,.394,a-.119,2.743,0x49525b,M.window)
      for(let k=0;k<4;k++){
        const u=x+(k-1.5)*1.527,d=(j*7+k*3+s+11)%12
        if(d>1){
          const h=d>6?2.287:d*.309
          paño(m,u,v+2.804-h/2,.421,1.508,h,aluminio,M.shutter,[0,0,1.508,h])
        }
        if(detalle)m.box(u-.768,v+1.513,.456,.067,2.748,.093,0x9b8063,M.metal)
      }
      paño(m,x,v+.552,.549,a-.085,.934,forja,M.rail,[0,0,a,.948])
      m.box(x,v+1.007,.542,a,.056,.073,forja,M.metal)
      m.box(x,v+.058,.284,a+.111,.148,.641,0xbb9367,M.marble)
      ventana(m,s*1.178,v+1.44,.051,1.098,1.464,cal,0x404141,detalle)
      if((j+2*s)%4!==2)paño(m,s*1.178,v+1.483,.153,1.046,1.349,aluminio,M.shutter)
    }
  }
}

// El número 5 figura ya como solar. Respetar el ensanche de la acera
// en el giro de Murillo y dejar su señal al exterior del cerramiento.
function tapia(world,b){
  const borde=[contorno(b)[5],[-221.83,249.36],[-212.116,244.08],[-206.35,231.85]]
  for(let i=0;i<3;i++){
    const {x,z,yaw,w}=frente(borde,i)
    forecourt(world,[x,z,yaw],({m,h,rect})=>{
      const a=-w/2,d=w/2,va=h(a,0)-.26,vb=h(d,0)-.26,t=2.457
      for(const s of [-1,1]){
        const v=s*.094
        m.quad([a,va,v],[d,vb,v],[d,t,v],[a,t,v],0xe9ddc9,M.plaster,[0,0,w/3.2,.912],[0,0,s])
      }
      for(const s of [-1,1])m.box(s*(w/2-.039),.861,0,.224,3.22,.224,0xd7c8ac,M.ashlar)
      m.box(0,t,0,w+.089,.136,.248,0xcebb9b,M.marble)
      rect(0,0,w,.191,t)
      if(i===0){
        const puerta=-1.342
        m.box(puerta,.953,.111,3.087,2.692,.094,0x3c5143,M.metal)
        for(let k=-8;k<=8;k++)paño(m,puerta+k*.177,.954,.171,.025,2.684,0x526554,M.metal)
        m.box(puerta,.931,.195,.061,2.677,.078,0x263e35,M.metal)
        numeroPlaza(m,puerta+1.833,2.127,'5')
        placaCalle(m,w/2-.817,2.131,'BENDICHO','PLAZA')
      }
      if(i===1)placaCalle(m,-w/2+.898,2.132,'MURILLO')
    },w/2+2,259)
  }
  for(const [x,z,r,h] of [[-215.927,240.427,2.075,4.586],[-219.312,242.68,1.456,3.94]]){
    const arbol=world.city.prop('tree',x,z,.483,.149,h)
    arbol.copa='redonda'
    arbol.anchoCopa=r
  }
}

export function torreBendicho(world,finca){
  const t=portalSolis(world.city,finca,{parcela:[-231.985,226.365,18],caras:[4,5],modelo:torre,
    altura:31.577,plantas:10,puerta:[4,18.73,-1.668,2.299,'3'],calle:'Plaza Bendicho'})
  if(t)tapia(world,finca(-231.985,226.365))
}
