import { distance, offset } from './math.js'

// +X local hacia la plaza de Colón. El origen coincide con la portada
// de San Antonio. Todos los cambios de sección mantienen nodos y carriles.
export const plazaJardin=(u,v)=>offset([947.02,875.895],u,v,.27286287445)

export function callesJardin(roads){
  for(const [name,u,v,n,ancho] of [
    ['Plaza de España',-132.44,40.18,1,3.719],
    ['Plaza de España',-.64,41.48,1,4.73],
    ['Plaza de España',-129.07,10.35,1,4.73],
    ['Calle Lérida',21.74,41.57,1,4.18],
    ['Calle Lérida',59.3,42.51,2,5.318]
  ]){
    const inicio=plazaJardin(u,v)
    const i=roads.findIndex(r=>r.name===name && r.lanes===n && r.oneway===(n===1) &&
      !r.foot && r.width===6 && distance(r.points[0],inicio)<.095)
    if(i!==-1)roads[i]={...roads[i],width:ancho,kerbs:[-1,-1]}
  }
}

export function pasosJardin(city){
  const pasos=[[-4.4,12.12],[21.84,25.82],[59.44,37.34],[114.48,39.52],
    [204.33,52.07],[280.46,49.94],[394.53,-12.24]]
  city.net.assignCrossings(pasos.map(([u,v])=>plazaJardin(u,v)))
}
