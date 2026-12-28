import { dulces, expositor, vitrina } from './comercios-norte-escaparates.js'
import { escaparates } from './escaparates-centro.js'
import { entradaModa } from './escaparate-moda.js'
import { pisosSobre, replantear, sobreZocalo } from './fincas.js'
import { numero, toldo } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const rojo=0xbd1b25,crema=0xffedd7,acero=0x333439
const calle='Calle Javier Sanz',mendez='Calle Méndez Núñez'

function hortensia(m,t,w,h,detalle){
  const rosa=0xac3854
  vitrina(m,t,w,h,detalle,{fondo:0xfff6ea,marco:0xf9dcab,rotulo:rosa,muestra:dulces})
  toldo(m,0,h-.677,w-.219,1.446,0xec9466)
  if(detalle){
    m.box(-w/2+.011,h-.368,.344,.743,.683,.669,0xfff7f0,M.metal)
    m.box(-w/2+.011,h-.746,.404,.711,.043,.548,crema,M.lamp)
    for(let i=0;i<7;i++){
      const a=i*.322-.966
      m.ellipsoid(-w/2+.048+.238*Math.sin(a),h-.476+.227*Math.cos(a),.679,
        .036+.023*Math.cos(a),.039+.039*Math.cos(a),.017,rosa,M.plaster,7,4)
    }
    m.at(pose(0,0,.165),()=>numero(m,w/2-.169,h-.938,t.number,0xb54635))
  }
  return true
}

function caramelos(m,t,w,h,detalle){
  const c=[0xb83c38,0xe68c30,0x71ac44,0x9acae6,0xe9c145,0xe57099,0xf3aec5]
  vitrina(m,t,w,h,detalle,{fondo:0xba2258,marco:0xebb6bf,muestra:(m,w)=>{
    expositor(m,w,3,.4,(u,y,k)=>{
      m.post(u,y,.19,.276,.138,0xa8c6ce,M.glass,6)
      m.post(u,y+.275,.19,.048,.14,c[k%7],M.metal,6)
      for(let j=0;j<3;j++)
        m.box(u,y+.045+j*.072,.203,.196,.072,.191,c[(j+2*k)%7],M.plaster)
    },.439,.526)
  }})
  if(detalle){
    m.at(pose(0,0,.165),()=>numero(m,-w/2+.189,h-1.024,t.number,0xba2258))
    for(let j=0;j<2;j++)for(let i=0;i<5;i++){
      const x=(j?1:-1)*(w/2-.133)
      m.ellipsoid(x,.777+i*.371,.273,.127,.121,.072,c[(j+3*i)%7],M.metal,7,4)
    }
    m.box(-w/2+.547,h+.381,.207,.914,.655,.445,0xe4dbce,M.metal)
    m.tube([-w/2+.627,h+.396,.428],[-w/2+.627,h+.396,.451],.263,.263,acero,M.metal,12)
    for(let i=-3;i<=3;i++)paño(m,-w/2+.627,h+.396+i*.062,.459,.465,.023,crema,M.metal)
  }
  return true
}

function cafe(m,w){
  const tonos=[0xb9373a,0xe9a339,0x317761,0x3e6081,0x623648]
  expositor(m,w,3,.314,(x,y,k)=>{
    m.box(x,y+.142,.174,.196,.284,.142,0xcead7c,M.cloth)
    m.box(x,y+.315,.174,.202,.064,.03,crema,M.cloth)
    paño(m,x,y+.147,.252,.148,.204,tonos[k%5])
    paño(m,x,y+.18,.26,.091,.026,crema)
  },.433,.469)
}

function xaxo(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:rojo,marco:acero,rotulo:crema,texto:'TIENDA DE CAFÉS',muestra:cafe})
}

