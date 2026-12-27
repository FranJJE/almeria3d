import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

export const caliza=0xe6c79e,arena=0xceb08b,clara=0xf0d6b3,bronce=0x40382e

// Vano de medio punto. Cada dovela comparte los dos extremos con
// la siguiente y el intradós vuelve hasta el fondo de la ventana.
export function arcoPiedra(m,x,y,z,r,grueso,vuelo,c,detalle=true,mat=M.marble){
  const n=detalle?16:8
  const p=(j,d,t)=>[x+Math.cos(j*Math.PI/n)*d,y+Math.sin(j*Math.PI/n)*d,z+t]
  for(let i=0;i<n;i++){
    const a=p(i,r,vuelo),b=p(i+1,r,vuelo)
    m.quad(a,p(i,r+grueso,vuelo),p(i+1,r+grueso,vuelo),b,c,mat)
    if(detalle)m.quad(p(i,r,0),a,b,p(i+1,r,0),c,mat)
  }
}

// Carpintería y recercado de una ventana. La cara exterior mira a +Z.
export function medioPunto(m,x,y,z,r,h,c,mat,detalle=true){
  paño(m,x,y+h/2,z,2*r,h,c,mat)
  const n=detalle?14:7
  const p=i=>[x+Math.cos(i*Math.PI/n)*r,y+h+Math.sin(i*Math.PI/n)*r,z]
  for(let i=0;i<n;i++)m.tri([x,y+h,z],p(i),p(i+1),c,mat)
}

export function farolPared(m,x,y,z){
  m.at(pose(x,y,z),()=>{
    m.box(0,-.257,.073,.144,.622,.139,bronce,M.metal)
    m.tube([0,-.468,.131],[0,-.063,.529],.024,.018,bronce,M.metal,6)
    m.box(0,-.016,.364,.084,.093,.577,bronce,M.metal)
    m.box(0,.097,.529,.249,.119,.258,bronce,M.metal)
    m.box(0,.339,.529,.243,.388,.253,0xffdb9c,M.lamp)
    for(const s of [-1,1])for(const t of [-1,1])
      m.tube([s*.102,.137,.529+t*.109],[s*.177,.571,.529+t*.174],.017,.018,bronce,M.metal,4)
    m.box(0,.562,.529,.424,.062,.424,bronce,M.metal)
    m.post(0,.593,.529,.153,.253,bronce,M.metal,4,.063)
    m.post(0,.722,.529,.116,.044,bronce,M.metal,5,.02)
  })
}
