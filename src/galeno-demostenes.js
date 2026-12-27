import { fincaAlmedina } from './casas-almedina.js'
import { forecourt } from './forecourt.js'
import { placa, portada, ventana } from './huecos-almedina.js'
import { paño, reja, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { along, distance, offset, pose } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { farolDePared } from './portadas.js'
import { walkLevel } from './suelo.js'

const azul=0x8db8d3,piedra=0xe6d2b2,cal=0xfffaf1,hierro=0x3c3936,madera=0x5a4136

function molduras(m,{w,base,low},cinta,top,detalle){
  const y=base+.638
  paño(m,0,(y+low)/2,.019,w,y-low,piedra,M.ashlar,[0,0,w/3,(y-low)/3])
  for(const h of [y,cinta,top-.084]){
    m.box(0,h,.046,w+.061,.138,.169,piedra,M.plaster)
    if(detalle)m.box(0,h-.108,.043,w,.063,.136,0xbca584,M.marble)
  }
}

function mirador(m,y,detalle){
  m.box(0,y-.093,.363,4.657,.268,.845,piedra,M.marble)
  m.box(0,y+.336,.378,4.594,.821,.784,azul,M.plaster)
  m.box(0,y+.784,.397,4.652,.086,.851,piedra,M.marble)
  const x=-1.131
  m.box(x,y+1.828,.455,2.351,2.097,.912,azul,M.plaster)
  m.box(x,y+2.94,.459,2.444,.157,.988,piedra,M.marble)
  for(const s of [-1,1]){
    const u=x+.437*s
    paño(m,u,y+1.753,.915,.842,1.756,madera,M.iroko)
    paño(m,u,y+1.746,.922,.73,1.674,0x52636c,M.window)
    if(!detalle)continue
    for(const v of [1.32,1.95])paño(m,u,y+v,.931,.794,.038,madera,M.iroko)
    m.at(pose(x+s*1.179,y,.468,-s*Math.PI/2),()=>{
      paño(m,0,1.736,.01,.524,1.752,0x47535b,M.window)
    })
  }
  paño(m,x,y+2.438,.952,1.81,.458,0xbaa383,M.shutter)
  if(detalle)reja(m,x,y+.964,.962,1.868,.324,hierro)
}

function casaAzul(m,b,city,detalle){
  const {i,base,eje,ancho,siguiente,umbral}=b.demostenes
  const top=b.height,cinta=base+3.938,q={madera,marco:piedra,detalle,curva:true}
  return volumen(m,b,city,azul,f=>{
    f.wall()
    if(f.i!==i && f.i!==siguiente)return
    const {w}=f
    molduras(m,f,cinta,top,detalle)
    if(f.i===i){
      portada(m,eje,umbral,ancho,2.659,q,'38')
      ventana(m,1.28,base+.521,1.127,2.356,q,2)
      ventana(m,1.182,cinta+.526,1.084,1.739,{...q,curva:false},0)
      mirador(m,cinta,detalle)
      if(detalle){
        m.at(pose(0,0,-.243),()=>farolDePared(m,-2.433,base+3.312,hierro))
        placa(m,2.071,base+3.359,'ALMEDINA')
      }
    }else{
      // El primer hueco de la vuelta está cegado. Los tres siguientes
      // se escalonan con la cuesta hasta la casa blanca del número 5.
      for(let j=0;j<4;j++){
        const x=-4.421+j*2.966,h=base+.68+j*.197
        if(j)ventana(m,x,h,1.286,2.06,q,j)
        else{
          for(const s of [-1,1])m.box(x+s*.676,h+1,.059,.13,2,.128,piedra,M.plaster)
          m.box(x,h+2.036,.058,1.471,.135,.141,piedra,M.plaster)
        }
        if(j)ventana(m,x,cinta+1.103,.989,1.214,{...q,curva:false},j*4)
      }
      if(detalle)placa(m,-w/2+.809,base+2.632,'DEMÓSTENES')
    }
    const l=f.i===i?1:-1
    m.box(l*(w/2-.121),base+1.841,.038,.251,4.013,.129,piedra,M.ashlar)
  })
}

function casaCinco(m,b,city,detalle){
  const {i,base,eje,ancho,umbral}=b.demostenes
  const q={marco:piedra,madera,curva:true,detalle},top=b.height
  return volumen(m,b,city,cal,f=>{
    f.wall()
    if(f.i!==i)return
    const y=base+.121
    molduras(m,f,y+3.617,top,detalle)
    portada(m,eje,umbral,ancho,2.616,q,'5')
    ventana(m,1.572,y+.49,1.142,2.149,q,1)
    for(const s of [-1,1]){
      m.box(s*(f.w/2-.117),y+1.579,.051,.23,3.985,.121,piedra,M.ashlar)
      ventana(m,s*1.541,y+4.177,.942,1.17,{...q,curva:false,marco:cal},0)
    }
    if(detalle)m.at(pose(0,0,-.243),()=>farolDePared(m,-2.879,y+3.457,hierro))
  })
}

function casaSeis(m,b,city,detalle){
  const {i,anterior,siguiente,base,eje,ancho}=b.demostenes
  return volumen(m,b,city,cal,f=>{
    f.wall()
    if(![i,anterior,siguiente].includes(f.i))return
    const n=Math.max(2,Math.floor(f.w/2.2))
    for(const y of [base+2.748,base+3.872,b.height-.09])paño(m,0,y,.014,f.w,.032,0xccc6bf)
    if(f.base<base-.26)paño(m,0,base-.391,.019,f.w-.231,.239,0x554f49,M.shutter)
    for(let k=0;k<n;k++){
      const x=((k+.5)/n-.5)*f.w
      paño(m,x,base+4.743,.021,1.067,1.348,0xa5bcc5,M.window)
      if(k===0 && f.i===i)continue
      paño(m,x,base+.981,.025,1.047,2.446,hierro,M.glass)
      if(detalle)reja(m,x,base+.981,.069,1.047,2.446,hierro)
    }
    if(f.i===i){
      paño(m,eje,base+1.151,.027,ancho,2.312,0x424139,M.iroko)
      if(detalle)placa(m,eje+ancho/2+.246,base+1.917,'6',true)
    }
  })
}

// Tapia de bloques del solar del 2. La coronación sube por tramos y
// los obstáculos dejan libre la salida junto al poste de la esquina.
function tapia({m,h,rect,at}){
  const pared=(a,b,n,puerta=false)=>{
    const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),w=distance(a,b)/n
    for(let i=0;i<n;i++){
      const start=along(a,b,i/n),end=along(a,b,(i+1)/n),[u,v]=along(start,end,.5)
      m.at(pose(u,h(u,v),v,ang),()=>{
        m.box(0,1.016,0,w+.011,2.923,.194,0xe3d1b3,M.plaster)
        m.box(0,2.497,0,w+.037,.114,.241,0xdbc7aa,M.marble)
        paño(m,0,1.152,.099,w,2.561,0xdac6a5,M.ashlar,[0,0,w/3.123,.976])
        paño(m,0,-.013,.105,w,.373,0xb39c84,M.ashlar,[0,0,w/3.123,.148])
        if(puerta && !i){
          const x=w*.045
          paño(m,x,1.083,.112,.951,2.112,hierro)
          paño(m,x,1.061,.12,.792,1.983,0x64716e,M.metal)
          m.box(x,2.177,.081,1.113,.121,.121,0x948577,M.plaster)
          m.box(x+.302,1.106,.151,.078,.099,.063,hierro,M.metal)
        }
      })
      rect(u,v,w,.202,2.554,ang)
    }
  }
  pared([.441,-14.82],[0,0],4)
  pared([0,0],[7.121,.754],2,true)
  at(.141,.298,.106,()=>{
    for(const x of [-.126,.126])m.post(x,-.183,0,6.068,.085,0x866047,M.bark,8)
    m.tube([0,2.565,.065],[0,2.565,.136],.334,.334,cal,M.metal,28)
    m.tube([0,2.565,.137],[0,2.565,.151],.313,.313,0x224997,M.plaster,28)
    paño(m,-.052,2.565,.156,.369,.084,cal)
    m.tri([.052,2.416,.157],[.244,2.565,.157],[.052,2.714,.157],cal)
    for(const y of [.66,3.319,5.439])m.box(0,y,0,.446,.044,.189,0x9a9282,M.metal)
  })
  rect(.141,.298,.453,.178,5.918,.106)
}

