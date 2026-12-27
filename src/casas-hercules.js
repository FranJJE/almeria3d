import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M, tint } from './mesh.js'
import { ventana } from './ventanas.js'

const marmol=0xf5dfc1,ocre=0xc89971,verdoso=0x284542,madera=0x56372c,hierro=0x342f2c
export const hercules='Calle Hércules'
export const acosta='Calle José María de Acosta'

export function fondo({m,y,w,top},color,cerco=marmol){
  paño(m,0,(y+top)*.5,0,w,top-y,color,M.plaster,[0,0,w/4.235,(top-y)/4.235])
  m.box(0,top-.308,.043,w,.063,.149,tint(cerco,.913),M.ashlar)
  m.box(0,top-.143,.082,w,.167,.246,cerco,M.ashlar)
  m.box(0,top-.037,.121,w,.074,.307,cerco,M.marble)
}

function dintel(m,x,b,w,tono,detalle){
  const n=detalle?7:3
  const p=(j,d,z)=>[x+w*(j/n-.5),b+.13*(1-(2*j/n-1)**2)+d,z]
  for(let i=0;i<n;i++){
    m.quad(p(i,-.137,.128),p(i+1,-.137,.128),p(i+1,0,.128),p(i,0,.128),madera,M.iroko)
    m.quad(p(i,0,.161),p(i+1,0,.161),p(i+1,.134,.161),p(i,.134,.161),tono,M.ashlar)
  }
  if(detalle)m.box(x,b+.207,.135,.211,.256,.113,tono,M.ashlar)
}

export function hueco({m,detalle},x,b,w,h,tipo,cerco=marmol,tono=madera,curvo=true){
  const centro=b+h/2
  paño(m,x,centro,.037,w+.309,h+.279,cerco,M.ashlar)
  if(tipo==='puerta')cuarterones(m,x,b,.069,w,h,tono,detalle)
  else ventana(m,x,centro,.068,w,h,tono,0x443930,detalle,2,true)
  if(curvo)dintel(m,x,b+h,w+.143,cerco,detalle)
  if(tipo==='reja'){
    paño(m,x,centro,.181,w+.093,h+.067,hierro,M.rail,[0,0,w+.093,h])
    if(detalle)for(const d of [-.49,-.246,.211,.477])m.box(x,centro+d*h,.192,w+.117,.042,.043,hierro,M.metal)
  }
  if(tipo==='balcon')vuelo(m,x,b-.032,w+.54,.438,cerco,detalle)
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*(w/2+.088),centro,.071,.129,h+.101,.165,cerco,M.ashlar)
  if(!curvo)m.box(x,b+h+.074,.087,w+.391,.128,.203,cerco,M.ashlar)
}

function fachadaCuatro(datos){
  const {m,w,cota,top,detalle}=datos
  fondo(datos,0xe9c7a6,ocre)
  const v=cota(.807)-.052
  hueco(datos,.808,v,1.219,2.978,'puerta',ocre,verdoso,false)
  hueco(datos,-.851,v+.32,1.148,2.679,'reja',ocre,madera,false)
  hueco(datos,0,top-2.327,1.307,1.434,'reja',ocre,verdoso,false)
  if(detalle){
    numeroPlaza(m,w/2-.121,v+2.174,'4')
    m.box(-.055,top+.138,.066,w,.378,.087,hierro,M.rail)
  }
}

function fachadaSeis(datos){
  const {m,w,i,top,cota,detalle}=datos
  fondo(datos,0xe1c7ac,0xe3c7a3)
  if(i===1){
    paño(m,0,top-2.117,.021,w,3.668,0xe7d2b1,M.ashlar)
    if(detalle)farolPared(m,.041,top-.714,.068)
    return
  }
  if(i===0){
    if(detalle)placaCalle(m,w/2-.972,top-1.433,'POLKA')
    return
  }
  for(const [j,x] of [-2.268,.038,2.286].entries()){
    const b=cota(x),puerta=j===1,v=b+(puerta?-.051:.425)
    hueco(datos,x,v,puerta?1.556:1.393,top-.989-v,puerta?'puerta':'reja',0xe8cda8)
    if(puerta && detalle)numeroPlaza(m,x+1.013,b+2.374,'6')
  }
}

function muroPolka(datos){
  const {m,w,i,top,cota,y,detalle,b}=datos,escuela=b.cx> -417
  const cerco=escuela?0xf4eee2:0xb69272
  fondo(datos,escuela?0xc49477:0xb6977d,cerco)
  const zocalo=cota(0)+.529
  paño(m,0,(y+zocalo)/2,.026,w,zocalo-y,escuela?0xad6d57:0x907155,M.plaster)
  if(i===3)return
  const entrada=escuela?.651:-1.079
  hueco(datos,entrada,cota(entrada)-.066,1.294,2.582,'puerta',cerco,escuela?0x9b9791:0x7f856e,false)
  if(detalle)numeroPlaza(m,entrada+.95,cota(entrada)+2.073,escuela?'10':'8')
  for(const x of escuela?[-4.45,-2.61,4.233]:[-3.264,1.751]){
    const h=escuela?1.806:.718
    hueco(datos,x,top-h-.974,escuela?1.04:.831,h,'reja',cerco,0xc0ad98,false)
  }
  if(!escuela || !detalle)return
  const z=top+.156
  for(let x=-w/2+.12;x<w/2;x+=.31){
    m.box(x,z,.061,.071,.286,.136,0xe6d4ae,M.ashlar)
    m.box(x,z+.142,.061,.221,.067,.136,marmol,M.ashlar)
  }
  m.box(0,z+.219,.067,w,.133,.182,0xece1cf,M.marble)
  m.box(0,z+1.133,.012,w,1.821,.068,0x4a6951,M.rail)
}

