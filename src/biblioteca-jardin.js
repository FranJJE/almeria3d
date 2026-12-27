import { M } from './mesh.js'
import { clamp, inside, mix, offset, pose, smooth } from './math.js'
import { letters } from './lettering.js'
import { paving, ribbon } from './suelo.js'
import { paño } from './levante-arquitectura.js'

const reja=0x323434,gris=0xbcb8af,tierra=0x736344
const pizarra=0x847e76

function piso(site,forma){
  const {city,p,m,y,a}=site,{cota,real,q}=forma
  const borde=real?[[-18,5.697],[24.25,5.478],[50.89,4.677],[68.283,2.52],[69.637,2.443]]:
    [[-10.54,4.73],[22.87,4.73]]
  const frente=real?[[-18,-.34],[-9.74,-.34],[-9.74,-8.316],[40.633,-8.316],[40.633,-1.23],[69.637,-1.23]]:
    [[-10.54,-.229],[-7.419,-.229],[-7.419,-6.228],[20.26,-6.228],[20.26,0],[22.87,0]]
  const acera=[...frente,...borde.toReversed()]
  const [u0,z0]=q(14,-2),[u1]=q(26,0)
  const altura=(u,v)=>{
    const h=site.h(u,v)+y
    const centro=smooth(u0-2,u0,u)*(1-smooth(u1,u1+2,u))
    const r=centro*(1-smooth(real?-.37:-.886,real?3.11:1.75,v))
    return mix(h+.131,Math.max(h-.021,cota),r)
  }
  const on=(u,v,t=0)=>[u,altura(u,v)-y+t,v]
  const suelo={...site,on}
  const [l]=borde[0],[r]=borde.at(-1),d=(l+r)/2
  city.addStep(...p(d,0),r-l,18.436,a,0,(x,z)=>inside(x+d,z,acera)?altura(x+d,z):null)
  paving(suelo,acera,0x948983,M.granito,-.002,1.563,[],1.133)
  ribbon(suelo,borde,.198,0xc0bcae,M.granito,.012,false,.124)
  // Loseta mixta de granito y árido rojizo. Al este se estrecha hasta
  // el aparcabicis, frente a la pequeña mediana de la calle.
  const final=x=>{
    const i=clamp(borde.findIndex(([u])=>u>=x),1,borde.length-1)
    const [u,v]=borde[i-1],[t,z]=borde[i]
    return v+(z-v)*(x-u)/(t-u)-.118
  }
  const n=Math.ceil((r-l)/.816),paso=(r-l)/n
  for(let i=0;i<n;i++){
    const x=l+i*paso+.008,u=x+paso-.016
    const limite=final(x),desde=real?-.262:-.172
    for(let b=desde,j=0;b<limite-.036;b+=.548,j++){
      const v=Math.min(b+.533,limite)
      m.quad(on(x,v,.009),on(u,v,.009),on(u,b,.009),on(x,b,.009),
        (i+3*j)%7?0xc2b0a4:0xbba79a,M.granito,[0,0,.81,.54])
    }
  }
  for(const x of (real?[3.881,26.517,44.764]:[-1.956,15.419])){
    const z=final(x)-.378
    m.at(pose(...on(x,z,.021)),()=>{
      m.box(0,0,0,.654,.028,.452,0x585450,M.metal)
      for(let j=-4;j<=4;j++)m.box(j*.063,.016,0,.021,.015,.387,reja,M.metal)
    })
  }
  return {altura,on,final}
}

function verja(site,suelo,l,r,z,v,alto=1.859){
  const {m,a,p,city}=site,d=Math.hypot(r-l,v-z),ang=Math.atan2(v-z,r-l)
  const parte=Math.max(1,Math.round(d/2.331)),n=Math.round(d/.159)
  const pos=(u,h)=>suelo.on(l+(r-l)*u,z+(v-z)*u,h)
  for(let i=0;i<=parte;i++){
    m.post(...pos(i/parte,-.071),alto+.106,.042,reja,M.metal,6)
    if(i===parte)break
    for(const k of [.128,.859,alto-.062])m.tube(pos(i/parte,k),pos((i+1)/parte,k),.022,.022,reja,M.metal,5,false)
  }
  for(let i=1;i<n;i++)m.post(...pos(i/n,.119),alto-.099,.013,reja,M.metal,5)
  city.solid(...p((l+r)/2,(z+v)/2),d,.101,a+ang,alto)
}

