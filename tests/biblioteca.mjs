import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { nearestBike } from '../src/bicicleta.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { Simulation, at } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vista=k=>districtEntry('Oliveros',k)
function copia(s){
  const sim=new Simulation(s.city)
  sim.resumeFrom(restorable(snapshot(s),s.city.map))
  return sim
}
function libre(city,points,acera=false){
  for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],acera)
}

export function checkBiblioteca(check,city,plan){
  const titulo=plan+' · Biblioteca · ',real=city.survey
  const inicio=real?'HermanosMachado':'Machado23',fin='EntradaVillaespesa'
  check(titulo+'El paseo de Oliveros admite guardar a mitad de camino y volver desde el vestíbulo',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'PaseoVillaespesa')
    assert.equal(item?.category,'walk')
    assert.equal(item.start.corner,inicio)
    assert.equal(item.goal.corner,fin)
    assert.ok(beginActivity(sim,item) && sim.route.guidedWalk)
    const {points,total}=sim.route
    assert.ok(total>(real?70:38) && total<(real?82:49),total)
    libre(city,points,real)
    follow(sim,points.slice(1,Math.floor(points.length/2)))
    const s=copia(sim)
    assert.ok(s.route?.guidedWalk && s.route.total<total && s.goal.corner===fin)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),item.goal.access)<.16)
    s.target(vista(inicio))
    assert.ok(s.route.guidedWalk && Math.abs(s.route.total-total)<.39)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),item.p)<.16)
  })

  check(titulo+'La rampa y los tres peldaños se unen en el rellano de la puerta de cristal',()=>{
    const sim=new Simulation(city)
    const puerta=sim.resolve(vista(fin))
    const tramos=city.footpaths.flatMap(p=>p.net.edges.filter(e=>e.road.name==='Rampa de la biblioteca'))
    const camino=[tramos[0].a,...tramos.map(e=>e.b)]
    const puntos=puerta.parkWalk.points
    assert.ok(distance(camino[0],puntos.at(-4))<.016)
    assert.ok(distance(camino.at(-1),puntos.at(-2))<.016)
    camino.push(puerta.access)
    libre(city,camino,true)
    assert.ok(sim.visit(puerta,false))
    follow(sim,camino.toReversed())
    const h=sim.walker.y
    follow(sim,camino)
    assert.ok(sim.walker.y-h>.32)
    assert.ok(distance(at(sim.player),puerta.access)<.16)
  })

  check(titulo+'Del coche a la acera, la esquina, el banco de lectura y la cancela',()=>{
    for(const k of new Set([inicio,'Machado23','Villaespesa','CurvaVillaespesa','BancoVillaespesa',fin])){
      const sim=new Simulation(city),destino=vista(k)
      assert.ok(sim.visit(destino,true) && sim.drive,k)
      advance(sim,.35)
      assert.ok(sim.walkPreview?.total<44,k)
      libre(city,sim.walkPreview.points)
      sim.interact()
      advance(sim,1.66)
      const s=copia(sim)
      assert.ok(!s.drive && s.goal?.corner===k && s.route.total<44,k)
      libre(city,s.route.points)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),sim.resolve(destino).access)<.16,k)
    }
    const s=new Simulation(city),banco=vista('BancoVillaespesa')
    assert.ok(s.visit(banco,false))
    advance(s,1.788)
    assert.equal(s.walker.bench.seat,s.resolve(banco).seat)
    assert.ok(s.interact())
    advance(s,1.91)
    assert.ok(!s.walker.bench && !city.collision(...at(s.player),.359))
  })

  if(real)check(titulo+'La acera conserva las siete horquillas en su fila y el acceso de préstamo',()=>{
    const fila=city.bikeStands.find(s=>distance(s.points[0],[330.6,462.71])<.03)
    assert.equal(fila?.points.length,7)
    for(const p of fila.points)assert.ok(Math.abs(city.stepAt(...p)-city.land.base(...p)-.131)<.001)
    const sim=new Simulation(city),bici=nearestBike(city,fila.points[3])
    assert.equal(bici.street,'Calle Hermanos Machado')
    assert.ok(sim.visit(vista('Machado23'),false))
    const ruta=sim.routeTo(bici)
    assert.ok(ruta.total<16)
    libre(city,ruta.points,true)
    follow(sim,ruta.points.slice(1))
    assert.ok(sim.bikePickup)
  })
}
