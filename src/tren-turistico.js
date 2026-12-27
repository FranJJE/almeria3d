import { distance, heading, offset, smooth } from './math.js'
import { avanceTren, cochesTren, colocarTren, puntoTren, rutaTren, tramoTren } from './ruta-tren.js'
import { chassis, contact, freeStep, person, standing, twoWheels, vehicleParts } from './contactos.js'

const aqui=p=>[p.x,p.z]
const nombre='Tren turístico'
export const asientoTren=[.484,.738,-1.34]
const paradas=city=>rutaTren(city)?.stops

function cerca(sim,r){
  const {walker:w}=sim
  if(sim.drive || sim.passenger || sim.rider || sim.room || sim.ride || w.onDeck)return
  return paradas(sim.city)?.find(s=>(w.x-s.p[0])**2+(w.z-s.p[1])**2<r*r)
}

export function ofertaTren(sim){
  const stop=cerca(sim,3.55)
  if(!stop)return
  const tren=sim.tren
  if(tren?.tiempo>=0 && distance(stop.p,aqui(tren.coches[2]))<28)return
  const listo=tren?.stop===stop && tren.tiempo<0
  return {train:true,stop,count:1,label:(listo?'Subir al tren turístico':'Esperar y subir al tren turístico')}
}

function iniciarTramo(tren,stop,espera){
  tren.stop=stop
  tren.next=tren.ruta.stops[(stop.i+1)%tren.ruta.stops.length]
  tren.tramo=tramoTren(tren.ruta,stop.i)
  tren.tiempo=-espera
}

function situar(sim,tren,s,speed){
  colocarTren(sim.city,tren,s)
  for(const [i,c] of tren.coches.entries()){
    const m=cochesTren[i]
    c.speed=speed
    c.door=0
    c.huella=chassis(c,{w:m.ancho/2,n:m.largo/2})
  }
}

// Reservar la calzada que va a ocupar el convoy. Incluir la salida de
// cada giro para que el tráfico que se genera detrás de la esquina ceda
// el paso antes de encontrarse la máquina de frente en una calle estrecha.
function reservar(sim,tren){
  const trafico=sim.traffic
  if(!trafico?.enabled || Math.abs(tren.recorrido-tren.reserva)<2)return
  tren.reserva=tren.recorrido
  const paso=[]
  let a=puntoTren(tren.ruta,tren.s-10)
  for(let d=-7;d<=68;d+=3){
    const b=puntoTren(tren.ruta,tren.s+d)
    const p={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,yaw:heading(a,b)}
    paso.push(chassis(p,{w:1.31,n:1.85}))
    a=b
  }
  tren.paso=paso
  const ocupa=b=>paso.some(p=>contact(b,p))
  trafico.cars=trafico.cars.filter(v=>v.carrying || !vehicleParts(v).some(ocupa))
  trafico.peds=trafico.peds.filter(a=>!ocupa(standing(a)))
  trafico.riders.list=trafico.riders.list.filter(a=>!ocupa(twoWheels(a,a.cycle)))
}

function estacionar(sim,stop){
  const ruta=rutaTren(sim.city)
  const tren={ruta,coches:cochesTren.map(()=>({})),recorrido:0,paso:[]}
  iniciarTramo(tren,stop,24)
  situar(sim,tren,stop.s,0)
  tren.coches[2].door=1
  sim.tren=tren
  if(sim.traffic)sim.traffic.tren=tren
  reservar(sim,tren)
  return tren
}

function retirar(sim){
  sim.tren=null
  if(sim.traffic)sim.traffic.tren=null
}

export function prepararTren(sim){
  retirar(sim)
  const stop=cerca(sim,3.55)
  if(stop)estacionar(sim,stop)
}

function salida(sim,p,tren){
  p.stop=tren.stop
  p.next=tren.next
  p.wait=true
  p.route=sim.route=tren.tramo
  p.remaining=sim.remaining=tren.tramo.total
}

export function subirTren(sim,stop){
  const tren=sim.tren?.stop===stop && sim.tren.tiempo<0?sim.tren:estacionar(sim,stop)
  const v=tren.coches[2]
  tren.tiempo=-2.9
  sim.transfer=sim.chosenBus=null
  v.carrying=true
  const p=sim.passenger={train:true,bus:false,title:'Tren · Turístico',vehicle:v,view:1,
    lastYaw:v.yaw,called:false,origin:aqui(sim.walker)}
  sim.resetCamera()
  salida(sim,p,tren)
  sim.event('ticket')
  sim.announce(nombre+' · V para cambiar de vista · F para bajar')
}

