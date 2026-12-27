import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { bodySpec } from '../src/body-spec.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { drivingLane, laneCount } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'

const vista=k=>districtEntry('Ciudad Jardín',k)

export function checkCiudadJardin(check,city,plan){
  const titulo=plan+' · Ciudad Jardín · '
  check(titulo+'Las viviendas bajas conservan sus solares y admiten ambos niveles de detalle',()=>{
    const solares=city.survey?[[860.03,849.99],[882.26,853.96],[831.25,899.38],
      [861.51,909.33],[870.87,912.7],[901.14,923.01],[917.61,923.18],[961.12,937.53],
      [975.55,941.77],[1014.44,923.83],[1032.44,927.54]]:
      [[836.3,851.85],[837.04,893.44],[854.99,891.1],[872.79,887.89],[911.3,894.53]]
    const m=new Mesh()
    for(const [x,z] of solares){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.03)
      assert.ok(b?.modelo && b.levels===2 && b.height<8)
      if(city.survey)assert.ok([...b.facades.values()].flat().some(t=>t.kind==='door'))
      for(const detalle of [false,true]){
        m.clear()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>0 && m.count/3<(detalle?7100:735))
        for(let i=0;i<m.n;i++){
          const k=i*7
          assert.ok(Number.isFinite(m.floats[k]+m.floats[k+1]+m.floats[k+2]))
        }
      }
    }
  })

  check(titulo+'Los accesos de barrio se alcanzan a pie y tienen continuación al llegar en coche',()=>{
    const sim=new Simulation(city)
    for(const clave of city.survey?['CasasJardin','CentroSalud','Madrid','Quiosco','Cafe','Plaza','Pergola','Portico']:['CasasJardin']){
      const lugar=vista(clave),ficha=sim.resolve(lugar)
      assert.equal(ficha.key,clave)
      assert.ok(sim.visit(lugar,false) && distance(at(sim.player),ficha.access)<.02)
      assert.ok(ficha.continueOnFoot && ficha.streetWalk?.points.length>1)
      assert.ok(sim.visit(lugar,true) && sim.drive)
      const {x,z,yaw}=sim.car
      assert.ok(city.net.surface(x,z,.39,true) && !carCollision(city,x,z,yaw),clave)
      assert.ok(distance(sim.walkPreview.points.at(-1),ficha.access)<.09)
    }
    if(!city.survey)return
    for(const nombre of ['quiosco plaza de españa','farmacia ciudad jardín','ambulatorio de ciudad jardín',
      'Lérida 4','Lérida 8','Lérida 10','Plaza de Colón 16','Colombia 5']){
      const local=addressEntry(city,nombre,sim.resolve(vista('Plaza')).access)
      assert.ok(local?.premise && !city.collision(...local.access,.34),nombre)
      assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.02,nombre)
    }
  })
  if(!city.survey)return

  check(titulo+'El tráfico conserva la vuelta a la plaza y los dos sentidos entre Aragón y Colombia',()=>{
    for(const [nombre,ancho,n] of [['Plaza de España',3.719,1],['Plaza de España',4.73,1],
      ['Calle Lérida',4.18,1],['Calle Lérida',5.318,2]]){
      const tramos=city.net.names.get(nombre).edges.filter(e=>e.road.width===ancho)
      assert.ok(tramos.length,nombre)
      for(const e of tramos){
        assert.equal(e.road.oneway,n===1)
        assert.equal(laneCount(e.road),n)
        for(const giro of n===1?[0]:[0,Math.PI]){
          const yaw=e.yaw+giro,u=drivingLane(e.road,false),pasos=Math.ceil(e.len/.268)
          for(let i=0;i<=pasos;i++){
            const pos=offset(along(e.a,e.b,i/pasos),u,0,yaw)
            for(const tipo of [undefined,bodySpec(7)])assert.ok(!carCollision(city,...pos,yaw,null,tipo),nombre+' en '+pos)
          }
        }
      }
    }
  })

  check(titulo+'El paseo del quiosco a Madrid se puede invertir y reanudar después de la plaza de Murcia',()=>{
    const sim=new Simulation(city),plan=activityEntry(sim,'PaseoCiudadJardin')
    assert.equal(plan.start.corner,'Quiosco')
    assert.equal(plan.goal.corner,'Madrid')
    assert.ok(beginActivity(sim,plan))
    assert.ok(sim.route?.guidedWalk && sim.route.total>640 && sim.route.total<668)
    const giro=sim.route.edges.findIndex(e=>e.road.name==='Paso de Briviesca')
    assert.ok(giro>0)
    follow(sim,sim.route.points.slice(0,giro+2))
    const recuperada=new Simulation(city)
    recuperada.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(distance(at(recuperada.player),at(sim.player))<.035)
    recuperada.target(vista('Madrid'))
    assert.ok(recuperada.route?.guidedWalk && recuperada.route.total<256)
    follow(recuperada,recuperada.route.points)
    assert.ok(distance(at(recuperada.player),plan.goal.access)<.19)
    for(const clave of ['Quiosco','CentroSalud','CasasJardin','Cafe','Portico']){
      recuperada.target(vista(clave))
      assert.ok(recuperada.route?.guidedWalk,clave)
      follow(recuperada,recuperada.route.points)
      assert.ok(distance(at(recuperada.player),recuperada.resolve(vista(clave)).access)<.19)
    }
  })

  check(titulo+'El itinerario y sus enlaces sólo pisan la calzada en los cruces reservados',()=>{
    const paseo=new Simulation(city).resolve(vista('Quiosco')).parkWalk
    const red=city.footpaths.find(r=>r.onCrossing===paseo.onCrossing)
    assert.ok(red && red.net.edges.length>100 && red.gates.length>=5)
    for(const {a,b} of red.net.edges){
      const n=Math.ceil(distance(a,b)/.147)
      let y=walkLevel(city,...a)
      for(let i=0;i<=n;i++){
        const [x,z]=along(a,b,i/n),h=walkLevel(city,x,z)
        assert.ok(!city.collision(x,z,.405) && Math.abs(y-h)<.22,[x,z,h-y].join(' '))
        assert.ok(!city.net.surface(x,z,.33,true) || paseo.onCrossing(x,z),[x,z].join(' '))
        y=h
      }
    }
  })
}
