import { M, tint } from './mesh.js'
import { offset, pose, random } from './math.js'
import { contorno, cuarterones, frente, paño, reja, volumen } from './levante-arquitectura.js'
import { tejado } from './portadas.js'
import { portadaPuras, torrePuras } from './puras-portada.js'

const mampuesto=0xcabda6,cal=0xe6d7bd,marfil=0xf5ebd7
const teja=0x8c7661,canteria=0xdac5a5,alero=0x774832,hierro=0x393834

// El quiebro de la planta distingue la nave de la torre. En el plano
// local la misma perspectiva se consigue con dos fincas contiguas.
function sitio(b,i,dx,city){
  const cara=frente(contorno(b),i),p=(u,v)=>offset([cara.x,cara.z],u+dx,v,cara.yaw)
  const base=city.land.base(...p(0,0))
  return {i,p,base,dx,yaw:cara.yaw}
}

function sillar(m,u,y,z,d,h){
  m.box(u,y,z,d,h,.183,canteria,M.ashlar)
  for(let i=1;i<h/.442;i++)paño(m,u,y-h/2+.442*i,z+.097,d,.015,0x927c62)
}

function canal(m,ancho,y,detalle){
  m.box(0,y-.247,.054,ancho+.071,.128,.26,0x87523b,M.brick)
  m.box(0,y-.074,.073,ancho+.169,.161,.415,alero,M.iroko)
  if(!detalle)return
  const n=Math.ceil(ancho/.247)
  for(let i=0;i<n;i++){
    const x=ancho*((i+.5)/n-.5)
    m.box(x,y-.176,.149,.106,.114,.238,0x593824,M.iroko)
    m.tube([x,y-.039,.443],[x,y+.114,-.194],.087,.078,i%2?teja:0xaf7459,M.plaster,6)
  }
}

// Algunas piedras sobresalen del enfoscado. Sólo se generan en los
// tres tramos a los que se puede arrimar el peatón en José Ángel Valente.
function relieve(m,ancho,h){
  const rng=random(12958)
  let y=0
  // Pequeñas ondulaciones desplazan las juntas de hiladas contiguas.
  const punto=(x,y,z)=>[x,y+.063*Math.sin(x*5+y*3)+.032*Math.sin(x*13+y*2),z]
  while(y<h-.15){
    const t=.192+rng()*.164
    let x=-ancho/2+.011
    while(x<ancho/2-.138){
      const w=Math.min(ancho/2-.008-x,.212+rng()*.342)
      const l=.061*rng(),v=.03*rng()
      const a=punto(x+l,y+v,.003),b=punto(x+w-.049,y+.029-v,.002)
      const c=punto(x+w-.006,y+t-.018-l,.002),d=punto(x+.061-l,y+t-.018,.003)
      const e=punto(x+w*(.23+.46*rng()),y+t*(.31+.38*rng()),.014+rng()*.018)
      const col=tint(mampuesto,.802+.229*rng())
      m.tri(a,b,e,tint(col,.902),M.plaster,[0,-.076,1])
      m.tri(b,c,e,col,M.plaster,[.111,.048,1])
      m.tri(c,d,e,tint(col,1.036),M.plaster,[0,.09,1])
      m.tri(d,a,e,col,M.plaster,[-.093,0,1])
      x+=w
    }
    y+=t
  }
}

function tapia(m,w,h,detalle,torre){
  const y=h-3.117
  paño(m,0,(y+h)/2,.038,w,h-y,cal,M.plaster)
  m.box(0,y,.048,w,.106,.102,canteria,M.marble)
  m.box(0,y+1.228,.048,w,.062,.083,marfil,M.marble)
  m.box(0,h-.628,.065,w,.094,.138,canteria,M.marble)
  if(!detalle)return
  if(torre){
    const x=-w*.271
    m.box(x,3.994,.067,1.227,.931,.172,canteria,M.marble)
    paño(m,x,3.994,.163,.907,.653,0x372d24)
    reja(m,x,3.994,.192,.884,.651,hierro)
    m.box(x,4.004,.203,.904,.026,.043,hierro,M.metal)
    for(let i=-1;i<=1;i++)paño(m,w*(.189+i*.221),h-.438,.108,.122,.151,0x7f6d54)
  }else{
    for(let i=-2;i<=2;i++)paño(m,w*i*.189,h-1.833,.048,.024,2.351,0xcfbe9c)
  }
}

