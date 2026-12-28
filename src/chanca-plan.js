import { along, distance, offset } from './math.js'

// Cruce de Bergantín y Remo. +X discurre desde Ruano hacia Remo.
export const cruceRemo=[-1168.39,110.93,.32395]
export const remo=(u,v)=>offset(cruceRemo,u,v,cruceRemo[2])

// Entre los dos frentes de Bergantín hay poco más de siete metros.
// El eje del extracto se acercaba al norte y dejaba los portales en
// la calzada. Los dos extremos siguen enlazando con los mismos cruces.
export function callesChanca(roads){
  // Entre la plaza de Pavía y la calle Hernández la anchura del plano
  // incluye los bordillos. Mantener el sentido único y las dos bocas.
  const ancla=roads.findIndex(t=>t.name==='Calle Ancla' && t.oneway && t.points.length===2 &&
    distance(t.points[0],[-940.33,108.68])<.03 && distance(t.points[1],[-974.52,118.91])<.03)
  if(ancla>=0)roads[ancla]={...roads[ancla],width:4.117,lanes:1,kerbs:[-1,-1]}
  // En Socorro una sola fila de coches pasa entre la biblioteca y
  // las casas bajas. Dejar las aceras libres hasta el paso del Ancla.
  const socorro=roads.findIndex(t=>t.name==='Calle Socorro' && t.oneway && t.lanes===1 &&
    t.points.length===7 && distance(t.points[1],[-1001.5,67.58])<.03 && distance(t.points[4],[-990.27,125.95])<.03)
  if(socorro>=0){
    const t=roads[socorro],p=t.points
    roads.splice(socorro,1,{...t,points:p.slice(0,2)},
      {...t,points:p.slice(1,5),width:3.244,kerbs:[-1,-1]},
      {...t,points:p.slice(4)})
  }
  // La calzada no se ensancha hasta pasado el chaflán del número 17.
  const giro=roads.findIndex(t=>t.name==='Calle Hernández' && t.oneway && t.lanes===2 &&
    distance(t.points[0],[-974.52,118.91])<.03 && distance(t.points[1],[-977.26,167.2])<.03)
  if(giro>=0){
    const t=roads[giro],p=t.points,q=along(p[0],p[1],.288)
    roads.splice(giro,1,{...t,points:[p[0],q],width:4.117,lanes:1,kerbs:[-1,-1]},
      {...t,points:[q,...p.slice(1)]})
  }

  for(const [name,j,k,l,b,width,sentido] of [
    ['Calle Bergantín',1,2,remo(-58.56,0),remo(0,0),4.94,false],
    ['Calle de Juan Goytisolo',2,3,remo(-52.72,-41.6),remo(.84,-40.81),5.28,false],
    ['Calle José Garat',0,1,remo(.33,-15.94),remo(-58.7,-14.84),4.94,false],
    ['Calle Remo',4,7,remo(.16,14.59),remo(.84,-40.81),3.78,true]
  ]){
    const i=roads.findIndex(r=>r.name===name && !r.foot && r.oneway===sentido && r.lanes===(sentido?1:2) &&
      r.points.length>k && distance(r.points[j],l)<.08 && distance(r.points[k],b)<.08)
    if(i<0)continue
    const r=roads[i],p=r.points
    const puntos=name==='Calle Bergantín'?[p[j],remo(-53.945,.684),remo(-4.522,.684),p[k]]:
      name==='Calle José Garat'?[p[j],remo(-5.677,-14.741),remo(-54.015,-14.652),p[k]]:p.slice(j,k+1)
    const tramos=[]
    if(j)tramos.push({...r,points:p.slice(0,j+1)})
    tramos.push({...r,points:puntos,width,kerbs:[-1,-1]})
    if(k+1<p.length)tramos.push({...r,points:p.slice(k)})
    roads.splice(i,1,...tramos)
  }
}
