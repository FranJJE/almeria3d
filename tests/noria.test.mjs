import test from 'node:test'
import assert from 'node:assert/strict'
import { City } from '../src/city.js'
import { Simulation, at } from '../src/simulation.js'
import { fallbackMap, places } from '../src/almeria.js'
import { activities } from '../src/actividades.js'
import { galleryEntry } from '../src/arrivals.js'
import { snapshot, restorable } from '../src/partida.js'
import { distance, offset, point, TAU } from '../src/math.js'
import { M, STRIDE } from '../src/mesh.js'
import { fairWheel, cabinPose, drawWheel } from '../src/wheel.js'

// Construir sólo esta atracción. Las mallas móviles se comparten entre
// todas las cabinas, mientras que los apoyos usan el plan de los hitos.
const city=new City(fallbackMap()),moviles=[],estacion=[]
const world={city,renderer:{upload(m){moviles.push(m);return m}},
  attachLandmark(x,z,m,r,d,l){estacion.push(m.finish(l).build())}}
fairWheel(world)
const w=world.wheel,origen=[w.x,w.z],nivel=city.land.base(...origen)
const sitio=(u,v)=>offset(origen,u,v,w.yaw)
const tick=(sim,s,teclas={})=>{
  for(let i=0;i<Math.round(s*30);i++)sim.update(1/30,teclas)
}
const dibujar=camara=>{
  const lista=[]
  drawWheel(w,lista,camara)
  return lista
}

test('Noria · la vista Cabina y el plan conducen al embarque del hito 64',()=>{
  const sim=new Simulation(city)
  const plan=activities(sim).find(p=>p.activity==='noria')
  const cabina=galleryEntry(new URLSearchParams('lugar=64&vista=Cabina'))
  assert.deepEqual(plan.start,cabina)
  assert.deepEqual(plan.access,w.entry)
  assert.deepEqual(places[64].face,origen)
  assert.equal(city.collision(...w.entry,.36),null)
  sim.time=137.648
  assert.ok(sim.visit(cabina,false))
  assert.ok(sim.ride && sim.found.has(64))
  tick(sim,22)
  for(let i=0;i<3;i++){
    const camara=sim.viewpoint(),lista=dibujar(camara)
    const actual=lista.filter(o=>distance([o.model[12],o.model[14]],at(sim.walker))<.001 &&
      Math.abs(o.model[13]+.756-sim.walker.y)<.001)
    assert.equal(actual.filter(o=>!o.blend).length,1)
    assert.equal(actual.some(o=>o.blend),i!==0)
    assert.ok(camara.eye.every(Number.isFinite))
    sim.changeCamera()
  }
  tick(sim,23.1)
  assert.ok(!sim.ride && sim.canRide)
  assert.ok(distance(at(sim.walker),w.entry)<.01)
})

test('Noria · los peldaños y las dos rampas permiten embarcar, guardar y bajar sin atravesar el pretil',()=>{
  for(const x of [-3.1,0,3.1]){
    const sim=new Simulation(city)
    sim.visit(places[64],false)
    sim.placeWalker(...sitio(x,10.36),w.yaw)
    sim.resetCamera()
    let h=sim.walker.y
    for(let i=0;i<95;i++){
      tick(sim,1/30,{forward:1})
      assert.ok(Math.abs(sim.walker.y-h)<(x?.072:.168))
      h=sim.walker.y
    }
    tick(sim,.4)
    assert.ok(sim.canRide && sim.walker.y>nivel+.5)
    assert.ok(city.collision(...sitio(x,5.49),.318))
    const antes=at(sim.walker)
    assert.ok(distance(antes,sitio(x,x?5.83:6.21))<.08)
    sim.interact()
    assert.ok(sim.ride)
    tick(sim,7)
    const guardado=restorable(JSON.parse(JSON.stringify(snapshot(sim))),city.map)
    const copia=new Simulation(city)
    copia.resumeFrom(guardado)
    sim.interact()
    for(const s of [sim,copia]){
      assert.ok(!s.ride && s.canRide)
      assert.ok(distance(at(s.walker),antes)<.07)
      assert.equal(city.collision(...at(s.walker),.33),null)
      s.camera.yaw+=Math.PI
      tick(s,3.2,{forward:1})
      assert.ok(distance(at(s.walker),origen)>11)
    }
  }
})

test('Noria · los guardados de la antigua taquilla vuelven al paseo si el chasis ocupa su posición',()=>{
  const sim=new Simulation(city)
  sim.visit(places[64],false)
  const datos=snapshot(sim)
  for(const [x,z,bloqueado] of [[3067.89,287,true],[3071.21,287,false]]){
    assert.equal(!!city.collision(x,z,.33),bloqueado)
    sim.resumeFrom(restorable({...datos,walker:{x,z,yaw:1.55}},city.map))
    assert.ok(distance(at(sim.walker),bloqueado?w.entry:[x,z])<.01)
    assert.equal(sim.canRide,bloqueado)
  }
})

test('Noria · 24 góndolas niveladas giran con sus anclajes y reducen geometría a distancia',()=>{
  const recursos=moviles.length,tipos=new Set()
  for(const m of [...moviles,...estacion]){
    assert.ok(m.count>0 && m.count%3===0 && m.indices.subarray(0,m.count).every(i=>i<m.n))
    for(let i=0;i<m.n;i++){
      const j=i*STRIDE
      tipos.add(m.bytes[j+15])
      for(const k of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[j/4+k]))
    }
  }
  for(const t of [M.bulbs,M.mediaPanel,M.signLED,M.autoGlass,M.diamond])assert.ok(tipos.has(t))
  const time=9.37
  for(const [d,limite] of [[6,15500],[42,11000],[131,6600],[460,3000]]){
    const lista=dibujar({eye:[w.x-d,nivel+1.6,w.z],time})
    const cabinas=lista.filter(o=>!o.blend && o.model[5]===1)
    assert.equal(cabinas.length,24)
    assert.ok(lista.reduce((n,o)=>n+o.mesh.count/3,0)<limite)
    assert.equal(lista.some(o=>o.cast),d<120)
    for(const [i,o] of cabinas.entries()){
      const p=cabinPose(w,time,i)
      const a=i*TAU/24
      const anclaje=point(lista[0].model,[14.42*Math.sin(a),-14.42*Math.cos(a),0])
      for(let j=0;j<3;j++){
        assert.ok(Math.abs(o.model[12+j]-p[j])<.001)
        assert.ok(Math.abs(anclaje[j]-p[j]-(j===1?2.052:0))<.001)
      }
    }
  }
  assert.equal(dibujar({eye:[w.x-1060,nivel,w.z],time}).length,0)
  assert.equal(moviles.length,recursos)
})
