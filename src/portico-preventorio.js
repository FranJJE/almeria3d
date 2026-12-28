import { arcadeTop } from './architecture.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { frente, contorno, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { columna, oculo } from './portadas.js'
import { alzado } from './sebastian-fachadas.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xffeed9,piedra=0xe5ccab,salmon=0xeac09f,madera=0x6a3524
const gris=0x394147,metal=0xa9a69c,azul=0x4f6169,blanco=0xfffbef,negro=0x282e39
const luz=2.612,fondo=2.615,cota=.427

// La galería de la planta baja sigue abierta hacia la plaza. Los arcos
// del piso de arriba corresponden a pares de hojas de madera y cristal.
function cuerpo(m,n,paso,detalle){
  const radio=paso/2-.157
  m.box(0,7.237,-.172,n*paso+.349,4.729,.351,salmon,M.plaster)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*paso
    arcadeTop(m,x,3.126,.188,radio,4.981,.381,.081,salmon,piedra,detalle?18:8)
    for(const s of [-1,1]){
      const u=x+s*paso*.242,w=paso*.433
      ventana(m,u,6.677,.048,w,2.139,madera,azul,detalle,2,true)
      oculo(m,u,7.746,.053,w*.459,madera,azul,detalle,true)
      if(detalle)m.box(u,7.902,.163,.052,.677,.092,madera,M.iroko)
    }
    if(!detalle)continue
    for(let i=0;i<13;i++)m.box(x+paso*(i-6)/13,5.396,.259,.041,.59,.056,gris,M.metal)
    for(let i=0;i<8;i++)m.box(x+paso*(i-3.5)/8,4.759,.253,.099,.183,.158,piedra,M.ashlar)
  }
  m.box(0,4.974,.1,n*paso+.505,.214,.567,cal,M.marble)
  m.box(0,5.694,.299,n*paso+.594,.064,.071,gris,M.metal)
  m.box(0,9.381,.099,n*paso+.943,.234,.749,piedra,M.marble)
  if(detalle)for(let k=0;k<n*5;k++)
    m.box((k+.5-n*2.5)*paso/5,9.137,.134,.187,.263,.536,madera,M.iroko)
}

function arcada({m,city,p,y,a,soffit,rect}){
  const alto=4.872
  for(const x of [-luz,0,luz]){
    columna(m,x,cota,fondo,3.13-cota,.183,piedra,true)
    rect(x,fondo,.52,.52,3.171)
    m.box(x,4.028,fondo,.321,1.874,.374,salmon,M.plaster)
  }
  for(const s of [-1,1]){
    columna(m,s*luz,cota,.232,3.13-cota,.183,piedra,true)
    rect(s*luz,.232,.512,.513,3.178)
    m.at(pose(s*luz,0,fondo/2,-s*Math.PI/2),()=>cuerpo(m,1,fondo,true))
    m.box(s*luz/2,alto-.111,1.392,.459,.067,.219,0xffe6af,M.lamp)
    city.fixture(p(s*luz/2,1.392),y+alto-.247,.691)
  }
  m.at(pose(0,0,fondo,0),()=>cuerpo(m,2,luz,true))
  m.box(0,alto,.5*fondo,luz*2+.24,.181,fondo+.31,cal,M.plaster)
  m.box(0,9.573,.5*fondo,luz*2+.501,.109,fondo+.364,0xad8065,M.marble)
  soffit(0,fondo/2,luz*2+.338,fondo+.374,alto-.093)

  // Tres escalones, y un acceso continuo por el lado de poniente.
  function losa(x,z,w,d,h){
    m.box(x,h/2-.349,z,w,h+.696,d,piedra,M.ashlar)
    m.box(x,h-.039,z,w+.014,.078,d+.018,cal,M.marble)
    city.addStep(...p(x,z),w,d+.004,a,y+h)
  }
  losa(0,1.498,5.817,3.001,cota)
  for(let i=0;i<2;i++)losa(0,3.183+i*.368,5.829+i*.137,.368,cota*(2-i)/3)
  losa(0,3.911,6.037,.361,.035)
  const tramo=4.1,z0=1.415
  const pendiente=t=>cota-t*(cota-.034)
  const pie=(t,lado,h=0)=>[2.909+t*tramo,pendiente(t)+h,z0+lado*1.011]
  m.quad(pie(0,1),pie(1,1),pie(1,-1),pie(0,-1),cal,M.ashlar)
  city.addStep(...p(2.909+tramo/2,z0),tramo,2.024,a,y,u=>pendiente(.5+u/tramo))
  for(const s of [-1,1]){
    m.quad(pie(0,s),pie(0,s,-.57),pie(1,s,-.57),pie(1,s),piedra,M.ashlar)
    for(const h of [.64,.979])m.tube(pie(0,s,h),pie(1,s,h),.032,.032,metal,M.chrome,7)
    for(let i=0;i<=4;i++)m.tube(pie(i/4,s),pie(i/4,s,.996),.026,.026,gris,M.metal,6)
    rect(2.909+tramo/2,z0+1.011*s,tramo,.094,1.411)
  }
}

export function porticoPreventorio(world,b){
  const {x,z,yaw}=frente(contorno(b),13)
  const {p}=forecourt(world,[x,z,yaw],arcada,13.4,177)
  return {puerta:p(1.114,0),yaw,camino:[p(7.721,1.415),p(4.338,1.415),p(1.114,1.174),p(1.114,4.38)]}
}

