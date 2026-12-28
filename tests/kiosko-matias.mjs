import assert from 'node:assert/strict'
import { activityEntry, activityMatches, activities, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { terms } from '../src/search.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { Traffic } from '../src/traffic.js'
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
  check(titulo+'El último tramo al aparcar llega al puesto, a la terraza y a ambos lados de Darrícal',()=>{
    const s=new Simulation(city)
    for(const k of ['Matias','CafeMatias','TaxisDarrical','Farmacia500','PlazaNino']){
      const lugar=vista(k),meta=s.resolve(lugar).access
      assert.ok(s.visit(lugar,true) && s.drive)
      assert.equal(s.location.area,'500 Viviendas',k)
      const limite=city.survey && (k==='TaxisDarrical'||k==='PlazaNino')?41:21
      assert.ok(s.walkPreview?.total<limite,k)
      advance(s,.34)
      s.interact()
      advance(s,1.66)
      assert.ok(!s.drive && s.route)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),meta)<.4)
      assert.equal(s.location.area,'500 Viviendas',k)
    }
  })
  check(titulo+'El paseo cruza Darrícal por la cebra, se guarda en el quiosco y regresa desde la farmacia',()=>{
    const sim=new Simulation(city),a=activityEntry(sim,'PaseoDarrical')
    assert.ok(a?.category==='walk' && beginActivity(sim,a) && sim.route?.guidedWalk)
    const coche=at(sim.car),puntos=sim.route.points
    const mitad=sim.resolve(vista('Matias')).access
    const k=puntos.findIndex(p=>distance(p,mitad)<.08)
    assert.ok(k>1 && k<puntos.length-2)
    const cruces=new Set()
    for(let i=1;i<puntos.length;i++){
      const p=puntos[i-1],q=puntos[i],n=Math.ceil(distance(p,q)/.137)
      let nivel=walkLevel(city,...p)
      for(let j=0;j<=n;j++){
        const t=along(p,q,j/n),y=walkLevel(city,...t)
        assert.ok(!city.collision(...t,.411) && Math.abs(y-nivel)<.22,'Paso junto a '+t)
        nivel=y
        const c=city.net.surface(...t,0,true)
        if(!c)continue
        assert.ok(c.e.crossings?.some(d=>Math.abs(d-c.t*c.e.len)<1.615),'Fuera del paso en '+t)
        cruces.add(c.e)
      }
    }
    assert.equal(cruces.size,city.survey?3:1)
    follow(sim,puntos.slice(1,k+1))
    sim.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(sim.goal?.key==='Farmacia500' && sim.route?.guidedWalk)
    follow(sim,sim.route.points.slice(1))
    const farmacia=addressEntry(city,'Plaza del Niño Jesús 7',at(sim.player))
    assert.ok(!sim.goal && farmacia.premise.kind==='pharmacy' && distance(at(sim.player),farmacia.access)<.21)
    sim.target(a.start)
    assert.ok(sim.route?.guidedWalk)
    follow(sim,sim.route.points.slice(1))
    assert.ok(!sim.goal && distance(at(sim.player),a.p)<.19 && distance(at(sim.car),coche)<.05)
  })
  check(titulo+'Los portales de las 500 Viviendas se pueden buscar y el banco deja volver al paseo',()=>{
    const sim=new Simulation(city)
    const calles=[['Plaza del Niño Jesús',1,2]]
    if(city.survey)calles.push(['Plaza del Niño Jesús',4,5],['Darrícal',8,10],['Alsodux',1,3],['Santander',5,7])
    for(const [calle,...numeros] of calles)for(const numero of numeros){
      const q=calle+' '+numero,p=addressEntry(city,q,[0,0])
      assert.ok(p?.premise?.kind==='door' && p.premise.number===String(numero),q)
      assert.ok(sim.visit(p,false) && distance(at(sim.player),p.access)<.08)
      assert.ok(!city.collision(...p.access,.37))
      assert.equal(sim.location.area,'500 Viviendas',q)
    }
    const banco=sim.resolve(vista('PlazaNino'))
    assert.ok(banco.seat && sim.visit(vista('PlazaNino'),false))
    advance(sim,2)
    assert.ok(sim.walker.bench?.seat===banco.seat)
    sim.interact()
    advance(sim,2)
    assert.ok(!sim.walker.bench && !city.collision(...at(sim.player),.32))
    sim.target(vista('TaxisDarrical'))
    assert.ok(sim.route?.guidedWalk)
    follow(sim,sim.route.points.slice(1))
    assert.ok(!sim.goal)
  })
  check(titulo+'Los dos taxis de Darrícal esperan al norte y el primero sale hacia la Rambla',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.quality=0
    assert.ok(sim.visit(vista('TaxisDarrical'),false))
    const fila=city.taxiRanks.find(t=>distance(t.p,at(sim.player))<8)
    assert.ok(fila?.post && fila.cars.length===2)
    for(const v of fila.cars){
      const via=city.net.nearest(...at(v),{drive:true,radius:8})
      assert.ok(via.e.road.name==='Calle Darrícal' && v.z<via.z)
    }
    assert.equal(sim.interact(),'taxi')
    assert.ok(sim.taxiRank===fila.cars[0] && sim.bookTaxi(places[5]))
    const fin=sim.passenger.route.points.at(-1),v=sim.passenger.vehicle
    let salio=false
    for(let i=0;i<2400 && sim.passenger;i++){
      sim.update(1/24,{brake:true})
      if(v.odometer>11 && v.odometer<16){
        assert.ok(v.y-city.land.base(v.x,v.z)<.061)
        salio=true
      }
    }
    assert.ok(salio && !sim.passenger && !fila.cars[0].departed && distance(at(sim.player),fin)<15)
  })
}
