import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { paño, volumen } from './levante-arquitectura.js'
import { letrero, personalizar } from './zapillo-barrio-escaparates.js'
import { drawFronts } from './tiendas.js'

const crema=0xf5dfb9,blanco=0xfffaf0,carpinteria=0x293030,verde=0x50946b
const azul=0x125a99,rojo=0xab244d,aluminio=0xddddd1,cristal=0x43575c

function medallon(m,x,y){
  const pt=(i,r,z)=>[x+r*Math.cos(i*TAU/24),y+r*Math.sin(i*TAU/24),z]
  for(let i=0;i<24;i++){
    m.tri([x,y,.176],pt(i,.341,.176),pt(i+1,.341,.176),0x293946)
    m.tri([x,y,.181],pt(i,.311,.181),pt(i+1,.311,.181),blanco)
    if(i<12)m.quad(pt(i,.202,.193),pt(i,.229,.193),pt(i+1,.229,.193),pt(i+1,.202,.193),0x324953)
    if(i<12)m.tri([x,y,.186],pt(i,.12,.186),pt(i+1,.12,.186),0x527e89)
  }
  for(const a of [-.043,-.114]){
    const ola=(i,h)=>[x+(i-8)*.031,y+a+h+.026*Math.sin(i*1.178),.19]
    for(let i=0;i<16;i++)m.quad(ola(i,0),ola(i+1,0),ola(i+1,.026),ola(i,.026),0x324953)
  }
}

// Las dos hojas del rótulo se leen juntas desde el paseo. En el giro
// queda el medallón y, en el paño de levante, la ventana de servicio.
function santaClara(m,w,h,barra,detalle){
  const vano=w-1.08
  paño(m,0,h*.5-.155,.019,w,h+.31,verde,M.buffBrick,[0,0,1.67,.88])
  paño(m,0,1.149,.035,vano,2.489,carpinteria)
  paño(m,0,1.113,.046,vano-.127,2.134,cristal,M.window)
  for(const s of [-1,1]){
    const x=(w*.5-.119)*s
    paño(m,x,1.398,.074,.285,3.124,crema,M.iroko)
    if(detalle)for(let i=-2;i<=2;i++)
      paño(m,x+i*.062,1.398,.095,.023,3.124,0xc79a63)
  }
  letrero(m,barra?'CLARA':'SANTA',0,2.34,.116,vano-.17,.672,blanco)
  if(barra){
    m.box(0,.394,.153,vano,.997,.303,blanco,M.buffBrick)
    m.box(0,.924,.179,vano+.125,.076,.443,crema,M.marble)
    if(detalle){
      for(const s of [-1,1]){
        const y=1.425+s*.19
        m.box(-.34,y,.097,vano-.97,.073,.102,0xa17242,M.iroko)
        for(let i=0;i<9;i++){
          const x=i*.344-1.715
          paño(m,x,y+.151,.091,.119,.237,[0xcc7535,0x939d4d,0xcfc599][(i+2+s)%3],M.glass)
          paño(m,x,y+.149,.097,.119,.092,blanco)
        }
      }
      paño(m,vano*.5-.431,1.356,.126,.583,.727,0x141d2a,M.glass)
      medallon(m,.178-w*.5,2.173)
    }
  }else if(detalle){
    for(let j=-1;j<=1;j++)m.box(j*vano*.24,1.085,.067,.071,2.204,.048,carpinteria,M.metal)
    for(const s of [-1,1])m.box(.092*s,1.015,.113,.039,.384,.067,aluminio,M.metal)
    paño(m,w*.5-.307,1.484,.117,.434,.584,carpinteria)
    paño(m,w*.5-.307,1.484,.122,.39,.538,blanco)
    for(let i=0;i<11;i++)paño(m,w*.5-.307,1.306+.034*i,.131,.262,.011,carpinteria)
  }
}

