import { M } from './mesh.js'
import { pose } from './math.js'
import { forecourt } from './forecourt.js'
import { chalk, glazing, institute, nameplate } from './academic.js'
import { panel } from './viviendas.js'
import { paving, surface } from './suelo.js'

const ladrillo=0xd4a379,crema=0xe7daba,vino=0x844743,acero=0x4f4441,vidrio=0x37484e
const visera=11.721

function hueco(m,x,y,i){
  const c=[0x554b44,0x3f5154,0x46525c][i%3]
  panel(m,x,y-.067,.039,1.552,2.214,0x916e56)
  panel(m,x,y,.068,1.451,2.081,c,M.window)
  const alto=[1.422,2.063,1.827,1.056,.631,2.066,1.882][i%7]
  panel(m,x,y+2.081-alto,.084,1.443,alto,0xe3ddd1,M.shutter,[0,0,.91,alto*.484])
  for(const s of [-1,1])panel(m,x+s*.724,y,.135,.051,2.089,crema,M.metal)
  for(let j=0;j<4;j++)m.box(x,y+.176+j*.23,.176,1.414,.082,.211,0xb7aa9b,M.metal)
  m.box(x,y-.054,.116,1.575,.107,.333,crema,M.marble)
}

function portada(m){
  // Los tres vanos del corredor y la puerta se recogen por detrás del
  // plano del ladrillo. Los retornos laterales dejan ver el espesor.
  for(const signo of [-1,1]){
    const x=signo*4.517
    m.box(x,3.966,.323,.622,8.107,.653,ladrillo,M.buffBrick)
    m.box(x,1.544,.264,.17,3.371,.574,crema)
  }
  for(const x of [-2.936,0,2.936]){
    panel(m,x,4.889,.077,2.434,2.592,0x413336)
    panel(m,x,5.057,.091,2.178,2.257,vidrio,M.window)
    for(const s of [-1,1]){
      m.box(x+s*1.34,6.196,.315,.493,2.848,.706,ladrillo,M.buffBrick)
      m.box(x+s*.952,6.224,.106,.075,2.621,.159,acero)
    }
    for(const y of [5.176,5.733])m.box(x,y,.328,2.266,.045,.047,acero,M.metal)
  }
  for(const [h,d] of [[4.109,1.418],[7.834,.518]])m.box(0,h,.308,9.505,d,.706,ladrillo,M.buffBrick)
  nameplate(m,'AULARIO III',0,4.171,.693,5.275,.676,0x563a31)
  m.at(pose(0,0,.154),()=>glazing(m,8.657,3.497,6,-.083,acero,vidrio,true))
  panel(m,0,2.888,.302,6.721,.401,vino)
  m.box(0,3.389,.744,8.786,.093,1.292,0x863b33,M.metal)
  for(const x of [-3.948,3.948]){
    m.post(x,-.073,.624,3.479,.064,acero,M.metal,7)
    m.box(x,1.676,.684,.693,1.159,.088,chalk,M.metal)
    for(let i=0;i<5;i++)panel(m,x,1.294+i*.096,.734,.422,.037,0x787777)
  }
}

function edificio(site,w,d){
  const {m,rect,tree,city,prop,patch}=site
  institute(site,0,0,w,d,2,{wall:ladrillo,mat:M.buffBrick,storey:3.734,sides:'',band:.574,roof:crema})
  const alto=visera-8.016
  m.box(0,8.016+alto/2,0,w-2.12,alto,d-2.121,vidrio,M.window)
  m.box(0,visera,0,w+3.156,.737,d+3.165,vino,M.metal)
  m.box(0,visera-.393,0,w+3.14,.097,d+3.147,acero)
  m.box(0,visera+.396,0,w+3.179,.092,d+3.198,0xae7267,M.metal)
  for(let k=0;k<4;k++){
    const an=k%2?d:w,f=k%2?w:d
    m.at(pose(0,0,0,k*Math.PI/2),()=>m.at(pose(0,0,f/2),()=>{
      const n=Math.floor((an-2.019)/1.871),paso=(an-2.019)/n
      for(let j=0;j<n;j++){
        const x=paso*((j+.5)-n/2)
        panel(m,x,8.12,-1.035,paso-.116,3.374,j%4?0xd9d3c7:0x9c9284,M.shutter)
        if(j%3===0)m.post(x,7.99,.436,3.384,.078,acero,M.metal,6)
        m.box(x,11.704,1.607,.034,.738,.036,0x6f3a38,M.metal)
      }
      m.box(0,9.263,-.966,an-2.064,.084,.144,acero,M.metal)
      const limite=k===0?5.193:1.012,lado=an/2-limite-.49,filas=Math.max(2,Math.floor(lado/2.721))
      for(const s of [-1,1])for(let i=0;i<filas;i++){
        const x=s*(limite+lado*(i+.5)/filas)
        hueco(m,x,.721,k*21+i*4+(s+1))
        hueco(m,x,4.807,k*11+i+7+(s+1))
      }
      if(!k)portada(m)
    }))
  }
  rect(0,d/2+.299,9.652,.636,8.12)
  site.soffit(0,d/2+.729,8.86,1.411,3.334)
  const inicio=d/2,fin=inicio+(city.survey?28.094:18.273)
  const suelo=[[-w/2,inicio],[w/2,inicio],[w/2,inicio+7.385],[8.143,inicio+7.385],
    [8.143,fin],[-9.123,fin],[-9.123,inicio+7.385],[-w/2,inicio+7.385]]
  paving(site,suelo,0xdac6a7,M.tile,.024,4.961)
  surface(site,suelo,.024)
  for(const s of [-1,1]){
    const largo=w/2-9.734,u=s*(9.734+largo/2)
    patch(u,inicio+3.801,largo,5.971,0x756348,M.dirt,.06)
    for(let j=0;j<4;j++)tree(u+(j-1.5)*largo*.229,inicio+3.537,'tree',4.964+(j%3)*.466)
    for(const [x,z,an,f] of [[u,inicio+6.712,largo,.811],[s*9.748,inicio+3.65,.879,6.429]]){
      m.box(x,.467,z,an,1.37,f,0x527038,M.grass)
      rect(x,z,an,f,1.038)
    }
    const v=inicio+5.885
    m.post(s*6.676,-.21,v,4.753,.078,acero,M.metal,8)
    m.post(s*6.676,4.523,v,.238,.243,0xffe6c6,M.lamp,8,.343)
    m.post(s*6.676,4.755,v,.092,.402,acero,M.metal,9)
    prop(s*6.676,v,.11,4.805)
  }
}

export function aularioIII(world,origen,w,d){
  forecourt(world,origen,site=>edificio(site,w,d),Math.hypot(w/2,d/2+28)+1,469)
}
