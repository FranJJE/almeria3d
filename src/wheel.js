import { Mesh } from './mesh.js'
import { offset, pose, TAU, len2, heading } from './math.js'
import { precinct } from './precinct.js'
import { places } from './almeria.js'
import { distanciaEmbarque, parcelaNoria, wheel } from './goleta-plan.js'
import { count, radius, hub, floor, spacing, corona, tiras, panoramica, cristales, silueta } from './noria-panoramica.js'
import { estacionNoria } from './noria-taquilla.js'

const period=45,rate=TAU/period

export function fairWheel(world){
  const parcela=world.city.survey?parcelaNoria:wheel
  const [ox,oz,yaw]=parcela
  // El vuelo de la rueda no ocupa suelo a ambos lados de la estación.
  // Medir por separado la plataforma y las rampas, junto al vial oblicuo.
  const {city}=world
  const cabe=city.site(ox,oz,18.65,11.72,yaw,0) && city.site(...offset(parcela,0,7.74,yaw),8.56,4.46,yaw,0)
  const p=cabe?parcela:city.site(ox,oz,34.38,15.675,yaw,23)
  if(!p)return
  const [x,z]=p
  const level=city.land.base(...offset(p,0,9.3,yaw))
  precinct(world,wheel,[22,17.6],[0,0,18.65,11.72],/noria/i,64,site=>{
    estacionNoria(site)
    const collect=(draw,size,detail)=>{
      const m=new Mesh(size)
      draw(m,detail)
      return {mesh:world.renderer.upload(m)}
    }
    const rim=collect(corona,6656,true)
    // World.dispose libera una vez cada malla compartida de la atracción.
    const cars=[collect(panoramica,1024,true),collect(panoramica,384,false),
      collect(silueta,96),collect(cristales,64),collect(corona,1280,false),collect(tiras,960)]
    const entry=site.point(0,distanciaEmbarque)
    const origin={x,y:site.y+hub,z,yaw,entry}
    world.city.wheel=origin
    world.wheel={...origin,rim,cars}
  },{anchor:[x,z,1,yaw],distance:1060,light:.41,shiftZ:2.03,margin:5.2,level})
}

export function cabinPose({x,y,z,yaw},time,index){
  const a=rate*time+spacing*index
  const [u,v]=offset([x,z],radius*Math.sin(a),0,yaw)
  return [u,y-floor-radius*Math.cos(a),v]
}

export function drawWheel(w,list,camera){
  const {eye,time=0,gondola}=camera
  const d=len2(eye[0]-w.x,eye[2]-w.z)
  if(d>1050)return
  const cast=d<120,angle=rate*time
  const [cabina,normal,lejana,vidrio,aro,luces]=w.cars
  const estructura=d<98?w.rim:aro
  list.push({...estructura,model:pose(w.x,w.y,w.z,w.yaw,0,angle),far:1100,cast})
  const fase=Math.floor(time*1.6)%count
  list.push({...luces,model:pose(w.x,w.y,w.z,w.yaw,0,angle+fase*spacing),far:1100})
  for(let i=0;i<count;i++){
    const [x,y,z]=cabinPose(w,time,i)
    const ocupada=i===gondola
    const cerca=ocupada || d<32 && (eye[0]-x)**2+(eye[1]-y-1)**2+(eye[2]-z)**2<14**2
    const caja=cerca?cabina:d<146?normal:lejana
    const model=pose(x,y,z,w.yaw)
    list.push({...caja,model,far:1100,cast})
    if(cerca && !(ocupada && camera.inside))list.push({...vidrio,model,blend:true})
  }
}

// Al andar se llega a 31,8 cm de la ventanilla. Al recuperar una partida,
// la posición redondeada al centímetro necesita 33 cm de separación. Basta
// con apartarse del pasamanos unos centímetros para no volver a la calle.
function embarque(sim,w){
  const {x,z}=sim.walker,yaw=sim.camera.yaw
  if(sim.city.collision(x,z,.34)){
    for(let i=0;i<8;i++){
      const [u,v]=offset([x,z],0,.052,w.yaw+i*TAU/8)
      if(!sim.city.collision(u,v,.34))return {x:u,z:v,yaw}
    }
  }
  return {x,z,yaw}
}

// En plena vuelta se puede cambiar de plano. Al bajar, usar la estación
// de la rueda que se ve ahora. La partida de disco sólo guarda los pies,
// así que trasladamos la ventanilla antigua, no a quien paseaba por allí.
export function recuperarEmbarque(city,p,enCabina=false){
  const w=city.wheel
  if(!w)return p
  const lejos=enCabina && len2(p.x-w.entry[0],p.z-w.entry[1])>5.89
  const antes=w.x===parcelaNoria[0] && w.z===parcelaNoria[1] &&
    len2(p.x-wheel[0]+distanciaEmbarque,p.z-wheel[1])<.018
  // En el plano local el eje inicial estaba en X=3078. Su antigua
  // taquilla puede caer dentro del chasis nuevo.
  const chasis=w.x===wheel[0] && w.z===wheel[1] &&
    len2(p.x-3067.888,p.z-287)<=5.89 && city.collision(p.x,p.z,.33)
  return lejos || antes || chasis?{...p,x:w.entry[0],z:w.entry[1]}:p
}

export function startWheel(sim,silent=false){
  const w=sim.city.wheel
  if(!w || sim.drive || sim.room || sim.ride)return false
  const index=-Math.round(rate*sim.time/spacing)
  sim.outside=embarque(sim,w)
  sim.ride={index,until:sim.time+period,view:0}
  sim.placeWalker(...w.entry,heading(w.entry,sim.resolve(places[9]).face))
  sim.resetCamera()
  sim.camera.pitch=.083
  moveCabin(sim)
  if(!sim.found.has(64)){
    sim.found.add(64)
    sim.event('discover',places[64])
  }
  if(!silent)sim.announce('Noria · V para cambiar de vista · F para bajar')
  return true
}

export function moveCabin(sim){
  if(sim.time>=sim.ride.until)return leaveWheel(sim)
  const [x,y,z]=cabinPose(sim.city.wheel,sim.time,sim.ride.index)
  Object.assign(sim.walker,{x,y:y+.756,z})
}
export function leaveWheel(sim){
  const {x,z,yaw}=sim.outside
  sim.ride=sim.outside=null
  sim.placeWalker(x,z,yaw)
  sim.resetCamera()
  sim.camera.pitch=-.218
  sim.replan()
  sim.announce('De vuelta en la Feria')
}
export function wheelView(sim){
  const {x,y,z}=sim.walker
  const yaw=sim.camera.yaw+(sim.lookBack?Math.PI:0)
  const gondola=(sim.ride.index%count+count)%count
  const {pitch}=sim.camera,dx=Math.sin(yaw),dz=-Math.cos(yaw)
  if(sim.ride.view===0){
    const eye=[x+.18*dx,y+.836,z+.18*dz]
    return {gondola,eye,target:[x+dx,eye[1]-Math.tan(pitch),z+dz],fov:1.153,inside:true,yaw,hour:sim.hour}
  }
  // Keep the pivot on the occupied gondola as it rises over the fairground.
  const length=sim.ride.view===1?9.35:29.74
  const height=Math.max(sim.city.wheel.y-hub+1.39,y+length*Math.tan(pitch)+1.85)
  const eye=[x-dx*length,height,z-dz*length]
  return {gondola,eye,target:[x,y+.559,z],fov:sim.ride.view===1?.851:.964,yaw,hour:sim.hour}
}
