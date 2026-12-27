import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { checkRealTiendas } from './real-tiendas.mjs'

const puga=()=>districtEntry('Centro','CasaPuga')

export function checkJovellanos(check,city,plan){
  const titulo=plan+' · Calle Jovellanos · '
  check(titulo+'El 7 de Casa Puga conserva su referencia y se puede ir desde la barra hasta el comedor',()=>{
    const sim=new Simulation(city),sala=city.rooms.get(districtRooms.puga)
    const acceso=city.vistasBarrio.get('Centro').get('CasaPuga').access
    for(const n of ['Casa Puga','Bar Casa Puga','Jovellanos 7']){
      const ficha=addressEntry(city,n,acceso)
      assert.equal(ficha.premise.id,347)
      assert.equal(ficha.premise.number,'7')
      assert.equal(ficha.access,acceso)
      assert.ok(sim.visit(ficha,false) && sim.doorway===sala)
    }
    const interior=districtEntry('Centro','BarraPuga')
    assert.ok(sim.visit(interior,false) && sim.room===sala)
    assert.ok(sim.visit(interior,true) && sim.drive && sim.goal?.corner==='CasaPuga')
    const meta=activityEntry(sim,'sala-1010')
    assert.equal(meta.category,'cafe')
    assert.ok(beginActivity(sim,meta) && sim.room===sala)
    const p=(u,v)=>sala.point(u,v)
    const ruta=[p(.384,2.38),p(-3.657,2.288),p(-3.624,-1.524),p(-.103,-1.539),p(0,-3.281)]
    follow(sim,ruta)
    assert.ok(distance(at(sim.player),ruta.at(-1))<.17)
    assert.ok(sim.exitDoor==null && sala.blocked(...p(.41,1.076)))
    const guardado=restorable(snapshot(sim),city.map)
    follow(sim,[...ruta.slice(0,-1).reverse(),p(...sala.entry)])
    assert.equal(sim.exitDoor,0)
    assert.ok(sim.interact() && !sim.room)
    assert.ok(!city.collision(...at(sim.player),.346) && !city.net.surface(...at(sim.player),.348,true))
    sim.resumeFrom(guardado)
    assert.ok(!sim.room && sim.doorway===sala)
  })

  check(titulo+'Se puede aparcar y retomar el GPS hasta la puerta de la taberna',()=>{
    const sim=new Simulation(city),sala=city.rooms.get(districtRooms.puga)
    assert.ok(sim.visit(puga(),false) && sim.doorway===sala)
    assert.ok(sim.visit(puga(),true) && sim.drive)
    const meta=activityEntry(sim,'sala-1010')
    sim.target(meta)
    advance(sim,.32)
    assert.ok(sim.walkPreview.total>6 && sim.walkPreview.total<8)
    sim.interact()
    advance(sim,1.56)
    const copia=new Simulation(city)
    copia.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(!copia.drive && copia.goal?.activity===meta.activity)
    const ruta=copia.route.points
    for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i])
    follow(copia,ruta.slice(1))
    advance(copia,.32)
    assert.ok(!copia.goal && copia.doorway===sala)
    assert.ok(copia.interact() && copia.room===sala)
    assert.ok(copia.interact() && !copia.room)
    assert.ok(!city.net.surface(...at(copia.player),.349,true))
  })

  checkRealTiendas(check,city,plan)
}
