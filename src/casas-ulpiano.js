import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cornisa, puertaBalcon } from './purchena-vanos.js'
import { dintelUlpiano } from './tiendas-ulpiano.js'

const albero=0xe7d2b8,marfil=0xf5ebd7,sillar=0xd4b793,ocre=0xc18a6f
const hierro=0x323234,teja=0xa9604b

function reja(m,x,y,w,salida,detalle){
  const z=salida+.024,h=.899
  const costado=u=>m.quad([u,y,.048],[u,y,z],[u,y+h,z],[u,y+h,.048],hierro,M.rail,[0,0,salida*.729,1])
  m.box(x,y-.07,salida*.442,w+.188,.148,salida+.129,sillar,M.marble)
  m.box(x,y-.137,salida*.466,w+.247,.068,salida+.157,marfil,M.marble)
  if(detalle){
    const n=Math.max(6,Math.round(w/.158))
    for(let i=0;i<=n;i++){
      const u=x+w*(i/n-.5)
      paño(m,u,y+h*.494,z,.033,h,hierro,M.metal)
      if(i%2===0)paño(m,u,y+.334,z+.009,.067,.117,hierro,M.metal)
    }
    for(const s of [-1,1])costado(x+w*.5*s)
    for(const v of [.078,.256,.755])paño(m,x,y+v,z+.013,w,.04,hierro,M.metal)
  }else paño(m,x,y+h/2,z,w,h,hierro,M.rail,[0,0,w*.718,1])
  m.box(x,y+h,z,w+.046,.054,.072,hierro,M.metal)
}

function balcon(m,x,y,d,alto,k,c,detalle){
  const w=Math.min(d*.453,1.492),h=Math.min(2.598,alto-.873)
  const hoja=k%3===0?0x483c33:k%3===1?0x7d695b:0xe9e5d7
  puertaBalcon(m,x,y,w,h,detalle,hoja,c)
  if(k%4===0){
    paño(m,x,y+h*.622,.137,w-.143,h*.704,0x856954,M.shutter)
    paño(m,x,y+h*.271,.157,w-.117,.058,hoja,M.metal)
  }
  dintelUlpiano(m,x,y+h+.031,.262,w+.249,c,detalle)
  reja(m,x,y,Math.min(w+.648,d-.268),.458,detalle)
}

function huecos(m,w,y,nivel,cota,filas,detalle,c){
  const vacio=(l,r)=>{
    if(r-l<1.953)return
    const n=Math.max(1,Math.round((r-l)/3.111)),d=(r-l)/n
    for(let i=0;i<n;i++){
      const x=l+d*(i+.5)-w/2,h=cota(x),alto=nivel-h-.699
      paño(m,x,h+alto*.5-.158,.053,d-.639,alto+.321,0x756961,M.shutter,[0,0,d,alto])
      if(detalle){
        m.box(x,h+alto*.5-.132,.097,.079,alto+.293,.073,hierro,M.metal)
        paño(m,x,h+.224,.128,d-.637,.048,hierro,M.metal)
      }
      dintelUlpiano(m,x,h+alto-.062,.137,d-.535,c,detalle)
    }
  }
  paño(m,0,(nivel+y)*.5,.008,w,nivel-y,albero,M.plaster)
  let l=0
  for(const t of filas||[]){
    vacio(l,t.l)
    l=t.r
  }
  vacio(l,w)
}

function cartelCalle(m,x,y,calle){
  const tinta=0x20435c
  m.box(x,y,.213,.844,.372,.099,tinta,M.metal)
  paño(m,x,y,.274,.789,.334,0xf7f5e1,M.marble)
  letters(m,calle?'CALLE':'CIRCUNVALACIÓN',[x,y+.076,.283],[1,0],.72,.121,tinta)
  letters(m,calle||'ULPIANO DÍAZ',[x,y-.068,.29],[1,0],.723,.141,tinta)
}

export function casaUlpiano(ejes,plantas=1,revoco=marfil,cerco=teja,placa){
  return ({m,w,nivel,y,top,cota,filas,detalle})=>{
    huecos(m,w,y,nivel,cota,filas,detalle,cerco)
    paño(m,0,(top+nivel)*.5,0,w,top-nivel,revoco,M.plaster)
    const h=(top-nivel)/plantas,d=w/ejes
    if(h>2.428){
      for(let k=0;k<plantas;k++){
        const base=nivel+k*h+.091
        m.box(0,base-.073,.075,w,.187,.219,cerco,M.brick)
        if(detalle){
          for(let j=1;j<=4;j++)paño(m,0,base+h*j/5,.026,w,.056,cerco,M.brick)
          for(const s of [-1,1])m.box(s*(w-.315)*.5,base+h*.47,.055,.31,h*.947,.132,cerco,M.brick)
        }
        for(let i=0;i<ejes;i++)balcon(m,d*((i+.5)-ejes*.5),base,d,h,i+k,cerco,detalle)
      }
    }
    cornisa(m,w,top,detalle,cerco)
    if(placa!=null && detalle)cartelCalle(m,w/2-.621,nivel+.643,placa)
  }
}

