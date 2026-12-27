import { paño } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'
import { cal, cinta, crema, cristal, fila, hierro, oro, sombra } from './portada-luces.js'

// El mirador arranca en el centro de la cornisa. La planta del tambor
// es ovalada y cabe en los 3,60 m de fondo de la portada.
function vuelta(m,rx,rz,n,fn,desfase=0){
  const punto=i=>[rx*Math.sin((i+desfase)*TAU/n),rz*Math.cos((i+desfase)*TAU/n)]
  for(let i=0;i<n;i++){
    const [x,z]=punto(i),[u,v]=punto(i+1)
    m.at(pose((x+u)/2,0,(z+v)/2,Math.atan2(v-z,u-x)),()=>fn(Math.hypot(u-x,v-z)))
  }
}

function bandera(m){
  // La cruz de San Jorge y el escudo simplificado comparten las costuras
  // y el desplazamiento del tejido en los dos motores de dibujo.
  const rojo=0xb11829,normal=[0,0,1]
  const punto=(u,v,d=0)=>[u,25.94-v-.205*u+.042*u*Math.sin(4*u),
    u*(.063+.068*Math.sin(5.43*u+.6*v))+d]
  const franja=(a,b,t,h,c,d=0)=>{
    m.quad(punto(a,h,d),punto(b,h,d),punto(b,t,d),punto(a,t,d),c,M.pennant,[a,t,b,h],normal)
  }
  for(let i=0;i<14;i++){
    const a=i*.2,b=(i+1)*.2
    const fondo=i===6 || i===7?rojo:cal
    franja(a,b,0,.68,fondo)
    franja(a,b,.68,1.08,rojo)
    franja(a,b,1.08,1.76,fondo)
  }
  for(const s of [-1,1]){
    franja(1.217,1.583,.681,1.112,0xedc567,s*.027)
    franja(1.262,1.538,.738,1.058,cal,s*.049)
    franja(1.368,1.432,.725,1.067,rojo,s*.066)
    franja(1.252,1.548,.858,.926,rojo,s*.072)
    franja(1.245,1.555,.576,.646,0xedc567,s*.035)
  }
}

function mariposa(m,w){
  paño(m,0,17.509,0,w,.033,hierro,M.metal)
  paño(m,w/2,17.199,0,.047,.616,hierro,M.metal)
  paño(m,0,17.167,.022,.059,.43,hierro,M.metal)
  for(const s of [-1,1]){
    const p=(u,v)=>[u*w*s,17.18+v,.019]
    // Las alas superiores apuntan hacia fuera y las inferiores caen
    // hacia el cuerpo. Van en la baranda, por delante de las arquerías.
    const n=[0,0,1]
    m.quad(p(.026,-.014),p(.317,.026),p(.469,.297),p(.19,.254),0xd02723,M.plaster,undefined,n)
    m.tri(p(.317,.026),p(.435,.114),p(.469,.297),0xac181c,M.plaster,n)
    m.quad(p(.067,-.237),p(.286,-.163),p(.294,.029),p(.017,.002),0xaf191e,M.plaster,undefined,n)
    m.tri(p(.067,-.237),p(.202,-.253),p(.286,-.163),0x931219,M.plaster,n)
    cinta(m,0,17.19,.028,s*w*.415,17.442,.023,0x78121d)
  }
}

const perfil=[[20.18,1.262],[20.663,1.188],[21.21,1.009],[21.637,.775],[21.959,.438],[22.094,.254]]
export function torreon(m){
  m.loft([[16.864,2.1,1.427],[18.132,2.1,1.427],[18.306,2.263,1.565],[18.39,2.263,1.565],
    [18.39,1.448,1.448]],cal,M.plaster,20)
  vuelta(m,2.684,1.711,18,w=>mariposa(m,w),-.5)
  m.post(0,18.375,0,1.614,1.461,crema,M.plaster,16)
  vuelta(m,1.461,1.461,16,w=>{
    paño(m,0,19.18,.015,w*.759,1.331,cristal,M.window)
    fila(m,-w/2,19.207,.034,.087,1.462)
    fila(m,0,19.853,.031,w)
  })
  m.post(0,19.974,0,.21,1.49,crema,M.plaster,20,1.548)
  m.loft(perfil.map(([y,r])=>[y,r,r]),0xa6a39c,M.metal,24)
  m.post(0,22.079,0,.227,.294,0x797771,M.metal,12,.206)
  m.post(0,22.306,0,.194,.188,0xb6b0a7,M.metal,12,.068)
  m.post(0,22.5,0,3.575,.045,0x474845,M.metal,7,.032)
  bandera(m)
}

export function detalleTorreon(m){
  vuelta(m,2.1,1.427,20,w=>{
    const gris=0x877768
    paño(m,0,17.441,.012,w*.56,.824,gris)
    paño(m,0,17.427,.024,w*.393,.786,cristal,M.window)
    paño(m,w/2,17.55,.025,.065,1.189,sombra)
    const centro=m.vertex([0,17.85,.016],[0,0,1],gris,M.plaster)
    for(let i=0;i<=5;i++){
      const a=i*Math.PI/5
      const j=m.vertex([w*.34*Math.cos(a),17.85+.165*Math.sin(a),.016],[0,0,1],gris,M.plaster)
      if(i)m.index(centro,j-1,j)
    }
    fila(m,0,18.074,.039,w)
  })
  vuelta(m,2.144,1.57,20,w=>{
    for(const y of [18.395,18.966])paño(m,0,y,0,w,.046,hierro,M.metal)
    for(const s of [-1,1])cinta(m,-s*w/2,18.397,0,s*w/2,18.966,.028)
    paño(m,w/2,18.683,0,.057,.596,hierro,M.metal)
    fila(m,0,18.98,.024,w)
    fila(m,w/2,18.695,.024,.083,.592)
  })
  vuelta(m,1.55,1.55,20,w=>fila(m,0,20.108,.012,w))
  // Las hileras siguen las costillas en toda su longitud, sin cilindros
  // ni una esfera por cada punto de luz.
  for(let i=0;i<12;i++)m.at(pose(0,0,0,TAU*i/12),()=>{
    for(let j=1;j<perfil.length;j++){
      const [y,r]=perfil[j-1],[t,s]=perfil[j]
      const n=Math.round(Math.hypot(t-y,s-r)/.142)
      m.quad([-.043,y,r+.016],[.043,y,r+.016],[.043,t,s+.016],[-.043,t,s+.016],oro,M.bulbs,[0,0,1,n])
    }
  })
}