function corredor(site,forma,suelo){
  const {m,p,a,city}=site,{q,real}=forma
  const [,z]=q(0,1.914)
  const [l]=q(-9.813,0),[r]=q(42.061,0)
  const [izq,der]=real?[18.531,24.118]:[8.51,13.631]
  for(const [x,u] of [[l,izq],[der,r]])verja(site,suelo,x,u,z,z)
  for(const x of [l,r])verja(site,suelo,x,x,z,q(0,x===l?-1.065:-12.361)[1])
  for(const [x,s] of [[izq,-1],[der,1]]){
    const y=suelo.altura(x,z)
    city.fixture(p(x,z+.236),y+2.644,.288)
    m.at(pose(x,y-site.y,z),()=>{
      m.box(0,1.204,0,.108,2.539,.104,reja,M.metal)
      m.ellipsoid(0,2.622,0,.177,.196,.177,0xffffed,M.lamp,10,7)
      m.box(s*.799,.071,.058,1.481,.034,.063,gris,M.metal)
    })
    verja(site,suelo,x,x+s*1.632,z-.116,z-.116)
    if(s===1){
      m.at(pose(x+.713,y-site.y,z+.104),()=>{
        m.box(0,1.588,0,1.116,.637,.053,0x304641,M.metal)
        paño(m,0,1.588,.032,1.053,.578,0xefeee1)
        for(const [t,h] of [['BIBLIOTECA',1.701],['VILLAESPESA',1.486]])
          letters(m,t,[0,h,.046],[1,0],.981,.163,0x284b41)
      })
    }
  }
  // El patio entre la sala de lectura y las oficinas tiene su propia
  // cancela, retranqueada respecto del frente de Hermanos Machado.
  if(real){
    const fondo=-2.977,fin=47.774
    verja(site,suelo,r,fin,fondo,fondo,2.127)
    m.at(pose(...suelo.on(r,fondo)),()=>{
      m.box((fin-r)/2,1.971,0,fin-r,.161,.12,reja,M.metal)
      m.box((fin-r)/2,1.017,0,.082,2.052,.124,reja,M.metal)
      m.box(.188,1.579,.082,.226,.36,.078,gris,M.metal)
      m.box(4.611,1.746,-3.851,2.273,3.951,4.225,0xf2e5d6,M.plaster)
      m.box(4.611,3.681,-3.851,2.33,.092,4.317,0xb88366,M.marble)
      paño(m,4.614,1.279,-1.728,1.635,2.364,0xa58a71,M.shutter)
    })
    city.solid(...p(r+4.611,fondo-3.851),2.273,4.225,a,3.997)
  }
  // Armario ventilado junto al aparcamiento. La planta compacta lo
  // desplaza al extremo de la verja para dejar libre el giro de la rampa.
  const [x,v]=q(real?30.235:40.43,.816)
  m.at(pose(...suelo.on(x,v)),()=>{
    m.box(0,1.178,0,1.345,2.46,1.001,0xb9a489,M.plaster)
    m.box(0,2.458,0,1.26,.596,.991,0x4a4b4b,M.metal)
    for(let i=0;i<5;i++)m.box(0,2.214+i*.128,0,1.415,.056,1.112,0xa49483,M.metal)
    paño(m,0,1.565,.519,.788,.996,0xf6f5ea,M.metal)
    letters(m,'P',[0,1.672,.53],[1,0],.679,.724,0x2d4669)
    paño(m,0,1.215,.533,.477,.042,0x2d4669)
    for(const s of [-1,1])m.tube([.229,1.215,.534],[.132,1.215+s*.083,.534],.021,.021,0x2d4669,M.metal,4)
  })
  city.solid(...p(x,v),1.365,1.006,a,2.791)
  forma.cancel=[(izq+der)/2,z]
}

