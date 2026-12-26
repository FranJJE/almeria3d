import { letters } from './lettering.js'
import { TAU } from './math.js'
import { M, UP } from './mesh.js'

// El año aparece al acercarse. En la piedra solo están el nombre y el Sol.
// La barra vertical separa los dos renglones de las inscripciones largas.
const porAnio=[
  [2012,'Eduardo Fajardo','Omar Sharif'],
  [2013,'Ridley Scott','Denis O’Dell','Max von Sydow'],
  [2014,'Arnold|Schwarzenegger','Kevin Reynolds','Joseph Fiennes','Terry Gilliam'],
  [2015,'Patrick Wayne','Ángela Molina'],
  [2016,'Catherine Deneuve','José Coronado'],
  [2017,'Brian De Palma','Álex de la Iglesia','Sophia Loren'],
  [2018,'Blake Lively','Luis Tosar','Alison Doody','Bo Derek'],
  [2019,'Jorge Sanz','Victoria Abril'],
  [2020,'Manuel|Martín Cuenca','Antonio de la Torre','Javier Cámara'],
  [2021,'Iain Glen'],
  [2022,'Aitana|Sánchez-Gijón','Elena Anaya','María de Medeiros'],
  [2023,'Nathalie Poza','Álvaro Morte'],
  [2024,'Verónica Sánchez','Karra Elejalde'],
  [2025,'Adriana Ugarte','John Rhys-Davies','Eduard Fernández'],
  [2026,'Enrique Cerezo','Emma Suárez','Tom Berenger','Paula Echevarría']
]
export const homenajes=porAnio.flatMap(([year,...names])=>names.map(text=>({
  year,name:text.replace('|',' '),lines:text.split('|')
})))

const canto=.425,bronce=0xf5bd76,oscuro=0x5e636a,claro=0xb3ada2
// Cada radio une el borde de la losa con el perfil interior de bronce.
// Piedra y metal se tocan sin solaparse, incluso en los cuatro rincones.
const radios=Array.from({length:10},(_,i)=>{
  const a=i*TAU/10,x=Math.sin(a),z=Math.cos(a)
  const punto=r=>[x*r,z*r-.036]
  const r=i%2?.157:.411
  const borde=Math.min(.410/Math.abs(x),(.410+Math.sign(z)*.036)/Math.abs(z))
  return [punto(borde),punto(r),punto(r*.913)]
})
const esquinas={1:[.41,.41],3:[.41,-.41],6:[-.41,-.41],8:[-.41,.41]}

// Aprovechar el relieve del Sol ya incluido para la Catedral. Recortar el
// medallón en un disco, sin llevarse el sillar rectangular de la foto.
function medallon(m,p){
  const n=24,r=.064
  const sol=(x,z)=>m.vertex(p(x*r,z*r-.092,.002),UP,0xffd69e,M.sol,.5+x*.477,.493-z*.477)
  const centro=sol(0,0)
  let a,b
  for(let i=0;i<=n;i++){
    const t=i*TAU/n,x=Math.sin(t),z=Math.cos(t)
    const c=sol(x,z),d=m.vertex(p(x*(r+.004),z*(r+.004)-.092,.002),UP,bronce,M.metal)
    if(i){
      m.index(centro,c,a)
      m.index(a,c,d)
      m.index(a,d,b)
    }
    a=c;b=d
  }
}

export function placa({m,h},u,v,sign,level,{lines}){
  // Pendiente de la calle a escala de la losa. Una sola cara plana para
  // que letras y orla sigan visibles al mirar desde la rasante.
  const y=h(u,v)+level+.007
  const dz=sign*(h(u+canto,v)-h(u-canto,v))/(2*canto)
  const dx=sign*(h(u,v+canto)-h(u,v-canto))/(2*canto)
  const p=(x,z,t=0)=>[u+z*sign,y+x*dx+z*dz+t,v+x*sign]
  const piedra=(a,b,c,color)=>{
    const point=q=>m.vertex(p(...q),UP,color,M.granito,q[0]*2.1,q[1]*2.1)
    m.index(point(a),point(b),point(c))
  }
  for(const s of [-1,1]){
    const a=s*canto,b=s*(canto-.015)
    m.quad(p(-a,a),p(-b,b),p(b,b),p(a,a),bronce,M.metal,undefined,UP)
    m.quad(p(a,a),p(b,b),p(b,-b),p(a,-a),bronce,M.metal,undefined,UP)
  }
  for(const [i,[a,b,c]] of radios.entries()){
    const [d,e,f]=radios[(i+1)%10],q=esquinas[i]
    if(q)piedra(a,d,q,oscuro)
    piedra(a,b,e,oscuro)
    piedra(a,e,d,oscuro)
    m.quad(p(...b),p(...c),p(...f),p(...e),bronce,M.metal,undefined,UP)
    piedra(c,[0,-.036],f,claro)
  }
  medallon(m,p)
  for(const [i,line] of lines.entries()){
    const doble=lines.length>1,alto=doble?.062-i*.049:.042
    const texto=(t,c,d)=>letters(m,line,null,null,i?.399:.485,doble?.062:.077,c,
      (x,z)=>p(x+d,z+alto-d,t))
    texto(.001,0x513627,.0019)
    texto(.002,0xffcb83,0)
  }
}
