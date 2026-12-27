import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { along, distance, pose } from './math.js'
import { plant } from './landscape.js'
import { frontage, prism } from './facade.js'
import { panel } from './viviendas.js'
import { fincasCentro } from './locales-centro.js'
import { volumen } from './levante-arquitectura.js'
import { forecourt } from './forecourt.js'
import { paving, surface } from './suelo.js'

const cal=0xfff4de,aparejo=0xe6b660,zocalo=0xcdac88,ocre=0xedbb6a
const hierro=0x343936,grana=0x96281f,teja=0xb36d4c

// Al norte se subió la calle respecto del ruedo. Los patios quedan
// cerrados por las tapias y las cubiertas son de una sola planta.
// El número de huecos y las cotas de los aleros son aproximados.
const perimetro=[
  [145.8,-810.2],[159,-814.6],[212.84,-832.581],[218.58,-816.13],[221,-814],
  [226,-814.6],[226.4,-809.4],[224.8,-804.2],[221.6,-794.7],
  [212.31,-796.82],[202.23,-796.87],[190.08,-793.96],[180.9,-787.63],
  [175.15,-779.8],[157.2,-793.2],[150.2,-798]
]
const cuadras=[
  [178.87,-802.46],[167.64,-798.52],[163.33,-810.87],[175.17,-815.12],
  [179.3,-803.6],[183.23,-804.95],[185.8,-797.47],[181.44,-795.97],[179.2,-802.53]
]

function respiradero(m,x,y,an,z,detalle){
  panel(m,x,y-.05,z,an+.157,.949,zocalo)
  panel(m,x,y,z+.016,an,.841,hierro)
  if(!detalle)return
  panel(m,x,y+.027,z+.043,an,.797,0x928981,M.rail,[0,0,an*1.6,1])
  for(let i=1;i<4;i++)panel(m,x,y+i*.181,z+.055,an,.026,0x988b82,M.metal)
  m.box(x,y-.05,z+.031,an+.181,.083,.176,cal,M.plaster)
}

function pabellon(city,x,z,h,color,publicos){
  const b=fincasCentro(city)(x,z)
  if(!b)return
  b.height=h
  b.modelo=(m,b,city,detalle)=>volumen(m,b,city,color,({i,w,wall,low,base})=>{
    wall()
    m.box(0,h-.061,.036,w+.107,.146,.251,cal)
    panel(m,0,low,.024,w,h-2.941-low,zocalo,M.plaster)
    if(w<2.884)return
    if(publicos.includes(i)){
      for(const s of [-1,1])m.box(s*(w/2-.121),h/2-.323,.035,.267,h+.362,.144,cal)
      const n=Math.ceil(w/4.543)
      for(let j=0;j<n;j++)respiradero(m,((j+.5)/n-.5)*w,h-1.727,1.324,.063,detalle)
    }else if(w>5.45){
      panel(m,.063,base-.193,.047,1.941,2.597,0x79523b,M.iroko)
      panel(m,.063,base+2.403,.077,2.215,.134,teja)
      if(detalle)m.box(.063,base+1.026,.061,.041,2.342,.116,hierro)
    }
  },h,0xe1cfb1)
}

// Las dos puertas de servicio son distintas de los tres túneles públicos
// del juego. La del patio de caballos mira a Calvario, la de cuadrillas
// queda al otro extremo, junto a la Puerta de Sol.
function porton(m,w,an){
  const alto=3.155
  m.box(0,alto*.5-.321,.228,an,.642+alto,.125,0x65271e,M.iroko)
  for(const s of [-1,1]){
    const x=(an+.412)*s/2
    m.box(x,1.666,.249,.413,4.709,.452,cal)
    m.box(x,.182,.276,.488,1.234,.485,zocalo)
    m.box(x,3.719,.249,.517,.246,.524,cal)
    m.box(x,4.074,.243,.553,.151,.571,teja,M.buffBrick)
    for(let i=0;i<4;i++){
      const u=s*an*(i+.5)/8
      panel(m,u,-.531,.301,an/8-.027,3.648,grana,M.iroko)
    }
  }
  m.box(0,3.456,.277,an+.331,.676,.344,cal)
  m.box(0,3.884,.29,an+.351,.193,.431,ocre)
  for(const h of [.711,1.499,2.736])m.box(0,h,.329,an,.073,.049,0x513a32,M.metal)
  for(const s of [-1,1])m.box(s*.106,1.195,.372,.042,.491,.068,hierro,M.metal)
  if(w>12)for(const s of [-1,1])respiradero(m,s*(an/2+2.127),1.497,1.217,.271,true)
}

