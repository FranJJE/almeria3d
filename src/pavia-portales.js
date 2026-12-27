import { edificio } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { M } from './mesh.js'
import { frentePavia } from './pavia-viviendas.js'
import { cruzFarmacia } from './tiendas.js'
import { panel } from './viviendas.js'

const cal=0xfffaeb,gris=0x53504d,rosa=0xd51b68,verde=0x1b7250

function costurera(m,t,w,h,detalle){
  const y=h-.828
  panel(m,0,-.444,.048,w,h+.453,0x985444,M.exposed)
  panel(m,0,-.125,.059,w-.338,y+.122,0xa7a6a0,M.metal)
  panel(m,-.087*w,.853,.083,w*.657,y-.94,0x959b9d,M.showcase,[.053,.75,.937,.99])
  panel(m,.329*w,.426,.089,w*.184,y-.535,0x8fa0a4,M.window)
  m.box(0,y+.391,.102,w-.231,.781,.174,cal,M.metal)
  letters(m,'La Costurera',[0,y+.381,.21],[1,0],w*.578,.487,rosa)
  if(detalle){
    for(const dy of [.033,.741])paño(m,0,y+dy,.206,w-.316,.034,rosa)
    for(let i=0;i<17;i++)paño(m,(i-8)*w*.039,y-.176,.117,w*.045,i%2?.128:.198,cal,M.cloth)
    // Máquina de coser y maniquí en los extremos del letrero.
    const l=-.392*w,r=.387*w
    for(const dy of [.24,.473])paño(m,l,y+dy,.209,.396,.063,gris)
    paño(m,l+.122,y+.359,.208,.126,.223,gris)
    paño(m,l-.136,y+.419,.21,.036,.172,gris)
    paño(m,r,y+.387,.209,.027,.497,gris)
    m.quad([r-.141,y+.234,.22],[r+.147,y+.234,.22],[r+.057,y+.512,.22],[r-.057,y+.512,.22],gris)
    m.tri([r-.1,y+.59,.22],[r+.121,y+.59,.22],[r,y+.329,.22],gris)
  }
  return true
}

function farmacia(m,t,w,h,detalle){
  h=Math.min(h,3.073)
  panel(m,0,-.36,.033,w,h+.348,0xa6a7a4,M.granito)
  panel(m,0,.068,.068,w-.449,h-.81,0xd3cfc5,M.services,[.073,.005,.935,.241])
  m.box(0,h-.383,.104,w,.646,.182,verde,M.metal)
  letters(m,'FARMACIA',[0,h-.368,.213],[1,0],w*.89,.538,cal,null,M.backlit)
  for(const s of [-1,1])panel(m,s*.751,0,.135,.071,h-.693,cal,M.metal)
  if(detalle)cruzFarmacia(m,-w/2+.451,h-.176)
  return true
}

// La referencia del portal indica una posición en la cara del edificio.
// La numeración exterior es independiente de las 48 placas del mercado.
const inmuebles=[
  // San Antón y Carreterías
  [-845.2,97.37,3,1,0xd7a082,5,[0,3]],
  [-847.25,109.52,5,3,0xeccf8a,1,[0],.832],
  [-846.11,115.03,2,4,0xe5ac91,2,[0],2.467],
  [-841.37,121.52,5,5,0xe0d5ba,2,[0,1]],
  // Acera sur
  [-851.24,150.37,4,7,0xf1d17d,2,[0],2.095,5],
  [-859.65,154.7,6,8,0xe3aa8e,3,[1],5.087],
  [-869.77,159.78,3,9,0x994735,5,[0,2,4],9.876,2],
  [-881.29,164.27,9,11,0xdfa29a,2,[1],5.062],
  [-896.48,166.48,12,12,0xe9d3ae,7,[1,5],7.761],
  [-916.14,170.02,14,15,0xde8f71,4,[0,1,2],9.581],
  // Testeros que se ven por el corredor, entre Cassinello y Ancla
  [-942.62,153.5,5,18,0xe3b659,2,[],3.098],
  [-944.38,147.3,3,19,0xedbb56,2,[1],5.801],
  [-949.47,138.02,11,20,0xc65843,4,[0,3],7.212,7],
  [-951.58,128.49,4,21,0xd5a78c,2,[],4.613],
  [-949.99,119.66,0,22,0xf1e3cc,3,[],4.061],
  // Arquímedes y Galileo
  [-935.2,97.05,8,23,0xeabf8d,2,[0],2.463],
  [-930.13,93.58,7,24,0xcd8862,2,[0],1.044],
  [-924.24,93.1,3,25,0xf0b0a8,1,[0],1.176],
  [-916.74,90.71,5,26,0xdb916c,2,[1],2.721],
  [-908.01,88.17,5,27,0xd9c8b3,3,[1],2.297],
  [-894.88,85.61,2,28,0xe6d4b8,5,[0,3],8.664],
  [-881.93,80.23,6,30,0xe6ae9c,3,[0,1],4.398],
  [-875.07,78.24,3,31,0xe6be99,1,[0]]
]

function locales(city,b,{n,i,u}){
  const {w,x,z}=frente(contorno(b),i)
  // En las esquinas de Carreterías y San Antón la rasante de la plaza
  // difiere de la del centro de parcela. Dejar una planta sobre los arcos
  // del 5 y dos balconadas sobre la farmacia, como en las fotos de Catastro.
  if((n===5 || n===31) && !b.plinth){
    const base=city.land.base(x,z)-city.land.base(b.cx,b.cz)
    b.height=Math.max(b.height,base+(n===5?6.286:9.683))
  }
  const registrar=(l,r,tipo,titulo,num,dibuja)=>
    alta(city,b,i,l,r,tipo,titulo,String(num),dibuja,'Plaza de Pavía')
  const portal=(posicion,num)=>registrar(posicion-.824,posicion+.824,'door','',num)
  if(u!=null)portal(u,n)
  // El portal importado del 5 aparecía en Carreterías. Volverlo hacia
  // la plaza conservando su ficha, con el mismo identificador.
  if(n===5){
    const fila=b.facades?.get(6),t=fila?.find(t=>t.number==='5' && t.kind==='door')
    if(t && !b.facades.has(i)){
      b.facades.set(6,fila.filter(v=>v!==t))
      b.facades.set(i,[colocar(t,b,i,2.489,4.137)])
    }
  }
  if(n===9)registrar(1.476,6.369,'fashion','La Costurera de Almería',9,costurera)
  if(n===12){
    portal(19.872,13)
    registrar(1.236,6.315,'cafe','Café Bar Pireo',12)
  }
  if(n===31){
    const t=registrar(.059,w-.055,'pharmacy','Farmacia Plaza Pavía','28-31',farmacia)
    if(t)t.aliases='Plaza de Pavía 29'
  }
}

export function portalesPavia(city){
  if(!city.survey)return
  for(const [x,z,i,n,color,ejes,balcones,u,arriba] of inmuebles){
    const ficha={n,color,i,ejes,balcones,u,arriba},dibuja=frentePavia(ficha)
    const b=edificio(city,{nombre:'',real:[x,z,i],dibuja,conLocales:true,portalPropio:n===5 || n===18,
      plantas:arriba!=null?dibuja:undefined})
    if(b)locales(city,b,ficha)
  }
}
