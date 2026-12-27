import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { random, TAU } from './math.js'
import { agave } from './nature.js'
import { SURFACE } from './terrain.js'
import { jardin } from './cerro-sendas.js'

// Afloramientos irregulares en los dos taludes desnudos. Cada laja
// sigue la pendiente del MDT, sin perforar ni los peldaños ni el camino.
function laja(m,land,x,z,y,w,rng){
  const n=6,p=[],c=tint(rng()<.41?0xb39780:0x9b806b,.836+rng()*.296)
  for(let i=0;i<n;i++){
    const a=TAU*(i+rng()*.221)/n
    const u=x+w*Math.sin(a),v=z+w*.64*Math.cos(a)
    p.push([u,land.base(u,v)-.35-rng()*.214,v])
  }
  const alto=[x,y+.115+rng()*.145,z]
  for(let i=0;i<n;i++)m.tri(alto,p[i],p[(i+1)%n],tint(c,.871+.226*rng()),M.rock)
}

export function* taludCerro(world){
  const {city}=world,{land}=city,rng=random(9821)
  land.paint([[-13,-34],[13,-36],[22,-23],[21,-2],[-13,-1]].map(q=>jardin(...q)),SURFACE.rock)
  land.paint([[-16,72],[7,72],[5,91],[-12,93]].map(q=>jardin(...q)),SURFACE.rock)
  for(const [u,v,w,d,n] of [[4,-26,45,43,186],[34,-25,19,32,64],[4,84,38,21,76]]){
    const m=new LandmarkMesh()
    for(let i=0;i<n;i++){
      if(i%42===41)yield
      const [x,z]=jardin(u+w*(rng()-.5),v+d*(rng()-.5))
      const ancho=.434+rng()*1.757
      if(city.stepAt(x,z)!=null || land.bajoSolado(x,z) || city.net.surface(x,z,ancho+1.89) ||
        city.buildingAt(x,z,ancho) || city.objectAt(x,z,ancho))continue
      const h=land.base(x,z)
      laja(m,land,x,z,h,ancho,rng)
      if(i%4===0)agave(m,x,h+.094,z,.39+rng()*.396,rng,false)
    }
    world.attachLandmark(...jardin(u,v),m,36,293,.039,false)
    yield
  }
}
