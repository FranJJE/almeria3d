import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { carCollision } from '../src/driving.js'
import { along, distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

// Comprobar la geometría y después recorrerla con el jugador. Así se
// detectan tanto los cortes del camino como los atajos al recuperar el GPS.
export function paseoCapital(check,city,titulo,{barrio,ruta,metros,cruces,fin,vistas}){
  check(titulo+'El paseo cruza por las marcas y admite ida y vuelta tras guardar',()=>{
    const s=new Simulation(city),a=activityEntry(s,ruta)
    assert.ok(a && beginActivity(s,a) && s.route?.guidedWalk)
    const {points,total}=s.route
    assert.ok(Math.abs(total-metros)<1,total+' m')
    const calles=new Set()
    for(let i=1;i<points.length;i++){
      const u=points[i-1],v=points[i]
      paso(city,u,v)
      const n=Math.ceil(distance(u,v)/.12)
      for(let j=0;j<=n;j++){
        const p=along(u,v,j/n)
        const r=city.net.surface(...p,.334,true)
        if(!r)continue
        assert.ok(r.e.crossings?.some(d=>Math.abs(d-r.e.len*r.t)<1.55),'Fuera del paso en '+p)
        calles.add(r.e.road.name)
      }
    }
    assert.deepEqual([...calles],cruces)
    follow(s,points.slice(1,Math.ceil(points.length/2)))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.equal(t.goal?.corner,fin)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),points.at(-1))<.17)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),points[0])<.17)
  })

  check(titulo+'Desde el coche hasta cada visita y de vuelta a pie tras levantarse',()=>{
    for(const key of vistas){
      const s=new Simulation(city),lugar=districtEntry(barrio,key),v=s.resolve(lugar)
      assert.ok(v?.access && !city.net.surface(...v.access,.34,true),key)
      assert.ok(s.visit(lugar,true) && s.drive,key)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw),key)
      advance(s,.4)
      s.interact()
      advance(s,1.8)
      assert.ok(!s.drive && s.route?.guidedWalk,key)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),v.access)<.17,key)
      if(!v.seat)continue
      s.interact()
      advance(s,2.1)
      assert.ok(s.walker.bench?.seat===v.seat,key)
      if(v.activityInfo?.group==='cafe'){
        assert.ok(activityEntry(s,key),key)
        if(v.activityInfo.icon!=='bench')assert.ok(v.seat.cafe,key)
      }
      s.interact()
      advance(s,4)
      assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.328),key)
    }
  })
}
