import { aljibesJayran } from './aljibes-jayran.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { banderasFachada } from './portadas.js'
import { districtRooms } from './rooms.js'
import { cristalera, ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaf0,crema=0xeedfc3,forja=0x323638,bronce=0xb89569,barro=0xaa663c

function portada(m,t,w,h,detalle){
  const altura=2.443
  paño(m,0,altura/2,.055,w,altura,forja,M.iroko)
  paño(m,0,altura+.794,.083,w,1.565,0x423630,M.metal)
  if(!detalle)return true
  // Dos hojas de tablas en espiga, bajo la lona de exposiciones.
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      const y=.117+i*.215
      m.tube([s*.021,y,.079],[s*(w*.5-.026),y+.355,.079],.019,.019,0x201c19,M.metal,4)
    }
    m.ellipsoid(.127*s,1.119,.093,.058,.061,.077,bronce,M.metal,7,5)
  }
  m.box(0,1.224,.082,.027,2.445,.029,bronce,M.metal)
  letters(m,'El Taranto',[0,3.575,.107],[1,0],w-.173,.234,cal)
  letters(m,'EXPOSICIONES',[0,2.679,.107],[1,0],w-.343,.121,bronce)
  // Caja y mástil en el cartel de la Peña.
  for(const [x,y,a,b] of [[-.17,3.133,.182,.153],[.04,3.208,.133,.119]])
    m.ellipsoid(x,y,.111,a,b,.018,bronce,M.plain,11,4)
  m.ellipsoid(.013,3.212,.128,.057,.058,.015,forja,M.plain,9,4)
  m.tube([.109,3.233,.13],[.459,3.352,.13],.036,.051,bronce,M.plain,6)
  m.box(w*.5+.533,2.057,.069,.858,.41,.059,0xd1bb93,M.marble)
  letters(m,'ALJIBES',[w*.5+.536,2.151,.109],[1,0],.754,.116,0x493a30)
  letters(m,'DE JAYRÁN',[w*.5+.536,1.973,.109],[1,0],.784,.1,0x493a30)
  m.box(w*.5+2.027,1.961,.066,1.117,.814,.085,0x794435,M.iroko)
  letters(m,'20',[-w*.5-.221,2.299,.106],[1,0],.251,.199,forja)
  return true
}

function tapia({m,i,w,y,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,cal,M.plaster)
  if(i===2 || i===3){
    const n=i===2?9:2,d=w/n
    for(let j=0;j<n;j++){
      const x=d*(j+.5-n/2)
      paño(m,x,top-.929,.036,d-.154,1.727,0x757373,M.rejilla,[0,0,30,31])
      if(!detalle)continue
      m.box(x,top-.931,.081,d-.146,.066,.079,forja,M.metal)
      m.box(x,top-.931,.081,.056,1.729,.079,forja,M.metal)
    }
    if(i===2 && detalle){
      m.post(.872,y,.107,top-y,.061,0xc0c0b9,M.metal,7)
      placaCalle(m,-w/2+.92,top-2.453,'TENOR IRIBARNE')
    }
  }else if(i===1){
    // Desde la plaza de los Refugios se ve el testero ciego y la pérgola.
    m.box(0,top-.927,.052,w,1.914,.162,cal,M.plaster)
    for(let j=-5;j<=5;j++)m.box(j*1.014,top+.087,-1.481,.167,.178,3.179,0x865d4c,M.iroko)
  }
}

function macetas(world,wall,yaw){
  forecourt(world,[...wall,yaw],({m,at,prop})=>{
    for(const [u,w] of [[2.093,1.261],[8.938,.829]]){
      at(u,.358,0,()=>{
        m.box(0,.202,0,w,.436,.547,0xd0c3ac,M.marble)
        m.box(0,.423,0,w-.091,.026,.478,0x654a3a,M.dirt)
        for(let i=-6;i<=6;i++)m.box(i*(w/13),.219,.274,.027,.338,.041,cal,M.stone)
        m.post(0,.398,0,1.034,.043,0x825c40,M.bark,7)
        m.ellipsoid(0,1.625,0,.527,.57,.487,0x3c6638,M.grass,10,7)
        for(let i=0;i<11;i++)m.ellipsoid(.403*Math.cos(2.4*i),1.321+i*.061,.389*Math.sin(2.4*i),
          .172,.188,.181,i%2?0x365735:0x507337,M.grass,6,4)
      })
      prop(u,.358,w*.497,2.161)
    }
  },12,142)
}

function casaRosa({m,w,y,cota,top,detalle,i}){
  paño(m,0,(top+y)/2,0,w,top-y,0xe29d87)
  if(i===12){
    for(let j=-1;j<=1;j++){
      const x=j*2.355
      for(const alto of [top-1.955,top-4.927])ventana(m,x,alto,.036,1.272,1.752,crema,0x423538,detalle)
      const pie=cota(x)
      ventana(m,x,pie+1.421,.028,1.313,2.731,crema,0x5f4637,detalle)
    }
  }
  m.box(0,top-.104,.055,w,.211,.251,crema,M.marble)
}

function valentin(m,t,w,h,detalle){
  const alto=h-.487
  paño(m,0,alto*.5,.047,w,alto,0x6a4830,M.iroko)
  for(const s of [-1,1]){
    paño(m,s*w*.31,alto*.526,.073,w*.241,alto-.455,crema,M.glass)
    paño(m,s*.509,alto*.493,.076,.823,alto-.307,0x403934,M.glass)
  }
  m.box(0,alto+.168,.122,w,.646,.328,0x483027,M.iroko)
  if(detalle){
    letters(m,'RESTAURANTE',[0,alto+.337,.299],[1,0],2.174,.138,crema)
    letters(m,'Valentín',[0,alto+.079,.299],[1,0],2.657,.29,cal)
    m.box(-w*.433,1.729,.217,.746,.978,.134,bronce,M.metal)
    paño(m,-w*.433,1.729,.292,.654,.882,crema)
    for(let j=0;j<8;j++)paño(m,-w*.433,1.462+j*.081,.298,.413-j%2*.106,.018,barro)
  }
  return true
}

