import { distance, offset } from './math.js'
import { bendicho } from './plazas-plan.js'

// Los dos jardines de la plaza se encuentran junto al monumento. Sus
// senderos sirven tanto para el GPS libre como para el paseo guiado.
const b=(u,v)=>offset(bendicho.real,u,v,bendicho.real[2])
const giro=b(3.986,7.387),sur=b(-5.914,7.072)
export const bustoBendicho=[8.043,18.547]
export const cruceCubo=[-253.83,232.64]
export const calleCubo=[[-258.8,217.65],[-259.026,222.02],[-256.909,227.174]]
export const paseoBendicho=[
  [-254.638,237.852],b(5.435,5.627),giro,b(4.416,10.597),b(4.926,13.314),
  b(...bustoBendicho),b(11.714,23.316),b(15.216,27.353),b(17.344,30.069),[-229.721,250.988]
]
export const rinconEspronceda=[
  [-200.41,272.49],[-201.793,270.16],[-202.654,268.288],[-202.59,266.386],[-202.408,264.334]
]

// La calzada acaba antes del paso peatonal de Solís. Dejar sitio para
// el morro al llegar a la última cochera. En el giro del otro extremo,
// centrar los dos ramales sin alterar sus sentidos de circulación.
export function calleManuelLuque(roads){
  const i=roads.findIndex(r=>r.name==='Calle Manuel Luque' && r.hw==='living_street' &&
    r.points.length===2 && distance(r.points[0],[-237.64,306.17])<.04 && distance(r.points[1],[-234.63,280.31])<.04)
  if(i<0)return
  const [cruce,solis]=roads[i].points
  const j=roads.findIndex(r=>r.name==='Calle Braulio Moreno' && r.points.some(p=>distance(p,cruce)<.04))
  if(j<0)return
  const giro=[-238.32,305.65],cochera=[-234.997,282.682]
  roads[j]={...roads[j],points:roads[j].points.map(p=>distance(p,cruce)<.04?giro:p)}
  roads[i]={...roads[i],points:[giro,cochera],width:2.632,lanes:1,kerbs:[-1,-1],enlosado:true,realSur:true}
  roads.push({name:'Calle Manuel Luque',foot:true,hw:'pedestrian',points:[cochera,solis],width:2.738})
}

export function pasosBendicho(roads){
  // El perímetro de la plazoleta era un circuito aislado por los muros.
  // El paso peatonal arranca en Cisneros y termina ante la cancela.
  const i=roads.findIndex(r=>r.name==='Rincón de Espronceda' && r.foot && r.points.length===5 &&
    distance(r.points[0],[-201.48,259.36])<.08)
  if(i>=0)roads[i]={...roads[i],width:2.43,points:rinconEspronceda}
  // Cubo terminaba en la esquina del número 1. Los dos extremos del
  // paso por la Casa de los Puche quedaban en calles desconectadas.
  if(!roads.some(r=>r.name==='Calle Cubo' && r.foot && distance(r.points.at(-1),calleCubo[0])<.03))return
  const enlace=(width,...points)=>roads.push({name:'Plaza Bendicho',hw:'footway',foot:true,width,points})
  enlace(2.481,...calleCubo,cruceCubo)
  enlace(1.892,cruceCubo,...paseoBendicho,[-226.27,250.38])
  enlace(1.512,giro,b(1.429,6.743),sur,[-250.817,271.47],b(-7.627,22.683),[-241.89,275.71])
  enlace(1.763,[-265,269.25],sur)
}