// El paño de azulejos envuelve la esquina, con los paquetes de café
// en la cara estrecha que mira a Méndez Núñez.
function lateral(m,w,h,detalle){
  const alto=h-.746
  paño(m,0,h*.5-.212,.021,w,h+.425,crema,M.tile)
  m.box(0,h-.379,.153,w,.756,.277,rojo,M.metal)
  letters(m,'XAXO',[0,h-.374,.306],[1,0],w-.231,.719,crema,null,M.backlit)
  paño(m,0,alto*.5+.227,.059,w-.339,alto-.522,acero,M.window)
  if(!detalle)return
  const n=10,d=w/n
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){
    const x=(i+.5-n/2)*d,y=(j+.5)*.229
    m.quad([x-d*.409,y,.059],[x,y-.087,.059],[x+d*.409,y,.059],[x,y+.087,.059],rojo,M.tile)
  }
  m.at(pose(0,.162,0),()=>cafe(m,w-.478))
  letters(m,'EN GRANO · MOLIDO',[0,alto-.184,.113],[1,0],w-.407,.231,crema)
}

function esquina({m,i,w,y,nivel,top,filas,cota,semilla,detalle}){
  paño(m,0,(top+y)/2,0,w,top-y,0xe2d5be,M.plaster,[0,0,w/3,(top-y)/3])
  if(i===0){
    const d=w-10.183,x=w/2-d*.5,base=cota(x)
    m.at(pose(x,base,0),()=>lateral(m,d-.052,nivel-base-.068,detalle))
  }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  const n=i===0?4:8,d=w/n,h=(top-nivel)/2
  for(let j=0;j<2;j++){
    const a=nivel+j*h
    m.box(0,a-.115,.076,w,.239,.278,crema,M.marble)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n*.5),alto=h*.563,b=a+h*.55
      paño(m,x,b,.036,d*.799,alto+.184,acero,M.metal)
      paño(m,x,b,.057,d*.748,alto,0x46525b,M.window)
      if(!detalle)continue
      m.box(x,b-alto/2-.078,.131,d*.838,.098,.291,0xd4c0aa,M.marble)
      for(const s of [-1,0,1])paño(m,x+s*d*.187,b,.078,.054,alto,crema,M.metal)
      const persiana=alto*[.316,.65,.928,.079,.159,.05,.077][(j+4*k)%7]
      paño(m,x,b+(alto-persiana)*.5,.087,d*.761,persiana,0xe6e1d6,M.shutter,[0,0,d,persiana])
    }
  }
}

export function tiendasJavierSanz(city,finca){
  const b=finca(229.84,127.18),tienda=b?.facades?.get(0)?.[0],moda=b?.facades?.get(1)?.[0]
  if(tienda?.title!=='Mundo de los chuches' || moda?.title!=='Lala' || !b.plinth || contorno(b).length!==6)return
  colocar(tienda,b,0,.068,5.391)
  Object.assign(tienda,{title:'El Mundo de las Chuches',aliases:tienda.title,number:'23',modelo:caramelos})
  alta(city,b,0,5.506,10.122,'bakery','Hortensia','25',hortensia,mendez)
  colocar(moda,b,1,6.476,14.334)
  Object.assign(moda,{title:'Lalá',number:'12',modelo:entradaModa,colorRotulo:0x373534})
  alta(city,b,1,.053,3.985,'cafe','XAXO','12',xaxo,calle)
  alta(city,b,1,4.102,6.318,'door','','12',undefined,calle)
  b.frentesCentro=[esquina,esquina]
  b.dintelesCentro=[city.land.base(b.cx,b.cz)+3.529,city.land.base(b.cx,b.cz)+3.529]
  // Dos parcelas ocupan la misma planta baja. Solo la de la esquina
  // crece hasta el décimo y los dos áticos, con el patio hacia dentro.
  const [t]=sobreZocalo(city,b)
  if(!t || t.levels!==9 || contorno(t).length!==8)return
  const p=contorno(t),[a,c]=contorno(b)
  replantear(city,t,[a,c,[240.27,124.9],...p.slice(3)])
  t.levels=7
  t.height=31.577
  t.frentesCentro=['bandas','bandas']
  const q=pisosSobre(city,t,p,1,3.133)
  q.frentesCentro=['bandas','bandas']
  const r=pisosSobre(city,q,[[220.48,135.14],[227.98,134.19],[228.1,132.77],[231.73,132.31],
    [232.17,127.09],[228.02,127.29],[228.16,125.5],[221.26,125.84]],1,3.073)
  r.frentesCentro=['bandas',,'bandas']
}
