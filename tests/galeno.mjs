import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const sitio=key=>districtEntry('Casco histórico',key)

export function checkGaleno(check,city,plan){
  const titulo=plan+' · Plaza Galeno · '
  check(titulo+'El coche se queda en la Almedina y el GPS continúa a pie',()=>{
    const s=new Simulation(city)
    for(const q of ['Galeno','Plaza Galeno','Plaza de Galeno'])assert.equal(addressEntry(city,q,[0,0])?.corner,'Galeno',q)
    assert.equal(addressEntry(city,'Demostenes',[0,0])?.corner,'Demostenes')
    for(const key of ['Demostenes','Galeno']){
      const lugar=sitio(key),v=s.resolve(lugar)
      assert.ok(!city.net.surface(...v.access,.334,true),key)
      if(city.survey && key==='Demostenes'){
        // El eje de la vista llega a la bocacalle, sin atravesar la
        // reja de la casa azul ni el poste de la esquina de enfrente.
        paso(city,v.access,v.face)
      }
      assert.ok(s.visit(places[47],true))
      s.target(lugar)
      assert.ok(s.route?.drive && distance(s.route.points.at(-1),v.carAccess)<.22)
      assert.ok(s.visit(lugar,true))
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
      s.interact()
      advance(s,2.1)
      assert.ok(!s.drive && s.route?.guidedWalk)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.walker),v.access)<.174)
    }
  })
  check(titulo+'Rodear el parterre, recuperar la partida y regresar a la Almedina',()=>{
    const s=new Simulation(city),actividad=activityEntry(s,'PaseoGaleno')
    assert.ok(actividad && beginActivity(s,actividad))
    assert.ok(s.route?.guidedWalk)
    const {points}=s.route
    assert.ok(city.collision(city.survey?-596.75:-599.95,119.085,.325))
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
    follow(s,points.slice(1,-2))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.equal(t.goal?.corner,'Galeno')
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.walker),points.at(-1))<.173)
    t.target(actividad.start)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.walker),points[0])<.173)
  })
  check(titulo+'Siete números, seis fachadas y paso hasta cada portal',()=>{
    const casas=city.buildings.filter(b=>b.galeno || b.demostenes)
    assert.equal(casas.filter(b=>b.galeno).length,6)
    assert.equal(casas.filter(b=>b.demostenes).length,city.survey?3:0)
    const antes=city.frontage.length
    for(const casa of casas)for(const cerca of [false,true]){
      const m=new Mesh()
      drawBuilding(m,casa,city,cerca)
      assert.ok(m.count>150 && m.count/3<(cerca?6500:1250),casa.cx+' · '+m.count/3+' triángulos')
      for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*STRIDE/4+1]))
    }
    assert.equal(city.frontage.length,antes)
    const entradas=Array.from({length:7},(_,i)=>['Plaza Galeno',i+1])
    if(city.survey)entradas.push(['Calle de la Almedina',38],['Calle Demóstenes',5],['Calle Demóstenes',6])
    for(const [calle,k] of entradas){
      const nombre=calle+' '+k,t=addressEntry(city,nombre,[0,0])
      assert.equal(t?.premise?.number,String(k),nombre)
      assert.equal(t.premise.street,calle)
      assert.equal(t.premise,city.frontage[t.premise.id])
      const {points}=t.streetWalk
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
      assert.ok(distance(points.at(-1),t.access)<.081)
    }
  })
}
