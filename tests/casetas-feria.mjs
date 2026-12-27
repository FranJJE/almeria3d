import assert from 'node:assert/strict'
import { activities } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { carCollision } from '../src/driving.js'
import { distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench, benchActor } from '../src/sentarse.js'
import { sidewalkPose } from '../src/paseantes.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { paso } from './aceras-centro.mjs'
import { advance, follow } from './a-pie.mjs'

export function checkCasetas(check,city,world,plan){
  const titulo=plan+' · Calle de las casetas · '
  check(titulo+'el pasillo atraviesa cada porche hasta la barra y permite volver a la calle',()=>{
    const casetas=world.fair.objects.filter(o=>o.far===685)
    assert.ok(casetas.length>=2)
    for(const {x,y,z,yaw} of casetas){
      const p=(u,v)=>offset([x,z],u,v,yaw)
      assert.ok(city.collision(...p(0,-14.32),.25))
      for(const s of [-1,1])for(let j=0;j<19;j++){
        const salida=p(s*8.944,14.74-.16*j)
        assert.ok(!city.collision(...salida,.353),'Salida lateral en '+salida)
      }
      for(let j=0;j<=155;j++){
        const v=14.75-.15*j,q=p(0,v)
        assert.ok(!city.collision(...q,.372),'Paso libre en '+q)
        if(v<13)assert.ok(Math.abs(walkLevel(city,...q)-y)<.003,'Suelo continuo en '+q)
      }
    }
  })

  check(titulo+'el GPS pasa la portada y llega al lado libre de la mesa de La Pita',()=>{
    const sim=new Simulation(city)
    const caseta=sim.resolve(districtEntry('La Goleta','Caseta'))
    const {seat,streetWalk,access}=caseta
    assert.match(caseta.description,/La Pita/)
    assert.equal(access,seat.cafe.stand)
    const ruta=sim.routeTo(caseta)
    assert.ok(ruta && distance(ruta.points.at(-1),access)<.01)
    const [primero,...resto]=streetWalk.points
    sim.placeWalker(...primero,heading(primero,resto[0]))
    follow(sim,resto)
    assert.equal(sim.nearbyBench?.seat,seat)
    const caminos=city.promenades.filter(t=>distance([t.x,t.z],access)<39)
    assert.ok(caminos.length>=2)
    for(const tramo of caminos)for(let d=0;d<tramo.lap;d+=.143){
      const {x,z,y}=sidewalkPose(tramo,d)
      assert.ok(!city.collision(x,z,.351))
      assert.ok(Math.abs(walkLevel(city,x,z)-y)<.006)
    }
  })

  check(titulo+'ambos comedores tienen una actividad, dos sillas y un acceso a pie desde la portada',()=>{
    const sim=new Simulation(city),lista=activities(sim)
    for(const [key,nombre] of [['Caseta','LaPita'],['CasetaMunicipal','CasetaMunicipal']]){
      const caseta=sim.resolve(districtEntry('La Goleta',key))
      const plan=lista.find(a=>a.activity===nombre)
      assert.ok(plan?.seat && plan.seat===caseta.seat && plan.category==='cafe',nombre)
      assert.ok(sim.visit(plan.start,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
      const pasos=caseta.streetWalk.points
      assert.ok(sim.visit(places[63],false))
      const salida=at(sim.walker)
      const recorrido=[salida,...pasos]
      for(let i=1;i<recorrido.length;i++)paso(city,recorrido[i-1],recorrido[i])
      follow(sim,pasos)
      assert.equal(sim.nearbyBench?.seat,plan.seat)
      assert.ok(sim.interact())
      advance(sim,2.053)
      assert.equal(sim.walker.bench?.seat,plan.seat)
      assert.ok(sim.interact())
      advance(sim,3.54)
      assert.ok(!sim.walker.bench && !city.collision(...at(sim.walker),.352))
      follow(sim,recorrido.slice(0,-1).reverse())
      assert.ok(sim.visit(plan.start,false))
      assert.equal(sim.walker.bench?.seat,plan.seat)
      const sillas=city.cafeSeats.filter(o=>distance([o.x,o.z],plan.access)<2.82)
      assert.equal(sillas.length,2)
      for(const silla of sillas){
        sim.placeWalker(...silla.cafe.stand,silla.yaw)
        assert.equal(sim.nearbyBench?.seat,silla)
        assert.ok(!city.collision(...at(sim.walker),.36))
      }
    }
  })

  check(titulo+'el GPS de cada caseta conserva la mesa al bajar del coche y guardar',()=>{
    for(const clave of ['CasetaMunicipal','LaPita']){
      const sim=new Simulation(city)
      const plan=activities(sim).find(p=>p.activity===clave)
      assert.ok(plan.continueOnFoot && plan.streetWalk)
      assert.ok(sim.visit(places[9],true))
      const viaje=sim.routeTo(plan)
      assert.ok(viaje.drive && !viaje.approach)
      assert.ok(distance(viaje.points.at(-1),plan.carAccess)<.1)
      assert.ok(sim.visit(plan.start,true))
      assert.ok(sim.walkPreview && sim.goal?.corner===plan.start.corner)
      sim.target(plan)
      advance(sim,.31)
      assert.ok(sim.drive && sim.lastMetres && sim.walkPreview?.total<153,clave)
      assert.ok(sim.walkPreview.points.some(p=>distance(p,places[63].p)<.1))
      sim.interact()
      advance(sim,1.56)
      const peatón=new Simulation(city)
      peatón.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!peatón.drive && peatón.goal?.activity===clave)
      const ruta=peatón.route
      assert.ok(ruta.total<156 && !ruta.drive && !ruta.approach,ruta.total)
      assert.ok(distance(ruta.points.at(-1),plan.access)<.01)
      follow(peatón,ruta.points.slice(1))
      advance(peatón,.296)
      assert.ok(!peatón.goal && peatón.nearbyBench?.seat===plan.seat)
      assert.ok(peatón.interact())
      advance(peatón,1.87)
      assert.equal(peatón.walker.bench?.seat,plan.seat)
    }
  })

  check(titulo+'la visita muestra a la persona sentada y la partida se recupera junto a la silla',()=>{
    const sim=new Simulation(city)
    const entrada=districtEntry('La Goleta','Caseta')
    const {seat,access,hour}=sim.resolve(entrada)
    assert.ok(sim.visit(entrada,false))
    assert.equal(sim.hour,hour)
    assert.equal(sim.walker.bench?.seat,seat)
    advance(sim,3.8)
    assert.ok(sim.walker.bench?.cafe)
    assert.ok(!sim.viewpoint(.017).hideActor)
    assert.ok(distance(at(benchActor(sim.walker)),[seat.x,seat.z])<.08)
    const recuperada=new Simulation(city)
    recuperada.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(distance(at(recuperada.walker),access)<.01)
    assert.equal(availableBench(recuperada)?.seat,seat)
    assert.ok(sim.interact())
    advance(sim,2.4)
    assert.ok(!sim.walker.bench)
    const sillas=city.cafeSeats.filter(o=>distance([o.x,o.z],access)<2.82)
    assert.equal(sillas.length,2)
    for(const silla of sillas){
      sim.placeWalker(...silla.cafe.stand,silla.yaw)
      assert.equal(sim.nearbyBench?.seat,silla)
      assert.ok(!city.collision(...at(sim.walker),.36))
    }
  })
}
