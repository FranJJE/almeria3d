import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { rejaCurva } from './cisneros.js'
import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff8ea,piedra=0xc9ae8b,vidrio=0x383739,roble=0x653c2a,hierro=0x363332

export function azulejoSolis(m,x,y){
  m.box(x,y,.077,.906,.254,.078,0x29354b,M.marble)
  letters(m,'SOLÍS',[x,y,.129],[1,0],.811,.23,cal)
}

function marco(m,x,y,w,h,cerco,detalle){
  paño(m,x,y+h/2,.048,w+.379,h+.164,cerco,M.marble)
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*(w/2+.109),y+h/2,.117,.146,h+.071,.128,cerco,M.marble)
  m.box(x,y+h+.063,.091,w+.417,.148,.247,cerco,M.marble)
}

function cuatro({m,w,y,cota,top,detalle}){
  const planta=top-3.831,base=planta-3.031,negro=0x222722
  paño(m,0,(y+top)/2,0,w,top-y,0x397765)
  paño(m,0,(y+base)/2,.014,w,base-y,0xbaa99a,M.marble)
  for(const s of [-1,1])paño(m,s*(w/2-.186),(y+top)/2,.023,.372,top-y,cal)
  for(const v of [planta-.114,top-.106])m.box(0,v,.065,w,.143,.223,cal,M.marble)
  for(const [x,a] of [[-.862,1.975],[2.464,2.833]]){
    const v=cota(x),h=planta-v-.556
    marco(m,x,v,a,h,cal,detalle)
    cuarterones(m,x,v,.091,a,h-.441,negro,false)
    ventana(m,x,planta-.767,.084,a,.473,negro,vidrio,detalle,4)
    if(detalle)paño(m,x,v+h*.475,.176,a-.042,h-.503,negro,M.rail,[0,0,a,h])
  }
  numeroPlaza(m,.565,cota(.565)+2.363,'4')
  for(const x of [-3.046,.012,3.071]){
    marco(m,x,planta,1.394,2.434,cal,detalle)
    ventana(m,x,planta+1.228,.066,1.362,2.455,hierro,vidrio,detalle)
    paño(m,x,planta+1.626,.14,1.319,1.606,0x5d6567,M.shutter)
    vuelo(m,x,planta+.08,2.11,.492,cal,detalle)
  }
  if(detalle)farolPared(m,w/2-.365,planta-.927,.062)
}

// El arco escarzano de los cinco huecos es muy rebajado y mantiene
// el mismo arranque a pesar del quiebro del muro y de la pendiente.
function escarzano(m,x,y,h,w,detalle,puerta=false){
  const v=y+h
  marco(m,x,y,w,h-.093,0xd4bea0,false)
  if(puerta)cuarterones(m,x,y,.091,w,h-.032,roble,detalle)
  else ventana(m,x,y+h/2,.078,w,h,roble,vidrio,detalle,2,true)
  const n=detalle?8:2
  const p=(j,a,z)=>[x+w*(j/n-.5),v-.024+.154*(1-(2*j/n-1)**2)+a,z]
  for(let j=1;j<=n;j++){
    m.quad(p(j-1,-.116,.132),p(j,-.116,.132),p(j,0,.132),p(j-1,0,.132),puerta?roble:vidrio)
    m.quad(p(j-1,0,.155),p(j,0,.155),p(j,.127,.155),p(j-1,.127,.155),piedra,M.ashlar)
  }
  if(!detalle)return
  if(!puerta)for(const d of [.284,.583,.882])paño(m,x,y+h*d,.144,w,.048,roble,M.iroko)
  for(const s of [-1,1])m.box(x+s*(w+.115)/2,y+h*.495,.092,.116,h+.032,.163,piedra,M.ashlar)
  m.box(x,v+.182,.164,.208,.266,.142,0xdac6a9,M.ashlar)
}

