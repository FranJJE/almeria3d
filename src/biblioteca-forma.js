import { offset } from './math.js'

// Referencia sobre la alineación de Hermanos Machado. Las plantas 1, 3 y
// 4 de la finca se encuentran en tres diagonales distintas. El eje X sigue
// la acera, desde la Rambla hacia el edificio de la Diputación.
export const linea=[279.28,470.485,-.210278]
const aproximada=[299.612,469.027,-.118757]
const acceso=[15.655,-5.36],giro=-.759

const arco=(x,z,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n
  return [x+r*Math.cos(t),z+r*Math.sin(t)]
})
const lectura=arco(31.309,-9.957,8.29,2.156,-.529,30)
const torre=arco(1.46,-4.05,3.148,2.917,1.429,9)

export function formaBiblioteca(city){
  const real=city.survey
  // El plano de reserva comprime la planta, sin ocupar la parcela de
  // poniente ni la diagonal de Maestro Serrano. Los peldaños y los
  // pasamanos de la puerta mantienen la medida humana en ambos casos.
  const origen=real?linea:aproximada,s=real?1:.544
  const q=(u,v)=>real?[u,v]:[u*s-1.719,v*s-1.207]
  const p=(u,v)=>offset(origen,u,v,origen[2])
  const puerta=q(...acceso)
  const pt=(u,v)=>offset(puerta,u,v,giro)
  const cota=city.land.base(...p(...pt(0,4.51)))+(real?.137:.091)
  const principal=[[-9.81,-3.43],...torre,[2.3,-.94],[4.89,-3.48],[7.64,-6.16],
    [10.43,-3.78],[16.69,-9.5],[18.27,-7.84],[21.6,-7.81],[33.42,-19.26],
    [36.49,-22.08],[31.57,-26.83],[28.52,-26.85],[28.48,-23.18],[17.82,-23.08],
    [8.05,-13.55],[3.65,-18.36],[1.97,-18.91],[-9.8,-7.56]]
  const salon=[[21.6,-7.81],...lectura,[33.42,-19.26]]
  const entrada=[[4.89,-3.48],[7.81,-.98],[9.4,-2.73],[13.04,-2.88],[18.27,-7.84],
    [16.69,-9.5],[10.43,-3.78],[7.64,-6.16]]
  const baja=[[-9.86,-.83],[1.113,-.92],...torre.slice(0,9).reverse(),[-9.81,-3.43]]
  const norte=[[17.82,-23.08],[28.48,-23.18],[28.55,-31.04],[17.89,-31.13]]
  const oeste=[[-9.8,-7.56],[-1.43,-15.63],[-4.34,-18.81],[-2.77,-20.45],[-9.66,-22.7]]
  const trasera=[[3.65,-18.36],[8.05,-13.55],[17.82,-23.08],[17.89,-31.13],[17.8,-35.95],[3.26,-41.22]]
  const planta=[...baja.slice(0,2),[2.3,-.94],...entrada.slice(0,5),...salon.slice(0,-1),
    ...principal.slice(18,22),...norte.slice(2),...principal.slice(23)]
  const puntos=lista=>lista.map(t=>q(...t))
  const mapa=lista=>lista.map(t=>p(...t))
  return {origen,s,real,p,q,puerta,giro,pt,cota,mapa,planta:mapa(puntos(planta)),
    principal:puntos(principal),salon:puntos(salon),entrada:puntos(entrada),baja:puntos(baja),
    norte:puntos(norte),trasera:puntos(trasera),oeste:puntos(oeste)}
}
