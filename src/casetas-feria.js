import { M } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { bulbs } from './portada.js'
import { comedor, instalarMesas, abanico, disco, barra } from './casetas-comedor.js'
import { calleCasetas, cotaCalle } from './casetas-calle.js'

// El eje local +Z mira a la calle. La implantación de cada fila se decide
// en feria.js. Las mesas, el acceso, la barra y el alumbrado viajan juntos.
export const casetaMunicipal=6,laPita=7
const colores=[0xc43542,0x21775d,0xc45c26,0x1762ab,0xab284d,0x147e80,0xd4ad79,0x243f83]
const nombres=['EL PASEO','LA VEGA','EL ABANICO','LAS FLORES','EL TABLAO','ANDARAX','CASETA MUNICIPAL','LA PITA']
const marfil=0xfff6df,luz=0xffd180,rojo=0xcd3541,carbon=0x202431,plata=0xa4a8a6
const radio=10,fondo=14.32,frente=13.192,alero=4.514,cima=7.216
const pata=6.639,haima=10.959,lado=2.749
const joven=i=>i<6 && i%2
const estilo=i=>i===laPita?'pita':i===casetaMunicipal?'municipal':joven(i)?'juvenil':'tradicional'

// Las dos jaimas flanquean la pista descubierta. El tejido forma cuatro
// faldones cóncavos, más verticales en torno al mástil.
function pagoda(m,x){
  const perfil=[[3.54,lado+.066],[4.044,1.76],[4.848,.697],[6.201,.041]]
  const punto=([h,r],i)=>[x+(i%4<2?-1:1)*r,h,haima+(i%4===0||i%4===3?-1:1)*r]
  for(let i=0;i<4;i++){
    for(let j=1;j<perfil.length;j++){
      const a=perfil[j-1],b=perfil[j]
      m.quad(punto(a,i),punto(a,i+1),punto(b,i+1),punto(b,i),i%2?marfil:0xe9e5d6,M.cloth)
    }
    const a=punto(perfil[0],i),b=punto(perfil[0],i+1)
    m.quad(a,b,[b[0],3.23,b[2]],[a[0],3.23,a[2]],marfil,M.cloth)
  }
  m.post(x,6.176,haima,.239,.045,plata,M.metal,5)
  for(const s of [-1,1])for(const q of [-1,1])
    m.box(x+s*lado,1.69,haima+q*lado,.106,3.719,.106,marfil,M.metal,false)
}

// La silueta y los huecos se conservan desde la noria. El faldón trasero
// también se cierra por encima de la barra para no ver el cielo por dentro.
function carpa(m,i){
  const c=colores[i],j=joven(i),pita=i===laPita,muni=i===casetaMunicipal
  const tope=j?-6.062:frente
  const suelo=pita?0x838437:muni?0x2d537b:j?0x504550:0x9f7150
  m.box(0,-.624,(frente-fondo)/2,radio*2,1.248,frente+fondo,suelo,M.cloth,false)
  m.quad([-radio,cotaCalle-.017,fondo],[radio,cotaCalle-.017,fondo],[radio,0,frente],[-radio,0,frente],
    0xd4c19b,M.paving,[0,0,5,.282])
  m.box(0,alero/2-.157,-fondo,2*radio,alero+.314,.153,marfil,M.cloth,false)
  for(const z of [-fondo,tope]){
    m.tri([-radio,alero,z],[radio,alero,z],[0,cima,z],marfil,M.cloth)
    m.box(0,alero,z,20.172,.163,.188,plata,M.metal)
  }
  for(const s of [-1,1]){
    const x=s*radio
    m.box(x,alero/2-.149,(tope-fondo)/2,.121,alero+.298,fondo+tope,marfil,M.cloth,false)
    m.quad([x,alero,-fondo],[x,alero,tope],[0,cima,tope],[0,cima,-fondo],0xf3ebdf,M.cloth)
    m.quad([0,cima,tope+.04],[x,alero,tope+.04],[x,alero-.135,tope+.04],[0,cima-.135,tope+.04],plata,M.metal)
    if(j){
      pagoda(m,pata*s)
      m.box(x,.934,.96,.142,2.351,14.04,c,M.cloth,false)
      m.box(s*3.48,2.26,13.933,.255,4.87,.267,carbon,M.metal,false)
    }else{
      m.box(s*5.87,1.476,frente,4.814,3.588,.181,pita||muni?marfil:c,M.cloth,false)
      m.box(s*9.944,1.962,frente,.17,4.814,.207,c,M.metal,false)
      m.box(s*9.944,1.537,14.218,.142,3.406,.151,c,M.metal,false)
    }
  }
  if(j){
    m.box(0,4.417,13.933,7.236,1.747,.313,carbon,M.metal)
    paño(m,0,4.416,14.102,7.102,1.592,c,M.cloth)
    letters(m,nombres[i],[0,4.412,14.153],[1,0],6.51,1.422,marfil,null,M.signLED)
    return
  }
  m.box(0,3.887,frente,20.046,1.253,.165,c,M.cloth)
  const ancho=muni?13.134:pita?7.536:10.866
  m.box(0,4.628,frente+.14,ancho,1.423,.187,muni?marfil:c,M.cloth)
  letters(m,nombres[i],[0,4.636,frente+.252],[1,0],ancho-.52,1.356,muni?carbon:marfil,null,M.backlit)
  for(const h of [3.997,5.267])bulbs(m,0,h,frente+.264,ancho-.089,.088,luz,.113)
  if(pita)for(let k=0;k<4;k++)paño(m,0,3.835+.177*k,frente+.095,19.918,.103,marfil,M.cloth)
}

