import { M, tint } from './mesh.js'
import { pose, random } from './math.js'

// Seis por ocho paños en cada vaso. La línea que los separa sirve de
// referencia para las dos series de pilares y los respiraderos en cubierta.
export const tramo=3.882,fila=3.861,eje=.902
export const luz=tramo*6,fondo=fila*4
const arranque=3.189,montea=.941,pilar=.492
const piedra=0x714936,barro=0xb27651,bronce=0x423e37

// Los arcos escarzanos y los cuatro bordes de la bóveda comparten
// las mismas muestras de la curva. Los lados del nervio conservan su canto.
const curva=t=>montea*(1-t*t)*(1+.158*t*t)
function nervio(m,largo,c){
  const radio=(largo-pilar)/2
  const p=(t,z,h=0)=>[radio*t,arranque+curva(t)+h,z]
  const j=pilar/2
  for(let i=0;i<8;i++){
    const a=i/4-1,b=a+.25
    m.quad(p(a,-j),p(b,-j),p(b,j),p(a,j),c,M.plaster,[a,0,b,.3])
    for(const z of [-j,j]){
      const l=z<0?b:a,r=z<0?a:b
      m.quad(p(l,z),p(r,z),p(r,z,.196),p(l,z,.196),c,M.plaster,[l,0,r,.12])
    }
  }
}

function boveda(m,tono,luz){
  const a=(tramo-pilar)/2,b=(fila-pilar)/2
  const punto=(x,z)=>[x*a,arranque+.194+curva(x)+curva(z),z*b]
  // La iluminación del foco llega más al centro del paño que a sus rincones.
  // Cercos de cal alrededor de los huecos de ventilación. El relieve
  // de la solera y la bóveda también se conserva al dibujar por software.
  const relieve=(x,z)=>{
    const radio=Math.hypot(x,z)+.073*Math.sin(13*x+16*z+28*luz)
    const anillo=Math.max(0,Math.cos(radio*11.8+2.335*luz))
    return .531+.287*(2-x*x-z*z)*luz+anillo*(.161+.079*Math.cos(x*23-z*25))
  }
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const l=i/4-1,r=l+.25,u=j/4-1,v=u+.25
    m.quad(punto(l,u),punto(r,u),punto(r,v),punto(l,v),tono,M.plaster,
      [l,u,r,v],null,[relieve(l,u),relieve(r,u),relieve(r,v),relieve(l,v)])
  }
  const alto=arranque+.194+2*montea
  m.post(0,alto-.053,0,.066,.136,0x684d3f,M.plaster,10)
  m.post(0,alto-.061,0,.012,.102,0x171516,M.metal,10)
  for(const x of [-.045,0,.045])m.box(x,alto-.068,0,.006,.007,.172,bronce)
}

function fuste(m,luz,rng){
  // Fustes de sección cuadrada sin capitel ni basa saliente.
  // El agua deja una franja clara justo por debajo del arranque.
  const k=.74+.25*rng()+(luz?.295:0)
  const seccion=pilar/2,alto=arranque+.195
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    for(const [a,b,c,u,v] of [[-.429,.246,0x67452e,.55,1],[.246,2.441,0x686059,1,.97],
      [2.441,2.897,0xa69b85,.72,1.08],[2.897,alto,0x755444,1,.63]]){
      const p=(s,y)=>[s*seccion,y,seccion]
      m.quad(p(-1,a),p(1,a),p(1,b),p(-1,b),tint(c,k),M.granito,
        [0,a,pilar,b],[0,0,1],[u,u,v,v])
    }
  })
  if(!luz)return
  m.box(0,2.658,.306,.267,.158,.178,bronce,M.metal)
  m.box(0,2.645,.401,.241,.077,.034,0xffcf82,M.light)
  m.box(0,2.571,.316,.228,.025,.146,0xffdba8,M.light)
  m.box(0,2.754,.305,.315,.029,.21,bronce,M.metal)
}

export function arquerias(m,r){
  const rng=random(1888)
  for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
    const x=eje+tramo*i,z=fila*j
    if(i<=0)r.block(x,z,pilar+.018,pilar+.018,arranque)
    const ilumina=i%2!==0 && j%2===0 && j<4
    m.at(pose(x,0,z),()=>fuste(m,ilumina,rng))
    const color=tint(piedra,.839+.282*rng())
    if(i<6)m.at(pose(x+tramo/2,0,z),()=>nervio(m,tramo,color))
    if(j<4)m.at(pose(x,0,z+fila/2,Math.PI/2),()=>nervio(m,fila,color))
    if(i<6 && j<4)m.at(pose(x+tramo/2,0,z+fila/2),()=>{
      const k=rng()
      boveda(m,tint(barro,.841+.177*k),.49+.54*k)
    })
  }
}
