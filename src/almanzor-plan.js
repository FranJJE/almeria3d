import { distance } from './math.js'

// Perímetro de la manzana derribada en marzo de 2026 entre Viña
// y Hércules, incluido el bloque rosa de Almanzor 2. La línea interior
// sigue el vallado, a distancia de los dos itinerarios peatonales.
export const solarHercules=[
  [-442.903,-15.255],[-433.841,-15.949],[-433.918,-29.761],
  [-422.137,-58.176],[-408.438,-82.917],[-400.886,-89.968],
  [-415.741,-103.71],[-427.439,-90.823],[-435.828,-80.451],
  [-446.824,-61.04],[-446.04,-48.114],[-444.314,-34.713]
]

// En Hércules, la antigua línea de circulación cortaba los portales
// del 2 al 6. Repartir el ancho disponible y mover cada cruce común
// a la vez. Se mantienen los sentidos y los extremos del itinerario.
export function callesAlmanzor(roads){
  const k=roads.findIndex(t=>t.name==='Calle de la Reina' && t.oneway && t.points.length===25 &&
    distance(t.points.at(-1),[-430.2,-4.46])<.05)
  if(k<0)return
  const p=roads[k],calzada={lanes:1,kerbs:[-1,-1]}
  const milagro=[-431.309,35.884],acosta=[-431.218,.06],hercules=[-431.411,-4.46],polka=[-430.972,-29.134],musica=[-419.231,-57.36]
  for(const [i,t] of roads.entries()){
    if(t.name==='Calle Molino Cepero' && t.points.length===5 && distance(t.points[4],[-466.82,.82])<.05){
      roads[i]={...t,...calzada,width:2.679}
    }else if(t.name==='Calle Milagro' && t.points.length===5 && distance(t.points[4],[-429.4,35.79])<.05){
      roads[i]={...t,...calzada,width:2.929,points:[...t.points.slice(0,4),milagro]}
    }else if(t.name==='Calle José María de Acosta' && t.points.length===3 && distance(t.points[0],[-430.04,.06])<.05){
      roads[i]={...t,...calzada,width:2.824,points:[acosta,[-399.05,-4.334],t.points[2]]}
    }else if(t.name==='Calle Almanzor' && t.points.length===6 && distance(t.points[0],[-430.2,-4.46])<.05){
      roads[i]={...t,...calzada,width:3.26,points:[hercules,...t.points.slice(1)]}
    }else if(t.name==='Calle Hércules' && t.points.length===4 && distance(t.points[0],[-430.2,-4.46])<.05){
      roads[i]={...t,...calzada,width:3.172,enlosado:true,antesala:true,points:[hercules,[-430.91,-19.09],polka,musica]}
    }else if(t.name==='Calle Polka' && t.points.length===2 && distance(t.points[0],[-429.2,-28.57])<.05){
      roads[i]={...t,...calzada,width:2.712,enlosado:true,points:[polka,[-398.74,-40.886]]}
    }else if(t.name==='Calle Hércules' && t.points.length===3 && distance(t.points[2],[-417.58,-57.36])<.05){
      roads[i]={...t,...calzada,width:3.298,enlosado:true,points:[...t.points.slice(0,2),musica]}
    }else if(t.name==='Calle Música' && distance(t.points[0],[-417.58,-57.36])<.05){
      roads[i]={...t,...calzada,width:3.218,enlosado:true,points:[musica,...t.points.slice(1)]}
    }
  }
  // El microbús de la L1 enlaza La Reina 17 con la parada 409
  // por este único carril, también al doblar hacia Almanzor.
  roads.splice(k,1,{...p,points:p.points.slice(0,-4)},
    {...p,...calzada,width:3.246,points:[p.points.at(-5),milagro,acosta,[-431.287,-1.39],hercules]})
}
