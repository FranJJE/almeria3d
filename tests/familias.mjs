import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { galleryEntry, otherViews } from '../src/arrivals.js'
import { carCollision } from '../src/driving.js'
import { footAccess } from '../src/enlaces-pie.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { paso } from './aceras-centro.mjs'
import { advance, follow } from './a-pie.mjs'

const foto=vista=>galleryEntry(new URLSearchParams({lugar:12,vista}))
const barrio=k=>districtEntry('Cortijo Grande',k)

function transitable(city,{points},acera=true){
  for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],acera)
}

export function checkFamilias(check,city,plan){
  const titulo=plan+' · Parque de las Familias · '
  check(titulo+'Las puertas, los cuatro juegos y la fuente se alcanzan por sus paseos',()=>{
    const sim=new Simulation(city),opciones=otherViews(places[12],city)
    const puntos=[]
    for(const k of ['Colina','Cine','Faro','Reciclaje','Agua']){
      assert.ok(opciones.some(t=>t.place.variant===k),k)
      const lugar=foto(k),vista=sim.resolve(lugar)
      assert.equal(vista.variant,k)
      assert.ok(!puntos.some(q=>distance(q,vista.access)<6))
      puntos.push(vista.access)
      assert.ok(sim.visit(lugar,false) && distance(at(sim.player),vista.access)<.01)
      const ruta=footAccess(city,vista)
      assert.ok(ruta && distance(ruta.points.at(-1),vista.access)<.02,k)
      transitable(city,ruta)
    }
    assert.equal(sim.hour,21.6)
    assert.deepEqual(sim.resolve(barrio('Cine')).access,puntos[1])
    assert.deepEqual(sim.resolve(barrio('Calle')).access,sim.resolve(places[12]).access)
    const roca=sim.resolve(barrio('RocaFamilias'))
    const salida=offset(roca.face,0,city.survey?-6.34:6.34,city.survey?-.148:.142)
    transitable(city,{points:[roca.access,roca.face,salida]})
    assert.ok(sim.visit(roca,false))
    follow(sim,[roca.face,salida])
    assert.ok(distance(at(sim.player),salida)<.16)
  })

  check(titulo+'Al bajar del coche todas las vistas se alcanzan por la puerta sur incluso al reanudar',()=>{
    const sim=new Simulation(city)
    const juegos=['Colina','Cine','Faro','Reciclaje','Agua'].map(foto)
    const visitas=['Puerta','Alcazaba','Columpio','Roca','Salida'].map(k=>barrio(k+'Familias'))
    const puerta=sim.resolve(visitas[0]).access
    for(const lugar of [places[12],...juegos,...visitas]){
      const {access,variant,corner}=sim.resolve(lugar)
      const enlace=variant?galleryEntry(new URLSearchParams({lugar:12,vista:variant,coche:''})):lugar
      assert.ok(sim.visit(enlace,true) && sim.drive)
      assert.ok(sim.walkPreview?.guidedWalk && sim.walkPreview.total<315,variant||corner)
      assert.ok(sim.walkPreview.points.some(p=>distance(p,puerta)<.1))
      transitable(city,sim.walkPreview,false)
      sim.interact()
      advance(sim,1.66)
      const copia=new Simulation(city)
      copia.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!copia.drive && copia.route?.guidedWalk)
      assert.equal(copia.goal?.variant,variant)
      assert.equal(copia.goal?.corner,corner)
      follow(copia,copia.route.points.slice(1))
      advance(copia,.32)
      assert.ok(!copia.goal && distance(at(copia.player),access)<.16,variant||corner)
    }
  })

  if(city.survey)check(titulo+'Las vistas de la glorieta y Muñoz Zamora tienen acceso por fuera del parque',()=>{
    for(const k of ['GlorietaFamilias','MunozZamora']){
      const sim=new Simulation(city),lugar=foto(k)
      const {access}=sim.resolve(lugar)
      assert.ok(!city.net.surface(...access,.34,true))
      const enlace=galleryEntry(new URLSearchParams({lugar:12,vista:k,coche:''}))
      assert.ok(sim.visit(enlace,true) && sim.walkPreview?.total<17)
      sim.interact()
      advance(sim,1.66)
      const copia=new Simulation(city)
      copia.resumeFrom(restorable(snapshot(sim),city.map))
      assert.equal(copia.goal?.variant,k)
      assert.ok(copia.route.total<22)
      follow(copia,copia.route.points.slice(1))
      assert.ok(!copia.goal && distance(at(copia.player),access)<.16)
    }
  })

  check(titulo+'Columpios de la película, con las cadenas de Bizet independientes',()=>{
    const sim=new Simulation(city),plan=activityEntry(sim,'ColumpioFamilias')
    assert.ok(plan?.seat?.swingHeight)
    assert.notEqual(sim.resolve(barrio('Columpio')).seat,plan.seat)
    assert.ok(beginActivity(sim,plan))
    advance(sim,2.638)
    assert.equal(sim.walker.bench?.seat,plan.seat)
    assert.ok(sim.viewpoint(1/30).swing)
    assert.ok(sim.interact())
    advance(sim,4.8)
    assert.ok(!sim.walker.bench && !city.collision(...at(sim.player),.332))
  })

  for(const [id,destino,minimo] of [['PaseoFamilias','AlcazabaFamilias',325],['FamiliasMar','PlayaFamilias',705]]){
    check(titulo+'Del parque a '+(destino==='PlayaFamilias'?'El Palmeral':'lo alto de la trepa')+' tras guardar a mitad del GPS',()=>{
      const sim=new Simulation(city),item=activityEntry(sim,id)
      assert.equal(item.goal?.corner,destino)
      const {points}=item.parkWalk
      transitable(city,item.parkWalk,id==='PaseoFamilias')
      assert.ok(beginActivity(sim,item))
      assert.ok(sim.route?.guidedWalk && sim.route.total>minimo)
      const fin=points.at(-1),corte=Math.ceil(points.length*.62)
      const antes=sim.player.y
      follow(sim,points.slice(1,corte))
      const copia=new Simulation(city)
      copia.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(copia.route?.guidedWalk && distance(at(copia.player),at(sim.player))<.035)
      assert.equal(copia.goal?.corner,destino)
      follow(copia,points.slice(corte))
      assert.ok(!copia.goal && distance(at(copia.player),fin)<.16)
      if(id==='PaseoFamilias')assert.ok(copia.player.y>antes+5)
      else assert.ok(city.litoral.walk.points.includes(fin))
      assert.ok(copia.visit(item.goal,true))
      assert.ok(copia.drive && !carCollision(city,...at(copia.car),copia.car.yaw))
    })
  }

  if(city.survey)check(titulo+'La Marquesina conserva la puerta de Argentinita y las sillas dan al parque',()=>{
    const sim=new Simulation(city)
    const bar=addressEntry(city,'La Marquesina',[1789,1031])
    assert.equal(bar.premise.street,'Calle Argentinita')
    assert.ok(sim.visit(bar,false))
    const terraza=sim.resolve(barrio('MarquesinaFamilias'))
    assert.ok(terraza.seat?.cafe)
    transitable(city,terraza.streetWalk)
    const sillas=city.cafeSeats.filter(v=>distance(at(v),[1776,1040])<16)
    assert.equal(sillas.length,10)
    for(const seat of sillas){
      const p=seat.cafe.stand
      assert.ok(!city.collision(...p,.338))
      sim.placeWalker(...p,heading(p,at(seat)))
      sim.resetCamera()
      assert.ok(sim.interact())
      assert.equal(sim.walker.bench?.seat,seat)
      sim.visit(bar,false)
    }
  })
}
