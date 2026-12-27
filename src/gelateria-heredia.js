import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { vitrina } from './purchena-vanos.js'
import { revestir } from './torres-heredia.js'

const cal=0xffefcf,oscuro=0x332a28,metal=0xa69f94
const verde=0x35823f,rojo=0xc44330
const sabores=[0xd98384,0x966247,0xf2e5ad,0xb7c980,0xe5ae63,0x684636]

function helados(m,w,y){
  m.box(0,y+.405,-.483,w-.153,.798,.661,cal,M.marble)
  m.box(0,y+.847,-.476,w-.168,.089,.581,metal,M.metal)
  const d=(w-.329)/6
  for(let i=0;i<6;i++){
    const x=(i-2.5)*d
    m.box(x,y+.897,-.457,d-.027,.088,.413,0xe5e2e1,M.chrome)
    m.ellipsoid(x,y+.924,-.461,d*.427,.084,.173,sabores[i],M.plaster,6,3)
  }
  for(const s of [-1,1])m.box(s*(w/2-.117),y+1.084,-.217,.038,.452,.047,metal,M.metal)
  m.box(0,y+1.298,-.347,w-.138,.038,.426,cal,M.glass)
  m.box(0,y+1.273,-.359,w-.285,.023,.127,0xffefda,M.lamp)
}

function marco(m,w,h,detalle){
  for(const s of [-1,1]){
    m.box(s*(w/2+.065),h/2,.079,.153,h+.275,.203,cal,M.marble)
    if(detalle)m.box(s*(w/2+.109),h/2,.159,.034,h+.321,.079,metal,M.marble)
  }
  m.box(0,h+.064,.083,w+.316,.153,.213,cal,M.marble)
  if(detalle){
    m.box(0,h+.193,.184,.284,.094,.344,metal,M.metal)
    m.box(0,h+.144,.271,.266,.033,.183,0xffefdc,M.lamp)
  }
}

export function gelateria(m,t,w,h,detalle){
  const alto=h-.966
  vitrina(m,0,w,alto,.044,cal,M.services,0,detalle,true,1.066)
  marco(m,w,alto,detalle)
  if(detalle){
    m.at(pose(0,0,-.441),()=>helados(m,w,.141))
    paño(m,0,alto-.247,-.14,w-.098,.429,cal,M.marble)
    letters(m,'Alessandro',[0,alto-.246,-.115],[1,0],w-.234,.312,oscuro)
    m.box(0,.106,.064,w-.546,.221,.371,cal,M.marble)
  }
  return true
}

// La antigua farmacia conserva los cuatro vanos con sus recercados.
// La última hoja da a la esquina con Trajano. El rótulo y la bandera
// italiana recorren la fachada azul por debajo de los balcones.
export function frenteAlessandro(datos,color){
  const {m,w,nivel,cota,filas,detalle}=datos
  const ventanas=[[.626,2.638],[4.022,5.395],[7.38,8.751]]
  revestir({...datos,filas:[...ventanas.map(([l,r])=>({l,r})),...filas]},color)
  for(const [l,r] of ventanas){
    const x=(r+l-w)/2,y=cota(x),d=r-l,h=nivel-y-1.024
    m.at(pose(x,y,0,0),()=>{
      vitrina(m,0,d,h,.047,cal,M.services,0,detalle,false,.978)
      marco(m,d,h,detalle)
      if(!detalle)return
      if(l<3)helados(m,d,0)
      else paño(m,0,h*.491,-.416,d-.112,h*.932,0xbfc6bf,M.shutter,[0,0,1.436,2.287])
    })
  }
  paño(m,0,nivel-.46,.052,w,.917,color)
  letters(m,'Gelateria Artesanal Alessandro',[0,nivel-.394,.121],[1,0],w-.553,.802,oscuro)
  for(const [i,t] of [verde,cal,rojo].entries())m.box((i-1)*1.246,nivel-.757,.073,1.251,.084,.096,t,M.metal)
  if(detalle)for(const x of [-3.352,.091,3.019]){
    m.box(x,nivel-1.687,.103,.071,.326,.219,oscuro,M.metal)
    m.box(x,nivel-1.859,.124,.063,.029,.18,0xffe6bc,M.lamp)
  }
}
