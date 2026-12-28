import { arranque, casilla, columna, come, fila, jugar, jugadas, respuesta } from './damas-reglas.js'

const clave=s=>s.turno+' '+s.tablero.join(',')
const cerca=(ids,c)=>ids.reduce((a,b)=>Math.abs(a-c)<=Math.abs(b-c)?a:b)

export function partidaDamas(tablero=arranque(),turno=1){
  const lista=jugadas(tablero,turno)
  const s={tablero,turno,lista,origen:-1,cursor:42,saltos:0,ultimo:null,vuelo:null,
    espera:turno<0?.55:0,fin:'',aviso:'',avisoT:0,quietas:0,tres:0,pulsado:0}
  s.repeticiones=new Map([[clave(s),1]])
  if(!lista.length)s.fin=turno>0?'Ganan las negras':'Has ganado'
  else if(turno>0)s.cursor=cerca(opciones(s),42)
  return s
}

export function empezarDamas(sim){
  if(!sim.nearbyDamas)return false
  sim.damas=sim.partidaMesa??=partidaDamas()
  sim.neighbours.reset()
  sim.lookBack=false
  Object.assign(sim.walker,{speed:0,gait:0,vx:0,vz:0,motion:null,stance:null,gesture:0})
  return true
}

export function opciones(s){
  if(s.fin || s.vuelo || s.turno<0)return []
  return [...new Set(s.lista.map(j=>s.origen<0?j.desde:j.pasos[s.saltos].a))]
}

function aviso(s,mensaje){
  s.aviso=mensaje
  s.avisoT=1.6
}

function saltar(s,a){
  s.lista=s.lista.filter(j=>j.pasos[s.saltos].a===a)
  const j=s.lista[0],de=s.origen
  s.vuelo={a,de,t:0,duracion:.206+.036*Math.abs(fila(a)-fila(de)),ficha:s.tablero[j.desde]}
  s.cursor=a
}

function elegir(s,i){
  if(i<0 || i>=64 || s.vuelo || s.turno<0 || s.fin)return
  s.cursor=i
  s.avisoT=0
  if(s.origen>=0 && opciones(s).includes(i))return saltar(s,i)
  if(s.saltos)return aviso(s,'Sigue saltando con la misma ficha')
  const todas=s.origen<0?s.lista:jugadas(s.tablero,1)
  if(i===s.origen){
    s.origen=-1
    s.lista=todas
    return
  }
  const elegidas=todas.filter(j=>j.desde===i)
  if(!elegidas.length){
    aviso(s,come(todas[0])?'Hay que capturar con una ficha marcada':
      s.origen<0?'Elige una de las fichas claras marcadas':'Elige un destino marcado')
    return
  }
  s.origen=i
  s.lista=elegidas
  s.cursor=cerca(opciones(s),i)
}

// Tanto la cruceta como las flechas mueven el cursor una casilla.
// Al seleccionar una ficha el cursor salta a una llegada posible.
const mover={damasIzq:[-1,0],damasDer:[1,0],damasArriba:[0,-1],damasAbajo:[0,1]}
function desplazar(s,[x,y]){
  if(s.turno<0 || s.vuelo || s.fin)return
  const i=casilla(columna(s.cursor)+x,fila(s.cursor)+y)
  if(i>=0)s.cursor=i
  s.avisoT=0
}

export function accionDamas(sim,accion){
  const s=sim.damas
  if(!s)return false
  if(accion==='damasOtra' || accion==='damasElegir' && s.fin){
    if(s.fin || s.reiniciar>0)sim.damas=sim.partidaMesa=partidaDamas()
    else s.reiniciar=2.8
    return true
  }
  if(mover[accion])desplazar(s,mover[accion])
  else if(accion==='damasElegir')elegir(s,s.cursor)
  else if(Number.isInteger(accion?.casilla))elegir(s,accion.casilla)
  else return false
  s.reiniciar=0
  return true
}

function tablas(s,j,peon){
  const k=clave(s)
  s.repeticiones.set(k,(s.repeticiones.get(k)||0)+1)
  if(s.repeticiones.get(k)>=3)return 'Tablas por repetición'
  s.quietas=peon || come(j)?0:s.quietas+1
  if(s.quietas>=40)return 'Tablas tras 20 turnos sin avances'
  // Tres damas contra una. La cuenta empieza con una de las tres
  // en la diagonal larga (a1–h8). Se cuentan sólo sus propios turnos.
  const piezas=s.tablero.filter(Boolean)
  const tres=piezas.length===4 && piezas.every(v=>Math.abs(v)===2) && piezas.reduce((a,b)=>a+b)/4
  if(!tres || Math.abs(tres)!==1)s.tres=0
  else{
    if(s.tres && tres===-s.turno)s.tres++
    if(!s.tres && s.tablero.some((v,i)=>v===2*tres && fila(i)+columna(i)===7))s.tres=1
    if(s.tres>=14)return 'Tablas tras 13 jugadas'
  }
  return ''
}

function aterrizar(s){
  const j=s.lista[0],a=s.vuelo.a
  s.vuelo=null
  s.origen=a
  if(++s.saltos<j.pasos.length){
    if(s.turno<0)s.espera=.17
    else s.cursor=cerca(opciones(s),a)
    return
  }
  const peon=Math.abs(s.tablero[j.desde])===1
  s.tablero=jugar(s.tablero,j)
  s.turno=-s.turno
  s.ultimo=j
  s.saltos=0
  s.origen=-1
  s.lista=jugadas(s.tablero,s.turno)
  s.fin=!s.lista.length?s.turno>0?'Ganan las negras':'Has ganado':tablas(s,j,peon)
  if(s.fin)return
  if(s.turno<0)s.espera=.634
  else s.cursor=cerca(opciones(s),a)
}

export function pasoDamas(sim,dt,input){
  const s=sim.damas
  s.avisoT=Math.max(0,s.avisoT-dt)
  s.reiniciar=Math.max(0,(s.reiniciar||0)-dt)
  if(s.fin)return
  const x=input.right,y=-input.forward
  const stick=Math.max(Math.abs(x),Math.abs(y))<.47?0:Math.abs(x)>Math.abs(y)?Math.sign(x):8*Math.sign(y)
  if(stick && (s.pulsado!==stick || (s.repite-=dt)<=0)){
    desplazar(s,Math.abs(stick)===1?[stick,0]:[0,Math.sign(stick)])
    s.repite=s.pulsado!==stick?.336:.155
  }
  s.pulsado=stick
  // Consumir también el resto del paso al encadenar la jugada del rival.
  while(dt>0 && !s.fin){
    if(s.vuelo){
      const v=s.vuelo,d=sim.calm ? .055 : v.duracion
      if(v.t+dt<d){v.t+=dt;return}
      dt-=Math.max(0,d-v.t)
      aterrizar(s)
      sim.event('click',.65)
    }else if(s.turno<0){
      if(s.espera>dt){s.espera-=dt;return}
      dt-=s.espera
      s.espera=0
      if(!s.saltos){
        const j=respuesta(s.tablero,s.lista)
        s.lista=[j]
        s.origen=j.desde
      }
      saltar(s,s.lista[0].pasos[s.saltos].a)
    }else return
  }
}
