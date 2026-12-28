import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { linkedWalk } from '../src/enlaces-pie.js'
import { along, distance } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='La Chanca'
export function checkSocorro(check,city,plan){
  const titulo=plan+' · Desde Pavía al Socorro · '
  const real=city.survey,zona=city.vistasBarrio.get(barrio)
  const vistas=['SalidaPavia','BalconesAncla','ElTintero','PuertaSocorro']
  if(real)vistas.push('PatioSocorro')
  const fin=vistas.at(-1)
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoSocorro',metros:real?154:105,
    cruces:real?['Plaza de Pavía','Calle Ancla','Calle Socorro']:['Calle de la Alfarería','Calle de Alborán',''],
    fin,vistas})

  check(titulo+'De regreso desde el colegio se entra entre las barracas y se llega al quiosco',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'PuertaSocorro'),false))
    const {access}=zona.get('DesayunoPavia')
    const camino=linkedWalk(city,at(s.walker),access,true)
    assert.ok(camino)
    follow(s,camino.points.slice(1))
    assert.ok(distance(at(s.walker),access)<.175)
    assert.ok(s.interact())
    advance(s,2.1)
    assert.ok(s.walker.bench?.seat===zona.get('DesayunoPavia').seat)
  })

  check(titulo+'Los balcones, la casa de las macetas y sus vecinos conservan los dos niveles de detalle',()=>{
    const casas=real?[[-970.8,98.675],[-970.51,98.82],[-964.08,125.715],[-985.235,110.29],[-982.735,131.94],
      [-986.53,95.75],[-987.78,87.5],[-988.915,82.035],[-989.485,75.685],[-990.925,65.335]]:
      [[-943.904,115.291],[-963.162,102.361]]
    const m=new Mesh()
    for(const [x,z] of casas){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.15)
      assert.ok(b?.modelo,[x,z].join())
      const [lejos,cerca]=[false,true].map(detalle=>{
        m.clear()
        drawBuilding(m,b,city,detalle)
        for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[i*7+j]))
        return m.count
      })
      assert.ok(lejos && lejos<cerca && cerca<23000,[x,z,lejos,cerca].join())
    }
  })
  if(!real)return
  check(titulo+'Se guarda la partida en el recodo, se sale al patio y se vuelve por la misma puerta',()=>{
    const s=new Simulation(city),v=zona.get('PatioSocorro')
    const [a,b,c]=city.socorro.ruta
    assert.ok(v.seat && s.visit(districtEntry(barrio,'PuertaSocorro'),false))
    s.target(districtEntry(barrio,'PatioSocorro'))
    assert.ok(s.route?.guidedWalk)
    follow(s,[a,b])
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && distance(at(t.walker),b)<.21)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.walker),v.access)<.17)
    assert.equal(t.nearbyBench?.seat,v.seat)
    for(const [i,[u,w]] of [[a,b],[b,c]].entries()){
      const p=along(u,w,.5)
      assert.ok(!city.collision(...p,.37))
      const y=city.land.base(...p)
      assert.ok(Math.abs(walkLevel(city,...p)-y)<.036)
      const limite=city.belowCeiling(...p,y+5,y)
      assert.ok(limite>y+1.9 && limite<city.socorro.techos[i])
      assert.ok(city.collision(...p,.1,3.911))
    }
    t.target(districtEntry(barrio,'PuertaSocorro'))
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.walker),zona.get('PuertaSocorro').access)<.17)
  })
}
