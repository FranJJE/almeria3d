import assert from 'node:assert/strict'
import { galleryEntry } from '../src/arrivals.js'
import { estacionLangle } from '../src/barcelona-plan.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

const vista=key=>galleryEntry(new URLSearchParams({lugar:27,vista:key}))

function libre(city,points){
  let y=walkLevel(city,...points[0])
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.135)
    for(let j=1;j<=n;j++){
      const p=along(a,b,j/n),nivel=walkLevel(city,...p)
      assert.ok(!city.collision(...p,.338),'Obstáculo en '+p)
      assert.ok(Math.abs(nivel-y)<.22,'Desnivel en '+p)
      y=nivel
    }
  }
}

function recorrer(sim,lugar){
  const ruta=sim.routeTo(lugar)
  assert.ok(ruta?.guidedWalk,lugar.description||lugar.name)
  assert.ok(distance(ruta.points.at(-1),lugar.access)<.076,'Falta la acera de '+lugar.name)
  libre(sim.city,ruta.points)
  return ruta.points
}

export function checkBarcelona(check,city,world,plan){
  const titulo=plan+' · Plaza de Barcelona · '
  const vistas=['','Langle','Mercadona','Bicicleta']
  if(city.survey)vistas.push('Galerias')
  const [x,z,a]=estacionLangle(city.survey)
  const p=(u,v)=>offset([x,z],u,v,a)
  check(titulo+'El reloj y el chaflán respetan la entrada retranqueada y las barandillas',()=>{
    const agujas=world.hands.filter(o=>distance([o.x,o.z],p(0,-1.565))<.03)
    assert.equal(agujas.length,2)
    assert.notEqual(agujas[0].minute,agujas[1].minute)
    libre(city,[p(-8.98,.41),p(0,.41),p(9.11,.41)])
    libre(city,[p(0,1.96),p(0,-3.48)])
    for(const signo of [-1,1]){
      assert.ok(city.collision(...p(signo*4.939,-2.938),.21))
      assert.ok(city.collision(...p(signo*3.436,1.838),.21))
    }
    assert.ok(city.collision(...city.entrances.get(27).p,.3))
  })

  check(titulo+'Las llegadas quedan en la acera y el GPS continúa por los pasos hasta la marquesina',()=>{
    const sim=new Simulation(city)
    for(const key of vistas){
      assert.ok(sim.visit(vista(key),false))
      const q=at(sim.player)
      assert.ok(distance(sim.resolve(vista(key)).access,q)<.049)
      assert.ok(!city.net.surface(...q,.356,true),'Llegada en calzada '+key)
      assert.ok(!city.collision(...q,.365))
      for(const otra of vistas)if(key!==otra)recorrer(sim,sim.resolve(vista(otra)))
    }
    sim.visit(vista('Langle'),false)
    sim.target(vista('Mercadona'))
    const saved=restorable(snapshot(sim),city.map)
    assert.equal(saved.goal.variant,'Mercadona')
    const vuelta=new Simulation(city)
    vuelta.resumeFrom(saved)
    const entrada=vuelta.resolve(vista('Mercadona'))
    assert.ok(distance(vuelta.goal.access,entrada.access)<.05)
    follow(vuelta,recorrer(vuelta,entrada))
    assert.ok(distance(at(vuelta.player),entrada.access)<.157)
  })

  check(titulo+'El coche llega junto al paso y el préstamo se recupera con su soporte',()=>{
    const sim=new Simulation(city)
    for(const key of vistas){
      const enlace=galleryEntry(new URLSearchParams({lugar:27,vista:key,coche:''}))
      assert.ok(sim.visit(enlace,true))
      assert.ok(sim.drive)
      assert.ok(!city.net.surface(...at(sim.car),.05,true)?.e.road.roundabout)
      const destino=sim.resolve(vista(key))
      assert.ok(sim.walkPreview?.guidedWalk && sim.walkPreview.total<84)
      assert.ok(distance(sim.walkPreview.points.at(-1),destino.access)<.076)
      sim.interact()
      advance(sim,1.65)
      assert.ok(!sim.drive)
      const copia=new Simulation(city)
      copia.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(copia.route?.guidedWalk)
      assert.equal(copia.goal.variant||'',key)
      assert.ok(distance(copia.route.points.at(-1),destino.access)<.076)
      recorrer(copia,destino)
    }
    sim.visit(vista('Bicicleta'),false)
    const rack=sim.resolve(vista('Bicicleta'))
    assert.equal(rack.street,'Antigua estación')
    assert.equal(rack.count,3)
    sim.interact()
    advance(sim,1.763)
    assert.equal(sim.bike?.home,rack.bikeId)
    const copia=new Simulation(city)
    copia.resumeFrom(restorable(snapshot(sim),city.map))
    assert.equal(copia.bike?.home,rack.bikeId)
  })

  if(!city.survey)return
  check(titulo+'El buscador y las puertas de las galerías comparten acera sin cerrar el paso de Montserrat',()=>{
    const sim=new Simulation(city)
    sim.visit(vista(''),false)
    for(const nombre of ['Junta de Andalucía 5','Carretera de Ronda 48','ASISA Dental','Modas Ilusión','Seguros Meridiano','Orenes','Viajes El Corte Inglés']){
      const lugar=addressEntry(city,nombre,at(sim.player))
      assert.ok(lugar?.premise,nombre)
      const {wall,dx,dz}=lugar.premise
      assert.ok(distance(wall,[687,388])<52)
      assert.ok(!city.net.surface(...lugar.access,.332,true),nombre)
      recorrer(sim,lugar)
      libre(city,[lugar.access,offset(wall,0,.487,Math.atan2(dz,dx))])
    }
    const edificio=city.buildings.find(o=>Math.hypot(o.cx-723.52,o.cz-404.84)<.1)
    assert.ok(edificio.modelo && edificio.passages?.length)
    for(const {a,b} of edificio.passages)libre(city,[a,b])
  })
}
