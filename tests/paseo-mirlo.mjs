import assert from 'node:assert/strict'
import { catalogue, roadBody } from '../src/body-spec.js'
import { carCollision } from '../src/driving.js'
import { linkedWalk } from '../src/enlaces-pie.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, offset } from '../src/math.js'
import { drivingLane } from '../src/network.js'
import { districtEntry } from '../src/rincones.js'
import { Simulation } from '../src/simulation.js'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='San Luis'
export function checkPaseoMirlo(check,city,plan){
  const titulo=plan+' · Paseo de Mirlo · ',real=city.survey
  const vistas=['Almanzora','Ruisenor','MueblesMirlo','Mirlo33','Capotas','Quiosco']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoMirlo',metros:real?277:286,
    fin:'Quiosco',vistas,cruces:real?['Calle Avión','Calle Jilguero','Calle Ruiseñor','Calle Mirlo']:['','Calle Antonio Cano']})

  check(titulo+'El buscador y el GPS llegan a los escaparates sin cortar las fachadas',()=>{
    const r=city.vistasBarrio.get(barrio),esquina=r.get('Mirlo33')
    for(const [key,nombre] of [['Mirlo33','Mirlo 33'],['MueblesMirlo','Ruiseñor 5']]){
      const v=r.get(key),destino=addressEntry(city,nombre,esquina.access)
      assert.ok(destino?.premise && distance(destino.access,v.access)<.01,nombre)
      for(let j=1;j<v.streetWalk.points.length;j++)paso(city,v.streetWalk.points[j-1],v.streetWalk.points[j])
    }
    const punto=r.get('Damas').access,fin=r.get('Almanzora').parkWalk.points.at(-1)
    for(const [a,b] of [[punto,esquina.access],[esquina.access,fin],[fin,punto]]){
      const q=linkedWalk(city,a,b,true)
      assert.ok(q)
      for(let j=1;j<q.points.length;j++)paso(city,q.points[j-1],q.points[j])
    }
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(barrio,'Quiosco'),false))
    assert.equal(sim.nearbyBench?.seat,city.birdWalk.metal.seat)
  })

  if(real)check(titulo+'Ambos sentidos de Ruiseñor dejan libres los tres tramos entre las casas',()=>{
    const tramos=city.net.edges.filter(e=>e.road.name==='Calle Ruiseñor')
    assert.equal(tramos.length,3)
    for(const e of tramos)for(const yaw of [e.yaw,e.yaw+Math.PI]){
      const carril=drivingLane(e.road)
      assert.ok(!e.road.oneway && carril>1)
      for(let garage=0;garage<catalogue.length;garage++){
        const body=roadBody({garage})
        for(let d=0;d<e.len;d+=.52){
          const p=offset(along(e.a,e.b,d/e.len),carril,0,yaw)
          assert.ok(!carCollision(city,...p,yaw,null,body),catalogue[garage].name+' en '+p)
        }
      }
    }
  })
}
