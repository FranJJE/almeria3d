import { clamp, damp, diff, dot, mix, point, pose, smooth, unit } from './math.js'

// Coordenadas de vuelo respecto a los pies. Cada aro se sitúa en la
// misma esfera que barre el hilo una vez desenrollado.
export const aros=[[-.327,.389],[.354,.587],[-.356,.722],[.222,.276],[0,.826]]
export const manoGuia=[.157,1.377,-.484],punta=[0,-1.288,.018]
const largo=17.917,tramo=.338,segmentos=13
const avanzar=(u,v)=>[Math.cos(v)*Math.sin(u),Math.sin(v),-Math.cos(v)*Math.cos(u)]

export function posicionAro(i){
  const [u,v]=aros[i]
  return pose(...avanzar(u,v).map((x,j)=>manoGuia[j]+x*largo),u,v)
}

function orientar(s){
  const t=s.edad,f=s.calm?1:smooth(0,1.287,t)
  const rafaga=s.calm?0:Math.sin(t*1.95)+.45*Math.sin(t*3.247)
  const u=s.giro+.023*rafaga,v=s.altura+(s.calm?0:.027*Math.sin(t*1.334))
  const p=avanzar(u,v).map((n,i)=>mix(s.playa.reposo[i],manoGuia[i]+largo*n,f))
  // La vela se alza antes de alejarse del soporte. Las varillas se
  // inclinan hacia el interior del viraje y ceden un poco en las rachas.
  p[1]+=1.84*Math.sin(Math.PI*f)
  s.vela=pose(...p,mix(.32,u,f),mix(.24,v*.755,f),-.512*s.vx-.063*rafaga)
  s.pos=p
  s.puno=[-.16+.058*u,1.231+.064*v,-.432+.059*s.vy]
}

export function soltarCometa(sim){
  if(!sim.cometa && !sim.nearbyKite)return false
  const playa=sim.city.cometa
  const s={playa,edad:0,indice:0,ultimo:-1,giro:0,altura:.472,vx:0,vy:0,cola:[],calm:sim.calm,
    camara:sim.cometa?.camara||0}
  orientar(s)
  const extremo=point(s.vela,punta)
  for(let i=0;i<=segmentos;i++){
    const [x,y,z]=extremo
    s.cola.push([x,Math.max(.039,y-i*tramo),z-i*.052])
  }
  s.anterior=s.cola.map(p=>p.slice())
  sim.target(null)
  sim.neighbours.reset()
  sim.cometa=s
  sim.lookBack=false
  sim.placeWalker(...playa.access,playa.yaw)
  sim.resetCamera()
  sim.camera.yaw=playa.yaw
  sim.camera.pitch=.049
  sim.event('click',.578)
  return true
}

function cola(s,dt){
  const cadena=s.cola,fuerza=1.27*Math.sin(s.edad*3.688)
  const perdida=Math.exp(-dt*3.08)*dt/(s.dt||dt)
  s.dt=dt
  cadena[0]=point(s.vela,punta)
  for(let i=1;i<cadena.length;i++){
    const q=cadena[i],prev=s.anterior[i],a=cadena[i-1]
    // Verlet con resistencia al aire. El viento empuja la cinta hacia
    // el mar y la gravedad curva el extremo libre al soltar los mandos.
    const viento=[fuerza+1.693*Math.sin(6.322*s.edad-.41*i),-9.81,-7.7]
    for(let k=0;k<3;k++){
      const n=q[k]
      q[k]+=(n-prev[k])*perdida+viento[k]*dt*dt
      prev[k]=n
    }
    const dx=q[0]-a[0],dy=q[1]-a[1],dz=q[2]-a[2]
    const len=Math.hypot(dx,dy,dz)
    if(len<.00001){q[0]=a[0];q[1]=a[1]-tramo;q[2]=a[2];continue}
    const l=tramo/len
    q[0]=a[0]+l*dx
    q[1]=Math.max(.023,a[1]+l*dy)
    q[2]=a[2]+l*dz
  }
}

// El extremo se integra con los mismos subpasos que el jugador. Ni la
// segunda cámara ni una captura de pantalla alteran el hilo o los aciertos.
export function pasoCometa(sim,dt,input){
  const s=sim.cometa
  if(!s || dt<=0)return
  s.edad+=dt
  const giro=clamp(input.right+input.turn,-1,1)*(s.camara===2?-1:1)
  s.vx=damp(s.vx,giro*.764,10.45,dt)
  s.vy=damp(s.vy,input.forward*.55,11.316,dt)
  s.giro=clamp(s.giro+s.vx*dt,-.637,.637)
  s.altura=clamp(s.altura+s.vy*dt,.174,.973)
  orientar(s)
  cola(s,dt)
  if(s.indice>=aros.length || s.edad<1.294)return
  const aro=posicionAro(s.indice),[x,y,z]=s.pos
  if(Math.hypot(x-aro[12],y-aro[13],z-aro[14])>1.459)return
  s.indice++
  s.ultimo=s.edad
  sim.event('pop',s.indice===aros.length?.97:.558)
}

export function pilotoCometa(p,s){
  const mano=(pos,lado)=>({pos,weight:1,shape:'fist',pole:[.782*lado,-1,.38],up:[0,.16,-1]})
  return {...p,hands:[mano([s.puno[0],s.puno[1],s.puno[2]+.086],-1),
    mano([manoGuia[0],manoGuia[1]-.018,manoGuia[2]+.088],1)],glance:s.giro*.761,nod:s.altura*.562}
}

export function vistaCometa(sim,aspect,height=Infinity){
  const {cometa:s,hour,walker:w}=sim
  const base=pose(w.x,w.y,w.z,w.yaw)
  const encuadre=(desde,hacia,tan)=>{
    const eye=point(base,desde),target=point(base,hacia)
    return {eye,target,yaw:Math.atan2(target[0]-eye[0],eye[2]-target[2]),hour,fov:2*Math.atan(tan)}
  }
  const compacta=height<435
  if(s.camara===2){
    // Desde el agua, con el barrio al fondo. La inversión horizontal
    // del mando conserva la derecha de la pantalla en esta vista.
    return encuadre([0,10.9,-31.37],[0,7.71,-10.872],Math.max(compacta?.69:.58,.941/aspect))
  }
  if(s.camara===1){
    // Mirar por la bisectriz mantiene a la vista tanto el aro como la
    // cometa. Al acertar, dirigir la mirada poco a poco al siguiente.
    const ojo=[0,1.672,.031],rayo=diff(s.pos,ojo),v=unit(rayo)
    const meta=aros[s.indice]?Array.from(posicionAro(s.indice).subarray(12,15)):s.pos
    const foco=s.calm || !s.indice?1:smooth(0,.492,s.edad-s.ultimo)
    const antes=foco<1?posicionAro(s.indice-1):null
    const objetivo=antes?s.pos.map((_,j)=>mix(antes[j+12],meta[j],foco)):meta
    const hacia=unit(diff(objetivo,ojo)),medio=unit(v.map((x,j)=>x+hacia[j]))
    const margen=Math.atan(1.913/Math.hypot(...rayo))+.041
    const angulo=Math.acos(clamp(dot(medio,v),-1,1))
    const tan=Math.max(.258,Math.tan(Math.min(1.093,angulo+margen)))*Math.max(1,1/aspect)
    return {...encuadre(ojo,medio.map((x,j)=>ojo[j]+12*x),tan),hideActor:true}
  }
  return encuadre([-.671,1.129,4.822],[0,7.698,-12.592],Math.max(compacta?.857:.709,.715/aspect))
}
