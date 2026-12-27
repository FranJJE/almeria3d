import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const sitio=key=>districtEntry('Casco histórico',key)

export function checkSanJuan(check,city,plan){
  check(plan+' · San Juan · Desde el coche hasta la portada de la Mezquita Mayor',()=>{
    const s=new Simulation(city)
    assert.equal(addressEntry(city,'Mezquita Mayor',[0,0]).corner,'Almedina')
    const puerta=city.buildings.find(b=>b.sanJuan).sanJuan
    if(city.survey)assert.ok(puerta.yaw>2.65 && puerta.yaw<2.86)
    for(const key of (city.survey?['Almedina','CalleSanJuan']:['Almedina'])){
      const v=s.resolve(sitio(key))
      assert.ok(s.visit(places[47],true))
      s.target(sitio(key))
      assert.ok(s.route?.drive && distance(s.route.points.at(-1),v.carAccess)<.22)
      assert.ok(s.visit(sitio(key),true))
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
      s.interact()
      advance(s,2.1)
      assert.ok(!s.drive && s.route?.guidedWalk)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.walker),v.access)<.174)
      if(key==='Almedina')paso(city,v.access,puerta.p(0,1.048))
    }
  })
  if(!city.survey)return
  check(plan+' · San Juan · A la churrería por General Luque con guardado y vuelta',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoSanJuan')
    const tienda=addressEntry(city,'Churrería Ramírez',[0,0])
    assert.ok(tienda?.premise)
    assert.equal(tienda.premise,addressEntry(city,'San Juan 14',[0,0]).premise)
    assert.ok(s.visit(tienda,true))
    s.interact()
    advance(s,2.1)
    assert.ok(!s.drive && s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(distance(at(s.walker),tienda.access)<.174)
    assert.ok(a && beginActivity(s,a))
    assert.ok(s.route?.guidedWalk)
    const {points}=s.route
    // Sólo el cruce de San Juan permite salir de la acera.
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],i!==6)
    follow(s,points.slice(1,-2))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.equal(t.goal?.corner,'CalleSanJuan')
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.walker),points.at(-1))<.173)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.walker),points[0])<.173)
  })
}