function pisos({m,w,y,nivel,top,detalle}){
  paño(m,0,(top+y)/2,0,w,top-y,0xe9a07c)
  const d=(top-nivel)/4
  for(let j=0;j<4;j++){
    const a=nivel+j*d
    balconera(m,1.887,a+.21,2.04,d*.727,crema,detalle,false)
    vuelo(m,1.754,a+.207,4.099,.786,crema,detalle)
    ventana(m,-2.327,a+1.27,.039,1.045,1.353,crema,0x474037,detalle)
  }
  m.box(0,top-.087,.055,w,.192,.315,cal,M.marble)
}

function crisol({m,w,y,nivel,top,detalle,cota}){
  paño(m,0,(top+y)/2,.016,w,top-y,cal,M.ashlar)
  for(let j=-2;j<=2;j++){
    const x=j*3.276
    if(j<1)ventana(m,x,cota(x)+1.597,.042,1.616,3.21,crema,0x493c34,detalle)
    for(let k=0;k<3;k++){
      const a=nivel+.43+k*(top-nivel)/3
      balconera(m,x,a,1.62,2.194,crema,detalle,false)
      vuelo(m,x,a,2.151,.423,crema,detalle)
    }
  }
  m.box(0,top-.124,.062,w,.256,.433,crema,M.marble)
  if(detalle)banderasFachada(m,4.959,nivel+1.225,.435,1.806)
}

function hotel(m,t,w,h,detalle){
  cristalera(m,0,.039,w-.31,h-.647,crema,0x463c36,detalle)
  for(const s of [-1,1])m.box(s*(w/2-.158),h*.5,.13,.301,h,.417,crema,M.marble)
  m.box(0,h-.291,.144,w,.727,.428,cal,M.marble)
  if(detalle)letters(m,'CRISOL ALMERÍA',[0,h-.262,.381],[1,0],w-.796,.296,0x694331)
  return true
}

export function* tenorIribarne(world,finca){
  const {city}=world,aljibes=finca(-64.84,-142.54)
  const t=aljibes?.facades?.get(1)?.find(t=>t.title==='Pena El Taranto')
  if(t && !aljibes.facades.has(2) && Math.abs(frente(contorno(aljibes),2).w-14.95)<.1){
    aljibes.facades.delete(1)
    aljibes.facades.set(2,[t])
    aljibes.height=5.874
    aljibes.frentesCentro=[tapia,tapia,tapia,tapia]
    Object.assign(colocar(t,aljibes,2,3.214,5.206),{title:'Peña El Taranto',number:'20',
      kind:'office',street:'Calle Tenor Iribarne',modelo:portada,nombres:['Pena El Taranto','Peña Flamenca El Taranto']})
    const yaw=Math.atan2(t.dz,t.dx),p=(u,v)=>offset(t.wall,u,v,yaw)
    const acceso={access:p(-1.492,2.943),face:t.face,pitch:-.192,carAccess:[-93.896,-157.873]}
    const puerta=p(0,1.161)
    aljibesJayran(city,puerta,yaw,acceso.carAccess)
    // El coche se queda en Tiendas. Los planes terminan junto a la puerta
    // y la vista de calle se detiene antes para ver el rótulo de la Peña.
    const sala=city.rooms.get(districtRooms.jayran)
    const calle={access:puerta,description:sala.name}
    acceso.description='Aljibes de Jayrán · Tenor Iribarne'
    const tramo=[acceso.carAccess,[-91.933,-154.117]]
    connectStreet(city,acceso,...tramo)
    connectStreet(city,calle,...tramo,acceso.access)
    sala.streetWalk=calle.streetWalk
    sala.continueOnFoot=acceso.continueOnFoot=true
    t.arrival=acceso
    macetas(world,t.wall,yaw)
    vistaBarrio(city,'Centro',{...acceso,key:'AljibesJayran',
      roomId:districtRooms.jayran,hour:14.676,nombres:['Aljibes de Jayrán','Aljibes de Jairán','Aljibes árabes',
        'Aljibes árabes de Jayrán','Aljibes árabes de Jairán'],aliases:['Jairán','El Taranto']})
  }
  yield
  const rosa=finca(-85.18,-131.05)
  if(rosa){
    rosa.frentesCentro??=[]
    rosa.frentesCentro[12]=rosa.frentesCentro[13]=casaRosa
  }
  const casa=finca(-77.87,-123.6),fonda=finca(-56.34,-115.78)
  const lista=casa?.facades?.get(8)
  const senior=lista?.find(t=>t.title==='Torreluz Senior'),v=lista?.find(t=>t.title==='Restaurante Valentín')
  // El número 15 está en el frente de piedra tras el quiebro del 19.
  if(senior && v && fonda && !fonda.facades?.has(14)){
    casa.facades.set(8,[v])
    ;(casa.frentesCentro??=[])[8]=pisos
    Object.assign(colocar(v,casa,8,.607,7.618),{modelo:valentin})
    ;(fonda.facades??=new Map()).set(14,[senior])
    ;(fonda.frentesCentro??=[])[14]=crisol
    Object.assign(colocar(senior,fonda,14,10.619,16.573),{title:'Crisol Almería',modelo:hotel,
      nombres:['Torreluz Senior','Hotel Torreluz Senior','Hotel Crisol Almería']})
  }
  yield
}
