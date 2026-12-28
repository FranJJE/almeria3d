import { presets } from '../src/render.js'
import { groupBounds } from '../src/frustum.js'

// Mismo empaquetado y descarte por grupos que en WebGL, sin enviar
// datos a la gráfica ni retener los vértices en JavaScript.
export function medirMallas(quality=0){
  const live=new WeakSet()
  return {
    gl:true,supportProbe:true,quality,profile:presets[quality],width:1357,height:627,
    bytes:0,peak:0,
    upload(m,dynamic=false){
      const {vertices,indices}=m.data()
      const packed=!dynamic && m.n<=65535?new Uint16Array(indices):indices
      const bytes=vertices.byteLength+packed.byteLength
      this.bytes+=bytes
      this.peak=Math.max(this.peak,this.bytes)
      const mesh={count:m.count,bytes,groups:dynamic?null:groupBounds(m)}
      live.add(mesh)
      return mesh
    },
    free(mesh){
      if(!mesh)return
      if(!live.delete(mesh))throw Error('La malla no pertenece al medidor o ya se ha liberado.')
      this.bytes-=mesh.bytes
    },
    render(){}
  }
}
