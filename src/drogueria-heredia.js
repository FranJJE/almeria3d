import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'

const albero=0xeeb15c,crema=0xf5dfb9,carbon=0x44332b,burdeos=0x782a2a,piedra=0xbcb19c

// El rótulo se conserva sobre los cierres de la antigua droguería.
// El paño que dobla la esquina se ve al salir por Conde Ofalia.
export function rotuloDrogueria(m,t,w,h,detalle){
  m.box(0,h-.238,.134,w,.808,.143,0xf9eedc,M.marble)
  letters(m,'Droguería Puerta del Sol',[0,h-.233,.214],[1,0],w-.178,.592,burdeos)
  if(detalle)m.box(0,h-.649,.146,w,.053,.117,piedra,M.marble)
  return true
}

export function puertaDelSol({m,i,w,y,nivel,top,cota,detalle}){
  const n=i===1?4:i===2?5:3,d=w/n,base=nivel+.254
  const pintura=i===2?0xc5854e:albero
  paño(m,0,(y+top)/2,.003,w,top-y,pintura,M.plaster)
  m.box(0,top-.187,.143,w+.054,.374,.418,crema,M.marble)
  m.box(0,base-.261,.074,w,.174,.241,crema,M.marble)
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*d,b=cota(x),h=nivel-b-.917,alto=top-base-2.013
    paño(m,x,b+.241,.027,d,.961,piedra,M.marble)
    paño(m,x,b+h/2,.045,1.447,h,carbon)
    paño(m,x,b+h*.496,.074,1.311,h-.072,0xa39a8b,M.shutter,[0,0,1.41,h])
    paño(m,x,base+alto/2,.042,1.447,alto+.082,crema)
    paño(m,x,base+alto/2,.069,1.274,alto,carbon,M.iroko)
    paño(m,x,base+alto/2,.093,1.166,alto-.166,0x765030,M.shutter,[0,0,1.16,alto])
    if(detalle){
      m.box(x,base+alto+.047,.111,1.634,.162,.312,crema,M.marble)
      m.box(x,top-.866,.042,1.111,.222,.12,piedra,M.marble)
      m.box(x,top-.866,.111,.993,.144,.074,carbon,M.rail)
    }
  }
  vuelo(m,0,base,w-.111,.494,crema,detalle)
  if(i===1){
    const x=.163-w/2
    for(let k=0;k<11;k++)m.box(x,base+.289+k*.538,.092,.331,.424,.231,crema,M.ashlar)
    if(detalle)placaCalle(m,w/2-.988,nivel-.637,'LACHAMBRE')
  }
}
