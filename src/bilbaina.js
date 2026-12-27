import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { vuelo } from './escaparates-centro.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { offset, random } from './math.js'
import { M, tint } from './mesh.js'
import { ventana } from './ventanas.js'

const piedra=0xc99763,clara=0xe0b989,ocre=0x9c6c47,hierro=0x44332b,roble=0x653d2b
const telon=0x94877a

// La curva conserva los cinco tramos del contorno medido. Al prolongar
// cada extremo hasta la bisectriz se unen la cornisa, la losa y el
// pasamanos. El hueco, en cambio, es recto y queda en la cara del medio.
function pliegue({m,w,b,i,top,detalle},nivel){
  const p=contorno(b),a=frente(p,i).yaw
  const inglete=j=>-Math.tan((frente(p,j).yaw-a)/2)
  const l=inglete(i-1),r=inglete(i+1)
  const izq=(d,h)=>[-w/2+l*d,h,d],der=(d,h)=>[w/2+r*d,h,d]
  function banda(base,h,d,c,mat=M.ashlar,desde=0){
    m.quad(izq(d,base),der(d,base),der(d,base+h),izq(d,base+h),c,mat,[0,0,(w+(r-l)*d)/3,h/3])
    for(const v of [base,base+h])m.quad(izq(desde,v),der(desde,v),der(d,v),izq(d,v),c,mat,undefined,[0,v===base?-1:1,0])
  }
  banda(top-.737,.167,.159,piedra)
  banda(top-.354,.208,.294,clara)
  banda(top-.166,.168,.433,piedra)
  banda(nivel-.211,.21,.558,piedra)
  const d=.517
  m.quad(izq(d,nivel),der(d,nivel),der(d,nivel+.938),izq(d,nivel+.938),hierro,M.rail,[0,0,w+(r-l)*d,1])
  banda(nivel+.914,.062,d+.036,hierro,M.metal,d-.037)
  if(detalle){
    for(const h of [nivel+.058,nivel+.911])m.tube(izq(d,h),der(d,h),.029,.029,hierro,M.metal,5)
    m.tube(izq(d,nivel),izq(d,nivel+.952),.027,.027,hierro,M.metal,5)
    if(i===12 || i===16){
      m.box(0,nivel-.357,.134,.267,.468,.321,clara,M.ashlar)
      m.tube([0,nivel-.657,.081],[0,nivel-.218,.462],.089,.138,piedra,M.ashlar,6)
    }
  }
}

function arcoBajo(m,x,v,w,cerco,tono,detalle){
  const n=detalle?8:3
  const p=(j,d,z)=>[x+(j/n-.5)*w,v+.182*(1-(2*j/n-1)**2)+d,z]
  for(let j=1;j<=n;j++){
    m.quad(p(j-1,-.116,.122),p(j,-.116,.122),p(j,0,.122),p(j-1,0,.122),tono)
    m.quad(p(j-1,0,.166),p(j,0,.166),p(j,.176,.166),p(j-1,.176,.166),cerco,M.ashlar)
  }
  if(detalle)m.box(x,v+.261,.176,.278,.377,.123,clara,M.ashlar)
}

function balcon(m,x,v,detalle,cerrado){
  const h=2.803,a=1.38
  paño(m,x,v+h/2,.055,a+.351,h+.117,piedra,M.ashlar)
  ventana(m,x,v+h/2,.074,a,h,roble,0x443e36,detalle,2,true)
  arcoBajo(m,x,v+h,a+.162,clara,cerrado?0x514b44:roble,detalle)
  if(cerrado)paño(m,x,v+h/2,.157,a-.099,h,telon,M.shutter,[0,0,a,h])
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*(a+.154)/2,v+1.431,.085,.157,h+.123,.203,clara,M.ashlar)
  m.box(x,v+h+.39,.119,2.025,.138,.242,clara,M.marble)
}

// Restos de encalado y pintura sobre el rodapié. Usar la semilla
// de la parcela para que el dibujo no cambie al reconstruir la calle.
function desconchones(m,w,cota,rng,n){
  for(let i=0;i<n;i++){
    const u=(rng()-.5)*(w-.166),v=cota(u)+.153+(i%3?1.769:.727)*rng()
    const tono=[0x865036,0xe4bd91,0x754633,0xb48461,0xddb383][i%5]
    const p=(x,y)=>[x,y,.039+(i%4)*.003]
    const a=.016+rng()*.078,b=a*(.333+rng())
    m.quad(p(u-a,v-b),p(u+a,v-b*.636),p(u+a*.56,v+b),p(u-a*.619,v+b*.29),
      tono,M.plaster,undefined,[0,0,1])
  }
}