// La Municipal combina paneles claros superpuestos. Cada una de las
// seis ondas tiene un labio de luz protegido por el panel de arriba.
function arena(m,x,z){
  const nivel=(k,j)=>.234+k*.463+.233*Math.sin(j*.532+x+k*.391)
  for(let k=0;k<6;k++){
    const v=z+.076+k*.041
    for(let j=0;j<12;j++){
      const u=x+(j-6)*.387,r=u+.387,a=nivel(k,j),b=nivel(k,j+1)
      m.quad([u,a,v],[r,b,v],[r,nivel(k+1,j+1)+.022,v],[u,nivel(k+1,j)+.022,v],
        k%2?marfil:0xe6bc88,M.plaster)
      m.quad([u,a,v+.016],[r,b,v+.016],[r,b+.041,v+.016],[u,a+.041,v+.016],luz,M.lamp)
    }
  }
  m.box(x,.237,z+.614,4.156,.476,.58,0xb76945,M.iroko,false)
  m.box(x,.486,z+.614,4.231,.071,.63,marfil,M.plaster)
  m.floor(x,.525,z+.614,4.116,.545,0x40331d)
  for(let k=-8;k<=8;k++){
    const u=x+k*.222,v=z+.643+.114*Math.cos(4*k),h=.782+.092*Math.cos(2*k)
    m.tri([u-.132,.491,v],[u+.148,.491,v],[u+.184,h+.132,v-.129],0x367044,M.cloth)
    m.tri([u-.101,.491,v],[u+.097,.491,v],[u-.129,h+.057,v+.196],0x638439,M.cloth)
    m.ellipsoid(u,h,v,.121,.112,.12,k%3?rojo:marfil,M.cloth,5,3)
  }
}

function farolillos(m,c){
  const punto=k=>[k*.82,3.394-.239*(1-k*k/16),13.893]
  for(let k=-4;k<=4;k++){
    const [x,y,z]=punto(k)
    if(k<4){
      const [u,h]=punto(k+1)
      m.quad([x,y,z],[u,h,z],[u,h+.031,z],[x,y+.031,z],carbon,M.metal)
    }
    m.loft([[y-.381,.086,.086,x,z],[y-.204,.173,.173,x,z],
      [y-.098,.141,.141,x,z],[y,.078,.078,x,z]],k%2?c:luz,M.lamp,7)
    m.post(x,y-.399,z,.042,.084,carbon,M.metal,6)
  }
}

