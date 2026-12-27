import { along, distance, offset } from './math.js'

// +X local hacia la alineación de los números 23 a 31 de la plaza.
// +Z sale hacia San Antón. El eje conserva la llegada del lugar 28.
export const plazaPavia=[-896.13,121.91,-1.8345]

// La malla de calles recogía la vuelta en coche pero no el corredor
// entre las barracas. Abrirlo a pie y enlazarlo por los dos extremos
// conservando los sentidos de circulación y el enlace de Carreterías.
export function pasoPavia(roads){
  const [x,z,a]=plazaPavia
  const p=v=>offset(plazaPavia,0,v,a)
  const boca=([u,v])=>offset([0,0],u-x,v-z,-a)
  const enlaces=[]
  // La prolongación del carril sur topaba con la finca del otro lado
  // de Carreterías. Retraer el giro y sus dos enlaces peatonales juntos.
  const codos=[[-29.39,43.42,42.125],[-20.29,43.44,42.117]]
    .map(([u,v,w])=>[offset(plazaPavia,u,v,a),offset(plazaPavia,u,w,a)])
  for(const [i,via] of roads.entries()){
    let r=via
    if((!r.name && r.foot || r.name==='Calle Carreterías' || r.name==='Plaza de Pavía') &&
      r.points.some(q=>codos.some(([p])=>distance(p,q)<.067))){
      const points=r.points.map(q=>codos.find(([p])=>distance(p,q)<.067)?.[1]||q)
      r={...r,points}
      roads[i]=r
    }
    if(r.name!=='Plaza de Pavía' || r.foot)continue
    // Los anchos genéricos llegaban a la pared. Conservar ambos carriles
    // frente a Arquímedes y el único del resto de la vuelta.
    const puntos=r.points.map(boca)
    if(r.oneway && r.lanes===2 && r.width===6.68 && puntos.every(q=>q[0]>24)){
      r={...r,width:5.42,kerbs:[-1,-1]}
    }else if(r.oneway && r.lanes===1 && r.width===6){
      if(puntos.every(q=>q[1]<-37))r={...r,width:4.83,kerbs:[-1,-1]}
      if(puntos.length===3 && puntos.every(q=>q[0]<-24)){
        const [l,c,b]=r.points
        r={...r,width:3.35,kerbs:[-1,-1],points:[l,c,offset(plazaPavia,-26.931,.392,a),b]}
      }
      if(puntos.length===3 && puntos.every(q=>q[1]>38) && puntos[1][0]<-20){
        const [l,c,b]=r.points
        r={...r,width:3.25,kerbs:[-1,-1],points:[l,c,offset(plazaPavia,-10.93,41.265,a),b]}
      }
    }
    if(r!==via)roads[i]=r
    for(let j=1;j<r.points.length;j++){
      const l=r.points[j-1],b=r.points[j]
      const [u,v]=boca(l),[w]=boca(b)
      if(u*w>=0 || Math.abs(v)<37 || Math.abs(v)>45)continue
      const cruce=along(l,b,u/(u-w))
      enlaces.push({i,j,cruce,v})
    }
  }
  if(enlaces.length!==2)return
  for(const {i,j,cruce} of enlaces){
    const r=roads[i],points=r.points.slice()
    points.splice(j,0,cruce)
    roads[i]={...r,points}
  }
  const [oeste,este]=enlaces.sort((a,b)=>a.v-b.v)
  roads.push({name:'Plaza de Pavía',hw:'footway',width:2.84,foot:true,
    points:[oeste.cruce,p(-27.7),p(0),p(29),este.cruce]})
}