function cinco({m,i,w,y,cota,top,detalle}){
  const planta=top-4.323,base=planta-3.38
  paño(m,0,(y+top)/2,0,w,top-y,0xeee2cf,M.ashlar,[0,0,w/4.274,(top-y)/4.274])
  paño(m,0,(y+base)/2,.018,w,base-y,piedra,M.marble)
  for(const [a,d] of [[planta-.171,.11],[top-.389,.105],[top-.201,.177],[top-.053,.258]])
    m.box(0,a,d/2,w,.113,d+.081,piedra,M.ashlar)
  const ejes=i===10?[-1.941,1.463]:[-2.666,.389,3.062]
  for(const x of ejes){
    const puerta=i===11 && x===ejes[0],v=cota(x)+.098,h=planta-v-.687
    escarzano(m,x,v,h,puerta?1.573:1.291,detalle,puerta)
    if(!puerta){
      paño(m,x,v+h/2,.232,1.328,h,hierro,M.rail,[0,0,1.221,h])
      if(detalle)for(const d of [.097,.49,.935])m.box(x,v+h*d,.232,1.341,.051,.056,hierro,M.metal)
    }
    escarzano(m,x,planta+.137,2.817,1.374,detalle)
    vuelo(m,x,planta+.126,1.973,.463,piedra,detalle)
    if(detalle)for(const s of [-1,1])m.box(x+.736*s,planta-.077,.177,.155,.224,.364,piedra,M.ashlar)
  }
  if(i===11){
    numeroPlaza(m,-1.391,planta-1.397,'5')
    azulejoSolis(m,w/2-.564,planta-.468)
  }
}

function once({m,w,y,cota,top,detalle}){
  const planta=top-3.948,base=planta-2.332
  paño(m,0,(y+top)/2,0,w,top-y,0xe6be83)
  paño(m,0,(y+base)/2,.021,w,base-y,0xc3a080,M.ashlar,[0,0,w/2.5,.71])
  m.box(0,top-.087,.071,w,.174,.329,cal,M.marble)
  paño(m,0,top+.338,.064,w,.677,piedra,M.rail,[0,0,w,.66])
  m.box(0,top+.697,.054,w,.099,.149,cal,M.marble)
  const x=-2.097,v=cota(x)
  marco(m,x,v,1.44,planta-v-.478,cal,detalle)
  cuarterones(m,x,v,.092,1.44,planta-v-.478,0x412d22,detalle)
  numeroPlaza(m,x-.998,v+2.442,'11')
  for(const u of [-4.022,.564]){
    const h=planta-base+.237
    ventana(m,u,base-.269+h/2,.059,1.139,h,roble,vidrio,detalle)
    rejaCurva(m,u,base-.278,1.232,h+.115,detalle,.165)
    if(detalle)paño(m,u,cota(u)+.274,.049,.854,.312,0x4c4238,M.rail)
  }
  for(const u of [-2.097,.564]){
    const bajo=planta+(u>0?1.238:.107)
    ventana(m,u,(top-.714+bajo)/2,.071,1.534,top-.714-bajo,cal,vidrio,detalle)
    rejaCurva(m,u,bajo,1.613,top-.671-bajo,detalle,.209)
    if(u>0 && detalle)for(let k=-2;k<=2;k++)paño(m,u+k*.29,bajo-.377,.084,.144,.49,0x715741)
  }
}

// Las fichas de puerta sitúan el destino. Cada hueco, incluido su cerco,
// forma parte de la alineación de las dos plantas.
export function portalSolis(city,finca,{parcela,caras,modelo,altura,plantas,puerta,calle='Calle Solís'}){
  const [cx,cz,n]=parcela,b=finca(cx,cz)
  if(!b || contorno(b).length!==n)return
  const [i,ancho,x,u,num]=puerta,w=frente(contorno(b),i).w
  if(Math.abs(w-ancho)>.041)return
  for(const k of caras)(b.frentesCentro??=[])[k]=modelo
  b.height=altura
  b.levels=plantas
  return alta(city,b,i,w/2+x-u/2,w/2+x+u/2,'door','',num,()=>true,calle)
}

export function portalesSolis(city,finca){
  portalSolis(city,finca,{parcela:[-187,274.785,10],caras:[0],modelo:cuatro,
    altura:7.659,plantas:2,puerta:[0,9.73,-.862,1.975,'4']})
  portalSolis(city,finca,{parcela:[-192.835,294.045,13],caras:[10,11],modelo:cinco,
    altura:9.143,plantas:2,puerta:[11,8.94,-2.666,1.573,'5']})
  portalSolis(city,finca,{parcela:[-219.06,287.675,13],caras:[0],modelo:once,
    altura:8.453,plantas:2,puerta:[0,10.54,-2.097,1.44,'11']})
}
