import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { azulejoSolis, portalSolis } from './portales-solis.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xffefdc,grafito=0x333139,marfil=0xcfb394,ladrillo=0xb36a60

function setenta({m,i,w,y,top,cota,detalle}){
  const real=i===7,planta=top-4.152,n=real?3:6
  paño(m,0,(y+top)/2,0,w,top-y,0xe6b3a5)
  const alto=planta-2.823
  paño(m,0,(y+alto)/2,.021,w,alto-y,0xb48167,M.marble)
  m.box(0,planta-.161,.112,w,.201,.313,marfil,M.marble)
  m.box(0,top-.172,.116,w,.249,.41,marfil,M.ashlar)
  for(const s of [-1,1])m.box(s*(w/2-.229),(planta+top)/2,.063,.366,top-planta,.161,marfil,M.ashlar)
  const d=w/n
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w/2
    const base=cota(x),h=planta-base-.584
    if(real && k===1){
      paño(m,x,base+h/2,.063,2.035,h+.156,cal,M.ashlar)
      cuarterones(m,x,base+.029,.085,1.654,h-.043,0x645046,detalle)
      numeroPlaza(m,x+1.235,base+2.473,'70')
    }else if(real || k===0){
      paño(m,x,base+h/2,.061,d-.247,h+.251,cal,M.marble)
      ventana(m,x,base+h/2,.112,d-.559,h-.115,0xe6dcd0,0x404550,detalle,2,true)
      if(detalle)m.box(x,planta-.486,.176,d-.383,.163,.208,cal,M.marble)
    }else{
      const v=planta-3.414
      paño(m,x,v+1.308,.061,1.534,2.781,marfil,M.marble)
      ventana(m,x,v+1.308,.089,1.203,2.587,grafito,0x3e393b,detalle)
      paño(m,x,v+1.31,.192,1.277,2.646,grafito,M.rail,[0,0,1.29,2.646])
    }
    balconera(m,x,planta+.128,1.348,2.738,marfil,detalle,k%3!==2)
    if(real || !k || k===4){
      vuelo(m,x,planta+.123,2.23,.613,marfil,detalle)
      if(detalle)for(const s of [-1,1])
        m.tube([x+s*.833,planta-.413,.094],[x+s*.833,planta+.018,.534],.036,.036,grafito,M.metal,5)
    }
  }
  if(real && detalle){
    farolPared(m,w/2-.462,planta+.48,.189)
    placaCalle(m,w/2-.674,planta-.548,'REAL')
  }
  if(!real)azulejoSolis(m,-w/2+.786,planta-.493)
}

function estudio(m,t,w,h,detalle){
  const cerco=0x635f59,v=h-.418
  paño(m,0,(h-.376)/2,.032,w,h+.376,0xc0b4a2,M.marble)
  cristalera(m,0,.028,w-.605,v,cerco,0x46525b,detalle)
  if(detalle){
    paño(m,0,v+.211,.113,w-.337,.374,0xebe6d9)
    letters(m,'REAL ARQUITECTOS',[0,v+.211,.13],[1,0],3.266,.193,grafito)
  }
  return true
}

function galeria(m,x,y,h,w,fila,detalle){
  const v=y+h*.498,a=h*.696,gris=0xb3a492
  m.box(x,v,.207,w,h,.511,ladrillo,M.plaster)
  const n=Math.max(2,Math.round(w/1.351)),p=(w-.337)/n
  paño(m,x,v,.478,w-.188,a+.081,0x393834,M.window)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*p
    const k=(j*5+fila*7+j*j)%11
    if(k>2)paño(m,u,v,.498,p-.04,a,k>7?0xc6c0b9:gris,M.shutter,[0,0,p,a])
    if(detalle)m.box(u-p/2,v,.512,.051,a,.057,0x8e8072,M.metal)
  }
  if(detalle)for(const s of [-1,1])m.box(x,v+s*a/2,.495,w-.147,.069,.104,gris,M.metal)
}

// Solís tiene tres planos sucesivos. Las lamas y el saliente de Real
// arrancan en la primera planta y terminan bajo la terraza del ático.
function sesentaSeis({m,i,w,y,top,cota,detalle,b}){
  const real=i===10,base=top-12.138
  paño(m,0,(y+top)/2,0,w,top-y,ladrillo)
  if(b.minHeight){
    galeria(m,0,y,top-y,w-.169,4,detalle)
    return
  }
  if(i===6 || i===8)return
  if(real){
    const x=-1.047,v=cota(x),h=base-v-.243
    const u=-5.825,suelo=cota(u)-.162,alto=3.092
    paño(m,u,suelo+alto/2,.064,4.516,alto,0x686663,M.shutter,[0,0,4.468,alto])
    m.box(u,suelo+alto,.104,4.641,.141,.231,0xa35d55,M.plaster)
    paño(m,x,v+h/2,.047,3.257,h+.254,marfil,M.marble)
    ventana(m,x,v+h/2,.071,2.486,h,grafito,0x3c3939,detalle,2,true)
    numeroPlaza(m,x+1.439,v+2.312,'66')
    if(detalle)farolPared(m,-3.124,base-.896,.076)
  }
  for(let j=0;j<4;j++){
    const v=base+3.035*j
    if(real){
      const x=-w/2+4.543
      galeria(m,2.113,v,3.035,14.515,j,detalle)
      ventana(m,x-.747,v+1.412,.041,.938,1.831,marfil,0x363539,detalle)
    }else if(i===9 || i===5){
      ventana(m,0,v+1.453,.041,1.074,1.564,0xd3c5b4,0x3e3836,detalle)
      if(j%2)paño(m,0,v+1.457,.113,.94,1.494,0xaba39a,M.shutter,[0,0,.912,1.437])
    }
  }
  m.box(0,top-.068,.047,w,.123,.176,0xd6c6b5,M.marble)
}

export function esquinasReal(city,finca){
  portalSolis(city,finca,{parcela:[-176.495,292.81,10],caras:[7,8],modelo:setenta,
    altura:8.782,plantas:2,puerta:[7,9,0,1.654,'70'],calle:'Calle Real'})
  const b=finca(-174.6,274.19)
  if(!b?.plinth || contorno(b).length!==19 || Math.abs(frente(contorno(b),10).w-19.22)>.05)return
  for(const i of [5,6,7,8,9,10])(b.frentesCentro??=[])[i]=sesentaSeis
  const a=sobreZocalo(city,b)[0]
  if(a && contorno(a).length===16)for(const i of [2,5])(a.frentesCentro??=[])[i]=sesentaSeis
  alta(city,b,10,7.322,9.808,'door','','66',()=>true,'Calle Real')
  const t=alta(city,b,10,10.474,19.084,'office','Real Arquitectos','66',estudio,'Calle Real')
  if(t)t.aliases='Estudio de arquitectura'
}
