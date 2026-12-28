import { clamp, mix, offset, smooth, TAU } from './math.js'

// Coordenadas de las patas sobre el piso del teatrillo. El decorado y
// los saltos comparten la separación y la altura de los tres peldaños.
export const tarima=.964, peldaño=.183, pasos=[-.437,.125,.671,1.217]
const vuelo=.655, ritmo=.846, entrada=1.714, despedida=4.64

export function juntoAlTeatro({city,walker}){
  const {x,z,giro}=city.titeres
  const dx=walker.x-x,dz=walker.z-z
  if(dx*dx+dz*dz>25)return false
  const c=Math.cos(giro),s=Math.sin(giro)
  return Math.abs(dx*c+dz*s)<1.956 && dz*c-dx*s>.517
}

export function señalTiteres(sim){
  const obra=sim.camera.titeres
  if(!obra)return 'Ver los títeres'
  const n=obra.saltos.length
  return n<3?'Tocar la campanilla · '+(n+1)+'/3':'Volver a la plaza'
}

export function campanilla(sim){
  const {camera,time}=sim,obra=camera.titeres
  if(!obra){
    camera.titeres={inicio:time,saltos:[],toques:0}
    sim.announce('La cabra y el sombrero')
    sim.event('click',1)
  }else if(obra.saltos.length<3){
    // Admitir señales seguidas sin transportar la cabra entre dos escalones.
    const turno=obra.saltos.length?obra.saltos.at(-1)+ritmo:obra.inicio+entrada
    obra.saltos.push(Math.max(time,turno))
  }else camera.titeres=null
  return true
}

export function pasoTiteres(sim,input){
  const {camera,time}=sim,obra=camera.titeres
  const {saltos}=obra
  if(input.forward || input.right || !sim.nearbyPuppets ||
      time-(saltos.at(-1)??obra.inicio)>(saltos.length===3?despedida:40)){
    camera.titeres=null
    return
  }
  while(obra.toques<saltos.length && time>=saltos[obra.toques]){
    sim.event('bell',1)
    obra.toques++
  }
  if(saltos.length===3 && !obra.aplauso && time>=saltos[2]+1.561){
    obra.aplauso=true
    sim.event('pop',1)
    sim.announce('¡Sombrero recuperado!')
  }
}

export function vistaTiteres({x,y,z,giro},hour,aspect){
  const [u,v]=offset([x,z],0,3.546,giro)
  return {hour,eye:[u,y+1.926,v],target:[x,y+1.827,z],yaw:giro,hideActor:true,
    fov:2*Math.atan(Math.max(.442,.664/aspect))}
}

function salto(i,j,t,duracion=vuelo){
  const s=clamp(t/duracion,0,1),arco=4*s*(1-s)
  // El lomo describe una parábola. Las patas se recogen justo después
  // de despegar y se apoyan de nuevo al alcanzar la tabla.
  return {x:mix(pasos[i],pasos[j],s),y:mix(i,j,s)*peldaño+arco*.329,
    giro:arco*(.443-.757*s),patas:arco}
}

function cabrita(t,saltos,fin){
  let x=pasos[0],y=0,giro=0,patas=0,vuelta=0
  if(fin>1.376){
    vuelta=smooth(1.376,1.809,fin)-smooth(3.245,3.609,fin)
    const d=fin-1.866,i=clamp(Math.floor(d/.441),0,2)
    ;({x,y,giro,patas}=salto(3-i,2-i,d-i*.441,.429))
  }else{
    for(const [i,inicio] of saltos.entries()){
      if(t<inicio)break
      ;({x,y,giro,patas}=salto(i,i+1,t-inicio))
    }
  }
  const cuello=.065*Math.sin(t*4.141)+.325*smooth(.074,.36,fin)*(1-smooth(.36,.653,fin))
  return {x,y,giro,patas,cuello,vuelta}
}

// El sombrero vuela hasta la tercera tabla. Al empujarlo la cabra,
// vuelve a la cabeza del titiritero durante la última campanada.
export function funcionTiteres(t,obra){
  const saltos=obra?.saltos||[],inicio=obra?t-obra.inicio:-1,fin=saltos.length===3?t-saltos[2]:-1
  const cabra=cabrita(t,saltos,fin)
  const saludo=Math.sin(Math.PI*smooth(3.315,4.479,fin))
  cabra.cuello-=.673*saludo
  const ida=smooth(.394,1.523,inicio),regreso=smooth(.215,1.561,fin)
  const aire=ida-regreso
  const sombrero={s:aire,alto:4*aire*(1-aire)*.706,giro:(regreso>0?-1:1)*aire*TAU}
  const sorpresa=smooth(.389,.993,inicio)*(1-smooth(1.2,1.862,fin))
  const saludoMano=(1-smooth(0,.411,inicio))*.378*Math.sin(t*3.874)
  const toque=(saltos.filter(x=>x<=t).at(-1)??-10)
  const campana=.618*Math.sin(22*(t-toque))*Math.exp(-4.614*(t-toque))
  return {cabra,sombrero,sorpresa,saludo,saludoMano,campana}
}
