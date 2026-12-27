import { casaAcosta, fondo, hueco } from './casas-hercules.js'
import { numeroPlaza } from './casas-santo-domingo.js'
import { arcoPiedra, medioPunto } from './catedral-piedra.js'
import { vuelo } from './escaparates-centro.js'
import { alturaZocalo, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { cuarterones, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xf5ebd8,piedra=0xe6ccac,ocre=0xc6a980,forja=0x332c28,verde=0x2d5948

function veinte(datos){
  const {m,y,w,cota,top,detalle}=datos
  const nivel=top-9.574
  fondo(datos,0xe8c389,cal)
  paño(m,0,(y+nivel)/2,.027,w,nivel-y,0xe4c999,M.plaster)
  cuarterones(m,-.976,cota(-.976)-.061,.063,1.38,3.187,0x522d22,detalle)
  paño(m,-2.671,nivel-2.014,.054,1.495,3.96,0x66544a,M.shutter)
  paño(m,1.913,nivel-2.279,.049,3.192,4.217,0x3f3532,M.shutter,[0,0,3.11,4.164])
  m.box(0,(top+y)/2,.156,.406,top-y-.351,.272,cal,M.ashlar)
  for(const x of [-1.912,1.912])for(let i=0;i<3;i++){
    const v=nivel+i*3.042
    vuelo(m,x,v,3.337,.624,cal,detalle)
    ventana(m,x,v+1.246,.073,2.117,2.348,0x5d402c,0x556b82,detalle,3,true)
    if(detalle)m.box(x,v+2.494,.154,2.374,.107,.342,cal,M.marble)
  }
  if(detalle)numeroPlaza(m,.032,cota(0)+2.537,'20')
}

function balcones(datos){
  const {m,w,top,detalle,b}=datos,dieciocho=b.cz> -20
  const color=dieciocho?0xc6af99:0xf0dfc7
  fondo(datos,color,dieciocho?ocre:piedra)
  const nivel=top-3.694
  m.box(0,nivel-.242,.072,w,.193,.196,color,M.ashlar)
  for(const j of [-1,0,1]){
    const x=w*.309*j
    hueco(datos,x,nivel,1.37,2.637,'balcon',dieciocho?ocre:piedra,0x554633,false)
    if(!detalle)continue
    for(const s of [-1,1])m.box(x+s*.641,nivel-.285,.168,.212,.499,.231,ocre,M.ashlar)
    m.box(x,nivel+2.888,.166,2.096,.153,.326,piedra,M.ashlar)
    if(dieciocho)paño(m,x,nivel+1.313,.156,1.386,2.622,0x765d46,M.shutter)
  }
}

// La finca del 18 mantiene tres balcones y el frente tapiado.
function dieciocho(datos){
  const {m,w,top,y,detalle,cota}=datos
  fondo(datos,0xc3ac98,ocre)
  const base=cota(0),dintel=top-.94
  hueco(datos,-3.237,base+.341,1.497,dintel-base-.341,'reja',ocre,0x5e493a,false)
  for(const [x,ancho] of [[-.54,1.61],[3.233,1.575]]){
    const v=(dintel+y)/2
    paño(m,x,v,.039,ancho+.337,dintel-y+.37,0x9c8068,M.ashlar)
    paño(m,x,v,.072,ancho,dintel-y,0xb4a49a,M.plaster,[0,0,.531,1.217])
  }
  if(detalle){
    numeroPlaza(m,.703,base+2.619,'18')
    for(const s of [-1,1])m.box(s*w*.47,(y+top)/2,.072,.296,top-y,.118,ocre,M.ashlar)
  }
}

// La referencia de la placa es la fotografía exterior de la parcela.
function dieciseis(datos){
  const {m,y,w,cota,top,detalle}=datos,v=top-3.695
  balcones(datos)
  paño(m,0,(v+y)/2,.021,w,v-y,0xf6e5d1,M.ashlar,[0,0,w/4.2,(v-y)/4.2])
  hueco(datos,-.665,cota(-.665)-.036,1.649,v-cota(-.665)-.881,'reja',piedra,0x604633,false)
  hueco(datos,1.88,cota(1.88)-.066,1.736,v-cota(1.88)-.985,'puerta',piedra,cal,false)
  hueco(datos,-3.072,cota(-3)+.778,1.471,v-cota(-3)-1.673,'reja',piedra,cal,false)
  if(!detalle)return
  numeroPlaza(m,3.136,cota(3)+2.415,'16')
  const h=cota(.618)+2.736
  m.box(.618,h,.171,.683,.499,.062,0xfffcf4,M.marble)
  letters(m,'EDUCACIÓN ESPECIAL',[.618,h+.127,.211],[1,0],.604,.065,verde)
  letters(m,'JESÚS',[.618,h-.065,.212],[1,0],.361,.137,verde)
}

function quince(datos){
  const {m,y,w,cota,top,detalle}=datos,nivel=top-11.982,marco=0x872933
  fondo(datos,0xde8f88,cal)
  paño(m,0,(y+nivel)/2,.024,w,nivel-y,0xf2bd95,M.plaster)
  const bajo=cota(0)-.052
  for(const x of [-4.322,.945,5.046]){
    const r=x>2?1.524:1.817
    medioPunto(m,x,bajo,.049,r,1.625,0x633f37,M.plaster,detalle)
    arcoPiedra(m,x,bajo+1.625,.063,r,.129,.169,0xebad8c,detalle)
    if(x===.945)cuarterones(m,x,bajo,.106,1.42,2.578,0x824e3b,detalle)
    else paño(m,x,bajo+1.122,.086,r*1.526,2.244,0x947e6a,M.shutter)
  }
  for(const s of [-1,1]){
    m.box(s*w*.273,(top+nivel)/2,.117,.371,top-nivel,.269,cal,M.ashlar)
    for(let i=0;i<4;i++){
      const v=nivel+i*2.888
      ventana(m,s*w*.377,v+1.49,.044,2.303,1.863,cal,0x735b58,detalle)
      paño(m,s*w*.377,v+1.721,.157,2.193,1.294,0xe5d6cd,M.shutter)
    }
  }
  for(let i=0;i<4;i++){
    const v=nivel+i*2.888
    vuelo(m,0,v,7.318,.777,marco,detalle)
    ventana(m,0,v+1.236,.055,5.579,2.378,0x794645,0x6a707b,detalle,5,true)
    if(i>1)paño(m,0,v+1.786,.813,7.271,1.584,0x864440,M.window,[0,0,3,1])
  }
  if(detalle)numeroPlaza(m,1.919,bajo+2.229,'15')
}

function once(datos){
  const {m,y,w,top,cota,detalle}=datos
  fondo(datos,0xf5ebda,0xcab395)
  const base=cota(0)+.761
  paño(m,0,(base+y)/2,.022,w,base-y,0xb3937c,M.stone,[0,0,w/3.727,.523])
  for(const s of [-1,1]){
    const x=s*3.481,v=cota(x)+.197
    hueco(datos,x,v,1.635,top-v-1.383,'reja',piedra,0x514139,false)
    m.box(s*(w/2-.133),(y+top)/2,.043,.266,top-y,.137,ocre,M.ashlar)
  }
  hueco(datos,.708,cota(.708)-.024,1.385,2.964,'puerta',piedra,0x694331,false)
  m.box(.708,cota(.708)+3.218,.133,1.928,.157,.396,ocre,M.ashlar)
  if(detalle)numeroPlaza(m,1.772,cota(.708)+2.538,'11')
}

function trece(datos){
  const {m,y,w,b,top,detalle,cota}=datos,alto=b.minHeight>0
  const nivel=alto?y:top-6.377
  fondo(datos,0xe5b14c,0xf5cb68)
  if(!alto){
    const base=cota(0)
    cuarterones(m,1.124,base-.096,.057,1.491,3.012,0x352922,detalle)
    paño(m,1.124,base+1.452,.192,1.529,2.931,forja,M.rail,[0,0,1.622,3.011])
    if(detalle)numeroPlaza(m,2.131,base+2.335,'13')
    for(const x of [-3.201,3.741]){
      const v=cota(x)
      paño(m,x,v+1.683,.045,2.917,3.463,0xb39472,M.shutter,[0,0,2.931,3.393])
    }
    m.box(0,nivel-.12,.113,w,.198,.294,0xffcb66,M.ashlar)
  }
  const h=(top-nivel-.321)/2
  for(let i=0;i<2;i++)for(const s of [-1,1]){
    const v=nivel+i*h
    const x=s*.975
    ventana(m,x,v+h*.506,.093,1.489,h*.781,cal,0x3e3936,detalle,2,true)
    m.box(x,v+h*.216,.231,1.423,h*.25,.094,forja,M.rail)
    const u=s*3.475
    ventana(m,u,v+h*.487,.065,2.208,h*.82,0x774131,0x7f8186,detalle,3)
    vuelo(m,u,v+.192,2.891,.677,0xe6b153,detalle)
    if(!alto && !i && s===1)ventana(m,u,v+h*.537,.683,2.828,h*.869,cal,0x84949b,detalle,3,true)
  }
  if(detalle)for(const x of [-1.867,0,1.867])m.box(x,(top+nivel)/2,.125,.153,top-nivel,.257,cal,M.ashlar)
}

export function portalesAcosta(city,finca){
  casaAcosta(city,finca,[-385.945,1.975,7,4.676,1,[5],once,[5,.708,1.385,'11']])
  const pisos=finca(-396.39,8.115)
  if(pisos){
    alturaZocalo(city,pisos,10.691)
    casaAcosta(city,finca,[-396.39,8.115,14,10.691,3,[12],trece,[12,1.124,1.491,'13']])
    for(const t of sobreZocalo(city,pisos))(t.frentesCentro??=[])[6]=trece
  }
  casaAcosta(city,finca,[-414.665,-14.84,13,13.774,4,[6],veinte,[6,-.976,1.38,'20']])
  casaAcosta(city,finca,[-398.565,-23.2,13,8.484,2,[5],dieciseis,[5,1.88,1.736,'16']])
  casaAcosta(city,finca,[-409.365,7.935,8,16.062,5,[6],quince,[6,.945,1.42,'15']])
  const b=finca(-406.43,-17.2)
  if(!b)return
  alturaZocalo(city,b,4.52)
  casaAcosta(city,finca,[-406.43,-17.2,10,4.52,1,[4],dieciocho,[4,-.54,1.61,'18']])
  for(const t of sobreZocalo(city,b)){
    t.height=8.73
    t.levels=1
    ;(t.frentesCentro??=[])[5]=balcones
  }
}
