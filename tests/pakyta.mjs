import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { bodySpec } from '../src/body-spec.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { along, distance, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { drivingLane } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const vista=k=>districtEntry('Oliveros',k)

export function checkPakyta(check,city,plan,paso){
  const titulo=plan+' · Doña Pakyta · '
  check(titulo+'El paseo baja por la rampa y vuelve a la puerta tras recuperar la partida',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoPakyta')
    assert.ok(a && beginActivity(s,a))
    assert.equal(a.start.corner,'PorchePakyta')
    assert.equal(s.goal.corner,'Subdelegacion')
    const {points,total}=s.route
    assert.ok(s.route.guidedWalk && Math.abs(total-(city.survey?111:127))<1)
    const entrada=s.resolve(vista('Pakyta')).access
    const i=points.findIndex(q=>distance(q,entrada)<.03)
    assert.ok(i>2)
    for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
    follow(s,points.slice(1,i+2))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && t.route.total<total-20)
    follow(t,t.route.points.slice(1))
    advance(t,.3)
    assert.ok(!t.goal && distance(at(t.player),points.at(-1))<.32)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk && Math.abs(t.route.total-total)<.5)
    follow(t,t.route.points.slice(1))
    advance(t,.3)
    assert.ok(!t.goal && distance(at(t.player),points[0])<.32)
  })
  check(titulo+'Desde el coche se puede llegar al jardín, al porche y a la Subdelegación',()=>{
    const s=new Simulation(city)
    const sitios=['Pakyta','PorchePakyta','Subdelegacion']
    if(city.survey)sitios.push('Arapiles15')
    for(const k of sitios){
      const v=vista(k),meta=s.resolve(v).access
      assert.ok(s.visit(v,false) && distance(at(s.player),meta)<.05,k)
      assert.ok(s.visit(v,true) && s.drive,k)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw),k)
      advance(s,.34)
      assert.ok(s.walkPreview && distance(s.walkPreview.points.at(-1),meta)<.05,k)
      s.interact()
      advance(s,1.66)
      assert.ok(!s.drive && s.route?.guidedWalk && s.route.total<61,k)
      follow(s,s.route.points.slice(1))
      advance(s,.3)
      assert.ok(!s.goal && distance(at(s.player),meta)<.32,k)
    }
  })
  if(!city.survey)return
  check(titulo+'Desde el mirador se cruza por las marcas de Arapiles para volver al museo',()=>{
    const esquina=city.blocks.cell(26.38,470.27).find(b=>Math.hypot(b.cx-26.38,b.cz-470.27)<.04)
    assert.ok(esquina?.modelo && !esquina.comercio)
    const sim=new Simulation(city),desde=sim.resolve(vista('Arapiles15'))
    const museo=sim.resolve(vista('PorchePakyta'))
    const ruta=sim.routeTo(museo,desde.access)
    assert.ok(ruta.guidedWalk && ruta.edges.some(e=>e.road.name==='Paso de Arapiles'))
    const cruce=museo.parkWalk.onCrossing
    const red=city.footpaths.find(r=>r.onCrossing===cruce)
    for(const {a,b} of red.net.edges){
      paso(city,a,b)
      assert.ok(red.canJoin(a,b) && red.canJoin(b,a))
    }
    const vias=new Set()
    for(const e of city.net.edges){
      if(!['Calle Arapiles','Calle Gerona'].includes(e.road.name))continue
      const marca=e.crossings?.some(d=>cruce(...offset(e.a,0,-d,e.yaw)))
      if(!marca)continue
      vias.add(e.road.name)
      const n=Math.ceil(e.len/.226)
      for(let j=0;j<=n;j++)for(const s of e.road.oneway?[1]:[-1,1]){
        const q=offset(along(e.a,e.b,j/n),drivingLane(e.road)*s,0,e.yaw)
        for(const tipo of [undefined,bodySpec(7)])
          assert.ok(!carCollision(city,...q,e.yaw+(s<0?Math.PI:0),null,tipo),e.road.name)
      }
    }
    assert.equal(vias.size,2)
  })
  check(titulo+'El zócalo de Gobierno, los balcones del 6 y el 8 y la esquina conservan sus huecos a distancia',()=>{
    for(const [x,z] of [[25.745,497.01],[41.621,485.308],[32.033,482.297],[21.784,475.742]]){
      const b=city.buildingAt(x,z)
      assert.ok(b?.modelo,[x,z].join(','))
      const cantidades=[false,true].map(detalle=>{
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        let vidrios=0,rejas=0
        for(let i=0;i<m.n;i++){
          const k=i*7,mat=m.bytes[i*STRIDE+15]
          assert.ok(Number.isFinite(m.floats[k]+m.floats[k+1]+m.floats[k+2]))
          if(mat===M.window)vidrios++
          if(mat===M.rail)rejas++
        }
        assert.ok(vidrios>=12 && rejas>=4)
        return m.count
      })
      assert.ok(cantidades[0]<cantidades[1])
    }
  })
}
