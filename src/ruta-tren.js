import { along, angle, distance, heading, mix, offset } from './math.js'
import { real, local } from './itinerario-tren.js'
import { walkingPath } from './paseos.js'

// Desde el centro del segundo remolque. Tanto el dibujo como los contactos
// y el enganche usan las mismas medidas. Frente en −Z, ejes a ±batalla/2.
export const cochesTren=[
  {avance:9.55,ancho:1.88,largo:3.88,batalla:2.43,radio:.388,techo:2.47},
  ...[4.84,0,-4.84].map(avance=>({avance,ancho:1.82,largo:3.94,batalla:2.62,radio:.327,techo:2.284}))
]
const rutas=new WeakMap()

// Al llegar a pie el tren ya está esperando. Entrar por el lado de
// las puertas sin atravesar los vagones ni aparcar sobre su recorrido.
// Cada camino empieza en una calle donde se puede dejar el coche.
const aceras=[
  [[67.5,570.1],[73,573],[66,583]],
  [[-586.18,6.18],[-581,.5],[-568,.88],[-559,2.03],[-553.6,3.75],[-551.7,2.38]],
  [[654.2,596.22],[662,594],[676,591]]
]
const acerasLocales=[
  [[73.31,574.34],[65,576],[61.5,583],[59.83,588.32]],
  [[-581.03,54.62],[-578,46.2],[-568,36.1],[-561,30.25],[-553,28.96]],
  [[637.03,604.76],[644,601],[654,599]]
]

// Los ejes de las calles se cruzan en ángulo. Enlazar ambas tangentes y
// medir longitud sobre la curva para que no salte la velocidad en los giros.
export function rutaTren(city){
  if(rutas.has(city))return rutas.get(city)
  if(!city.survey && city.map?.source!=='local')return null
  const tramos=city.survey?real:local
  const vias=tramos.flat(),points=[],lengths=[],paradas=[]
  function add(p){
    const d=points.length?distance(points.at(-1),p):0
    if(d>.001 || !points.length){
      points.push(p)
      lengths.push((lengths.at(-1)||0)+d)
    }
  }
  for(const [i,p] of vias.entries()){
    if(tramos.some(t=>t[0]===p)){
      add(p)
      paradas.push(points.length-1)
      continue
    }
    const a=vias.at(i-1),b=vias[(i+1)%vias.length],inLen=distance(a,p),outLen=distance(p,b)
    const giro=Math.abs(angle(heading(a,p)-heading(p,b)))
    const d=Math.min(inLen*.492,outLen*.492,5+5*Math.tan(.5*giro))
    const antes=along(p,a,d/inLen),despues=along(p,b,d/outLen)
    const n=Math.max(2,Math.ceil(Math.sqrt(d*giro)*3))
    for(let k=0;k<=n;k++){
      const t=k/n
      add(along(along(antes,p,t),along(p,despues,t),t))
    }
  }
  add(vias[0])
  const total=lengths.at(-1)
  const ruta={points,lengths,paradas,total}
  ruta.stops=paradas.map((index,i)=>{
    const s=lengths[index],centro=points[index]
    const yaw=heading(puntoTren(ruta,s-1),puntoTren(ruta,s+1))
    const access=offset(centro,!city.survey && i===1?3.06:4.54,.48,yaw)
    const face=offset(centro,0,-.83,yaw)
    const name=['Reina Regente','Alcazaba','Estación de ferrocarril'][i]
    const [carAccess,...camino]=(city.survey?aceras:acerasLocales)[i]
    const calle=walkingPath(carAccess)
    calle.leg('Tren turístico · '+name,...camino,access)
    return {i,s,yaw,trainStop:true,name,p:access,access,face,pitch:.038,carAccess,
      continueOnFoot:true,streetWalk:{points:calle.points,edges:calle.edges}}
  })
  rutas.set(city,ruta)
  return ruta
}

export function senalesTren(city){
  const ruta=rutaTren(city)
  if(!ruta)return
  for(const {i,s,yaw} of ruta.stops){
    const lado=!city.survey && i===0?-1:1
    const p=offset(puntoTren(ruta,s),2.78,lado*(i===2?3.8:lado<0?3.6:2.7),yaw)
    if(!city.collision(...p,.58) && !city.net.surface(...p,.38,true))
      city.prop('paradaTren',...p,yaw-Math.PI/2-lado*.72,.122,2.833,i)
  }
}

