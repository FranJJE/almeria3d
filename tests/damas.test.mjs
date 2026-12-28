import test from 'node:test'
import assert from 'node:assert/strict'
import { arranque, columna, coordenada, fila, jugar, jugadas, respuesta } from '../src/damas-reglas.js'
import { accionDamas, opciones, partidaDamas, pasoDamas } from '../src/damas.js'
import { altoDamero, casillaTactil, cobertura, vistaDamas } from '../src/mesa-damas.js'
import { look, offset, point } from '../src/math.js'

const tablero=(piezas)=>Object.assign(Array(64).fill(0),piezas)
const partida=t=>({damas:partidaDamas(t),event(){}})
const tocar=(sim,casilla)=>accionDamas(sim,{casilla})
const pasos=(sim,n,hz=30)=>{
  for(let i=0;i<n;i++)pasoDamas(sim,1/hz,{right:0,forward:0})
}

test('Damas · Abren las claras con siete posibilidades y el rival responde sin modificar la posición',()=>{
  const t=arranque(),j=jugadas(t,1)
  assert.equal(j.length,7)
  assert.equal(t.filter(i=>i>0).length,12)
  assert.equal(t.filter(i=>i<0).length,12)
  assert.equal(coordenada(56),'a1')
  for(const a of j){
    const u=jugar(t,a),posibles=jugadas(u,-1)
    const b=respuesta(u,posibles)
    assert.ok(posibles.includes(b))
    assert.deepEqual(t,arranque())
    assert.deepEqual(u,jugar(t,a))
  }
})

test('Damas · La cadena más larga es obligatoria y a igual longitud prevalece la que captura más damas',()=>{
  const t=tablero({42:1,33:-2,35:-1,21:-1})
  const [unica,...resto]=jugadas(t,1)
  assert.equal(resto.length,0)
  assert.deepEqual(unica.pasos,[{a:28,captura:35},{a:14,captura:21}])
  assert.deepEqual(jugar(t,unica),tablero({14:1,33:-2}))
  t[21]=0
  assert.deepEqual(jugadas(t,1).map(j=>j.pasos[0].a),[24])
  t[33]=-1
  assert.deepEqual(jugadas(t,1).map(j=>j.pasos[0].a),[24,28])
})

test('Damas · El peón avanza, la dama vuela y una pieza saltada sigue cerrando el paso',()=>{
  const t=tablero({17:1,26:-1})
  assert.deepEqual(jugadas(t,1).map(j=>j.pasos[0].a),[8,10])
  const corona=tablero({17:1,10:-1,12:-1})
  assert.deepEqual(jugar(corona,jugadas(corona,1)[0]),tablero({3:2,12:-1}))
  const fin=tablero({42:-1,51:1})
  assert.deepEqual(jugar(fin,jugadas(fin,-1)[0]),tablero({60:-2}))
  assert.deepEqual(jugadas(tablero({56:2,35:-1}),1).map(j=>j.pasos[0].a),[28,21,14,7])
  const salto=jugadas(tablero({28:2,35:-1,21:-1}),1)
  assert.ok(salto.length>1 && salto.every(j=>j.pasos.length===1))
  assert.equal(partidaDamas(tablero({7:-1,14:1,21:1}),-1).fin,'Has ganado')
  assert.equal(partidaDamas(tablero({56:1,49:-1,42:-1})).fin,'Ganan las negras')
})

test('Damas · En una captura doble se elige con la misma ficha hasta el último salto',()=>{
  const sim=partida(tablero({42:1,35:-1,21:-1,49:1})),s=sim.damas
  assert.deepEqual(opciones(s),[42])
  tocar(sim,49)
  assert.equal(s.origen,-1)
  assert.match(s.aviso,/capturar/)
  tocar(sim,42)
  assert.deepEqual(opciones(s),[28])
  tocar(sim,28)
  tocar(sim,14)
  pasos(sim,12)
  assert.equal(s.saltos,1)
  tocar(sim,49)
  assert.equal(s.origen,28)
  assert.deepEqual(opciones(s),[14])
  tocar(sim,14)
  pasos(sim,12)
  assert.equal(s.fin,'Has ganado')
  assert.deepEqual(s.tablero,tablero({14:1,49:1}))
  accionDamas(sim,'damasElegir')
  assert.deepEqual(sim.damas.tablero,arranque())
})

test('Damas · Las jugadas coinciden a 20, 30 y 120 Hz y la nueva partida se confirma',()=>{
  const fin=[]
  for(const hz of [20,30,120]){
    const sim=partida(),s=sim.damas
    accionDamas(sim,'damasElegir')
    assert.deepEqual(opciones(s),[33,35])
    accionDamas(sim,'damasElegir')
    pasos(sim,2*hz,hz)
    assert.equal(s.turno,1)
    assert.equal(s.ultimo.desde,17)
    assert.deepEqual(opciones(s),[35])
    fin.push(s.tablero)
    accionDamas(sim,'damasOtra')
    pasos(sim,3*hz,hz)
    accionDamas(sim,'damasOtra')
    assert.ok(sim.damas===s)
    accionDamas(sim,'damasOtra')
    assert.deepEqual(sim.damas.tablero,arranque())
  }
  assert.deepEqual(fin[0],fin[1])
  assert.deepEqual(fin[0],fin[2])
})

test('Damas · Un tercer paso por la misma posición con el mismo turno termina en tablas',()=>{
  const sim=partida(tablero({56:2,3:-2})),s=sim.damas
  for(let i=0;i<4;i++){
    tocar(sim,i%2?49:56)
    tocar(sim,i%2?56:49)
    pasos(sim,11)
    assert.equal(s.turno,-1)
    s.lista=s.lista.filter(j=>j.pasos[0].a===(i%2?3:12))
    assert.equal(s.lista.length,1)
    pasos(sim,31)
  }
  assert.equal(s.fin,'Tablas por repetición')
})

test('Damas · Las 64 casillas se pulsan en la proyección del tablero y de cada ficha',()=>{
  const mesa={x:1345.86,y:60.76,z:-1144.38,yaw:-.268}
  for(const [w,h] of [[320,480],[390,844],[768,1024],[1280,720],[844,390],[1920,1080]]){
    const c=vistaDamas(mesa,{},15,w/h,h),mat=look(c.eye,c.target)
    const lado=altoDamero(w/h,h)*cobertura
    for(let i=0;i<64;i++){
      const [x,z]=offset([mesa.x,mesa.z],(columna(i)-3.5)*.094,(fila(i)-3.5)*.094,mesa.yaw)
      for(const alto of [0,.025,.048]){
        const [u,v,d]=point(mat,[x,mesa.y+alto,z])
        const k=-2*Math.tan(c.fov/2)*d*lado
        assert.equal(casillaTactil(u/k,-v/k),i,coordenada(i))
      }
    }
  }
})
