import { dintel } from './fachada-puga.js'
import { forecourt } from './forecourt.js'
import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { farolDePared } from './portadas.js'
import { mesaCalle, barril } from './terrazas-centro.js'

const cal=0xfff9ef,marfil=0xefe2ce,hierro=0x312c29,marron=0x846953
const arena=0xe0c8ab,crema=0xf5ebd6

export function casasReal(o){
  const {m,i,w,nivel,cota,detalle}=o
  if(i===18){
    muro(o,0xd99076,arena)
    balcones(o,5,1,{ancho:1.209,persiana:marfil,marco:marfil,curvo:true,tallado:true,corrido:true})
    for(const [x,a] of [[-4.696,1.849],[-1.171,3.656],[2.015,1.654],[4.617,1.741]]){
      const v=cota(x),h=nivel-v-.712
      dintel(m,x,v,nivel-.394,a,detalle)
      vitrina(m,x,v,a-.233,h,detalle,marfil,M.workshops,0,.423+x*.053,x<0)
      if(x>0)paño(m,x,v+h*.517,.103,a-.304,h*.936,0xb9c2c0,M.shutter)
    }
    if(detalle)numero(m,-3.371,nivel-1.144,'5')
  }else{
    muro(o,0xf3e7d8,crema,0x948f88)
    balcones(o,3,1,{marco:marfil,ancho:1.171,bronce:true,persiana:0xb8a084,salida:.422})
    for(const j of [-1,0,1]){
      const x=j*2.236
      porton(m,x,cota(x)-.02,1.417,nivel-cota(x)-.795,detalle,hierro,j!==1)
    }
    if(detalle)farolDePared(m,w*.311,nivel+.477,hierro)
  }
}

export function edificioReal(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,0xefc9ad,arena)
  balcones(o,7,1,{marco:arena,ancho:1.674,persiana:0x96826b,curvo:true,salida:.478})
  const d=6.131,x=(w-d)/2,v=cota(x),h=nivel-v-.879
  porton(m,x,v-.113,d-.187,h,detalle,0x998475,true)
  paño(m,x,v+(h-.337)/2,.151,d-.227,h-.377,0xcebba8,M.shutter,[0,0,d*.843,.928])
  paño(m,x,nivel-.582,.061,d,.606,0xdec4a6,M.marble)
  letters(m,'EDIF.    REAL',[x,nivel-.571,.083],[1,0],4.911,.515,marron)
  if(!detalle)return
  for(const s of [-1,1]){
    const a=x+s*d*.224
    paño(m,a,nivel-1.057,.144,1.226,.297,0x264061)
    letters(m,s>0?'ENTRADA':'SALIDA',[a,nivel-1.056,.161],[1,0],1.034,.215,cal)
  }
  numero(m,w/2-.336,nivel-1.642,'P',0x234463)
  farolDePared(m,-.69,nivel+.845,hierro)
}

// Cinco arcos de piedra sobre el zócalo de azulejo esmaltado. El rótulo
// cuadrado de La Plazuela queda entre los de Casco Antiguo.
export function plazuela(m,t,w,h,detalle){
  const d=w/5,alto=h-1.046,ancho=1.766
  paño(m,0,h*.5-.231,.011,w,h+.471,0x874238,M.brick,[0,0,w/3.2,h/3.2])
  paño(m,0,.353,.018,w,1.261,0xcb9279,M.marble,[0,0,w/1.94,.846])
  if(detalle){
    paño(m,0,.99,.025,w,.078,0xa5735e)
    for(let i=0;i<5;i++){
      const x=d*(i-2)
      for(let j=0;j<18;j++){
        const v=1.098+j*.169,k=j%3
        for(const s of [-1,1]){
          const u=x+s*(1.134+.101*k)
          paño(m,u,v,.021,.303,.155,(i+j+k)%2?0x773733:0x9b493b,M.granito)
        }
      }
    }
  }
  for(let i=0;i<5;i++){
    const x=d*(i-2)
    dintel(m,x,-.044,h-.282,ancho,detalle)
    paño(m,x,h-.724,.096,ancho+.146,.591,cal,M.marble)
    const entrada=i===4
    vitrina(m,x,.014,ancho,alto,detalle,cal,M.grocers,0,.218+.154*i,entrada)
    if(i===1)paño(m,x,alto/2,.132,ancho,alto,cal,M.shutter,[0,0,ancho,alto])
    else{
      paño(m,x,alto/2,.123,ancho,alto,cal,M.rail,[0,0,ancho,alto])
      if(detalle)for(let k=1;k<16;k++)paño(m,x,alto*k/16,.131,ancho,.018,cal,M.metal)
    }
    if(i%2===0){
      letters(m,'CASCO',[x,h-.601,.134],[1,0],1.312,.298,hierro)
      letters(m,'ANTIGUO',[x,h-.842,.134],[1,0],1.417,.274,hierro)
    }
  }
  const u=1.5*d
  m.box(u,h-.776,.097,1.175,1.116,.242,hierro,M.metal)
  letters(m,'LA PLAZUELA',[u,h-.973,.236],[1,0],1.107,.239,cal)
  if(detalle){
    numero(m,u,h-1.618,'9')
    for(const s of [-1,1])for(let j=0;j<8;j++){
      const p=a=>[u+s*(.206+.181*Math.cos(a)),h-.554+.212*Math.sin(a),.238]
      m.tube(p(j*.792),p((j+1)*.792),.013,.013,crema,M.metal,4,false)
    }
  }
  return true
}

