import { cablePath, places } from './almeria.js'
import { along, distance, offset } from './math.js'

// El ramal elevado de la cartografía se recorre sobre el tablero. A
// ras del suelo duplicaba el acceso y convertía el agua en un espigón.
export const sobreCable=r=>r.foot && r.bridge && r.layer===1 && distance(r.points[0],[91.95,822.18])<.08 &&
  (r.name==='Cable Inglés' || distance(r.points.at(-1),[-1.13,957.56])<.08)

// Una vista sobre el cargadero puede coincidir en el plano con la
// playa o con el agua. La cota y los pasos se calculan sobre las vías.
const [antes,codo,tablero,final]=cablePath.slice(-4)
const giro=Math.atan2(codo[1]-antes[1],codo[0]-antes[0])
export const miradoresCable={
  Bahia:{description:'Ferri desde el mirador',access:places[33].access,face:[-135,1056],pitch:.046,deck:true},
  ExplanadaCable:{description:'El memorial desde el Cable',access:offset(along(antes,codo,.7),0,-1.844,giro),
    face:[107,851],pitch:.831,deck:true},
  ViasCable:{description:'Cuatro vías sobre el mar',access:along(tablero,final,.361),
    face:places[33].access,pitch:.154,deck:true},
  TierraCable:{description:'La ciudad desde el cargadero',access:places[33].access,
    face:tablero.slice(0,2),pitch:.136,deck:true}
}

export const rampaCable=31.64
const [p,q]=cablePath
export const llegadaCable=[p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])]
export const pieCable=offset(llegadaCable,-rampaCable,0,llegadaCable[2])

// La senda del parque se une a la rampa por la cabecera este. El giro
// que quedaba debajo de la pasarela ya no se usa como atajo peatonal.
export function enlaceCable(roads){
  const i=roads.findIndex(r=>r.foot && !r.name && r.points.length===2 &&
    distance(r.points[0],[389.36,722.13])<.08 && distance(r.points[1],[421.78,714.4])<.08)
  if(i>=0)roads[i]={...roads[i],name:'Acceso al Cable Inglés',width:2.334,
    points:[llegadaCable.slice(0,2),pieCable,roads[i].points[1]]}
}

// La pequeña playa termina donde comienza el dique del Club de Mar.
// No se aplica el perfil de arena a los cantiles contiguos.
export const playaAlmadrabillas=(x,z)=>x>56 && x<100.12 && z>893.73 && z<914.19

// Límite de la arena seca entre el pretil de la explanada, la vía de
// servicio y el cargadero. El perfil de la orilla procede del mapa.
export const arenaCable=[[56.02,893.99],[60.835,887.324],[78.317,862.129],[118.448,880.842],
  [115.627,890.996],[105.065,914.941],[100.12,914.17],[88.88,904.58],[83.26,899.78],[58.77,893.84]]