export function celosia(m,w,base,alto,detalle){
  const altura=alto-base-.389
  paño(m,0,base+altura/2,.056,w-.083,altura,0x405257,M.window)
  for(let j=0;j<=6;j++)m.box((w-.163)*(j/6-.5),base+altura/2,.133,.123,altura,.256,gris,M.metal)
  const n=detalle?41:15
  for(let j=1;j<=n;j++){
    const y=base+(altura-.081)*j/n
    if(detalle)m.box(0,y,.289,w,.072,.287,j%2?0x686b67:0x545e5d,M.metal)
    else paño(m,0,y,.297,w,.227,gris,M.metal)
  }
}

// Banderola de la exposición del juego, visible ya desde el paso de cebra.
export function cartelBahia(m,x,y,z,detalle){
  m.box(x,y,z,2.734,5.279,.116,0x182f47,M.metal)
  const p=(u,v,d=.073)=>[x+u,y+v,z+d]
  paño(m,x,y-1.651,z+.069,2.713,1.974,0x348e98)
  for(const [u,v,h,c] of [[-.897,-.83,1.98,0xe85239],[-.256,-1.152,2.53,blanco],[.581,-1.038,1.747,0xf5bd43]])
    m.tri(p(u-.288,v),p(u+.348,v),p(u+.348,v+h),c,M.plain)
  letters(m,'LA BAHÍA',p(0,2.138),[1,0],2.362,.559,blanco)
  letters(m,'EN MOVIMIENTO',p(0,1.648),[1,0],2.381,.262,blanco)
  letters(m,'ESPACIO 2',p(0,-2.264),[1,0],2.121,.326,blanco)
  if(detalle)for(let i=0;i<5;i++)paño(m,x+.754*Math.cos(i*1.89),y-1.311-i*.163,z+.082,.66,.048,0xc0ebe6)
}

export function salidaArte(m,w,base,detalle){
  cristalera(m,0,base-.077,w*.621,3.441,gris,azul,detalle)
  const d=w*.812
  m.box(0,base+3.598,1.119,d,.318,2.38,blanco,M.plaster)
  m.box(0,base+3.584,2.314,d,.327,.065,gris,M.metal)
  letters(m,'ESPACIO 2',[0,base+3.587,2.356],[1,0],2.521,.244,blanco)
  for(const s of [-1,1]){
    m.tube([s*d*.417,base+4.213,0],[s*d*.417,base+3.707,2.078],.03,.026,gris,M.metal,7)
    m.box(s*1.784,base+3.443,.836,1.306,.034,.141,0xffefcf,M.lamp)
  }
  letters(m,'MUSEO DE ARTE',[0,base+5.729,.062],[1,0],w*.879,.897,gris)
  letters(m,'ALMERÍA',[0,base+4.913,.062],[1,0],w*.64,.649,0x763a26)
  if(!detalle)return
  m.box(-3.147,base+1.391,.069,.721,1.034,.089,negro,M.metal)
  letters(m,'MUSEO',[-3.147,base+1.653,.134],[1,0],.587,.133,blanco)
  letters(m,'SALIDA',[-3.147,base+1.488,.134],[1,0],.587,.127,blanco)
  for(const s of [-1,1])paño(m,-3.147,base+1.186+s*.047,.137,.512,.031,cal)
}

function hotel({m,base,top,w,y,detalle}){
  const dintel=base+7.82,bajo=base+3.14
  paño(m,0,(y+top)/2,0,w,top-y,0xe1b7a0,M.brick,[0,0,w/3,(top-y)/3])
  paño(m,0,(y+bajo)/2,.028,w,bajo-y,0xa8907f,M.granito,[0,0,w/2,(bajo-y)/2])
  const n=w>20?11:3,d=w/(n+.248)
  for(let i=0;i<n;i++){
    const x=d*(i-(n-1)/2),k=i%3===0?1.158:1.689
    ventana(m,x,(dintel+y)/2,.094,k,dintel-y,negro,azul,detalle,k<1.3?1:2,true)
    if(detalle){
      m.box(x,bajo,.151,k,.106,.161,negro,M.metal)
      m.box(x,dintel-.712,.126,k,1.434,.064,gris,M.shutter)
    }
    for(let j=0;j<6;j++){
      const c=dintel+.441+(j+.5)*(top-dintel-.521)/6
      // A distancia basta el hueco de cristal para leer las seis hileras.
      if(detalle)paño(m,x,c,.036,1.486,1.986,0x673d2e)
      paño(m,x,c,.057,1.281,1.817,(i+j*3)%5?0x435566:0x647582,M.window)
      if(detalle){
        m.box(x+.703,c,.155,.095,1.946,.237,0xb36643,M.brick)
        m.box(x,c-.943,.148,1.482,.108,.223,metal,M.metal)
        paño(m,x,c+.511,.079,1.28,.074,negro)
      }
    }
  }
  for(let j=0;j<7;j++)paño(m,0,dintel+.239+j*(top-dintel-.293)/6,.027,w,.086,0x734937)
  m.box(0,top-.074,.058,w,.235,.293,0xc5b6a4,M.marble)
}

export function hotelMedina(city){
  const b=city.blocks.cell(763.78,409.08).find(b=>b.name==='Hotel NH Ciudad de Almería')
  if(!b)return
  for(const i of [0,1])alzado(city,b,i,hotel)
}
