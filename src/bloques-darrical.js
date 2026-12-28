import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { M, tint } from './mesh.js'
import { rotuloPasaje } from './vistas-barrio.js'

const cal=0xfff6e5,negro=0x343a3e,cristal=0x3f5060,azul=0x275487
const plaza='Plaza del Niño Jesús'
const bloques=[
  [1368.71,709.34,1,plaza,[1,2],0xffe6bd],
  [1407.64,706.65,2,plaza,[5,4],0xe9a889],
  [1452.77,744.02,2,'Calle Darrícal',[10,8],0xefad88],
  [1427.29,705.57,2,'Calle Alsodux',[1,3],0xf7c89f],
  [1372.61,766.5,2,'Calle Santander',[5,7],0xeed4b5]
]
// En el plano aproximado hay una sola escalera por bloque, junto a la farmacia.
const locales=[
  [1280.87,791.45,1,plaza,[1],0xffe6bd],
  [1263.52,792.9,1,plaza,[2],0xefad88]
]

function rejas(m,x,y,z,w,h,color){
  const n=Math.ceil(w/.167)
  for(let i=0;i<n;i++)paño(m,x+w*((i+.5)/n-.5),y,z,.031,h,color,M.metal)
  for(const s of [-1,1])paño(m,x,y+s*h*.341,z+.014,w,.042,color,M.metal)
}

function carpinteria(m,x,y,z,w,h,n,v,detalle){
  const c=v%7===1?0x795544:cal
  paño(m,x,y,z,w,h,c,M.metal)
  paño(m,x,y,z+.016,w-.121,h-.127,cristal,M.window)
  if(detalle){
    for(let i=1;i<n;i++)paño(m,x+w*(i/n-.5),y,z+.034,.047,h,c,M.metal)
    if(v%5!==3){
      const d=(v%7===4?.94:v%3===2?.37:.16)*h
      paño(m,x,y+(h-d)*.5,z+.053,w-.055,d,cal,M.shutter)
    }
    m.box(x,y-h*.5,z+.03,w+.1,.071,.156,cal,M.marble)
  }
}

function portal(m,x,base,numero,detalle){
  paño(m,x,base+1.228,.033,2.218,2.899,0xd1af8f,M.marble)
  paño(m,x,base+1.194,.058,1.644,2.527,0x26373d,M.window)
  m.box(x,base+2.608,.171,2.353,.123,.427,cal,M.marble)
  const tinta=0x1e4164
  paño(m,x+1.355,base+2.161,.052,.494,.5,tinta,M.metal)
  letters(m,numero,[x+1.355,base+2.164,.081],[1,0],.396,.289,cal)
  if(!detalle)return
  for(const dx of [-.8,-.25,.25,.8])m.box(x+dx,base+1.187,.101,.063,2.553,.077,negro,M.metal)
  for(const dy of [.291,1.081,2.12])m.box(x,base+dy,.104,1.658,.062,.083,negro,M.metal)
  m.box(x+.124,base+1.246,.173,.035,.462,.079,0xcfb371,M.metal)
  m.box(x,base+2.541,.231,.821,.037,.103,0xffdea6,M.lamp)
  m.box(x+.967,base+1.389,.074,.177,.452,.057,0x7d7670,M.metal)
  for(let i=0;i<5;i++)paño(m,x+.972,base+1.34+.048*i,.107,.115,.024,cal)
}

function placa(m,x,y){
  m.box(x,y,.053,1.311,.719,.086,cal,M.porcelain)
  paño(m,x,y,.101,1.252,.661,azul,M.porcelain)
  letters(m,'CALLE',[x,y+.133,.116],[1,0],.683,.169,cal)
  letters(m,'DARRÍCAL',[x,y-.134,.116],[1,0],1.109,.222,cal)
}

// Los miradores de dos viviendas contiguas vuelan sobre cada zaguán.
// Unos conservan el balcón abierto y otros tienen aluminio y persianas.
function mirador(m,x,y,w,h,col,v,detalle,abiertos,azotea){
  const peto=abiertos?(azotea?0x285db3:cal):v%6===1?azul:v%5===2?cal:col
  m.box(x,y+.518,.437,w,1.072,.874,peto,M.plaster)
  if(abiertos?v%6!==3:v%8===1){
    carpinteria(m,x,y+1.277,.044,w-.68,2.344,3,v,detalle)
    if(detalle){
      m.box(x,y+1.157,.854,w,.061,.061,negro,M.metal)
      rejas(m,x,y+1.085,.866,w,.18,negro)
    }
  }else{
    m.box(x,y+h*.5+.424,.437,w,h-.961,.874,cal,M.metal)
    carpinteria(m,x,y+(h+.934)*.5,.882,w-.08,h-1.153,5,v,detalle)
    if(v%11===5)m.box(x,y+h-.254,1.071,w+.218,.242,.674,0xe6b268,M.cloth)
  }
  m.box(x,y,.435,w+.069,.141,.948,tint(peto,.92),M.plaster)
}

