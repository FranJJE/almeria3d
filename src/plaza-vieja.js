import { distance, offset, pose } from './math.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { Mesh } from './mesh.js'
import { entrance } from './plots.js'
import { places } from './almeria.js'
import { connectStreet } from './paseos.js'
import { soportales } from './porticos-plaza-vieja.js'
import { traseras } from './accesos-plaza-vieja.js'
import { coloraos } from './pingurucho.js'
import { pavimento, arbolado } from './solado-plaza-vieja.js'

// Ejes del paseo bajo las cuatro galerías. De Pósito a Marín, el convento,
// la acera de Mariana y, de sur a norte, las tres Casas Consistoriales.
const real=[[-331.1,-50.94],[-284.24,-68.88],[-257.2,-31.89],[-318.26,12.61]]
const local=[[-324,-53],[-267,-57],[-261,-11],[-321,-2]]

function lado(puntos,i){
  const A=puntos[i],B=puntos[(i+1)%4]
  const a=Math.atan2(B[1]-A[1],B[0]-A[0])
  return {i,A,B,a,l:distance(A,B),p:(u,v)=>offset(A,u,v,a)}
}

// Los pilares de dos alas coinciden en la bisectriz, incluso en las
// esquinas agudas. El centro de cada arco de salida queda sobre su calle.
function trama(lados,real){
  const quiebros=lados.map(({a},i)=>Math.tan((a-lados[(i+3)%4].a)/2))
  for(const e of lados){
    const {l,i}=e
    e.izq=v=>v*quiebros[i]
    e.der=v=>l-v*quiebros[(i+1)%4]
    const b=e.bandas=[],paso=(desde,hasta,n,tipo='vivienda')=>{
      for(let j=0;j<n;j++){
        const w=(hasta-desde)/n
        b.push({x:desde+(j+.5)*w,w,tipo})
      }
    }
    const a=e.izq(1.89),z=e.der(1.89)
    if(i===0){
      paso(a,real?43.4:z,real?11:13)
      if(real)paso(43.4,z,1,'posito')
    }
    if(i===1){
      // La calle Marín entra a cielo abierto junto al convento.
      if(real)paso(6.78,z,10,'claras')
      else{
        paso(a,25.32,6,'claras')
        paso(25.32,31.12,1,'jovellanos')
        paso(31.12,z,3,'claras')
      }
    }
    if(i===2){
      if(real)paso(a,5.876,1,'mariana')
      paso(real?5.876:a,real?55.67:41.31,real?13:10)
      paso(real?55.67:41.31,real?59.96:47.56,1,'payan')
      paso(real?59.96:47.56,z,real?4:3)
    }
    if(i===3){
      const centro=e.centro=l*.5
      paso(a,centro-11.31,real?5:3)
      paso(centro-11.31,centro+11.31,5,'central')
      paso(centro+11.31,z,real?5:3)
    }
  }
}

function nivelar({city,y,lados,real}){
  // El MDT recoge el desnivel de la manzana entre la calle Juez y el
  // Pósito, y hasta parte de la cubierta del convento. Nivelar sólo la
  // plaza y las galerías. Las calles perimetrales conservan su rasante.
  const pad=(e,u,v,w,d)=>{
    const p=e.p(u,v)
    city.land.platform(...p,w/2,d/2,e.a,real?5.4:3.85,y)
    city.land.solado(...p,w,d,e.a)
  }
  for(const e of lados){
    pad(e,e.l/2,-.62,e.l+3.68,8.48)
    pad(e,(e.izq(10)+e.der(10))/2,10.36,e.der(10)-e.izq(10)+8.7,15.6)
  }
  pad(lados[3],lados[3].l*.565,23.35,real?33:34,29.52)
}

function ala(sitio,e){
  const {world,y}=sitio
  const m=new LandmarkMesh(),detalle=new LandmarkMesh()
  const base=pose(e.A[0],y,e.A[1],e.a)
  m.at(base,()=>detalle.at(base,()=>{
    soportales(sitio,e,m,detalle)
    traseras(sitio,e,m,detalle)
  }))
  const medio=e.p(e.l/2,-4)
  world.attachLandmark(...medio,m,e.l*.5+16,989,e.i===3?.67:.367)
  world.attachLandmark(...medio,detalle,e.l*.5+13,148,e.i===3?.655:.34)
}

// En los extractos parciales las calles pueden atravesar la plaza. Se
// mantiene el ajuste por parcelas independientes, sin nivelar el terreno.
function* parcelas(world,lados){
  const {city}=world
  for(const i of [3,0,1,2]){
    const e=lados[i],origen=e.p(e.l/2,-3)
    const centro=city.site(...origen,e.l+4.693,13.775,e.a,i===3?10:4)
    if(!centro)continue
    if(i===3)entrance(city,7,[...origen,e.a],[...centro,1,e.a])
    const A=offset(centro,-e.l/2,3,e.a),y=city.land.base(...centro)-.074
    ala({world,city,y,real:false},{...e,A,p:(u,v)=>offset(A,u,v,e.a)})
    yield
  }
  const mon=city.site(-293,-40,6.7,6.7,0,8)
  if(mon)coloraos({world,city,lados,mon,y:city.land.base(...mon)-.074})
}

export function* laConstitucion(world){
  const {city}=world,registrada=city.survey
  const contorno=registrada?real:local
  const lados=contorno.map((_,i)=>lado(contorno,i))
  const y=city.land.base(-297,-31)
  trama(lados,registrada)
  if(!registrada && city.map.source!=='local')return yield* parcelas(world,lados)
  const poniente=lados[3]
  if(registrada){
    const centro=poniente.p(poniente.centro,0)
    entrance(city,7,[...centro,poniente.a],[...centro,1,poniente.a])
    Object.assign(city.entrances.get(7),{p:[-301,-32],access:[-275.661,-36.286],
      face:poniente.p(poniente.centro+1.032,2.1),pitch:-.236,
      carAccess:[-306.15,11.347],roadside:[-294.35,5.69,.042]})
  }else{
    // La trama local entra por el soportal sur. La llegada a pie se
    // adelanta hasta ver juntas las dos siluetas por encima de la copa.
    city.entrances.set(7,{...places[7],access:[-276.64,-34.5],
      face:poniente.p(poniente.centro,2.1),pitch:-.23})
  }
  // El GPS viario termina bajo la arquería, antes de llegar al monumento.
  // La prolongación cruza el vano entre dos alcorques, sin cortar un pilar.
  const entrada=city.entrances.get(7)
  const acceso={description:'Plaza de la Constitución',access:entrada.access}
  if(registrada)connectStreet(city,acceso,lados[2].p(19.26,0),lados[2].p(19.26,11.16))
  else connectStreet(city,acceso)
  entrada.streetWalk=acceso.streetWalk
  const mon=registrada?[-293.22,-39.96]:[-293,-40]
  if(registrada)entrada.coloraos={face:mon,access:offset(mon,0,-5.382,lados[1].a)}
  const sitio={city,world,y,real:registrada,lados,mon}
  // El mismo vano sitúa el rótulo, el ascensor y la terraza sobre el soportal.
  const portal=lados[0].bandas[10]
  portal.cip=true
  city.plazaVieja={lados,y,portal}
  nivelar(sitio)
  // El solado usa sólo polígonos, sin cajas diferidas que comprimir.
  const suelo=new Mesh(22528)
  yield* pavimento(sitio,suelo)
  world.attachLandmark(-296,-30,suelo,58,381,.11)
  yield
  for(const e of lados){
    ala(sitio,e)
    yield
  }
  coloraos(sitio)
  yield
  arbolado(sitio)
  yield
}
