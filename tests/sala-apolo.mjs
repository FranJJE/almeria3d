import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

export function checkSalaApolo(check,city,plan){
  const titulo=plan+' · Teatro Apolo · '
  const vista=nombre=>districtEntry('Centro',nombre)
  const id=districtRooms.apolo
  check(titulo+'Desde el coche hasta la puerta de la marquesina y vuelta a Orberá',()=>{
    const s=new Simulation(city),v=vista('MarquesinaApolo')
    const entrada=s.resolve(v)
    assert.equal(entrada.roomId,id)
    assert.equal(addressEntry(city,'Entrada del Teatro Apolo',[0,0])?.key,v.corner)
    assert.ok(s.visit(v,true) && s.drive)
    assert.ok(s.walkPreview?.total<(city.survey?75:52))
    advance(s,.4)
    s.interact()
    advance(s,1.71)
    assert.ok(!s.drive && s.route)
    follow(s,s.route.points.slice(1))
    assert.ok(distance(at(s.player),entrada.access)<.26)
    assert.ok(s.interact() && s.room?.id===id)
    assert.ok(s.interact() && !s.room && !city.collision(...at(s.player),.359))
    assert.ok(s.visit(vista('PatioApolo'),false) && s.room?.id===id)
  })
  check(titulo+'Se puede subir por el vestíbulo, mirar desde el anfiteatro y bajar hasta las tablas',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'sala-'+id)))
    const room=s.room,p=(x,z)=>room.point(x,z)
    const camino=[p(0,13.32),p(4.331,13.44),p(4.438,14.866),p(6.228,14.87),
      p(6.218,7.648),p(0,7.648)]
    follow(s,camino)
    assert.ok(Math.abs(room.deck-room.arrivals.AnfiteatroApolo[4])<.001)
    follow(s,[...camino.slice(0,-1).reverse(),p(0,2.184)])
    assert.equal(s.roomAction,'Abrir el telón')
    s.interact()
    follow(s,[p(0,-8.746)])
    assert.ok(Math.abs(room.deck-room.arrivals.EscenarioApolo[4])<.001)
    follow(s,[p(0,13.857)])
    assert.equal(s.exitDoor,0)
    assert.ok(s.interact() && !s.room)
  })
  check(titulo+'El telón se invierte sin salto y no avanza al repetir la cámara',()=>{
    const s=new Simulation(city),a=activityEntry(s,'TelonApolo')
    assert.ok(beginActivity(s,a))
    const {room:r,roomState:e}=s
    assert.equal(r.id,id)
    const medir=()=>r.frame(s.time,e)
    assert.equal(s.roomAction,'Cerrar el telón')
    advance(s,1.321)
    const mitad=medir()
    assert.ok(mitad>.4 && mitad<.62)
    for(const view of [0,2,0]){
      s.view=view
      assert.ok(s.viewpoint(.045).eye.every(Number.isFinite))
      assert.equal(medir(),mitad)
    }
    assert.ok(s.interact())
    assert.equal(medir(),mitad)
    advance(s,2.9)
    assert.equal(medir(),0)
    assert.ok(s.interact())
    advance(s,3.3)
    assert.equal(medir(),1)
    for(const k of ['EscenarioApolo','AnfiteatroApolo']){
      assert.ok(s.visit(vista(k),false) && s.room?.id===id)
      assert.ok(Math.abs(s.room.deck-r.arrivals[k][4])<.001)
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!t.room && t.doorway?.id===id)
    }
  })
}
