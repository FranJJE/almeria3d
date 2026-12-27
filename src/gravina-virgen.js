import { vuelo } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { along, distance } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const piedra=0xb39c82,cal=0xf5ebd7,ocre=0xc8a677,hierro=0x392f2b,azul=0x253d60

function ferreteria(m,t,w,h,detalle){
  const v=h-.511
  paño(m,0,(v-.433)/2,.049,w,v+.436,0xf5ddba,M.workshops,[.01,.255,.974,.496])
  paño(m,0,h-.245,.117,w,.533,cal)
  letters(m,'FERRETERÍA VIRGEN DEL MAR',[0,h-.232,.124],[1,0],w-.118,.309,azul)
  m.box(-.804,(v-.251)/2,.104,1.691,v+.259,.079,0xe8c69f,M.marble)
  m.box(w/2-1.217,.285,.077,2.426,1.044,.088,piedra,M.ashlar)
  for(const u of [-w/2,-1.709,.098,w/2])m.box(u,v/2,.137,.126,v,.145,0x652622,M.metal)
  if(detalle){
    for(const [j,s] of ['ELECTRICIDAD','PINTURAS','LLAVES'].entries()){
      letters(m,s,[-.804,v-.184-j*.276,.148],[1,0],1.487,.193,j===2?0xa05d27:azul)
    }
    for(let j=0;j<7;j++){
      const x=.347+j*.319
      m.post(x,.784,.185,.364,.154,j%2?0x9f4338:cal,M.metal,6)
      m.post(x,1.089,.185,.064,.163,azul,M.metal,6)
    }
  }
  return true
}

function gravina({m,w,y,nivel,top,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe7c7a6)
  const alto=(top-nivel-.307)/4
  for(let k=0;k<4;k++){
    const x=(k-1.5)*w/4
    for(let j=0;j<4;j++){
      const v=nivel+alto*j
      ventana(m,x,v+alto*.486,.058,1.374,alto-.576,0x53463c,0x514f4a,detalle)
      const d=((k+2*j)%5+1)*.321
      paño(m,x,v+alto*.986-.277-d/2,.137,1.297,d,0xc0ad94,M.shutter,[0,0,1.261,d])
      vuelo(m,x,v+.081,1.741,.451,piedra,detalle)
      if(detalle)m.box(x,v+alto-.267,.076,1.729,.121,.254,ocre,M.ashlar)
    }
  }
  const b=cota(3.469)
  paño(m,3.469,(b+nivel)/2,.079,1.531,nivel-b+.29,0x332c27)
  for(const y of [nivel,top-.134])m.box(0,y,.145,w,.22,.476,piedra,M.marble)
  if(detalle)placaCalle(m,3.441,nivel-.284,'GRAVINA')
}

// Entre Gravina 1 y Virgen del Mar 9 se mantiene en pie la fachada
// del 10. Los puntales y las cruces ocupan sólo el plano del frente.
function apeos({m,rect,h},w){
  const ancho=w/4,barro=0x90614b
  m.box(0,3.595,-.169,w,8.429,.334,0xbc9971,M.ashlar)
  rect(0,-.061,w,.539,7.815)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*ancho
    const base=h(x,0),bajo=j<2?1.732:2.917
    paño(m,x,(base+3.33)/2,.013,bajo,3.69-base,0x493d33)
    paño(m,x,5.63,.016,1.931,3.127,piedra)
    paño(m,x,5.519,.027,1.649,2.882,0x51453b)
    if(j>=2)paño(m,x,(base+3.295)/2,.037,bajo-.145,3.566-base,0x8f8b86,M.shutter,[0,0,2.656,3.324])
    m.box(x,7.186,.097,2.076,.164,.243,piedra,M.marble)
    for(const s of [-1,1]){
      m.tube([x-.721,5.563+s*1.351,.072],[x+.721,5.563-s*1.351,.072],.099,.098,barro,M.iroko,4)
      if(j<2)m.tube([x-.773,1.607+s*1.576,.084],[x+.773,1.607-s*1.576,.084],.127,.125,barro,M.iroko,4)
    }
    vuelo(m,x,3.961,2.169,.456,piedra,true)
  }
  for(const v of [1.451,4.611,7.638])m.box(0,v,.132,w,.154,.14,hierro,M.metal)
  for(const v of [3.683,7.845]){
    m.box(0,v,.603,w,.075,1.388,0x80776d,M.metal)
    for(let k=0;k<4;k++)m.box(0,v+.046+k*.046,1.263,w,.037,.153,hierro,M.metal)
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*(ancho-.137),b=h(x,0)-.101
    m.box(x,(7.831+b)/2,.176,.178,7.831-b,.168,hierro,M.metal)
    for(const v of [3.683,7.845]){
      m.box(x,v-.071,.676,.158,.115,1.329,hierro,M.metal)
      m.tube([x,v-.896,.206],[x,v-.088,1.17],.064,.062,hierro,M.metal,4)
    }
  }
}

export function gravinaVirgen(world,finca){
  const casa=finca(-134.46,322.2),farmacia=finca(-114.38,339.76)
  if(!casa || contorno(casa).length<3 || Math.abs(frente(contorno(casa),2).w-9.46)>.118)return
  ;(casa.frentesCentro??=[])[2]=gravina
  alta(world.city,casa,2,.169,6.872,'repair','Ferretería Virgen del Mar','1',ferreteria,'Calle Gravina')
  if(!farmacia)return
  const a=contorno(farmacia)[12],b=contorno(casa)[2]
  if(!a || Math.abs(distance(a,b)-14.774)>.12 || world.city.buildingAt(...along(a,b,.5),1))return
  const yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
  forecourt(world,[...along(a,b,.5),yaw],site=>apeos(site,distance(a,b)),14,178)
}