function heladeria(m,w,h,dayma,puerta,detalle){
  const color=dayma?azul:blanco,marco=dayma?aluminio:0xe9ddd5
  const titulo=dayma?(puerta?'DAYMA':'HELADERÍA'):(puerta?'TENTAZIONE':'GELATERIA')
  paño(m,0,h*.5-.19,.021,w,h+.38,color)
  paño(m,0,1.079,.044,w-.381,2.344,cristal,M.window)
  for(let j=-1;j<=1;j++)paño(m,j*w*.222,1.078,.066,.059,2.352,marco,M.metal)
  m.box(0,2.561,.095,w-.123,.63,.184,color,M.plaster)
  letrero(m,titulo,0,2.552,.201,w-.42,puerta?.571:.372,dayma?blanco:puerta?rojo:azul)
  if(!detalle)return
  if(puerta){
    for(const s of [-1,1]){
      const x=w*.357*s
      paño(m,x,.432,.083,w*.207,1.002,marco,M.shutter)
      m.box(s*.068,.974,.104,.029,.42,.071,aluminio,M.metal)
    }
    return
  }
  // Vitrina corrida con cubetas de distintos sabores bajo el cristal.
  m.box(0,.327,.134,w-.452,.894,.268,marco,M.metal)
  m.box(0,.281,.274,w-.471,.052,.025,dayma?azul:rojo)
  const sabores=[0xe9cc75,0xccf1e4,0x9b563c,0xec99a0,0xeccd8e,0xb69985,0xf7eed3,0xbdca7c]
  for(let j=0;j<8;j++){
    const x=(j-3.5)*(w-.51)/8
    paño(m,x,.941,.137,(w-.834)/8,.245,sabores[j])
    paño(m,x,.851,.159,.219,.114,blanco)
  }
  for(const y of [.793,1.184])m.box(0,y,.178,w-.498,.063,.17,aluminio,M.metal)
}

function frente(m,w,h,i,puerta,detalle){
  if(i===1)santaClara(m,w,h,puerta,detalle)
  else heladeria(m,w,h,i===2,puerta,detalle)
  return true
}

function puerta(m,w,y,h,detalle){
  const a=Math.min(3.256,w-.238)
  paño(m,0,y+1.178,.033,a,2.616,aluminio)
  paño(m,0,y+1.157,.056,a-.172,2.387,cristal,M.window)
  if(!detalle)return
  const n=Math.max(2,Math.round(a/.246))
  for(let i=1;i<n;i++)paño(m,a*(i/n-.5),y+1.157,.092,.042,2.395,aluminio,M.metal)
  paño(m,0,y+.87,.102,a,.072,aluminio,M.metal)
  m.box(0,h-.232,.159,w,.355,.318,crema,M.plaster)
}

export function zocalo(m,b,c,detalle,local){
  const h=3.1
  volumen(m,b,c,crema,({i,w,base,wall,low})=>{
    wall(-w/2,w/2,low,h,0xac8163,M.buffBrick)
    paño(m,0,h-.168,.028,w,.336,crema)
    if(w<1.6)return
    if(local!==undefined){
      if(i===3)for(const s of [-1,1])m.at(pose(s*w*.246,base,0),()=>{
        frente(m,w*.482,h-base-.136,local,s>0,detalle)
      })
      else puerta(m,w,base,h,detalle)
    }else if(i===2 || i===9 || i===17){
      const k=i===2?0:i===9?1:2
      m.at(pose(0,base,0),()=>frente(m,w-.02,h-base-.068,k,false,detalle))
    }else if(i===6 || i===14 || i===25){
      puerta(m,w,base,h,detalle)
    }else if(i===1 || i===4 || i===8 || i===11 || i===16 || i===19){
      const marco=i<5?blanco:i<12?verde:azul
      paño(m,0,1.336,.04,w,3.098,marco)
      paño(m,0,1.023,.059,w-.731,2.297,cristal,M.window)
      for(let j=-1;j<=1;j++)paño(m,j*w*.209,1.037,.078,.054,2.265,aluminio,M.metal)
      if(i===1)letrero(m,'GELATERIA',0,2.512,.062,w-.5,.394,rojo)
    }else if(w>5.34 && !b.facades?.has(i)){
      paño(m,0,1.296,.022,w*.76,1.43,aluminio,M.shutter,[0,0,3,1])
    }
  },h,0xc49478)
  if(local===undefined){
    const cima=c.land.base(b.cx,b.cz)+h
    for(const rows of b.facades?.values()||[])drawFronts(m,rows,c,cima,cima,detalle)
  }
  return true
}

export function bajosTorres(city,b){
  const locales=[
    [1345.431,1592.787,'Tentazione'],
    [1362.481,1606.072,'Santa Clara Playa-bar'],
    [1379.536,1619.372,'Dayma']
  ]
  personalizar(city,locales.map(([x,z,nombre],i)=>[x,z,nombre,
    (m,t,w,h,detalle)=>frente(m,w,h,i,true,detalle)]))
  b.modelo=zocalo
}
