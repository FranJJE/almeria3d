import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { rambla } from '../src/ejes-centro.js'
import { distance } from '../src/math.js'
import { snapshot, restorable } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const centro=['Obelisco','ParterreBelen','CascadaBelen','AgujaBelen','SantosZarate']
const altamira=['FuenteTriangular','BancoBelen','PlazaRambla']
const vista=k=>districtEntry(centro.includes(k)?'Centro':'Altamira',k)
function copia(s){
  const sim=new Simulation(s.city)
  sim.resumeFrom(restorable(snapshot(s),s.city.map))
  return sim
}
function libre(city,points){
  for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
}

export function checkBelen(check,city,plan){
  if(!city.survey)return
  const etiqueta=plan+' · Rambla de Belén · '
  check(etiqueta+'El paseo entre el Obelisco y la plaza se puede retomar tras cruzar Paco Aquino',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'PaseoBelen')
    assert.equal(item?.category,'walk')
    assert.equal(item.start.corner,'Obelisco')
    assert.equal(item.goal.corner,'PlazaRambla')
    assert.ok(beginActivity(sim,item) && sim.route.guidedWalk)
    const {points,total}=sim.route
    assert.ok(total>203 && total<205)
    libre(city,points)
    // En sentidos opuestos se cruzan dos calzadas por pasos desalineados.
    for(const cruce of [[-9.908,-159.692],[-3.815,-166.186]]){
      const p=rambla(...cruce)
      assert.ok(points.some(q=>distance(q,p)<.01))
      assert.ok(city.map.crossings.some(q=>distance(q,p)<.04))
    }
    const mitad=points.findIndex(q=>distance(q,sim.resolve(vista('FuenteTriangular')).access)<.028)
    assert.ok(mitad>0)
    follow(sim,points.slice(1,mitad+1))
    const s=copia(sim)
    assert.ok(s.route?.guidedWalk && s.route.total<62 && s.goal.corner===item.goal.corner)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),item.goal.access)<.16)
    s.target(vista('Obelisco'))
    assert.ok(s.route.guidedWalk && Math.abs(s.route.total-total)<.39)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),item.p)<.16)
  })
  check(etiqueta+'Los parterres dejan libres las dos rampas y el carril bici',()=>{
    for(const x of [-8.654,8.654])paso(city,rambla(x,-70.714),rambla(x,-149.221),true)
    const carril=rambla(12.063,-112)
    const bici=city.net.nearest(...carril,{walk:true,radius:.4,filter:e=>e.road.hw==='cycleway'})
    assert.ok(bici)
    paso(city,bici.e.a,bici.e.b,true)
    for(const q of [[501.88,-133.14],[508.24,-152.84]]){
      const n=city.net.nodes.find(n=>distance(n.p,q)<.035 && n.bikeY!=null)
      assert.ok(n?.bikeY>.102,'El adoquín cubre el carril en '+q)
    }
    for(const x of [-5.965,5.965])assert.ok(city.collision(...rambla(x,-98.968),.33))
    const s=new Simulation(city)
    assert.ok(s.visit(vista('BancoBelen'),false))
    advance(s,1.653)
    assert.equal(s.walker.bench.seat,s.resolve(vista('BancoBelen')).seat)
    assert.ok(s.interact())
    advance(s,1.73)
    assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.336))
  })
  check(etiqueta+'La llegada en coche conserva el destino a pie al recuperar la partida',()=>{
    for(const k of [...centro,...altamira]){
      const sim=new Simulation(city)
      assert.ok(sim.visit(vista(k),true) && sim.drive,k)
      advance(sim,.35)
      assert.ok(sim.walkPreview?.total<46,k)
      libre(city,sim.walkPreview.points)
      sim.interact()
      advance(sim,1.66)
      const s=copia(sim)
      assert.ok(!s.drive && s.goal?.corner===k && s.route.total<46,k)
      libre(city,s.route.points)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),sim.resolve(vista(k)).access)<.16,k)
    }
  })
}
