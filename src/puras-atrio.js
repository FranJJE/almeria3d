import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { maceta } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { solado } from './plazas.js'
import { ribbon } from './suelo.js'

const hierro=0x323334,granito=0xa59385,arcilla=0xcd9762

function palmito(m){
  m.box(0,.179,0,1.294,.441,.831,arcilla,M.plaster)
  m.box(0,.423,0,1.363,.096,.897,0xd4a477,M.plaster)
  m.box(0,.489,0,1.224,.048,.783,0x645040,M.dirt)
  for(const [x,z,h] of [[-.244,-.038,.763],[.253,.009,.508]]){
    m.post(x,.45,z,h,.076,0x63442c,M.bark,7,.097)
    m.post(x,.418+h,z,.17,.126,0x89593b,M.bark,7,.074)
    for(let i=0;i<11;i++){
      const a=i*2.39,y=.51+h,k=.664-.033*i,b=.061+.031*i
      m.at(pose(x,y,z,a),()=>{
        m.tube([0,0,0],[0,b*.579,k*.527],.012,.013,0x4b6539,M.plain,4,false)
        for(let l=-3;l<=3;l++){
          const p=[.076*l,b+.113-.018*Math.abs(l),k]
          const col=tint(i%2?0x667941:0x70834a,.869+.055*l)
          m.tri([-.064,b*.59,k*.518],p,[.063,b*.585,k*.521],col,M.plain)
          m.tri([.063,b*.585,k*.521],p,[-.064,b*.59,k*.518],col,M.plain)
        }
      })
    }
  }
}

function panel(m){
  m.box(0,.117,0,.636,.058,.51,granito,M.metal)
  m.box(0,.731,0,.627,1.236,.051,0x484578,M.metal)
  m.box(0,.532,.04,.499,.069,.018,0xf3dc9b,M.metal)
  for(let i=0;i<3;i++)m.box(0,.221+i*.081,.04,.451,.026,.018,0xcebb9c,M.metal)
  letters(m,'LAS PURAS',[0,1.197,.043],[1,0],.552,.117)
  m.box(0,.837,.044,.531,.388,.031,0x917455,M.metal)
  m.box(0,.816,.063,.193,.342,.019,0x674831,M.metal)
}

function bolardo(site,u,v){
  const {m,prop,at}=site
  at(u,v,0,()=>{
    m.post(0,-.028,0,.789,.061,hierro,M.metal,9,.053)
    m.post(0,.077,0,.096,.089,hierro,M.metal,9)
    m.post(0,.667,0,.047,.061,0xffefd6,M.metal,9)
    m.post(0,.736,0,.054,.072,hierro,M.metal,9)
  })
  prop(u,v,.079,.81)
}

export function atrioPuras(world,entrada){
  const {p,yaw}=entrada,real=!!world.city.survey
  forecourt(world,[...p(0,0),yaw],site=>{
    const {at,m,rect,tree}=site
    const fondo=real?5.437:2.197
    const patio=real?[[-2.473,0],[4.176,0],[3.304,fondo],[-.478,fondo]]:
      [[-4.839,0],[4.726,0],[4.726,fondo],[-4.839,fondo]]
    solado(site,patio,0xcac0ad,M.tile,real?.025:.119,2.067)
    ribbon(site,patio,.172,granito,M.tile,real?.031:.124,true)
    const lado=real?-2.453:-2.67
    at(lado,.495,.061,()=>panel(m))
    rect(lado,.495,.657,.482,1.36)
    at(lado-.677,.339,0,()=>maceta(m,0,.079,0,.241,0x687339))
    rect(lado-.677,.339,.451,.389,.892)
    const u=real?2.492:3.665,v=real?4.391:1.027
    at(u,v,.075,()=>palmito(m))
    rect(u,v,1.296,.879,.512,.075)
    if(!real)return
    for(const [x,z] of [[-.471,3.966],[-1.821,9.163],[-6.371,4.521],[-6.76,8.489]])
      bolardo(site,x,z)
    const tronco=tree(-6.836,6.811,'tree',5.017,.329)
    if(tronco){
      at(-6.836,6.811,.114,()=>{
        m.box(0,.059,0,.722,.185,.722,0x633f25,M.iroko)
        m.box(0,.144,0,.586,.043,.586,0x47312a,M.dirt)
      })
    }
  },16,179)
}