// En el plano real la calle llega a una esquina, gira ante los portales
// 6 y 7 de Galeno y sigue hacia Ulloa. Se mantiene la calzada del mapa.
export function calleDemostenes({world,city,p,a},inicio,llegada){
  forecourt(world,[...p(8.374,26.788),a],tapia,17,177)
  const fichas=[
    [-589.055,143.85,'38',-1.171,1.265,casaAzul,p(.469,26.739),[llegada[0]],-2.433,3.244],
    [-589.495,127.69,'5',-1.454,1.217,casaCinco,p(7.238,11.459),llegada.slice(0,3),-2.879,3.505],
    [-587.3,118.355,'6',-.948,1.132,casaSeis,p(7.507,.659),llegada]
  ]
  for(const [x,z,numero,eje,ancho,modelo,access,pasos,farol,alto] of fichas){
    const solar=fincaAlmedina(city,x,z)
    if(!solar || solar.b.passages || solar.b.facades?.size)continue
    const {b,i,p:contorno,w,yaw}=solar,n=contorno.length
    const calle=numero==='38'?'Calle de la Almedina':'Calle Demóstenes'
    const y=city.land.base(x,z),base=y-city.land.base(b.cx,b.cz)
    const umbral=walkLevel(city,...offset([x,z],eje,.267,yaw))-city.land.base(b.cx,b.cz)+.059
    b.demostenes={i,anterior:(i+n-1)%n,siguiente:(i+1)%n,base,eje,ancho,umbral}
    b.modelo=modelo
    if(farol!=null)city.fixture(offset([x,z],farol,.647,yaw),y+alto,1.296)
    const t=alta(city,b,i,w/2+eje-ancho/2,w/2+eje+ancho/2,'door','',numero,null,calle)
    if(!t)continue
    t.arrival={access,face:t.face,description:calle+', '+numero,pitch:-.117,carAccess:inicio.carAccess,continueOnFoot:true}
    connectStreet(city,t.arrival,...pasos)
  }
}
