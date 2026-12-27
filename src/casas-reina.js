import { casaAcosta, fondo, hueco } from './casas-hercules.js'
import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { alturaZocalo, sobreZocalo } from './fincas.js'
import { paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xffefda,piedra=0xe6ca9d,arena=0xceb08b,forja=0x40382e,almanzor='Calle Almanzor'

function casaSeis(datos){
  const {m,y,w,cota,top,detalle}=datos
  fondo(datos,0xd18c73,piedra)
  const base=cota(0)+.814
  paño(m,0,(y+base)/2,.023,w,base-y,0x985e4c,M.marble,[0,0,w/3.5,.57])
  hueco(datos,-1.099,cota(-1.099)+1.061,1.395,2.184,'reja',piedra,cal,false)
  paño(m,-1.099,cota(-1.099)+2.163,.223,1.36,2.24,cal,M.rail,[0,0,1.4,2.2])
  hueco(datos,2.025,cota(2.025)-.061,1.341,3.257,'puerta',piedra,0x704126,false)
  if(!detalle)return
  numeroPlaza(m,.99,cota(2.025)+2.087,'6')
  farolPared(m,.464,top-.666,.043)
  m.box(0,top-.41,.06,w,.096,.18,arena,M.ashlar)
}

// Un mismo zócalo de cantería dobla desde Almanzor hasta la Reina. Los
// balcones se alinean a pesar del desnivel de más de tres metros.
function casaCinco(datos){
  const {m,y,w,cota,top,detalle,i}=datos,reina=i===8
  const nivel=top-4.087,sillar=nivel-3.151
  fondo(datos,0xeee1c8,piedra)
  paño(m,0,(sillar+y)/2,.013,w,sillar-y,0xc0ad98,M.ashlar,[0,0,w/3.316,(sillar-y)/3.316])
  m.box(0,sillar,.061,w,.117,.164,arena,M.ashlar)
  m.box(0,nivel-.189,.066,w,.214,.219,piedra,M.ashlar)
  const n=reina?5:4
  for(let j=0;j<n;j++){
    const puerta=j===n-1,x=puerta?(reina?5.265:5.674):((j+.5)/n-.5)*w
    const base=cota(x)+(puerta?-.052:.392)
    hueco(datos,x,base,puerta?(reina?1.579:1.7):1.467,nivel-.899-base,puerta?'puerta':'reja',piedra,forja)
    hueco(datos,x,nivel+.034,1.421,2.867,'balcon',piedra,0x4c3730,false)
    if(!detalle)continue
    for(const signo of [-1,1]){
      const u=x+signo*.714
      m.box(u,nivel-.261,.16,.183,.284,.297,arena,M.ashlar)
      m.box(u,nivel-.371,.113,.141,.231,.192,piedra,M.marble)
    }
    m.box(x,nivel+3.146,.121,2.037,.14,.322,piedra,M.marble)
    if(puerta)numeroPlaza(m,x-1.11,base+2.301,reina?'2':'5')
  }
  if(!detalle)return
  placaCalle(m,(reina?1:-1)*(w/2-.774),nivel-1.42,reina?'DE LA REINA':'ALMANZOR')
  if(!reina)farolPared(m,-w/2+.427,nivel+.618,.078)
  m.box(0,top+.392,.09,w,.784,.074,forja,M.rail)
  m.box(0,top+.817,.09,w,.054,.084,forja,M.metal)
}

function azotea({m,top,w,y,detalle,i}){
  paño(m,0,(top+y)/2,0,w,top-y,cal,M.plaster,[0,0,w/4.144,.846])
  m.box(0,top-.067,.123,w,.173,.387,piedra,M.marble)
  for(const s of [-1,1])ventana(m,s*w*.211,top-1.638,.058,1.593,1.604,cal,0x617984,detalle)
  if(!detalle || i!==10)return
  m.post(-w/4,top-.317,-1.716,3.242,.028,forja,M.metal,5)
  m.box(-w/4,top+2.654,-1.716,1.872,.037,.042,forja,M.metal)
  for(let j=0;j<7;j++)m.box(-w/4-.834+j*.265,top+2.654,-1.716,.04,.031,.746,forja,M.metal)
}

export function casasReina(city,finca){
  casaAcosta(city,finca,[-453.26,5.145,10,5.074,1,[8],casaSeis,[8,2.025,1.341,'6',almanzor]])
  const b=casaAcosta(city,finca,[-441.65,7.23,10,9.334,2,[8,9],casaCinco])
  if(!b)return
  alturaZocalo(city,b,9.334)
  for(const t of sobreZocalo(city,b)){
    t.height=12.52
    t.levels=1
    for(const i of [7,10])(t.frentesCentro??=[])[i]=azotea
  }
  alta(city,b,8,11.9,13.479,'door','','2',()=>true,'Calle de la Reina')
  alta(city,b,9,12.899,14.599,'door','','5',()=>true,almanzor)
}
