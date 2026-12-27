import { cablePath, cableWidth } from './almeria.js'
import { apoyos } from './cable-apoyos.js'
import { entradaCable } from './cable-entrada.js'
import { rampaCable } from './cable-plan.js'
import { tablero } from './cable-tablero.js'
import { cargadero } from './cable-tolvas.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { distance, mix } from './math.js'

// La cara superior y las barandillas siguen los mismos vértices y cotas
// del recorrido que se guarda en la partida. En los codos se desplazan
// los extremos de cada canto para que se encuentren sin dejar rendijas.
function tramo(path,i){
  const a=path[i-1],b=path[i],len=distance(a,b),fin=i===path.length-1
  const giro=j=>Math.atan2(path[j][1]-path[j-1][1],path[j][0]-path[j-1][0])
  const theta=giro(i),dx=Math.cos(theta),dz=Math.sin(theta)
  const inicio=i===1?0:Math.tan((theta-giro(i-1))/2),final=fin?0:Math.tan((theta-giro(i+1))/2)
  const at=(d,h,u)=>[a[0]+d*dx-u*dz,h,a[1]+d*dz+u*dx]
  const p=(d,u,alto=0)=>at(d+u*mix(inicio,final,d/len),mix(a[2],b[2],d/len)+alto,u)
  return {len,fin,theta,dx,dz,w:cableWidth(i)/2,p,at}
}

// Separar las agujas, mallas de protección y mecanismos próximos de
// las celosías y tolvas que perfilan el puerto desde lejos.
function piezas(world,t,m,cerca,desde,hasta){
  const [x,,z]=t.p((desde+hasta)/2,0),radio=(hasta-desde)/2+13
  world.attachLandmark(x,z,m,radio,1940,.271)
  world.attachLandmark(x,z,cerca,radio,radio+92,.243,false)
}

export function* cable(world){
  const {city}=world
  const cotas=[9.817,10.574,11.641,13.39,15.1,16.531]
  const path=city.cable=city.survey?cablePath.map(([x,z,y],i)=>[x,z,cotas[i]??y]):cablePath
  let distancia=0
  for(let i=1;i<path.length;i++){
    const t=tramo(path,i)
    const m=new LandmarkMesh(),cerca=new LandmarkMesh()
    tablero(city,m,cerca,t,distancia)
    if(i===1){
      const acceso=new LandmarkMesh(),largo=city.survey?rampaCable:7.5
      entradaCable(city,acceso,t)
      const [x,,z]=t.p(-largo/2,0)
      world.attachLandmark(x,z,acceso,largo/2+7,474,.183)
    }
    if(!t.fin)apoyos(city,m,cerca,t,i)
    piezas(world,t,m,cerca,0,t.len)
    distancia+=t.len
    yield
    if(!t.fin)continue
    for(let j=0;j<20;j+=5){
      const muelle=new LandmarkMesh(),detalle=new LandmarkMesh()
      cargadero(city,muelle,detalle,t,j,j+5)
      piezas(world,t,muelle,detalle,t.len*j/20,t.len*(j+5)/20)
      yield
    }
  }
}
