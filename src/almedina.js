import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { volumen, paño, arco, reja, cuarterones } from './levante-arquitectura.js'
import { cruz, oculo, tejado } from './portadas.js'

const cal=0xfaf0d9,oro=0xe0b475,albero=0xe2bc92,cantera=0xd4a37e

function ermita(m,w,detalle){
  paño(m,0,2.055,.046,2.2,4.27,0x43332a)
  oculo(m,0,4.179,.042,1.083,oro,cal,detalle,true)
  cuarterones(m,0,-.156,.105,2.123,3.075,0x533421,detalle)
  oculo(m,0,2.912,.105,1.057,cal,0x362a21,detalle,true)
  if(detalle){
    for(let i=-5;i<=5;i++){
      const u=i*.194,h=2.908+Math.sqrt(1.07-u*u)
      m.box(u,h/2,.25,.033,h,.053,0x302d28,M.metal)
    }
    m.box(0,1.53,.252,2.126,.067,.058,0x302d28,M.metal)
  }
  for(const s of [-1,1]){
    m.box(s*1.178,2.005,.117,.273,4.34,.213,oro,M.ashlar)
    const x=s*w*.35
    paño(m,x,2.145,.059,1.18,1.92,albero,M.ashlar)
    paño(m,x,2.145,.078,.933,1.666,s>0?0xede2c9:0x684d36,M.plaster)
    if(detalle && s<0)reja(m,x,2.145,.119,.933,1.666)
    if(detalle && s>0)for(let i=0;i<6;i++)paño(m,x,2.403-i*.102,.083,.696,.026,cantera)
  }
  m.box(0,4.422,.043,2.164,.721,.067,cal,M.plaster)
  letters(m,'ERMITA',[0,4.578,.099],[1,0],1.036,.297,0x3e5164)
  letters(m,'SAN ANTÓN',[0,4.241,.099],[1,0],1.661,.294,0x3e5164)
  if(detalle)arco(m,0,4.178,.161,1.324,.071,0xf3daaa)
  for(let i=-1;i<=1;i++)m.box(0,5.664+i*.141,.11,w,.141,.32-.071*i,cal,M.lime)
  cruz(m,0,5.829,.022,1.126)
}

export function sanAnton(m,b,city,detalle,puerta){
  return volumen(m,b,city,cal,({i,w,wall,base,low})=>{
    wall(-w/2,w/2,low,b.height,cal,M.lime)
    m.box(0,b.height-.041,.051,w,.183,.339,tint(cal,.91),M.lime)
    paño(m,0,low+.39,.013,w,.785,albero,M.ashlar)
    if(i===puerta){
      m.at(pose(0,base,0),()=>ermita(m,w,detalle))
      m.box(0,b.height+1.664,-3.595,5.36,3.389,4.448,albero,M.lime)
      tejado(m,0,b.height+3.379,-3.595,5.557,4.672,1.226,detalle)
      for(const x of [-1.216,1.216])paño(m,x,b.height+1.676,-1.361,.86,1.187,0x4c3a2a)
      return
    }
    const n=Math.floor(w/4.61)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      paño(m,x,base+2.436,.032,1.623,1.833,albero,M.ashlar)
      paño(m,x,base+2.436,.043,1.226,1.453,0x635444,M.window)
      if(detalle)reja(m,x,base+2.436,.083,1.226,1.453)
    }
  },b.height,0xb87553)
}