// Cornisa de lona sobre las tres salidas. Las rayas de La Pita recorren
// horizontalmente la fachada y se interrumpen en los dos salvavidas.
function porche(m,i){
  const c=colores[i],pita=i===laPita,muni=i===casetaMunicipal
  const z=frente+.117
  farolillos(m,muni?rojo:pita?0x5bcab4:c)
  for(let k=0;k<36;k++){
    const x=(k-18)*20/36,u=x+20/36
    const tono=k%2?marfil:c
    m.quad([x,3.792,z],[u,3.792,z],[u,3.291,14.473],[x,3.291,14.473],tono,M.cloth)
    paño(m,(x+u)/2,3.209,14.473,u-x,.17,tono,M.cloth)
    m.tri([x,3.127,14.473],[u,3.127,14.473],[(x+u)/2,3.032,14.473],tono,M.cloth)
  }
  m.box(0,3.222,14.307,20.069,.106,.183,marfil,M.metal)
  bulbs(m,0,3.168,14.488,19.963,.067,luz,.149)
  for(const s of [-1,1]){
    const x=s*5.87
    for(const u of [3.481,8.269]){
      m.box(s*u,1.624,z,.153,3.393,.213,c,M.metal,false)
      m.box(s*u,1.59,14.262,.12,3.33,.145,c,M.metal,false)
      m.box(s*u,.278,14.262,.18,.579,.21,marfil,M.metal,false)
    }
    if(pita){
      for(let k=0;k<4;k++)paño(m,x,.789+k*.689,z,4.7,.267,c,M.cloth)
      for(let k=-11;k<=11;k++)paño(m,x+k*.193,.266,z,.019,.51,0xbfb8ac,M.metal)
      disco(m,x,1.825,z+.041,1.161,rojo,28)
      disco(m,x,1.825,z+.053,1.111,marfil,28)
      for(const q of [-1,1]){
        paño(m,x+q*.999,1.825,z+.068,.216,.247,rojo)
        paño(m,x,1.825+q*.996,z+.068,.254,.219,rojo)
      }
      disco(m,x,1.825,z+.076,.888,c,28)
      disco(m,x,1.825,z+.091,.854,marfil,28)
      letters(m,'LA PITA',[x,1.878,z+.109],[1,0],1.53,.511,c)
      letters(m,'ALMERÍA',[x,1.526,z+.109],[1,0],1.218,.223,rojo)
    }else if(muni)arena(m,x,z)
    else{
      paño(m,x,1.651,z,4.61,3.25,marfil,M.diamond,[0,0,19,14])
      abanico(m,x,1.094,z+.055,1.514,c)
      letters(m,'FERIA DE ALMERÍA',[x,.616,z+.083],[1,0],3.842,.373,c)
    }
    m.box(x,3.204,z+.256,.399,.126,.496,carbon,M.metal)
    m.box(x,3.123,z+.371,.319,.07,.224,luz,M.lamp)
    // Por dentro se ve la cara verde del cierre, los dos dinteles
    // de salida y la cenefa que une el porche con los cortinajes.
    m.at(pose(0,0,frente-.11,Math.PI),()=>{
      paño(m,x,1.634,0,4.777,3.269,pita?0x216341:c,M.cloth)
      paño(m,s*9.11,3.477,.051,1.396,.416,0x216f51)
      letters(m,'SALIDA',[s*9.11,3.482,.065],[1,0],1.24,.303,marfil,null,M.backlit)
    })
  }
}

