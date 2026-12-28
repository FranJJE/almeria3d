import { escaparates } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { toldo, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { clamp, pose } from './math.js'
import { M, UP } from './mesh.js'
import { mesaCalle } from './terrazas-centro.js'
import { ventana } from './ventanas.js'

const granate=0x9e2736,crema=0xf5dfb6,roble=0x7f3823,aluminio=0xd6d2c3
const teja=0xad6951,marfil=0xfff9ea,vidrio=0x56595a

function barra(m,w,detalle){
  if(!detalle){
    paño(m,0,1.351,.063,w-.059,2.714,marfil,M.grocers,[.004,.003,.996,.247])
    paño(m,0,3.126,.116,w,.526,granate)
    letters(m,'LUBRÍN',[0,3.12,.129],[1,0],w-.451,.486,crema)
    return
  }
  const n=3,d=w/n
  for(let i=0;i<n;i++){
    const u=(i-1)*d
    vitrina(m,u,.223,d-.115,2.489,detalle,roble,M.grocers,0,.194+.307*i,i===0)
    m.box(u,.054,.084,d-.042,.497,.196,roble,M.iroko)
    m.box(u,1.023,.141,d,.091,.064,aluminio,M.chrome)
  }
  m.box(0,3.126,.163,w*.875,.619,.289,granate,M.metal)
  paño(m,0,3.136,.315,w*.85,.547,0xffd470,M.lamp)
  letters(m,'CAFETERÍA   LUBRÍN',[0,3.134,.334],[1,0],w*.724,.479,0x76232b)
  toldo(m,0,2.892,w,1.138,granate,'LUBRÍN')
  m.box(-w/2+.033,1.35,.174,.201,3.552,.358,marfil,M.marble)
}

function bajos({m,i,w,y,nivel,filas,cota,detalle,semilla}){
  paño(m,0,(nivel+y)*.5,0,w,nivel-y,crema,M.marble,[0,0,w/3,(nivel-y)/3])
  if(i===2){
    const l=w/2-3.359
    m.at(pose(l,cota(l),0,0),()=>barra(m,6.612,detalle))
    escaparates(m,w,cota,nivel,[{l:w-6.764,r:w}],semilla,detalle)
  }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,nivel-.097,.072,w,.214,.201,teja,M.brick)
}

function miradores(datos){
  const {m,b,w,base,top,nivel,plantas,detalle,semilla,i}=datos
  if(!b.minHeight)bajos(datos)
  const bajo=b.minHeight?base:nivel,pisos=plantas-(b.minHeight?0:1),alto=top-bajo
  paño(m,0,(bajo+top)/2,0,w,alto,teja,M.brick,[0,0,w/3.3,alto/3.3])
  if(w<2.312)return
  const paso=alto/pisos
  if(!detalle || (b.minHeight && i>9 && i<24)){
    for(let j=0;j<pisos;j++)paño(m,0,bajo+paso*j+1.896,.028,w-.584,1.495,vidrio,M.window)
    return
  }
  const n=Math.max(1,Math.round(w/3.474))
  for(let j=0;j<pisos;j++){
    const y=bajo+j*paso
    paño(m,0,y+.142,.237,w+.054,.284,0x924e39,M.brick)
    for(let k=0;k<n;k++){
      const x=w*((k+.5)/n-.5),l=w/n-.357,sem=(semilla+7*j+3*k+i)%13
      const abierto=sem%5===1,z=abierto?.083:.183
      if(!abierto)paño(m,x,y+.67,z,l,1.004,teja,M.brick)
      ventana(m,x,y+1.919,z,l-.043,1.531,aluminio,vidrio,j<3,3)
      if(!abierto){
        const h=.214+sem*.096
        paño(m,x,y+2.663-h/2,z+.112,l-.13,h,sem%2?crema:0xc39c7c,M.shutter,[0,0,l,h])
      }else{
        m.box(x,y+.196,.289,l,.181,.651,crema,M.marble)
        paño(m,x,y+.743,.578,l,1.044,0x483a35,M.rail)
        m.box(x,y+1.217,.566,l,.066,.082,aluminio,M.metal)
        m.box(x,y+2.695,.326,l,.146,.681,0x996543,M.cloth)
      }
    }
  }
}

