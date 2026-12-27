import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose } from './math.js'
import { monumento, placa } from './mauthausen.js'
import { M, tint } from './mesh.js'

// El eje más largo de la plaza da al mar. La foto aérea del memorial se
// orienta con el paseo de las palmeras y el cerramiento del Club de Mar.
export const explanadaAlmadrabillas=[107,851,.43633]
export const escaleraMemorial=[-1.051,5.043]
export const placaMemorial=[-1.051,.927]

// Los 142 fustes se distribuyen en una retícula de 15 por 15. Los
// huecos son deliberados, también los que quedan junto al perímetro.
const filas=[
  'xx.xxx.x.xxxx.x',
  '.xx.xx.xxxxxxxx',
  'xxxxxx.xx.xx.x.',
  'xxx.xx..xxx.xxx',
  'x.xx...xxx.x.xx',
  'xx.xx..x..xxx.x',
  'xxx.x....xx.xxx',
  'x.x......x.xxxx',
  'xx.......xxxxxx',
  'xx.......xxx.xx',
  'xxx.......xxxx.',
  '.xx......xx.xxx',
  'xxx......xxxx.x',
  'xxx.xx.xxxxxxxx',
  'xxxx.xxxxxxx.xx'
]

export function memorial(world){
  const {city}=world,[x,z,a]=explanadaAlmadrabillas
  if(!city.site(x,z,22.2,21.4,0,9))return
  const p=(u,v)=>offset(explanadaAlmadrabillas,u,v,a)
  const m=new LandmarkMesh()
  const pieza=([u,v],dibuja,w,d,alto)=>{
    const [x,z]=p(u,v)
    m.at(pose(x,city.land.base(x,z)-.047,z,a),()=>dibuja(m))
    city.solid(x,z,w,d,a,alto)
  }
  pieza(escaleraMemorial,monumento,3.664,3.742,4.876)
  pieza(placaMemorial,placa,1.173,.448,.461)
  for(const [j,fila] of filas.entries())for(let i=0;i<fila.length;i++){
    if(fila[i]!=='x')continue
    const [u,v]=p(.613+(i-7)*1.664,.05+(j-7)*1.666)
    const suelo=city.land.base(u,v)-.047,alto=2.284
    const c=tint(0xfff9ef,.963+.035*Math.sin(i*15+j*72.347))
    m.post(u,suelo-.12,v,alto+.12,.207,c,M.plaster,14)
    city.prop('wall',u,v,0,.207,alto)
  }
  world.attachLandmark(x,z,m,24,414,.176)
}