function parterre(site,suelo,contorno){
  const base={...site,on:suelo.on}
  paving(base,contorno,tierra,M.dirt,.187,1.44)
  ribbon(base,contorno,.184,pizarra,M.granito,.224,true,.288)
  const [x,z]=contorno[0],[u,v]=contorno[1]
  const n=Math.ceil(Math.hypot(u-x,v-z)/.794)
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    const [a,y,b]=suelo.on(x+(u-x)*t,z+(v-z)*t-.431,.34)
    site.m.ellipsoid(a,y,b,.569,.37+site.rng()*.19,.441,i%4?0x40603c:0x51693e,M.grass,7,5)
  }
}

function banco(site,suelo,forma){
  const {city,a,p,rect,m}=site
  const [x,z]=forma.real?[35.543,2.639]:[16.449,.751]
  const asiento=city.prop('bench',...p(x,z),a+Math.PI,.466,.926)
  asiento.y=suelo.altura(x,z)
  asiento.finish={family:'forja',paint:reja}
  rect(x,z,1.916,.592,.937)
  const mesa=1.672
  m.at(pose(...suelo.on(x+mesa,z+.119)),()=>{
    m.post(0,0,0,.613,.077,reja,M.metal,8)
    m.box(0,.622,0,.878,.064,.589,gris,M.granito)
    for(const [i,c] of [0x205d70,0xb47545,0x8e3233].entries()){
      m.at(pose(0,.655+i*.048,0,(i-1)*.178),()=>{
        m.box(0,.024,0,.323,.046,.263,c,M.cloth)
        paño(m,0,.024,.134,.309,.031,0xf1dfbc)
        m.box(.103,.018,.162,.024,.011,.078,c,M.cloth)
      })
    }
  })
  rect(x+mesa,z+.119,.898,.61,.787)
  forma.asiento=asiento
  forma.banco=offset([asiento.x,asiento.z],0,-.897,asiento.yaw)
}

export function jardinBiblioteca(site,forma){
  const {m,p,city}=site,{q,real}=forma
  const suelo=piso(site,forma)
  corredor(site,forma,suelo)
  for(const cuadro of [
    [[-8.912,1.373],[.101,1.373],[.101,-.518],[-8.912,-.518]],
    [[2.765,1.373],[14.799,1.373],[13.001,-1.891],[10.61,-2.241],[7.753,-.427],[4.809,-2.602]],
    [[26.163,1.333],[38.774,1.333],[38.787,-3.117],[34.254,-.873],[27.468,-1.478]]
  ])parterre(site,suelo,cuadro.map(a=>q(...a)))
  const sitios=real?[-6.181,1.375,8.483,15.986,26.113,32.451,42.68,54.127,63.816]:[-2.782,7.085,20.796]
  for(const u of sitios){
    const z=suelo.final(u)-.832
    if(city.collision(...p(u,z),.706))continue
    const planta=city.prop('tree',...p(u,z),site.a,.184,real?5.684:4.617)
    planta.copa='naranjo'
    planta.anchoCopa=real?2.185:1.664
    planta.y=suelo.altura(u,z)
    m.at(pose(...suelo.on(u,z)),()=>{
      m.box(0,.019,0,1.126,.04,1.038,tierra,M.dirt)
      for(const s of [-1,1]){
        m.box(s*.585,.042,0,.079,.063,1.132,gris,M.granito)
        m.box(0,.042,s*.54,1.132,.063,.071,gris,M.granito)
      }
    })
  }
  if(real){
    const farola=city.streetProps.find(o=>o.type==='lamp' && Math.hypot(o.x-318.16,o.z-466.81)<.1)
    if(farola){
      farola.height=7.487
      farola.finish={family:'costa',paint:0x9a968c}
      farola.y=suelo.altura(38.79,4.52)
    }
  }
  banco(site,suelo,forma)
}