// Torres laterales de la pista juvenil. Las diagonales y los focos
// comparten malla, sin sumar una llamada de dibujo por cada proyector.
function pista(m,i){
  const c=colores[i]
  for(const z of [-5.64,6.648]){
    for(const s of [-1,1]){
      const x=s*8.674
      for(const t of [-1,1])m.box(x+t*.184,2.65,z,.066,5.377,.108,plata,M.metal,false)
      for(let k=0;k<10;k++){
        const d=k%2?.18:-.18,y=.524*k
        m.quad([x-d,y,z],[x+d,y+.513,z],[x+d,y+.594,z],[x-d,y+.075,z],plata,M.metal)
      }
    }
    for(const h of [4.996,5.338])m.box(0,h,z,17.796,.075,.112,plata,M.metal)
    for(let k=0;k<30;k++){
      const u=(k-15)*.59,y=k%2?4.99:5.33,h=k%2?5.33:4.99
      m.quad([u,y,z],[u+.59,h,z],[u+.59,h+.064,z],[u,y+.064,z],plata,M.metal)
    }
    for(let k=-4;k<=4;k++){
      const x=k*1.931
      m.box(x,4.738,z,.386,.466,.398,carbon,M.metal)
      m.box(x,4.486,z,.324,.097,.34,k%2?0x56e5ff:0xff6694,M.lamp)
    }
  }
  for(const s of [-1,1]){
    const x=s*pata
    m.box(x,2.993,haima+lado,5.528,.539,.139,c,M.cloth)
    letters(m,'FERIA',[x,2.998,haima+lado+.083],[1,0],4.36,.498,marfil,null,M.backlit)
    bulbs(m,x,3.246,haima+lado+.092,5.48,.088,marfil,.12)
    bulbs(m,0,s*.723+4.41,14.153,7.092,.084,0x96edff,.129)
    m.box(s*3.48,1.728,14.081,.072,3.33,.057,0x84f7ff,M.lamp)
  }
  // El dibujo por CPU toma el color de cada triángulo de la pantalla.
  // Las celdas conservan el movimiento del barrido también en ese modo.
  m.box(0,3.829,-5.454,6.761,2.536,.186,carbon,M.metal)
  for(let k=0;k<12;k++)for(let j=0;j<5;j++)
    paño(m,(k-5.5)*.546,3.829+(2-j)*.46,-5.347,.546,.46,0xffffff,M.mediaPanel,[k*5,j*4,k*5+5,j*4+4])
  for(const s of [-1,1])bulbs(m,0,3.829+s*1.21,-5.342,6.651,.083,marfil,.119)
}

export function montarCaseta(world,add,x,z,yaw,i){
  const {city}=world
  const tipo=estilo(i),j=joven(i)
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const pared=(u,v,w,d,h)=>city.solid(...p(u,v),w,d,yaw,h)
  const y=city.land.platform(x,z,radio+.275,fondo+.299,yaw,3.11)+.017
  city.addStep(x,z,2*radio,2*fondo,yaw,y,(_,v)=>
    v<=frente?0:(v-frente)/(fondo-frente)*(cotaCalle-.017))
  const tope=j?-6.062:frente
  city.addCeiling(...p(0,(tope-fondo)/2),2*radio,fondo+tope,yaw,y+3.983)
  pared(0,-fondo,20.126,.184,alero)
  for(const s of [-1,1]){
    pared(s*radio,(tope-fondo)/2,.153,fondo+tope,alero)
    if(j){
      pared(s*radio,.96,.149,14.04,2.11)
      for(const z of [-5.64,6.648])pared(s*8.674,z,.459,.171,5.379)
      for(const q of [-1,1])for(const t of [-1,1])pared(s*pata+q*lado,haima+t*lado,.124,.124,3.54)
      pared(s*3.48,13.933,.271,.267,4.864)
      city.addCeiling(...p(s*pata,haima),2*lado,2*lado,yaw,y+2.754)
    }else{
      pared(s*5.87,frente,4.964,.471,3.483)
      if(i===casetaMunicipal)pared(s*5.87,frente+.731,4.231,.63,.914)
      pared(s*9.944,frente,.173,.224,alero)
      for(const u of [3.481,8.269,9.944])pared(s*u,14.26,.181,.217,3.224)
      city.fixture(p(s*5.87,frente+.52),y+3.114,.548)
    }
  }
  if(!j)city.addCeiling(...p(0,13.767),20.1,1.536,yaw,y+2.759)
  barra(tipo,pared)
  instalarMesas(city,tipo,p,pared,y,yaw)
  add(carpa,x,z,yaw,i,685,0,y)
  add(j?pista:porche,x,z,yaw,i,108,0,y)
  add(comedor,x,z,yaw,tipo,51,0,y)
  if(i===laPita || i===casetaMunicipal)calleCasetas(world,[x,z,yaw],fondo,i===laPita)
  for(const s of [-1,1]){
    const muni=i===casetaMunicipal
    const [u,v]=muni?p(-8.257,4.337*s):p(3.43*s,-11.63)
    city.vendors.push({x:u,z:v,y,yaw:yaw+(muni?TAU*.25:Math.PI),style:1+(i+(s+1)*2)%7,phase:z%13,gait:0,speed:0})
  }
}