function trazos(m,x,v,w){
  const n=14
  for(let k=0;k<4;k++){
    const h=.357+.094*Math.sin(k*2.514)
    const p=(i,t,z)=>{
      const a=i*2*Math.PI/n,c=Math.sin(a)
      return [x+w*((k-1.5)*.216+(.119+t)*Math.cos(a)-.039*c),v+1.348+c*(h+t),z]
    }
    for(let i=0;i<n;i++){
      if(i && i<n-1)m.tri(p(0,-.015,.104),p(i,-.015,.104),p(i+1,-.015,.104),0xb09d89,M.plaster,[0,0,1])
      m.quad(p(i,-.016,.111),p(i,.012,.111),p(i+1,.012,.111),p(i+1,-.016,.111),0x43332b)
    }
  }
}

function cierre(m,x,b,v,a,detalle){
  paño(m,x,(b+v)/2,.057,a+.247,v-b,ocre,M.ashlar)
  paño(m,x,(b+v)/2,.086,a,v-b,telon,M.shutter,[0,0,a,v-b])
  arcoBajo(m,x,v,a+.12,piedra,telon,detalle)
  if(detalle)for(const s of [-1,1])m.box(x+s*(a/2+.088),(b+v)/2,.076,.157,v-b+.064,.196,piedra,M.ashlar)
}

function casa({m,i,w,y,cota,top,detalle,b}){
  const curva=i>=12 && i<=16,real=i===17,planta=top-4.635,bajo=planta-3.117
  const pintura=real?0xe7bd8e:curva?0xe1ad73:0xb87263
  paño(m,0,(y+top)/2,0,w,top-y,pintura,curva?M.ashlar:M.plaster,[0,0,w/3.857,(top-y)/3.857])
  paño(m,0,(y+planta)/2,.017,w,planta-y,real?0xca915d:0xcda577,M.ashlar,[0,0,w/3.672,(planta-y)/3.672])
  paño(m,0,(y+bajo)/2,.034,w,bajo-y,0xa57452,M.ashlar,[0,0,w/3.735,.415])
  if(detalle)desconchones(m,w,cota,random(b.seed+i),Math.ceil(w*(curva?19:5)))
  if(curva){
    pliegue({m,i,w,top,b,detalle},planta)
    if(i===14){
      cierre(m,0,cota(0)-.063,planta-1.144,1.568,detalle)
      if(detalle)trazos(m,0,cota(0),1.531)
      balcon(m,0,planta+.085,detalle,false)
      if(detalle){
        m.box(0,planta-.457,.187,.405,.498,.414,piedra,M.ashlar)
        m.ellipsoid(0,planta-.498,.4,.144,.186,.101,clara,M.ashlar,7,5)
      }
    }
    if(i===12 && detalle)placaCalle(m,-.18,planta-.951,'GRAVINA')
    if(i===16 && detalle)farolPared(m,.597,planta-.266,.13)
    return
  }
  for(const [h,alto,d,c] of [[top-.737,.167,.159,piedra],[top-.354,.208,.294,clara],
    [top-.166,.168,.433,piedra],[planta-.234,.212,.173,piedra]])
    m.box(0,h+alto/2,d/2,w,alto,d,c,M.ashlar)
  if(real)vuelo(m,-.064,planta,w-.123,.557,piedra,detalle)
  const ventanas=real?[-4.286,-1.855,.66,3.546]:[-5.65,-2.16,1.317,4.809]
  for(const [k,x] of ventanas.entries()){
    const v=cota(x)-.073,a=real?1.559:1.858
    cierre(m,x,v,planta-1.038,a,detalle)
    if(detalle && !real && k===2)trazos(m,x,v-.387,a)
    balcon(m,x,planta+.081,detalle,true)
    if(!real){
      vuelo(m,x,planta,2.352,.477,piedra,detalle)
      const u=x-1.347
      paño(m,u,planta+1.879,.036,.204,3.8,0xdaaa87,M.ashlar)
      if(detalle)m.box(u,planta+3.681,.098,.376,.266,.214,piedra,M.ashlar)
    }
    if(detalle){
      for(const s of [-1,1])m.box(x+s*.894,planta-.309,.166,.154,.249,.375,clara,M.ashlar)
      m.box(x,top-.514,.193,.173,.299,.284,tint(ocre,1.095),M.ashlar)
      if(real && k===2)numeroPlaza(m,x+1.083,v+2.36,'85')
    }
  }
  if(!real && detalle)farolPared(m,-3.939,planta+.692,.087)
}

export function bilbaina(city,finca){
  const b=finca(-163.135,321.125)
  if(!b || contorno(b).length!==20)return
  const p=contorno(b)
  if(Math.abs(frente(p,11).w-14.96)>.04 || Math.abs(frente(p,14).w-.59)>.03)return
  b.height=9.284
  b.levels=2
  for(let i=11;i<=17;i++)(b.frentesCentro??=[])[i]=casa
  const t=alta(city,b,17,5.556,7.12,'door','','85',()=>true,'Calle Real')
  if(t){
    t.aliases='Casa de la Bilbaína antigua tienda de ultramarinos'
    // Desde la acera de enfrente el ojo acaba en la reja del 74.
    t.arrival={access:offset(t.wall,-.699,.747,Math.atan2(t.dz,t.dx)),face:t.face,
      carAccess:[-174.59,312.02],pitch:-.169}
  }
  return t
}