export function azoteaUlpiano({m,w,y,top,detalle}){
  paño(m,0,(top+y)/2,0,w,top-y,marfil)
  cornisa(m,w,top,detalle,ocre)
  reja(m,0,top+.077,w-.256,.184,detalle)
}

// La joyería se reconoce al subir Juan Leal por el paño blanco, con
// franjas de color grafito. En el extracto comparte cubierta con el bar.
function bandasDiaz(m,x,w,nivel,top,detalle){
  const h=top-nivel
  for(const s of [-1,1]){
    const u=x+s*(w/2-.182)
    m.box(u,nivel+h*.48,.163,.281,h*.98,.281,hierro,M.plaster)
    if(detalle)for(let k=0;k<6;k++)paño(m,u,nivel+(k+.5)*h/6,.311,.366,.136,hierro,M.brick)
  }
  m.box(x,nivel,.119,w,.25,.331,hierro,M.marble)
  m.box(x,top-.172,.115,w,.24,.315,hierro,M.marble)
}

export function esquinaDiaz({m,w,y,cota,nivel,top,detalle}){
  const pie=cota(0),h=nivel-pie
  paño(m,0,(y+top)/2,0,w,top-y,0xf5eeeb)
  bandasDiaz(m,0,w,nivel,top,detalle)
  if(top-nivel>2.36)balcon(m,0,nivel+.097,w,top-nivel,2,hierro,detalle)
  for(const s of [-1,1])m.box(s*(w-.362)/2,(y+nivel)/2,.086,.26,nivel-y,.174,hierro,M.ashlar)
  const d=w*.426,b=pie+.442
  paño(m,0,b+h*.328,.11,d,h*.658,0x354651,M.window)
  paño(m,0,b+h*.31,.123,d*.843,h*.602,0xf1dfcd,M.showcase,[.37,.514,.63,.733])
  m.box(0,b,.155,d+.24,.105,.281,hierro,M.marble)
  dintelUlpiano(m,0,b+h*.653,.206,d+.192,hierro,detalle)
  if(detalle)cartelCalle(m,w/2-.672,nivel+.487,'JUAN LEAL')
}

export function ochoUlpiano({m,w,y,cota,nivel,top,filas,detalle}){
  const joyeria=7.658,d=(w-joyeria)/4,h=top-nivel
  const l=-w*.5,medio=l+joyeria*.5
  huecos(m,w,y,nivel,cota,filas,detalle,ocre)
  paño(m,0,nivel+h/2,0,w,h,0xe8d8c6)
  paño(m,medio,nivel+h/2,.012,joyeria,h,0xf5eeeb)
  paño(m,medio,nivel-.264,.028,joyeria,.526,0xf5eeeb)
  bandasDiaz(m,medio,joyeria,nivel,top,detalle)
  for(let i=0;i<6;i++){
    const x=i<2?l+joyeria*(i+.5)/2:l+joyeria+(i-1.5)*d
    const c=i<2?hierro:teja
    if(detalle){
      for(let j=1;j<=4;j++)paño(m,x,nivel+h*j/5,.034,i<2?joyeria/2:d,.046,c,M.brick)
      if(i>=2)m.box(x+d*.431,nivel+.516,.17,.182,.871,.132,i%2?0x92ddea:0xfcc486,M.lamp)
    }
    if(h>2.33)balcon(m,x,nivel+.084,d,h,i,c,detalle)
  }
  cornisa(m,w,top,detalle,sillar)
  // La terraza superior ocupa la parte de Sixtina. Sólo se ve desde
  // la calle y desde las plantas altas del lado de la plaza.
  m.at(pose(joyeria/2,0,-.262),()=>{
    reja(m,0,top+.064,w-joyeria-.336,.174,detalle)
    if(!detalle)return
    m.box(0,top+.751,-2.954,w-joyeria-.279,1.66,.188,0xc58b71,M.brick)
    m.box(0,top+1.63,-2.934,w-joyeria-.239,.103,.293,marfil,M.marble)
    for(let i=-3;i<=3;i++)m.box(i*d*.485,top+.352,-2.819,.352,.121,.198,0xffaa74,M.lamp)
  })
}

// El edificio con tiendas de 1930 y el palacio comparten huella en el
// extracto. La cornisa baja se recorta contra las ventanas del palacio.
export function sobreElDiez(m,w,base,detalle){
  const pie=base+4.217,alto=pie+3.628,d=w/12
  m.at(pose(0,0,.066),()=>{
    paño(m,0,pie+1.807,0,w,3.713,marfil)
    for(let i=0;i<4;i++)paño(m,0,pie+.512+i*.763,.018,w,.065,teja,M.brick)
    for(let i=0;i<12;i++){
      const x=(i-5.5)*d
      balcon(m,x,pie,d,3.627,i,teja,detalle)
    }
    m.box(0,pie-.097,.066,w,.164,.203,teja,M.brick)
    cornisa(m,w,alto,detalle,sillar)
    if(detalle)cartelCalle(m,w/2-.662,pie-.683,'GARCÍA ALIX')
  })
}
