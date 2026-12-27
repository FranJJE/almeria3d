import { forecourt } from './forecourt.js'
import { paño, volumen } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { alta } from './locales-centro.js'
import { bounds, pose } from './math.js'
import { M } from './mesh.js'
import { glorieta } from './plaza-virgen.js'
import { mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'
import { barra as estantes } from './zapillo-barrio-escaparates.js'

const tinta=0x202530,blanco=0xf5f2e7,lona=0xe6cfb0,azul=0x223e73,madera=0x9f613b

function barra(m,b,city,detalle){
  return volumen(m,b,city,blanco,({i,w,low,wall})=>{
    const centro=i!==2
    wall(-w/2,w/2,low,b.height,centro?0x302722:blanco,M.plaster)
    m.box(0,2.597,.076,w,.494,.151,blanco,M.plaster)
    m.box(0,2.874,.102,w+.251,.111,.287,madera,M.iroko)
    m.box(0,3.015,.247,w+.896,.207,.567,azul,M.metal)
    if(!centro){
      paño(m,0,.446,.016,w,1.169,azul,M.tile,[0,0,w/1.49,.738])
      paño(m,0,1.649,.029,w-.753,.928,0x726963,M.shutter)
      if(detalle)for(let k=-3;k<=3;k++)m.box(0,1.65+k*.132,.047,w-.748,.051,.097,0x4e4c4a,M.metal)
      return
    }
    if(detalle)estantes(m,0,w-.282,2.57,1)
    for(const x of [-w/2+.088,0,w/2-.088])m.box(x,1.168,.181,.17,2.352,.282,blanco,M.plaster)
    m.box(0,.438,.181,w,1.041,.349,azul,M.tile)
    if(detalle)paño(m,0,.416,.361,w,.857,azul,M.tile,[0,0,w/1.276,.862])
    m.box(0,.914,.212,w,.243,.432,madera,M.iroko)
    m.box(0,1.078,.261,w+.075,.087,.491,tinta,M.marble)
    letters(m,'LA MARIMORENA',[0,2.605,.163],[1,0],w-.437,.304,tinta)
    if(!detalle)return
    for(const s of [-1,1]){
      const x=w*.241*s
      m.box(x,2.361,.399,1.084,.033,.077,0xffdb91,M.lamp)
      for(let j=-1;j<2;j++){
        m.post(x+j*.327,1.127,.338,.023,.134,blanco,M.porcelain,8)
        m.post(x+j*.327,1.149,.338,.051,.103,j?0xbd683a:0xe9c690,M.plaster,6)
      }
    }
  },3.097,0x233d60)
}

// Cortavientos blancos a los dos extremos del toldo. Dejar libres
// los laterales y un paso central de dos metros en dirección a la fuente.
function veladores(site){
  const {m,h,rect,soffit}=site,centro=5.647
  const y=h(0,centro)+2.817
  m.box(0,y+.114,centro,6.614,.125,5.559,lona,M.cloth)
  for(const s of [-1,1]){
    const z=centro+s*2.675
    m.box(0,y,z,6.567,.257,.185,blanco,M.metal)
    m.box(3.21*s,y,centro,.124,.222,5.508,blanco,M.metal)
    for(const t of [-1,1]){
      const x=t*2.126,b=h(x,z)
      rect(x,z,2.246,.112,1.764)
      m.box(x,b+.207,z,2.221,.356,.108,blanco,M.metal)
      m.box(x,b+.827,z,2.166,.212,.088,tinta,M.metal)
      letters(m,'LA MARIMORENA',[x,b+.825,z+s*.056],[s,0],1.785,.181,blanco)
      for(const d of [-1,1]){
        const u=x+t*d*1.092,alto=d<0?1.662:y+.087-b
        m.box(u,b+alto/2,z,.088,alto,.128,blanco,M.metal)
        if(d>0)rect(u,z,.088,.128,alto)
      }
      m.box(x,b+1.665,z,2.22,.037,.044,0xb8c6c6,M.chrome)
      m.box(x,y-.054,z-s*.096,1.673,.044,.035,0xffdda1,M.lamp)
    }
  }
  for(const z of [4.227,5.647,7.067])m.box(0,y+.016,z,6.427,.103,.086,blanco,M.metal)
  soffit(0,centro,6.592,5.539,y-.128)
  for(const [j,z] of [4.427,6.869].entries())for(const s of [-1,1]){
    mesaCalle(site,1.622*s,z,s>0?0:Math.PI,s<0?0:j+1,null,tinta,.064)
  }
  mesaCalle(site,4.274,10.793,Math.PI/2,0,true,blanco,.064)
}

export function marimorena(world){
  forecourt(world,glorieta,site=>{
    const {city,p,y,h}=site
    const points=[[4.834,2.413],[4.834,7.411],[8.05,7.411],[8.05,2.413]].map(q=>p(...q))
    if(points.some(q=>city.collision(...q,.482) || city.net.surface(...q,.47,true)))return
    city.addBuilding({points,height:3.097,type:'kiosk',levels:1},bounds(points))
    const b=city.buildings.at(-1)
    b.modelo=barra
    veladores(site)
    const seat=city.cafeSeats.at(-1)
    const llegada={access:seat.cafe.stand,face:p(6.182,5.511),pitch:-.048,carAccess:[-99.55,326.61]}
    const local=alta(city,b,0,.074,4.924,'pub','La Marimorena','',null,'Plaza Virgen del Mar')
    local.aliases='Quiosco de Santo Domingo kiosco kiosko Virgen del Mar terraza'
    local.arrival=llegada
    vistaBarrio(city,'Centro',{key:'Marimorena',description:'Terraza del kiosco La Marimorena',
      seat,hour:14.537,nombres:['Kiosco Virgen del Mar','Quiosco de Santo Domingo'],...llegada})
    city.fixture(p(4.339,4.951),y+h(4.339,4.951)+2.342,.547)
  },17,189)
}
