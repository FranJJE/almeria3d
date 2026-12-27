import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { distance, heading } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { restorable, snapshot } from '../src/partida.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

export function checkPlazaVieja(check,city,plan,paseo){
  if(!city)return
  const real=city.survey,titulo=plan+' · Plaza Vieja · '
  const sitio=places[7],puerta=real?[-326.12,-18.87]:[-323.97,-27.41]
  const frente=real?[-319.07,-20.3]:[-316.79,-27.84]
  const anillo=real?[[-331.1,-50.94],[-284.24,-68.88],[-257.2,-31.89],[-318.26,12.61]]:
    [[-324,-53],[-267,-57],[-261,-11],[-321,-2]]
  const comprobar=pts=>{
    for(let i=1;i<pts.length;i++)paseo(city,pts[i-1],pts[i])
  }
  check(titulo+'el GPS al bajar del coche lleva al mismo punto que la llegada a pie',()=>{
    const sim=new Simulation(city)
    const entrada=sim.resolve(sitio)
    assert.ok(sim.visit(sitio,true))
    const {eye}=sim.viewpoint()
    assert.ok(distance([eye[0],eye[2]],at(sim.car))>5)
    sim.interact()
    advance(sim,1.66)
    assert.ok(!sim.drive && !sim.transfer)
    sim.target(sitio)
    const {points}=sim.route
    assert.deepEqual(points.at(-1),entrada.access)
    comprobar(points)
    follow(sim,points.slice(1))
    assert.ok(distance(at(sim.player),entrada.access)<.16)
    assert.ok(sim.visit(sitio,false))
    assert.ok(distance(at(sim.player),entrada.access)<.05)
    assert.ok(Math.abs(sim.camera.yaw-heading(entrada.access,puerta))<.035)
    const base=sim.walker.y
    comprobar([entrada.access,frente,puerta])
    follow(sim,[frente,puerta])
    advance(sim,.21)
    assert.ok(Math.abs(sim.walker.y-base-.426)<.012)
    assert.ok(sim.viewpoint().eye[1]<base+4.1)
  })
  check(titulo+'una partida en la antigua llegada sigue en la plaza y puede retomar el GPS',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(sitio,false))
    const guardado=snapshot(sim)
    const [x,z]=real?[-281.77,-33.28]:[-278,-13]
    guardado.walker={x,z,yaw:-1.635}
    guardado.gps={place:7}
    sim.resumeFrom(restorable(guardado,city.map))
    assert.deepEqual(at(sim.walker),[x,z])
    assert.equal(sim.walker.y,walkLevel(city,x,z))
    assert.equal(sim.goal.id,7)
    const {points}=sim.route
    comprobar(points)
    follow(sim,points)
    assert.ok(distance(at(sim.player),sim.resolve(sitio).access)<.16)
  })
  check(titulo+'las cuatro galerías comparten cota y los pasos salen a la calle',()=>{
    comprobar([...anillo,anillo[0]])
    const y=walkLevel(city,...frente)
    for(const p of anillo)assert.ok(Math.abs(walkLevel(city,...p)-y)<.005)
    assert.ok(city.buildingAt(...(real?[-323.28,-21.76]:[-320.75,-29.87])))
    assert.ok(city.buildingAt(-293,-40))
    if(real){
      comprobar([[-350.35,-22.49],[-340.59,-24.68],[-324.02,-28.02]]) // Juez
      comprobar([[-292.42,21.23],[-301.4,5.69],[-303.82,2.14],[-305.98,-.72]]) // Padre Payán
      comprobar([[-304.01,-89.41],[-290.12,-71.27],[-288.57,-67.22],[-287.7,-64.95]]) // Pósito
      comprobar([[-282.56,-66.02],[-253.51,-88.62],[-220.02,-54.09],[-196.6,-64.62]]) // Marín y Tiendas
      // Los dos brazos de la fuente de la Administración Vieja llevan al mismo descansillo.
      comprobar([[-308.57,33.06],[-312.31,28.09],[-315.58,23.63],[-319.97,17.6],[-320.13,15.5],
        [-319.39,13.72],[-318.26,12.61]])
      comprobar([[-321.96,33.2],[-318.5,30.68],[-315.34,28.38],[-318.37,24.23],[-319.94,17.64]])
      const escalera=[[-248.03,-17.67],[-252.14,-22.33],[-256.66,-28.33],[-259.41,-30.29]]
      comprobar(escalera)
      assert.ok(y-walkLevel(city,...escalera[0])>1.3)
      const sim=new Simulation(city)
      sim.placeWalker(...escalera[0],heading(escalera[0],escalera[1]))
      follow(sim,escalera.slice(1))
      assert.ok(Math.abs(sim.walker.y-y)<.02)
    }else{
      comprobar([[-335.08,-35.33],[-320.38,-36.2]])
      comprobar([[-309,11],[-302,-13],[-282,-13],[-282,-28],[-196,-31]])
    }
  })
  check(titulo+'el banco del barrio y las sillas de Mariana se abordan desde el solado',()=>{
    const b=city.restStops.get('Casco histórico')
    assert.equal(b.seat.finish.family,'prefabricado')
    assert.equal(city.collision(...b.access,.355),null)
    const h=walkLevel(city,...b.access)
    assert.ok(Math.abs(h-b.seat.y)<.01)
    const palmeras=city.streetProps.filter(o=>o.type==='palm' && distance([o.x,o.z],[-293,-40])<18)
    assert.equal(palmeras.length,3)
    assert.ok(palmeras.some(o=>o.height>20))
    if(real){
      const libres=city.cafeSeats.filter(o=>distance([o.x,o.z],[-287,-16])<6)
      assert.equal(libres.length,4)
      for(const o of libres){
        assert.equal(city.collision(...o.cafe.stand,.355),null)
        assert.ok(Math.abs(walkLevel(city,...o.cafe.stand)-o.y)<.01)
      }
    }
  })
}
