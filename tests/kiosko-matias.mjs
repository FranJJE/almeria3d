import assert from 'node:assert/strict'
import { activityEntry, activityMatches, activities, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, heading } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { terms } from '../src/search.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

export function checkMatias(check,city,plan){
  const titulo=plan+' · Kiosko Matías · '
  const vista=clave=>districtEntry('Ciudad Jardín',clave)
  check(titulo+'Desde la farmacia y el buscador se encuentra el café de las 500 Viviendas',()=>{
    const s=new Simulation(city),a=activityEntry(s,'Matias')
    assert.equal(a.category,'cafe')
    assert.ok(a.seat.cafe && !a.seat.cafe.americano)
    const kiosko=s.resolve(vista('Matias'))
    for(const q of ['Kiosco Matías','Kiosko Matias','Quiosco de Matías','Matías']){
      assert.equal(addressEntry(city,q,[0,0])?.key,'Matias',q)
      assert.ok(activityMatches(activities(s),terms(q),'cafe',kiosko.access).some(t=>t.activity==='Matias'),q)
    }
    const farmacia=addressEntry(city,'Farmacia 500 Viviendas',kiosko.access)
    assert.equal(farmacia.premise.kind,'pharmacy')
    assert.equal(farmacia.premise.number,'7')
    assert.ok(distance(farmacia.premise.wall,kiosko.face)<19)
    assert.ok(beginActivity(s,a))
    advance(s,2.1)
    assert.ok(s.walker.bench?.seat===a.seat)
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!t.walker.bench && t.nearbyBench?.seat===a.seat)
  })
  check(titulo+'Desde el toldo se llega por la acera y las cuatro sillas dejan levantarse',()=>{
    const s=new Simulation(city)
    s.visit(vista('Matias'),false)
    s.target(vista('CafeMatias'))
    assert.ok(s.route?.total<21)
    const puntos=s.route.points
    for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i])
    follow(s,puntos.slice(1))
    follow(s,puntos.slice().reverse())
    const terraza=s.resolve(vista('CafeMatias'))
    const sillas=city.cafeSeats.filter(v=>distance(at(v),terraza.access)<5)
    assert.equal(sillas.length,4)
    for(const seat of sillas){
      const p=seat.cafe.stand
      assert.ok(!city.collision(...p,.338))
      s.placeWalker(...p,heading(p,at(seat)))
      s.resetCamera()
      assert.ok(s.interact())
      advance(s,1.8)
      assert.ok(s.walker.bench?.seat===seat)
      s.interact()
      advance(s,2.4)
      assert.ok(!s.walker.bench && distance(at(s.walker),p)<.06)
    }
  })
  check(titulo+'El último tramo al aparcar llega al puesto y a la terraza',()=>{
    const s=new Simulation(city)
    for(const k of ['Matias','CafeMatias']){
      const lugar=vista(k),meta=s.resolve(lugar).access
      assert.ok(s.visit(lugar,true) && s.drive)
      assert.ok(s.walkPreview?.total<21)
      advance(s,.34)
      s.interact()
      advance(s,1.66)
      assert.ok(!s.drive && s.route)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),meta)<.4)
    }
  })
}