function fuente({m,at,prop}){
  // La fuente F8 está al oeste del árbol que ya trae el plano. Un anillo
  // de desagüe separa el apoyo de la bola del labio exterior pulido.
  at(0,0,0,()=>{
    m.post(0,-.17,0,.237,.561,0xa69682,M.granito,24)
    m.post(0,.067,0,.303,.537,0x948878,M.granito,24,.733)
    m.post(0,.367,0,.063,.732,0xdbc19b,M.granito,24,.77)
    m.post(0,.428,0,.039,.77,0xe6ccb2,M.granito,24,.732)
    m.post(0,.466,0,.017,.636,0x544e42,M.metal,24)
    m.post(0,.48,0,.046,.563,arena,M.granito,24)
    m.post(0,.524,0,.009,.514,0x637273,M.water,24)
    for(let j=0;j<3;j++){
      const r=.588+.017*j
      for(let k=0;k<24;k++){
        const p=t=>[r*Math.cos(t*Math.PI/12),.494,r*Math.sin(t*Math.PI/12)]
        m.tube(p(k),p(k+1),.005,.005,0xb09567,M.metal,4,false)
      }
    }
    m.ellipsoid(0,.928,0,.493,.493,.493,0x413e3e,M.granito,24,17)
  })
  prop(0,0,.745,1.423)
}

// Los veladores de la acera de Real miran al lateral del edificio.
// La silla se aborda por detrás de la mesa sin invadir el eje peatonal.
export function veladoresReal(world,b){
  const arbol=world.city.obstacles.cell(-178.901,-30.552).find(o=>o.type==='tree' &&
    Math.hypot(o.x+178.901,o.z+30.552)<.116)
  if(arbol)Object.assign(arbol,{copa:'estrecha',height:7.623,alcorque:true})
  const {x,z,yaw,w}=frente(contorno(b),14)
  forecourt(world,[x,z,yaw],site=>{
    for(const u of [6.39,9.154,12.735,15.604])
      mesaCalle(site,u-w/2,3.378,-Math.PI/2,0,null,0x98816a,.041)
  },12,153)
  forecourt(world,[-180.389,-30.267,0],fuente,2,127)
}

export function mesaTiendas(world,b,i,u,plegada=false){
  const {x,z,yaw,w}=frente(contorno(b),i)
  forecourt(world,[x,z,yaw],site=>{
    mesaCalle(site,u-w/2,plegada?1.126:1.047,-Math.PI/2,0,plegada?false:null,0xe4d9c6,.048)
  },Math.abs(u-w/2)+3,144)
}

export function toneles(world,b){
  const {x,z,yaw}=frente(contorno(b),5)
  forecourt(world,[x,z,yaw],({m,at,prop})=>{
    for(const u of [-2.594,2.68]){
      at(u,.681,0,()=>barril(m,0,0,u<0?0xc27d31:0x953c2d,0xc3a369))
      prop(u,.681,.369,1.093)
    }
  },5,108)
}
