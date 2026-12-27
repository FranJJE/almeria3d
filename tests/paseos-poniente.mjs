import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { snapshot, restorable } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { Simulation, at } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const paseos=[
  ['PaseoCerro','La Hoya','JardinesCerro','MiradorCerro',238,29],
  ['PaseoPavia','La Chanca','Barracas','DesayunoPavia',112,101]
]
function libre(city,points){
  for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
}
function copia(city,sim){
  const s=new Simulation(city)
  s.resumeFrom(restorable(snapshot(sim),city.map))
  return s
}

export function checkPaseosPoniente(check,city,plan){
  const real=city.survey
  for(const [key,barrio,inicio,fin,largo,corto] of paseos){
    check(plan+' · '+key+' · ida, reanudación, llegada y vuelta a pie',()=>{
      const sim=new Simulation(city),item=activityEntry(sim,key)
      assert.equal(item?.category,'walk')
      assert.equal(item.start.corner,inicio)
      assert.equal(item.goal.corner,fin)
      assert.ok(beginActivity(sim,item) && sim.route.guidedWalk)
      const {points,total,edges}=sim.route
      assert.ok(Math.abs(total-(real?largo:corto))<.61)
      libre(city,points)
      if(key==='PaseoCerro' && real){
        assert.ok(distance(points[0],points[1])>60 && Math.cos(sim.camera.yaw)>.81)
        assert.ok(edges.filter(e=>e.road.name==='Escaleras del cerro').length>=12)
        assert.ok(sim.groundY(...points.at(-1))-sim.groundY(...points[0])>30)
      }
      follow(sim,points.slice(1,1+Math.floor(points.length/2)))
      const s=copia(city,sim)
      assert.ok(s.route?.guidedWalk && s.route.total<total && s.goal.corner===fin)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),item.goal.access)<.16)
      if(key==='PaseoPavia'){
        assert.equal(s.nearbyBench?.seat,item.goal.seat)
        s.interact()
        advance(s,2.14)
        assert.ok(s.walker.bench?.seat.cafe.churro)
        s.interact()
        advance(s,2.14)
      }
      s.target(districtEntry(barrio,inicio))
      assert.ok(s.route.guidedWalk && Math.abs(s.route.total-total)<.32)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),item.p)<.16)
    })
  }
  check(plan+' · San Cristóbal y Pavía · la foto en coche enlaza a pie con el mismo destino',()=>{
    for(const [nombre,vistas] of [['La Hoya',['JardinesCerro','SanCristobal','MiradorCerro']],
      ['La Chanca',real?['Remo','Barracas','DesayunoPavia']:['Barracas','DesayunoPavia']]]){
      for(const key of vistas){
        const sim=new Simulation(city),vista=districtEntry(nombre,key)
        assert.ok(sim.visit(vista,true) && sim.drive)
        advance(sim,.35)
        assert.ok(sim.walkPreview?.total<116,key)
        libre(city,sim.walkPreview.points)
        sim.interact()
        advance(sim,1.66)
        const s=copia(city,sim)
        assert.ok(!s.drive && s.goal?.corner===key && s.route.total<116,key)
        libre(city,s.route.points)
        follow(s,s.route.points.slice(1))
        assert.ok(!s.goal && distance(at(s.player),sim.resolve(vista).access)<.16,key)
      }
    }
  })
}
