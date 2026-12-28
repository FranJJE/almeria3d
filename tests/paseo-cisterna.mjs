import assert from 'node:assert/strict'
import { activities, activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { llegadaCable } from '../src/cable-plan.js'
import { parkingClear } from '../src/contactos.js'
import { distance, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { feetFor, hop, nextRow, rows, spacing } from '../src/rayuela.js'
import { reto } from '../src/retos.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Las Almadrabillas'
export function checkCisterna(check,city,plan){
  const titulo=plan+' · Parque de la Estación · '
  const zona=city.vistasBarrio.get(barrio),real=city.survey
  const vistas=['VagonCisterna','Traviesas','ColumpioEstacion','RayuelaEstacion','BancoCargadero','PuertaCable']
  const cruces=real?[]:['','Calle Maestro Serrano','Calle de los Hermanos Machado']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoCisterna',metros:real?249:180,cruces,fin:'PuertaCable',vistas})

  check(titulo+'Desde el vagón por el jardín y las vías hasta el mar y de vuelta a tierra',()=>{
    const s=new Simulation(city),inicio=districtEntry(barrio,'VagonCisterna')
    assert.ok(s.visit(inicio,false))
    s.target(places[33])
    const {points}=s.route
    const puerto=ps=>ps.findIndex(p=>distance(p,llegadaCable)<.035)
    assert.ok(s.route.deck && puerto(points)>0)
    for(const k of ['Traviesas','RayuelaEstacion','PuertaCable']){
      assert.ok(points.some(p=>distance(p,zona.get(k).access)<.156),k)
    }
    follow(s,points.slice(1,puerto(points)+1))
    assert.ok(s.canBoard)
    s.interact()
    assert.ok(s.walker.onDeck && s.route.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.walker),places[33].access)<.153)
    s.target(inicio)
    const vuelta=s.route.points
    assert.ok(puerto(vuelta)>0)
    follow(s,vuelta.slice(1,puerto(vuelta)+1))
    assert.ok(s.canLeaveDeck)
    s.interact()
    assert.ok(!s.walker.onDeck && s.route.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.walker),zona.get('VagonCisterna').access)<.163)
  })

  check(titulo+'La pista amarilla comparte récord con el colegio y distingue sus casillas',()=>{
    const s=new Simulation(city)
    const parque=activityEntry(s,'RayuelaEstacion'),cole=activityEntry(s,'Rayuela')
    const board=parque.start.rayuela
    assert.equal(city.rayuelas.length,2)
    assert.notEqual(board,cole.start.rayuela)
    s.rayuelaBest=137
    assert.ok(beginActivity(s,parque) && s.rayuela?.board===board)
    assert.equal(s.rayuela.best,137)
    for(let i=0;i<rows.length;i++){
      const q=offset(board.access,0,-spacing*i,board.yaw)
      assert.ok(Math.abs(s.groundY(...q)-board.y)<.001)
      for(const d of [-.505,0,.505])assert.ok(!city.collision(...offset(q,d,0,board.yaw),.36))
      const [x,z]=q
      for(const bici of [false,true])assert.equal(parkingClear(s,{x,z,yaw:board.yaw},bici),false)
    }
    s.jump()
    advance(s,1.3)
    for(let i=0;i<rows.length && !s.rayuela.returning;i++){
      assert.ok(hop(s,feetFor(nextRow(s.rayuela))))
      advance(s,.81)
    }
    assert.ok(s.rayuela.returning)
    for(const tipo of ['piedra','cielo']){
      assert.ok(reto(s,{tipo,lugar:parque}))
      assert.ok(!reto(s,{tipo,lugar:cole}))
    }
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!t.rayuela && t.nearbyRayuela===board)
    assert.ok(t.interact() && t.rayuela.board===board)
    assert.ok(t.interact() && !t.rayuela)
    assert.ok(beginActivity(t,cole) && t.rayuela.board===city.nueva.rayuela)
  })

  check(titulo+'La vía no invade el carril y los dos asientos permiten balancearse',()=>{
    const [x,z,a]=real?[626.84,667.74,-.204]:[534,671.2,-.337]
    for(const u of [-5,0,5]){
      assert.ok(city.collision(...offset([x,z],u,0,a),.19))
      assert.ok(!city.net.surface(...offset([x,z],u,0,a),1.69))
    }
    const q=zona.get('ColumpioEstacion').access
    const columpios=city.swings.filter(o=>distance([o.x,o.z],q)<3.42)
    assert.equal(columpios.length,2)
    const planes=activities(new Simulation(city)).filter(a=>columpios.includes(a.seat))
    assert.deepEqual(planes.map(a=>[a.activity,a.category,a.icon]),[['ColumpioEstacion','games','swing']])
    if(!real)assert.equal(city.swingStops.get(barrio).seat,planes[0].seat)
    for(const seat of columpios){
      assert.ok(seat.swingHeight>.359 && seat.swingHeight<.703)
      const s=new Simulation(city),p=offset([seat.x,seat.z],0,-1.152,seat.yaw)
      s.travel(...p,false)
      s.placeWalker(...p,seat.yaw+Math.PI)
      assert.ok(s.interact())
      advance(s,2.4)
      assert.ok(s.swing?.seat===seat)
      s.interact()
      advance(s,4)
      assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.34))
    }
  })
}
