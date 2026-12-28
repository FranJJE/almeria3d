import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const sitio=k=>districtEntry('Centro',k)

export function checkSantaRita(check,city,plan){
  const titulo=plan+' · Santa Rita · '
  check(titulo+'El quiosco y la confitería mantienen la misma puerta en el mapa y al recuperar la partida',()=>{
    const s=new Simulation(city)
    const pan=city.frontage.find(t=>t.title==='Panadería Santa Rita')
    assert.ok(pan && pan.number==='1')
    if(city.survey){
      assert.ok(s.visit(sitio('QuioscoRita'),false))
      const t=new Simulation(city)
      t.resumeFrom(restorable({...snapshot(s),gps:{name:pan.title,p:[341.5,-241.9]}},city.map))
      assert.equal(t.goal?.premise,pan)
      assert.ok(t.route?.guidedWalk && distance(t.route.points.at(-1),pan.arrival.access)<.01)
    }
    for(const texto of ['Confitería Santa Rita','Plaza Santa Rita 1'])
      assert.equal(addressEntry(city,texto,[0,0])?.premise,pan,texto)
    const antes=city.frontage.length
    for(const [key,nombre] of [['ConfiteriaRita','Panadería Santa Rita'],['QuioscoRita','Quiosco Santa Rita']]){
      const destino=s.resolve(sitio(key))
      const q=addressEntry(city,nombre,[0,0])
      assert.ok(q && distance(q.access,destino.access)<.01,nombre)
      const t=city.frontage.filter(t=>t.title===nombre)
      assert.equal(t.length,1)
      const b=city.buildingAt(...t[0].wall,.04)
      assert.ok(b?.modelo && t[0].arrival)
      for(const cerca of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,cerca)
        assert.ok(m.count>300 && m.count/3<(cerca?8000:1200))
        for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])
          assert.ok(Number.isFinite(m.floats[i*STRIDE/4+j]))
      }
    }
    assert.equal(city.frontage.length,antes)
  })

  check(titulo+'Del puesto de prensa al banco por el paso de Santos Zárate y regreso tras guardar',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoSantaRita')
    assert.ok(a && beginActivity(s,a) && s.route?.guidedWalk)
    const {points,total}=s.route
    assert.ok(total>50 && total<60)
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
    assert.deepEqual([...calles],city.survey?['Calle Santos Zárate']:[])
    follow(s,points.slice(1,7))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.equal(t.goal?.corner,'BancoRita')
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),points.at(-1))<.17)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),points[0])<.17)
  })

  check(titulo+'Desde el coche hasta la plaza, el escaparate, la prensa, el banco y la terraza',()=>{
    for(const key of ['SantaRita','ConfiteriaRita','QuioscoRita','BancoRita','CafeRita']){
      const s=new Simulation(city),lugar=sitio(key),v=s.resolve(lugar)
      assert.ok(v.access && !city.net.surface(...v.access,.34,true),key)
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
      if(key==='CafeRita')assert.ok(v.seat.cafe && activityEntry(s,key))
      s.interact()
      advance(s,4)
      assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.328),key)
    }
  })
}
