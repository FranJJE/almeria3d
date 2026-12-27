import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { vitrina } from './purchena-vanos.js'

const hierro=0x2d2726,crema=0xf5ebd7,teca=0x733e29,bronce=0xbb975e
const tela=0xe6ddc9,luz=0xffd697,azul=0x168f8e

// En la antigua Bodeguilla, la reja del hueco contiguo al portal
// del 8 se pliega sobre la fachada. Se mantiene el dintel original.
export function esquinita(m,t,w,h,detalle){
  const alto=h-.529
  paño(m,0,alto*.5,.054,w,alto,teca,M.iroko)
  paño(m,0,alto*.493,.061,w-.116,alto*.871,0xffd68c,M.grocers,[.425,.021,.56,.214])
  for(const s of [-1,1])m.box(.651*s,alto*.5,.087,.072,alto,.152,teca,M.iroko)
  paño(m,0,alto-.162,.164,w,.398,hierro,M.rail,[0,0,1.34,.189])
  m.box(-1.253,1.733,.057,.704,.736,.089,teca,M.iroko)
  paño(m,-1.253,1.742,.106,.64,.677,crema,M.marble)
  letters(m,'La Esquinita',[-1.253,1.939,.132],[1,0],.563,.119,hierro)
  if(!detalle)return true
  m.box(0,.068,.091,w,.131,.233,0x936953,M.marble)
  m.box(0,alto-.419,.123,1.213,.072,.076,luz,M.lamp)
  for(const v of [1.737,2.158,2.568]){
    if(v>alto-.686)break
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.136
      m.post(x,v,.113,.238,.052,i%3?0x5f4b24:0x493423,M.glass,5,.048)
      paño(m,x,v+.118,.169,.078,.073,i%2?crema:0xc57948)
    }
    m.box(0,v,.143,1.116,.038,.112,bronce,M.metal)
  }
  m.at(pose(w/2,0,.196,.122),()=>{
    paño(m,w/2,1.427,0,w,2.732,hierro,M.rail,[0,0,1.34,1.382])
    for(const y of [.072,.698,1.219,2.247,2.819])m.box(w/2,y,0,w,.035,.038,hierro,M.metal)
    for(let i=0;i<=6;i++)m.box(i*w/6,1.427,0,.026,2.781,.035,hierro,M.metal)
  })
  for(let i=0;i<5;i++)paño(m,-1.253,1.811-i*.065,.119,.459,.018,hierro)
  return true
}

function mesa(m,x,h){
  m.box(x,.394,-.46,.079,.818,.079,hierro,M.metal)
  m.box(x,.786,-.46,1.156,.084,.646,crema,M.marble)
  m.box(x,.847,-.46,.452,.037,.663,azul,M.cloth)
  for(const s of [-1,1]){
    const u=x+s*.317
    m.post(u,.837,-.441,.122,.017,crema,M.chrome,5)
    m.post(u,.951,-.441,.137,.046,crema,M.glass,6,.067)
  }
  m.post(x,h-.539,-.468,.576,.012,hierro,M.metal,4)
  m.post(x,h-.734,-.468,.219,.149,hierro,M.metal,9,.112)
  m.post(x,h-.747,-.468,.021,.133,luz,M.lamp,9)
}

// Capitol Centro ocupa el frente de dos toldos entre el portal de
// Conde Ofalia y el costado del Colón. La terraza queda en la plaza.
export function capitol(m,t,w,h,detalle){
  const alto=h-.658,d=w/2,l=-w/2
  for(const s of [-1,1]){
    const x=s*d/2
    vitrina(m,x,d-.157,alto,.103,hierro,M.grocers,0,detalle,s<0,1.062)
    if(detalle){
      m.box(x,h-.074,.534,d-.147,.118,1.162,tela,M.cloth)
      m.box(x,h-.211,1.072,d-.127,.286,.061,tela,M.cloth)
      for(const u of [-1,1])m.tube([x+u*(d*.5-.169),h-.634,.121],
        [x+u*(d*.5-.161),h-.134,1.054],.023,.024,bronce,M.metal,4)
      if(s>0)for(const u of [-1,1])mesa(m,x+u*1.336,alto)
    }
  }
  for(const x of [l+.057,0,-l-.057])m.box(x,alto/2-.117,.057,.146,alto+.256,.172,hierro,M.metal)
  m.box(0,h-.322,.065,w,.662,.134,teca,M.iroko)
  const eje=l+1.732
  m.box(eje,h+.445,.115,3.319,.802,.218,0x6a6450,M.metal)
  letters(m,'Capitol',[eje+.164,h+.512,.251],[1,0],2.518,.642,crema)
  if(detalle){
    letters(m,'RESTAURANTE',[eje+.25,h+.194,.266],[1,0],1.867,.166,crema)
    for(let i=0;i<4;i++)m.box(eje-1.446+i*.085,h+.451,.244,.079,.692,.023,i%2?bronce:0xd9bf61,M.metal)
  }
  return true
}