function porteria(m,base,w,detalle){
  paño(m,0,base+2.186,.042,w,4.533,cal)
  m.box(0,base+4.483,.104,w+.046,.191,.246,canteria,M.ashlar)
  for(const s of [-1,1])
    m.box(s*1.173,base+1.525,.076,.25,3.172,.219,canteria,M.ashlar)
  m.box(0,base+3.156,.136,2.658,.241,.287,canteria,M.marble)
  m.box(0,base+3.311,.123,2.826,.117,.433,marfil,M.marble)
  cuarterones(m,0,base-.064,.071,2.133,3.108,0x684126,detalle)
}

function fachada(m,b,city,detalle){
  const {puerta,torre,real,nave,campana}=b.puras
  const y=city.land.base(b.cx,b.cz),alto=puerta.base+10.918-y
  return volumen(m,b,city,mampuesto,({i,w,base,low,wall})=>{
    const pie=nave.includes(i),frontal=campana.includes(i),templo=pie||frontal
    wall(-w/2,w/2,low,alto,templo && detalle?0x9f907c:0xc2b59b,M.plaster)
    if(!templo){
      if(real && i===3)porteria(m,base,w,detalle)
      if(real && i===17)tapia(m,w,alto,detalle,false)
      return
    }
    canal(m,w,alto,detalle)
    if(detalle && w>1)m.at(pose(0,base,0),()=>relieve(m,w,alto-base-(frontal?3.248:.601)))
    if(frontal)tapia(m,w,alto,detalle,i===torre.i)
    if(pie && i===puerta.i)m.at(pose(puerta.dx,base+.01,0),()=>portadaPuras(m,detalle))
    if(detalle && (i===nave[0] || i===nave.at(-1)))
      sillar(m,(i===nave[0]?-1:1)*(w/2-.174),(alto+low)/2,.014,.384,alto-low)
  },alto,0xb89c80)
}

function cubierta(m,b,city,detalle){
  const {puerta,torre,real}=b.puras,y=puerta.base+10.918
  const p=torre.p(0,-3.589)
  m.at(pose(p[0],y-.026,p[1],torre.yaw),()=>torrePuras(m,detalle))
  const v=puerta.p(real?.802:.183,0)
  if(real){
    // La cumbrera se desvía hacia el norte junto al patio del claustro.
    // Los faldones siguen la orientación del ala occidental y del crucero.
    m.at(pose(v[0],y,v[1],.142),()=>{
      tejado(m,0,0,-15.793,9.653,31.345,1.959,detalle,teja)
      tejado(m,0,.048,-33.818,12.113,12.219,3.624,false,teja)
    })
    m.at(pose(-346.272,y,108.394,.014),()=>tejado(m,0,0,-15.359,7.143,31.722,1.333,false,teja))
    m.at(pose(-331.286,y,82.348,Math.PI/2),()=>tejado(m,0,0,0,7.451,32.484,1.691,false,teja))
  }else m.at(pose(v[0],y,v[1],puerta.yaw),()=>tejado(m,0,0,-4.193,10.469,9.033,1.972,detalle,teja))
}

function iglesia(m,b,city,detalle){
  fachada(m,b,city,detalle)
  if(b.puras.campana.length)cubierta(m,b,city,detalle)
  return true
}

export function temploPuras(city,nave,torre=nave){
  const real=!!city.survey
  const puerta=sitio(nave,real?22:3,real?-1.394:0,city)
  const campanario=sitio(torre,real?19:3,real?3.361:.711,city)
  const puras={puerta,torre:campanario,real,nave:[20,21,22,23,24],campana:[18,19]}
  nave.puras=real?puras:{...puras,nave:[3],campana:[]}
  if(!real)torre.puras={...puras,nave:[],campana:[3]}
  for(const b of new Set([nave,torre])){
    b.modelo=iglesia
    b.height=puerta.base+10.918-city.land.base(b.cx,b.cz)
  }
  for(const s of [-1,1])city.fixture(puerta.p(s*1.912,.913),puerta.base+4.12,.813)
  return puerta
}
