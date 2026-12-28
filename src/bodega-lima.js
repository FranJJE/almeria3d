import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { barril } from './terrazas-centro.js'

const nogal=0x66341e, reja=0x342e2c, sillar=0xe6c79c, cal=0xffecd0, fondo=.471

// En Lima los dos ventanales son más anchos y bajos que la puerta.
// La rejería del montante se abre en abanico bajo el arco rebajado.
function vano(m,x,y,r,puerta,detalle){
  const n=detalle?12:6,p=(i,d,z)=>[x+(r+d)*Math.cos(i*Math.PI/n),y+(.414+d)*Math.sin(i*Math.PI/n),z]
  for(let i=0;i<n;i++){
    m.tri(p(i,0,.074),p(i+1,0,.074),[x,y,.074],0x413021,M.window)
    m.quad(p(i+1,0,.143),p(i,0,.143),p(i,.152,.143),p(i+1,.152,.143),i%2?sillar:cal,M.marble)
    if(detalle && i%2===1)m.tube([x,y,.118],p(i,0,.118),.019,.017,reja,M.metal,4,false)
  }
  const bajo=puerta?-.035:1.168,h=y-bajo
  paño(m,x,y-h/2,.063,2*r,h,nogal,M.iroko)
  for(const s of [-1,1]){
    const u=x+s*r
    m.box(u+s*.072,y/2-.133,.076,.147,y+.262,.161,cal,M.marble)
    paño(m,x+s*r/2,y-h/2,.079,r-.132,h-.152,puerta?0x43322b:0x9b8270,M.window)
    if(detalle && puerta)m.box(x+s*.087,1.115,.137,.036,.549,.077,0xc0a469,M.chrome)
  }
  m.box(x,y,.115,r*2+.121,.081,.078,reja,M.metal)
  if(puerta)return
  m.box(x,bajo,.132,r*2+.16,.135,.285,sillar,M.marble)
  if(!detalle)return
  for(let j=-5;j<=5;j++)m.box(x+j*r/5.48,y-h/2,.132,.029,h,.044,reja,M.metal)
  for(const s of [-1,1]){
    const c=x+s*r*.474
    const q=i=>[c+.25*Math.cos(i*Math.PI/6),y-h/2+.31*Math.sin(i*Math.PI/6),.161]
    for(let i=0;i<12;i++)m.tube(q(i),q(i+1),.019,.019,reja,M.metal,4,false)
  }
}

function bodega(m,t,w,h,detalle){
  paño(m,0,h/2-.192,.029,w,h+.403,sillar,M.ashlar,[0,0,w/2.431,h/2.431])
  vano(m,0,2.185,.678,true,detalle)
  for(const [x,y] of t.toneles){
    vano(m,x,2.093,1.037,false,detalle)
    m.at(pose(x,y,fondo),()=>{
      barril(m,0,0,0xaa5e2e,0xbe733d)
      m.box(0,1.1,0,1.119,.061,.738,0xc07b41,M.iroko)
    })
  }
  m.box(0,2.753,.108,w,.111,.193,cal,M.marble)
  m.box(0,3.051,.193,5.336,.561,.315,0x2d2322,M.iroko)
  letters(m,'BODEGA ANK VICENTE',[0,3.048,.36],[1,0],4.957,.438,cal,null,M.backlit)
  return true
}

export function bodegaLima(city,finca){
  let t,portal
  if(city.survey){
    const b=finca(1273.29,528.79),fila=b?.facades?.get(2)
    if(!fila || fila.length!==2 || fila[1].title!=='Bodega Ank Vicente')return
    // Mantener las dos fichas antiguas en el tramo saliente, con sitio
    // para los tres arcos y el acceso independiente de los vecinos.
    fila[0].anterior={nombre:'Calle Lima, 57',p:fila[0].wall}
    fila[1].anterior={nombre:fila[1].title,p:fila[1].wall}
    portal=colocar(fila[0],b,2,.141,2.493)
    t=colocar(fila[1],b,2,2.51,10.102)
    t.number='61'
    t.modelo=bodega
  }else{
    const b=finca(1245.18,592.19)
    if(b)t=alta(city,b,3,7.263,14.855,'food','Bodega Ank Vicente','61',bodega,'Calle Lima')
  }
  if(!t)return
  const a=Math.atan2(t.dz,t.dx),y=city.land.base(...t.wall)
  const p=(u,v)=>offset(t.wall,u,v,a)
  t.toneles=[-2.251,2.251].map(x=>{
    const centro=p(x,fondo)
    city.solid(...centro,1.104,.731,a,1.13)
    city.fixture(p(x,.537),y+2.787,.351)
    return [x,city.land.base(...centro)-y]
  })
  return {p,t,portal}
}
