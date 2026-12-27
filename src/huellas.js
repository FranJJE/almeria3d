import { halfTrack } from './body-spec.js'
import { Mesh,M,UP } from './mesh.js'

// Marcas de neumático sobre la calzada. Un anillo de tramos cortos que
// se reutiliza: las más antiguas desaparecen al dibujar las nuevas.
const tramos=320,paso=.34
// La sombra se difumina desde el centro. Sólo interesa a lo ancho.
const CANTO=[0,.5,1,.5]
export class Huellas{
  constructor(){
    this.datos=new Float32Array(tramos*13)
    this.n=this.siguiente=this.version=0
    this.ruedas=[null,null,null,null]
  }
  soltar(){
    for(let i=0;i<4;i++)this.ruedas[i]=null
  }
  // Cada tramo empieza en el canto donde terminó el anterior, de modo
  // que una curva cerrada no deja huecos entre dos rectángulos.
  pisar(i,x,y,z,ancho,fuerza){
    const r=this.ruedas[i]
    if(!r){this.ruedas[i]={x,y,z,izq:null,der:null};return}
    const dx=x-r.x,dz=z-r.z,d=Math.hypot(dx,dz)
    if(d<paso)return
    if(d>3){this.ruedas[i]={x,y,z,izq:null,der:null};return}
    const u=-dz/d*ancho*.5,v=dx/d*ancho*.5
    const izq=[x-u,y,z-v],der=[x+u,y,z+v]
    const a=r.izq||[r.x-u,r.y,r.z-v],b=r.der||[r.x+u,r.y,r.z+v]
    const k=this.siguiente*13,q=this.datos
    q.set(a,k);q.set(b,k+3);q.set(der,k+6);q.set(izq,k+9)
    q[k+12]=fuerza
    this.siguiente=(this.siguiente+1)%tramos
    this.n=Math.min(tramos,this.n+1)
    this.version++
    Object.assign(r,{x,y,z,izq,der})
  }
}

// Las ruedas traseras marcan siempre que patinan. Las delanteras, sólo
// cuando el coche se desliza de lado.
export function marcar(sim,c,s,b){
  const h=sim.huellas
  if(!h)return
  const lateral=Math.abs(s.side),v=Math.hypot(c.speed,s.side)
  if(!(s.deriva || s.derrape>0) || v<1.4 || c.slide<1.1)return h.soltar()
  const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw)
  const fuerza=Math.min(1,.42+c.slide*.07)
  for(let i=0;i<4;i++){
    const delante=i<2
    if(delante && lateral<2.6 && !(s.derrape>0)){h.ruedas[i]=null;continue}
    const x=(i%2?1:-1)*halfTrack(b,delante),z=b.axles[i>>1]
    h.pisar(i,c.x+x*cs-z*sn,s.heights[i]+.014,c.z+x*sn+z*cs,b.tyreWidth*.92,delante?fuerza*.7:fuerza)
  }
}

export class HuellasView{
  constructor(renderer){
    this.r=renderer
    this.mesh=new Mesh(tramos*4)
    this.gpu=null
    this.origen=null
    this.version=-1
  }
  draw(items,h){
    if(!h?.n)return
    if(this.origen!==h || this.version!==h.version){
      const m=this.mesh,q=h.datos
      m.clear()
      for(let i=0;i<h.n;i++){
        const k=i*13
        m.quad(q.subarray(k,k+3),q.subarray(k+3,k+6),q.subarray(k+6,k+9),q.subarray(k+9,k+12),0x16130f,M.shade,CANTO,UP)
        const alpha=Math.round(255*q[k+12])
        for(let j=m.n-4;j<m.n;j++)m.bytes[j*28+19]=alpha
      }
      if(this.gpu)this.r.update(this.gpu,m,true)
      else this.gpu=this.r.upload(m,true)
      this.origen=h
      this.version=h.version
    }
    items.push({mesh:this.gpu,blend:true})
  }
}