// Flecha amarilla y espejo convexo sujetos al machón, por encima de
// la acera. La cara del espejo se insinúa con dos tonos de metal.
function ayuntamiento(m,x,y){
  const fondo=0x2e2a21,dorado=0xefbc54
  m.box(x,y+.577,.266,.055,1.767,.049,hierro,M.metal)
  for(const v of [y-.084,y+.984])m.box(x,v,.113,.108,.073,.427,hierro,M.metal)
  m.box(x+.617,y,.329,1.733,.394,.071,fondo,M.metal)
  m.tri([x+1.482,y-.197,.364],[x+1.721,y,.364],[x+1.482,y+.197,.364],fondo,M.metal)
  paño(m,x+.632,y,.376,1.689,.298,dorado,M.metal)
  m.tri([x+1.469,y-.149,.376],[x+1.652,y,.376],[x+1.469,y+.149,.376],dorado,M.metal)
  letters(m,'AYUNTAMIENTO',[x+.636,y,.391],[1,0],1.556,.174,fondo)
  m.tube([x,y+.791,.217],[x-.072,y+.773,.447],.41,.411,0x71442b,M.metal,16)
  m.tube([x-.072,y+.773,.447],[x-.086,y+.77,.487],.394,.398,dorado,M.metal,16)
  m.ellipsoid(x-.099,y+.772,.501,.369,.366,.105,0x828787,M.metal,14,7)
  m.ellipsoid(x-.138,y+.848,.531,.289,.188,.084,0xc8d7dc,M.metal,12,5)
}

// Dos casas de color salmón a ambos lados de José María de Acosta.
// En la del norte se ven el espejo y las flechas de Ayuntamiento.
export function salmon(datos){
  const {m,b,w,top,cota,i,detalle}=datos
  const norte=b.cz<0,lateral=norte?i===0:i===12
  const color=norte?0xd28770:0xc57156,tono=norte?0xf1d3bb:marmol
  fondo(datos,color,tono)
  const nivel=top-3.756
  const n=lateral?4:3,d=w/n
  m.box(0,nivel-.188,.072,w,.173,.166,0xf2d6af,M.ashlar)
  for(let j=0;j<n;j++){
    const x=(j+.5)*d-w/2,portal=!lateral && j===1
    const base=cota(x),v=base+(portal?-.046:.365)
    hueco(datos,x,v,portal?1.675:1.271,nivel-.871-v,portal?'puerta':'reja',tono)
    hueco(datos,x,nivel+.054,1.245,2.511,'balcon',tono,madera,!norte || !lateral)
    if(portal && detalle)numeroPlaza(m,x+1.111,base+2.446,norte?'22':'19')
  }
  const lado=norte===lateral?1:-1,u=lado*(w/2-.157)
  for(let j=0;j<12;j++){
    const v=nivel+(j-6)*.543
    paño(m,u,v,.063,j%2?.279:.438,.472,tono,M.ashlar)
  }
  if(!detalle)return
  if(norte && !lateral)ayuntamiento(m,-w/2+.319,cota(-w/2)+2.413)
  if(lateral)placaCalle(m,u-lado*.801,nivel-.664,norte?'HÉRCULES':'DE LA REINA')
  else farolPared(m,u-lado*.231,nivel+.513,.129)
}

export function casaAcosta(city,finca,d){
  const [x,z,n,altura,plantas,caras,modelo,puerta]=d
  const b=finca(x,z)
  if(!b || contorno(b).length!==n)return
  b.height=altura
  b.levels=plantas
  for(const i of caras)(b.frentesCentro??=[])[i]=modelo
  if(!puerta)return b
  const [i,centro,ancho,num,nombre=acosta]=puerta
  const u=frente(contorno(b),i).w/2+centro
  return alta(city,b,i,u-ancho/2,u+ancho/2,'door','',num,()=>true,nombre)
}

export function casasHercules(city,finca){
  for(const d of [
    [-421.155,11.34,13,9.455,2,[11,12],salmon,[11,0,1.675,'19']],
    [-423.055,-10.47,9,8.805,2,[0,1],salmon,[1,0,1.675,'22']],
    [-422.875,-18.785,5,7.022,2,[0],fachadaCuatro,[0,.808,1.219,'4',hercules]],
    [-420.275,-26.59,12,4.795,1,[0,1,2],fachadaSeis,[2,.038,1.556,'6',hercules]],
    [-418.395,-37.955,4,4.371,1,[2,3],muroPolka,[2,-1.079,1.294,'8',hercules]],
    [-416.43,-46.405,7,4.286,1,[5],muroPolka,[5,.651,1.294,'10',hercules]]
  ])casaAcosta(city,finca,d)
}