function dibujar(m,b,city,detalle){
  const {color,lado,numeros,abiertos}=b.darrical
  const local=!city.survey,pisos=b.levels||Math.round(b.height/3.2)
  return volumen(m,b,city,color,({i,w,low,base,wall})=>{
    const altura=(b.height-base-.296)/pisos,principal=i===lado
    wall()
    paño(m,0,(low+base+.539)*.5,.017,w,base+.539-low,tint(color,.73),M.plaster)
    m.box(0,b.height-.032,.008,w+.132,.114,.117,tint(color,1.1),M.plaster)
    if(detalle)for(const d of [0,.084])paño(m,0,base+2.953+d,.038,w,.028,negro)
    if(!local && w<10){
      // Las testeras que dan a Darrícal son casi ciegas.
      if(!abiertos && i===1 && lado===2 && numeros.includes(4))placa(m,w*.5-1.171,base+2.461)
      if(w>4.1 && i%2===1)for(let k=1;k<pisos;k++)carpinteria(m,-w*.31,base+(k+.567)*altura,.03,.934,.873,1,k,detalle)
      return
    }
    const n=principal?numeros.length:Math.max(1,Math.round(w/20))
    for(let j=0;j<n;j++){
      const u=w/n,x=(j+.5-n/2)*u,num=numeros[j]||0
      if(principal)portal(m,x,base,String(num),detalle)
      for(let k=0;k<pisos;k++){
        const y=base+k*altura
        for(const s of [-1,1]){
          const v=24+num*5+i*13+k*3+s
          if(principal && k)mirador(m,x+s*u*.103,y,u*.188,altura,color,v,detalle,abiertos,k===pisos-1)
          if(principal && !k){
            const a=x+s*u*.142
            carpinteria(m,a,y+1.641,.055,u*.132,1.59,3,v,detalle)
            if(detalle)rejas(m,a,y+1.632,.151,u*.135,1.699,v%3?negro:cal)
          }
          const cols=principal?[.286,.427]:u<14?[.227]:[.121,.329,.443]
          for(const d of cols){
            const a=x+s*u*d,ancho=Math.min(u*.087,d>.4?1.168:1.415)
            const h=d>.4?1.128:1.441
            carpinteria(m,a,y+1.686,.047,ancho,h,2,v+Math.round(54*d),detalle)
            if(!detalle)continue
            if(!k)rejas(m,a,y+1.68,.143,ancho+.04,h+.086,negro)
            if(k && v%4===0 && d===.286){
              m.box(a,y+.553,.181,.865,.519,.384,cal,M.metal)
              paño(m,a,y+.559,.379,.708,.371,0x948f80,M.shutter)
            }
          }
        }
      }
      if(detalle){
        m.box(x+u*.481,base+altura*pisos/2,.081,.082,altura*pisos,.074,tint(color,.7),M.metal)
        if(principal)m.box(x,base+altura*pisos,.399,u*.406,.127,1.083,color,M.plaster)
      }
    }
  },b.height,0xd5ae90)
}

export function* bloquesDarrical(city){
  yield* manzanas(city,city.survey?bloques:locales,false)
}

// En los patios al sur de Darrícal quedan más vuelos abiertos, con
// petos blancos y azules. Los dos últimos bloques tienen chaflanes.
export function* bloquesInfancia(city){
  if(!city.survey)return
  yield* manzanas(city,[
    [1451.035,771.88,1,'Plaza de la Infancia',[3,4],0xf5c4aa],
    [1425.385,817.075,1,'Calle Cantoria',[1,3],0xf1c7af],
    [1401.58,828.895,4,'Calle Adra',[3,1],0xe9aa8c],
    [1482.2,783.7,1,'Calle Sorbas',[3],0xffe6c6],
    [1483.3,805.5,4,'Calle Sorbas',[1],0xeecaaa]
  ],true)
}

function* manzanas(city,fichas,abiertos){
  const finca=fincasCentro(city)
  for(const [x,z,lado,calle,numeros,color] of fichas){
    const b=finca(x,z)
    if(!b || b.minHeight || b.facades || (!abiertos && contorno(b).length!==4))continue
    const {w,yaw}=frente(contorno(b),lado)
    if(w/numeros.length<13)continue
    b.darrical={lado,numeros,color,abiertos}
    b.modelo=dibujar
    for(const [j,n] of numeros.entries()){
      const centro=(j+.5)*w/numeros.length
      const portal=alta(city,b,lado,centro-.81,centro+.81,'door','',String(n),null,calle)
      if(portal)rotuloPasaje(city,'500 Viviendas',calle+', '+n,portal.wall,offset(portal.wall,0,3.8,yaw),2.71)
    }
    yield
  }
}
