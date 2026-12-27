import { distance, offset } from './math.js'

// Cruce de Bergantín y Remo. +X discurre desde Ruano hacia Remo.
export const cruceRemo=[-1168.39,110.93,.32395]
export const remo=(u,v)=>offset(cruceRemo,u,v,cruceRemo[2])

// Entre los dos frentes de Bergantín hay poco más de siete metros.
// El eje del extracto se acercaba al norte y dejaba los portales en
// la calzada. Los dos extremos siguen enlazando con los mismos cruces.
export function callesChanca(roads){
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