export function puntoTren({points,lengths,total},s){
  if(s<0 || s>=total)s=(s%total+total)%total
  let i=0,j=points.length-1
  while(j>i+1){
    const k=(i+j)>>1
    if(lengths[k]<=s)i=k
    else j=k
  }
  return along(points[i],points[j],(s-lengths[i])/(lengths[j]-lengths[i]))
}

// La cabeza llega antes a cada curva y la cola tarda en salir. Imponer el
// límite a todo el convoy. Calcular primero la frenada hacia atrás y luego
// el arranque hacia delante, con el tren parado en ambos extremos.
function horarios(ruta,i){
  const s=ruta.stops[i].s,fin=ruta.stops[i+1]?.s??ruta.total
  const n=Math.ceil((fin-s)/2),paso=(fin-s)/n
  const v=new Float64Array(n+1).fill(6.6),t=new Float64Array(n+1)
  for(let j=-4;j<=n+6;j++){
    const d=s+j*paso,a=puntoTren(ruta,d-2),b=puntoTren(ruta,d),c=puntoTren(ruta,d+2)
    const curva=Math.abs(angle(heading(a,b)-heading(b,c)))/2
    const urbana=b[0]<-380 && b[1]<305?3.86:6.6
    const limite=Math.min(urbana,Math.sqrt(1.47/curva))
    for(let k=Math.max(0,j-6);k<=Math.min(n,j+4);k++)v[k]=Math.min(v[k],limite)
  }
  v[0]=v[n]=0
  for(let j=n-1;j>0;j--)v[j]=Math.min(v[j],Math.sqrt(v[j+1]**2+2*1.35*paso))
  for(let j=1;j<=n;j++){
    v[j]=Math.min(v[j],Math.sqrt(v[j-1]**2+2*.94*paso))
    t[j]=t[j-1]+2*paso/(v[j]+v[j-1])
  }
  return {s,fin,v,t,paso,duracion:t[n]}
}

// El reloj de la simulación fija la posición incluso si se alternan
// cámaras, se acelera el viaje o se omiten fotogramas.
export function tramoTren(ruta,i){
  const inicio=ruta.paradas[i],fin=ruta.paradas[i+1]??ruta.points.length-1
  const horario=ruta.stops[i].horario??=horarios(ruta,i)
  const points=ruta.points.slice(inicio,fin+1)
  const lengths=ruta.lengths.slice(inicio,fin+1).map(d=>d-horario.s)
  return {points,lengths,drive:true,progress:0,cursor:0,total:lengths.at(-1),horario}
}

export function avanceTren(tramo,tiempo){
  const {s,fin,v,t,paso,duracion}=tramo.horario
  if(tiempo>=duracion)return {s:fin,speed:0}
  if(tiempo<=0)return {s,speed:0}
  let a=0,b=t.length-1
  while(b>a+1){
    const j=(a+b)>>1
    if(t[j]<=tiempo)a=j
    else b=j
  }
  const dt=tiempo-t[a],speed=mix(v[a],v[b],dt/(t[b]-t[a]))
  return {s:s+a*paso+(v[a]+speed)*dt/2,speed}
}

// Cada remolque gira sobre sus dos ejes y sigue la huella de la máquina.
// Medir la cota bajo las ruedas evita que asome un eje en las pendientes.
export function colocarTren(city,tren,s){
  const {ruta,coches}=tren
  tren.s=s
  for(let i=0;i<coches.length;i++){
    const c=coches[i],{avance,batalla,ancho}=cochesTren[i],d=s+avance
    const a=puntoTren(ruta,d-batalla/2),b=puntoTren(ruta,d+batalla/2)
    c.x=(a[0]+b[0])/2
    c.z=(a[1]+b[1])/2
    c.yaw=heading(a,b)
    const w=ancho/2-.17
    const altura=(p,u)=>city.land.base(...offset(p,u,0,c.yaw))
    const ai=altura(a,-w),ad=altura(a,w),bi=altura(b,-w),bd=altura(b,w)
    c.y=(ai+ad+bi+bd)/4+.019
    c.pitch=Math.atan2(bi+bd-ai-ad,2*batalla)
    c.roll=Math.atan2(ad+bd-ai-bi,4*w)
    c.giro=angle(heading(b,puntoTren(ruta,d+batalla*1.5))-c.yaw)
  }
}
