import { M } from './mesh.js'
import { offset, pose } from './math.js'

// La rasante del anillo varía. El suelo de la nave y los descansillos
// mantienen una única cota. Las dos caras de cada umbral se pisan.
export const planta=.778
const marmol=0xf0ebe2,acero=0x8c9395,gris=0xb3b4b1

function acceso({city,m,p,y,a,rect},u,v,giro,ancho,fondo,n){
  const q=(x,z)=>offset([u,v],x,z,giro)
  const h=(x,z)=>city.land.base(...p(...q(x,z)))-y+.028
  const w=ancho/2,rasante=h(0,fondo),alto=planta-rasante
  const radio=w-.104
  const peldaño=(x,d,b)=>city.addStep(...p(...q(0,x)),ancho,d+.002,a+giro,y+b)
  m.at(pose(u,0,v,giro),()=>{
    peldaño(-.556,1.112,planta)
    if(n){
      const d=fondo/n
      for(let j=0;j<n;j++){
        const z=(j+.5)*d,b=planta-j*alto/n
        m.box(0,b*.5-.093,z,ancho,b+.186,d,marmol,M.marble,false)
        m.box(0,b-.035,(j+1)*d+.005,ancho,.036,.023,gris,M.metal)
        peldaño(z,d,b)
      }
    }else{
      const izq=[-w,h(-w,fondo)+.017,fondo],der=[w,h(w,fondo)+.017,fondo]
      const sup=[-w,planta,0],fin=[w,planta,0]
      m.quad(izq,der,fin,sup,gris,M.marble,[0,0,ancho,fondo])
      city.addStep(...p(...q(0,fondo/2)),ancho,fondo+.002,a+giro,y+planta,(x,z)=>{
        const t=x/ancho+.5
        return (izq[1]+(der[1]-izq[1])*t-planta)*(z/fondo+.5)
      })
    }
    for(const s of [-1,1]){
      const x=radio*s
      if(!n)m.quad([x,-.3,0],[x,-.3,fondo],[x,h(x,fondo),fondo],[x,planta,0],gris,M.granito)
      const rampa=z=>planta-(z/fondo)*alto
      for(const z of [.069,fondo-.046])m.post(x,rampa(z)-.143,z,1.135,.045,acero,M.metal,7)
      for(const b of [.527,.97])
        m.tube([x,planta+b,-.135],[x,rasante+b,fondo+.135],.043,.043,acero,M.chrome,7)
      rect(...q(x,fondo/2),.129,fondo+.091,1.724,giro)
    }
  })
}

export function accesosMercado(site){
  acceso(site,-36.151,0,Math.PI/2,5.992,1.707,5)
  acceso(site,31.512,0,-Math.PI/2,4.342,4.587,0)
  acceso(site,0,19.491,0,5.307,1.716,5)
  acceso(site,0,-19.49,Math.PI,5.307,2.978,0)
}