// Conservar el acceso de la última parada también al recuperar la partida.
// Si lo ocupa alguien, probar la misma acera a ambos lados del poste.
export function aceraTren(sim){
  const {stop,vehicle}=sim.passenger
  for(const d of [0,1.1,-1.1,2.2,-2.2,3.4,-3.4]){
    const p=offset(stop.p,0,d,vehicle.yaw)
    if(!sim.city.collision(...p,.4) && freeStep(sim,...p))return p
  }
  return stop.p
}

const avisosReales=[
  [400,'Fuente de los Peces · En la glorieta'],[784,'Calle de la Reina · La Almedina'],
  [1166,'Alcazaba · A la derecha'],[1691,'Parque Nicolás Salmerón'],
  [2513,'Puerto de Almería'],[2920,'Cable Inglés · A la derecha'],
  [3430,'Antigua estación de ferrocarril'],[4214,'La Rambla · Federico García Lorca']
]
const avisosLocales=[
  [265,'Parque Nicolás Salmerón'],[972,'Alcazaba · A la izquierda'],
  [1450,'Calle Pedro Jover'],[2298,'Avenida de la Estación'],
  [2723,'Antigua estación de ferrocarril'],[3480,'Regreso a Reina Regente']
]

// El tren vacío también cede el paso. Mirar por delante del morro siguiendo
// la curva para dejar sitio a quien cruza, incluso a la salida de un giro.
function pasoLibre(sim,tren){
  const w=sim.player
  const propia=vehicleParts(sim.car,true)
  if(!sim.drive && !w.onDeck)propia.push(person(w,sim.rider?1:.34))
  if(tren.coches.some(c=>propia.some(b=>contact(c.huella,b,.31))))return 0
  const locomotora=cochesTren[0]
  const frente=tren.s+locomotora.avance+locomotora.largo/2
  for(let d=0;d<=12;d+=1.2){
    const [x,z]=puntoTren(tren.ruta,frente+d)
    const paso=person({x,z},2.12)
    // La distancia de frenado es proporcional al cuadrado de la velocidad.
    if(propia.some(b=>contact(paso,b)))return Math.sqrt(Math.max(0,d-1.2)/10.8)
  }
  return 1
}

export function moverTren(sim,dt){
  const p=sim.passenger?.train?sim.passenger:null
  const tren=sim.tren
  if(!tren){
    const stop=cerca(sim,37)
    if(stop && !sim.traffic?.cars?.some(a=>a.bus && a.invited))estacionar(sim,stop)
    return
  }
  let ritmo=1
  if(!p){
    if(sim.room || sim.passenger || distance(aqui(sim.player),aqui(tren.coches[2]))>146){
      retirar(sim)
      return
    }
    if(tren.tiempo+dt>=0){
      ritmo=tren.ritmo=Math.min(pasoLibre(sim,tren),(tren.ritmo??1)+dt*.55)
      dt*=ritmo
    }
  }
  const {tramo}=tren
  tren.tiempo+=dt
  if(tren.tiempo<0){
    const puerta=tren.coches[2]
    puerta.door=Math.min(puerta.door+dt*1.35,smooth(0,.81,-tren.tiempo))
    return
  }
  const {s,speed}=avanceTren(tramo,tren.tiempo)
  if(p){
    if(p.wait){sim.event('bell');p.wait=false}
    const avisos=sim.city.survey?avisosReales:avisosLocales
    for(const [d,mensaje] of avisos)if(tren.s<d && d<=s)sim.announce(mensaje)
    tramo.progress=s-tramo.horario.s
    while(tramo.lengths[tramo.cursor+1]<=tramo.progress)tramo.cursor++
    p.remaining=sim.remaining=tramo.total-tramo.progress
  }
  tren.recorrido+=s-tren.s
  if(tren.tiempo>=tramo.horario.duracion){
    iniciarTramo(tren,tren.next,8-(tren.tiempo-tramo.horario.duracion))
    if(p){
      salida(sim,p,tren)
      sim.announce('Parada · '+p.stop.name)
      sim.event('arrived')
    }
  }
  situar(sim,tren,s===tren.ruta.total?0:s,speed*ritmo)
  reservar(sim,tren)
}