function tapia(m,city,a,b,h,an=0,color=cal){
  const y=p=>city.land.base(...p)
  const w=distance(a,b),n=Math.ceil(w/3.151),centro=y(along(a,b,.5))
  frontage(m,a,b,()=>{
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*w,base=y(along(a,b,(j+.5)/n))
      const cima=Math.max(base+h,an?centro+3.474:-Infinity)
      m.box(u,(base-.978+cima)/2,0,w/n+.015,cima-base+.978,.474,color)
      m.box(u,cima,0,w/n+.016,.143,.573,cal)
      if(an)m.box(u,base-.011,.025,w/n+.012,1.374,.456,zocalo)
      if(j%2 || an)continue
      m.box(u-w/(2*n),(base-.62+cima)/2,0,.343,cima-base+.752,.552,color)
    }
    if(an)m.at(pose(0,centro,0),()=>porton(m,w,an))
  })
}

// Rellenar los dos encuentros de la circunvalación con las tapias.
// Los vértices del lado del coso comparten la arista de la acera.
function aceras(world){
  const x=186,z=-805
  forecourt(world,[x,z,0],site=>{
    for(const tramo of [
      [[162.29,-769.17],[170.69,-767.81],[174.29,-778.72],[175.15,-779.8],
        [157.2,-793.2],[150.2,-798],[153.4,-791.7],[159.81,-786.3],[165.09,-782.39]],
      [[233.03,-787.77],[239.08,-793.77],[234.99,-799.44],[229.87,-804.918],
        [227.01,-810.17],[224.82,-804.2],[221.6,-794.7],[223.76,-794.57]],
      [[145.8,-810.2],[159,-814.6],[212.84,-832.581],[212.317,-834.62],[158.272,-816.62],[145.2,-812.13]]
    ]){
      const suelo=tramo.map(([u,v])=>[u-x,v-z])
      paving(site,suelo,0xd7cbb4,M.tile,.092,2.788,[],1.268)
      surface(site,suelo,.092)
    }
  },57,249)
}

export function* corrales(world){
  const {city}=world
  pabellon(city,153.8,-803.9,3.728,0xf5d697,[0,1,8])
  pabellon(city,223.6,-813.2,3.327,cal,[0,1])
  pabellon(city,217.5,-808.6,4.197,0xf5db9f,[0,1,2])
  pabellon(city,204.6,-808.3,4.312,cal,[0,1])
  const m=new LandmarkMesh()
  const [a,b,c,d,e]=perimetro
  tapia(m,city,b,c,2.716)
  tapia(m,city,c,d,2.774)
  tapia(m,city,d,e,2.674)
  tapia(m,city,perimetro[8],perimetro[7],3.311,3.339,aparejo)
  tapia(m,city,perimetro[14],perimetro[13],3.207,3.644,aparejo)
  // Las dos naves transversales y el cuerpo alargado entre los corrales
  // siguen la planta visible en la ortofoto. Sin interiores accesibles.
  const y=city.land.base(171.884,-806.742)
  prism(m,cuadras,y-3.871,y+3.709,cal,M.plaster,0xe4cfae)
  const techo=y+3.748
  for(const j of [1,2,3])frontage(m,cuadras[j],cuadras[j+1],w=>{
    m.box(0,techo,0,w,.146,.264,cal)
    for(const s of [-1,1])respiradero(m,s*2.85,techo-1.791,1.347,.021,false)
  })
  const cobertizo=(q,r,an,h)=>{
    const y=city.land.base(...along(q,r,.5))+h
    frontage(m,q,r,w=>{
      m.box(0,y-3,0,w,6,an,cal,M.plaster)
      m.box(0,y+.016,0,w+.33,.176,an+.321,0xcead88,M.buffBrick)
    })
  }
  cobertizo(a,[158.91,-814.103],.411,3.841)
  cobertizo([158.606,-812.937],[195.648,-825.28],3.628,2.931)
  cobertizo([179.568,-818.917],[186.582,-798.832],3.411,3.241)
  cobertizo([197.958,-822.236],[205.279,-801.627],2.368,3.564)
  yield
  const patio=(...p)=>{
    for(let j=1;j<p.length;j++)tapia(m,city,p[j-1],p[j],2.484)
  }
  patio([176.933,-820.363],[184.683,-797.223],[195.207,-800.916],[189.134,-819.644])
  patio([204.06,-825.344],[211.633,-804.571],[219.178,-806.979])
  for(let j=0;j<3;j++)patio([179.92+j*1.789,-814.87+j*5.148],[199.92+j*1.789,-822.14+j*5.148])
  plant(city,174.59,-794.14,'tree',7.72,.786)
  city.solidShape(perimetro,4.602)
  world.attachLandmark(187,-807,m,53,545,.251)
  yield
  aceras(world)
  yield
}