// La rampa de Alberti sube desde el sur hasta las cristaleras. El lado
// norte de la esquina ya está más alto. El pasamanos acaba antes del giro.
function rampa({m,city,p,y,a,h,rect}){
  const alto=.204,fin=4.898,pie=h(fin,.85)+.017
  const cota=x=>alto+(pie-alto)*clamp((x+.618)/(fin+.618),0,1)
  const v=1.644
  for(const [l,r] of [[-4.522,-.618],[-.618,fin]]){
    const A=cota(l),B=cota(r)
    m.quad([l,A,v],[r,B,v],[r,B,0],[l,A,0],0xd4907c,M.tile,[0,0,r-l,v],UP)
    m.quad([l,-.854,v],[r,-.854,v],[r,B,v],[l,A,v],0x9c5e51,M.marble)
    const x=(l+r)/2
    city.addStep(...p(x,v/2),r-l+.003,v,a,y,u=>cota(u+x))
    for(const z of [.482,.917])m.tube([l,A+z,v],[r,B+z,v],.038,.038,granate,M.metal,6)
    for(let i=0;i<4;i++){
      const u=l+(r-l)*i/4
      m.post(u,cota(u),v,.935,.039,granate,M.metal,7)
    }
    rect(x,v,r-l,.085,1.119)
  }
}

// En esta esquina la baldosa cae tanto hacia el sur como hacia el
// bordillo. Prolongar el nivel de las dos sillas hasta el sitio donde
// se pone en pie el jugador y bajar por el mismo plano que se dibuja.
function descanso({m,p,h,y,a,city},centro,fondo,altura){
  const l=centro-1.144,r=centro+1.144,fin=r+1.382,salida=fondo+1.247
  const lejos=salida+1.88,suelo=h(centro,fondo)+altura
  const cota=(x,z)=>{
    const caida=Math.max(0,(x-r)/(fin-r),(z-salida)/(lejos-salida))
    return suelo+(h(x,z)+.014-suelo)*caida
  }
  const xs=[l,centro,r,fin],zs=[fondo+.634,salida,lejos]
  const q=(x,z)=>[x,cota(x,z),z]
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const u=xs[i-1],v=xs[i],b=zs[j-1],d=zs[j]
    const A=q(u,b),B=q(u,d),C=q(v,d),D=q(v,b)
    m.quad(A,B,C,D,0xc7a68c,M.tile,[0,0,d-b,v-u],UP)
    city.addStep(...p((u+v)/2,(b+d)/2),v-u,d-b,a,y,(x,z)=>{
      const tx=.5+x/(v-u),tz=.5+z/(d-b)
      return (1-Math.max(tx,tz))*A[1]+Math.min(tx,tz)*C[1]+
        (tz>tx?(tz-tx)*B[1]:(tx-tz)*D[1])
    })
  }
}

export function barLubrin(world){
  const {city}=world,real=city.survey,finca=fincasCentro(city)
  const b=real?finca(345.71,565.03):finca(319.88,540.79)
  if(!b)return
  const t=real?b.facades?.get(3)?.find(t=>t.title==='Lubrín'):
    alta(city,b,3,4.131,13.119,'cafe','Lubrín','9',undefined,'Calle Rafael Alberti')
  if(!t)return
  t.modelo=(m,t,w,h,detalle)=>{barra(m,w,detalle);return true}
  t.nombres=['Bar Lubrín','Cafetería Lubrín','Cervecería Lubrín']
  t.number='9'
  if(real){
    b.frentesCentro=[,,bajos,bajos]
    const alto=finca(347.43,566.13)
    if(alto?.minHeight)alto.frentesCentro=alto.points.map(()=>miradores)
  }else b.frentesCentro=[,,,miradores]
  const a=Math.atan2(t.dz,t.dx)
  const site=forecourt(world,[...t.wall,a],s=>{
    if(real)rampa(s)
    const v=real?3.132:1.381
    const centro=real?.815:1.538,altura=.052
    s.silla=mesaCalle(s,centro,v,-Math.PI/2,0,null,0xeee7d9,altura)
    if(real)descanso(s,centro,v,altura)
    mesaCalle(s,real?-2.082:-1.546,v,-Math.PI/2,1,null,0xeee7d9,.052)
    for(const u of [-2.386,2.386])city.fixture(s.p(u,1.197),s.y+2.393,.362)
  },15,151)
  return {t,p:site.p,silla:site.silla}
}
