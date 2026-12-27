import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { connectStreet } from './paseos.js'
import { mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'

const carbon=0x323234,crudo=0xf5ebda,laton=0xd4b075
const gris=0x444444
const calados=[
  [-36.019,-21.102,2,3.126,0x444243,'LA BODEGUILLA',0],
  [-29.738,-21.102,3,3.126,carbon,'PLAZA MARKET',0],
  [-15.534,-21.036,3,3.119,0x35413d,'TOMATE',1],
  [-35.716,20.979,3,3.164,crudo,'DRY MARTINA',1],
  [-22.974,20.996,3,3.183,0x5c3840,'SIXTINA 13',0],
  [9.106,21.385,3,3.147,0xdaba9a,'MARIBEL',1],
  [31.414,21.642,2,3.114,0x644d42,'MAR DE CAFÉ',0],
  [40.039,21.884,2,2.978,crudo,'HABIBI',0]
]

// Los parasoles rectangulares quedan por encima de las sillas, con el
// pie en el lado de la fachada y la entrada desde la ronda peatonal.
function sombrilla({m,at,prop},u,v,s,tela,nombre,ancho){
  const fondo=1.217,alto=2.616,w=ancho/2,poste=v-s*.739
  const letras=tela===crudo || tela===0xdaba9a?gris:crudo
  prop(u,poste,.066,alto)
  at(u,v,s===1?0:Math.PI,()=>{
    m.post(0,-.209,-.739,alto+.359,.047,gris,M.metal,6)
    m.box(0,alto-.052,-.312,.068,.071,1.211,gris,M.metal)
    const punto=[0,alto+.181,0]
    const esquinas=[[-w,alto-.118,-fondo],[w,alto-.118,-fondo],[w,alto-.118,fondo],[-w,alto-.118,fondo]]
    for(const [i,p] of esquinas.entries()){
      const q=esquinas[(i+1)%4]
      m.tri(p,punto,q,i%2?tint(tela,.952):tela,M.cloth)
      m.tube([0,alto+.16,0],p,.022,.021,gris,M.metal,4,false)
      m.quad(p,q,[q[0],alto-.343,q[2]],[p[0],alto-.343,p[2]],tela,M.cloth)
    }
    m.box(0,alto-.347,fondo,ancho,.018,.036,letras,M.cloth)
    letters(m,nombre,[0,alto-.225,fondo+.013],[1,0],ancho-.495,.224,letras)
  })
}

function mesa(site,u,v,i,d,tela,nombre){
  const {m,at,city,p,a,h}=site,s=v>0?1:-1
  const y=v>0 && u<0?.075:.097
  mesaCalle(site,u,v,-s*Math.PI/2,i,null,tela===crudo?0x9e836d:gris,y)
  // En la acera sur la pendiente se acentúa fuera de la plataforma
  // de la nave. La tarima añade una huella en el lado de acceso.
  if(s>0){
    const cota=h(u,v)+y-.113
    m.box(u,cota-.129,v+.969,2.214,.258,.425,0x927c6a,M.marble,false)
    city.addStep(...p(u,v+.969),2.214,.426,a,site.y+cota)
  }
  sombrilla(site,u,v,s,tela,nombre,d-.063)
  at(u,v,0,()=>{
    m.post(-.125,y+.771,.259,.142,.054,0xb7bd9e,M.window,6)
    m.box(-.16,y+.866,-.284,.133,.178,.073,tela===crudo?laton:crudo,M.plaster)
  })
  // La cámara al sentarse en la primera mesa queda al aire libre, sin
  // el mástil ni el respaldo de los clientes del velador anterior.
  if(nombre!=='LA BODEGUILLA' || i!==0)return
  const seat=city.cafeSeats.at(-1)
  const vista={key:'TerrazaMercado',description:'Ulpiano Díaz · Terraza de la plaza',seat,
    access:seat.cafe.stand,face:p(-12.243,-23.798),pitch:-.142,hour:14.127,carAccess:[211.14,-104.54],
    aliases:['Circunvalación del Mercado','Terraza de Ulpiano Díaz','Circunvalación Ulpiano Díaz']}
  connectStreet(city,vista)
  vistaBarrio(city,'Centro',vista)
}

export function veladoresMercado(site,norte){
  for(const [u,v,n,d,tela,nombre,k] of calados){
    if(norte!==(v<0))continue
    for(let i=0;i<n;i++)mesa(site,u+i*d,v,i+k,d,tela,nombre)
  }
}
