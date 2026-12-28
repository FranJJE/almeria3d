import { forecourt } from './forecourt.js'
import { clamp, mul, offset, pose, smooth, TAU } from './math.js'
import { M, Mesh } from './mesh.js'

const azul=0x136793,rojo=0xd94e3d,marfil=0xfff8de,oro=0xffbd19,oscuro=0x1b3551
const reposo=Math.atan2(.143,.091)
const alto=.864,interior=.207,exterior=.309,duracion=4.62
const lanzamiento=.239,caida=.387

// La punta de acero describe una espiral. El juego y la malla leen el
// mismo radio, también si se dibuja dos veces un instante de la partida.
function giro(jugada,tiempo){
  const t=clamp(tiempo-jugada.inicio,0,jugada.parada)
  const radio=.502*Math.exp(-.288*t*jugada.ritmo)
  return {t,radio,franja:radio>exterior?'azul':radio<interior?'roja':'dorada'}
}

export function señalPeonza(sim){
  const j=sim.peonza,t=j && sim.time-j.inicio
  if(!j || t>=j.parada+caida)return 'Lanzar la peonza'
  if(t>=j.parada)return 'Frenando…'
  if(t<lanzamiento)return 'Lanzando…'
  return 'Parar · Franja '+giro(j,sim.time).franja
}

export function jugarPeonza(sim){
  const j=sim.peonza,t=j && sim.time-j.inicio
  if(j && t<j.parada){
    if(t<lanzamiento)return true
    j.parada=t
    const {franja}=giro(j,sim.time)
    sim.announce(franja==='dorada'?'¡En el aro dorado!':
      franja==='azul'?'En el azul · Deja que se acerque más':'En el rojo · Prueba un poco antes')
  }else{
    if(j && t<j.parada+caida)return true
    const turno=j?(j.turno+1)%3:0
    sim.peonza={inicio:sim.time,parada:duracion,turno,ritmo:[1,1.197,.878][turno]}
    sim.announce('Frena cuando la punta pase por el aro dorado')
  }
  sim.camera.peonza=true
  sim.event('click',1)
  return true
}

export function vistaPeonza({x,y,z,giro},hour,aspect){
  const [u,v]=offset([x,z],0,.786,giro)
  return {hour,eye:[u,y+alto+1.489,v],target:[x,y+alto+.054,z],hideActor:true,
    yaw:giro,fov:2*Math.atan(Math.max(.482,.492/aspect))}
}

function movimiento(tiempo,jugada){
  if(!jugada)return pose(0,0,0,1.386,0,reposo)
  const {t,radio}=giro(jugada,tiempo)
  const a=jugada.ritmo*t*(5.152-.413*t)
  // El eje cabecea en torno a la punta, que no se levanta del tablero.
  // Al perder impulso el trompo queda apoyado en el borde de la panza.
  const vuelco=smooth(0,caida,tiempo-jugada.inicio-jugada.parada)
  const inclinacion=.124+.061*Math.cos(8*t)+.171*smooth(2.7,duracion,t)
  const eje=pose(radio*Math.cos(a),0,radio*Math.sin(a),a+t*(1.027+.278*t),0,
    inclinacion+(reposo-inclinacion)*vuelco)
  return mul(eje,pose(0,0,0,t*(41-3.991*t)))
}

function tablero({m,prop}){
  m.post(0,-.153,0,.298,.387,oscuro,M.metal,16,.242)
  m.post(0,.127,0,.592,.217,azul,M.metal,16,.141)
  m.post(0,.626,0,.138,.144,oscuro,M.metal,20,.437)
  m.post(0,.746,0,.105,.69,rojo,M.metal,48)
  m.post(0,.849,0,.011,.691,oscuro,M.metal,48)
  // Aros enrasados, sin escalones debajo de la punta.
  const anillos=[[.653,azul],[exterior+.014,marfil],[exterior,oro],[interior,marfil],[interior-.014,rojo],[.035,marfil]]
  for(const [i,[r,c]] of anillos.entries()){
    const s=anillos[i+1]?.[0]||0
    const p=(j,d)=>[d*Math.cos(j*TAU/48),alto,d*Math.sin(j*TAU/48)]
    for(let j=0;j<48;j++){
      if(!s)m.tri(p(0,0),p(j+1,r),p(j,r),c,M.plaster)
      else m.quad(p(j,s),p(j+1,s),p(j+1,r),p(j,r),c,M.plaster)
    }
  }
  for(let i=0;i<16;i++)m.at(pose(0,0,0,i*TAU/16),()=>{
    m.box(0,alto,.586,.018,.004,i%4?.041:.076,marfil,M.plaster)
  })
  prop(0,0,.683,.89)
}

export function mesaPeonza(world,lugar){
  const [x,z,giro]=lugar
  const {y}=forecourt(world,lugar,tablero,1.228,48)
  world.city.peonza={x,z,y,giro}
  const m=new Mesh()
  m.post(0,0,0,.049,.004,0x939c9e,M.chrome,12,.015)
  for(const [a,b,r,s,c] of [
    [.046,.092,.019,.053,rojo],[.092,.106,.053,.064,oro],
    [.106,.143,.064,.091,rojo],[.143,.161,.091,.092,marfil],
    [.161,.182,.092,.085,azul],[.182,.203,.085,.066,oro],
    [.203,.214,.066,.028,rojo],[.214,.242,.018,.021,oscuro],
    [.242,.254,.024,.021,marfil]
  ])m.post(0,a,0,b-a,r,c,M.plaster,20,s)
  for(let i=0;i<5;i++)m.post(.043*Math.cos(i*TAU/5),.207,.043*Math.sin(i*TAU/5),.007,.009,
    i?marfil:azul,M.plaster,7)
  const origen=pose(x,y+alto,z,giro)
  world.movingPart(m,x,z,33,(tiempo,activo,camara)=>mul(origen,movimiento(tiempo,camara?.peonza)))
  world.city.fixture([x,z],y+3.173,.366)
  return {activityInfo:{group:'games',icon:'valve',title:'Hacer bailar la peonza',
    venue:'Plaza de la Infancia · 500 Viviendas',
    hint:'Lanza la peonza y vuelve a pulsar al pasar por el aro dorado.',
    aliases:'trompo patio Darrícal juegos de calle Quinientas Viviendas'}}
}
