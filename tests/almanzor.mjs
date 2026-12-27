import assert from 'node:assert/strict'
import { bodySpec } from '../src/body-spec.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { sobreZocalo } from '../src/fincas.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { drivingLane } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const origen=[-435,-7]
const esquinas=[['La Hoya','Hercules',9],['Casco histórico','Almanzor',8]]

function comprobarMalla(m,limite){
  assert.ok(m.count>96 && m.count/3<limite,m.count/3+' triángulos')
  for(let i=0;i<m.n;i++){
    const j=i*STRIDE/4
    const [x,y,z]=m.floats.subarray(j,j+3)
    assert.ok(x> -558 && x< -354 && y>9 && y<80 && z> -111 && z<48)
  }
}

function giros(city,n){
  const vecinas=n.edges.filter(e=>!e.road.foot)
  let total=0
  for(const a of vecinas)for(const b of vecinas){
    if(a===b || (a.to!==n && a.road.oneway) || (b.from!==n && b.road.oneway))continue
    const borde=e=>along(n.p,e.from===n?e.b:e.a,Math.min(.997,6.31/e.len))
    const u=borde(a),v=borde(b)
    const p=offset(u,drivingLane(a.road),0,heading(u,n.p)),q=offset(v,drivingLane(b.road),0,heading(n.p,v))
    for(const modelo of [0,7]){
      const carroceria=bodySpec(modelo)
      for(let i=0;i<=40;i++){
        const t=i/40,l=along(p,n.p,t),r=along(n.p,q,t),[x,z]=along(l,r,t)
        assert.ok(!carCollision(city,x,z,heading(l,r),null,carroceria),a.road.name+' → '+b.road.name)
      }
      total++
    }
  }
  return total
}

export function checkAlmanzor(check,city,world){
  const titulo='Almanzor · '
  check(titulo+'El solar cerrado entre Hércules y Viña deja libres las dos aceras y el camino de subida',()=>{
    for(const [x,z] of [[-437.8,-42.7],[-438.5,-21.4],[-416.9,-85.3],[-430,-55.4],[-419.2,-82.2],
      [-424.3,-68],[-437.1,-53.2],[-430.2,-50.6]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(!b)
      assert.ok(city.collision(x,z,.35))
    }
    const aristas=city.net.names.get('Calle Hércules').edges.filter(e=>e.road.antesala)
    assert.equal(aristas.length,3)
    for(const [i,e] of aristas.entries())for(const d of [-2.149,2.025]){
      const p=v=>offset(e.a,d,-v,e.yaw)
      paso(city,p(i===2?6.12:1.972),p(e.len-2.116),true)
    }
    for(const nombre of ['Calle Viña','Calle Patio Rey Moro']){
      for(const {a,b} of city.net.names.get(nombre).edges)paso(city,a,b)
    }
    const piezas=world.landmarks.filter(t=>t.x===-425 && t.z===-60 || t.x===-492 && t.z===-55 ||
      t.x===-434 && t.z===-15 || t.x===-477 && t.z===-31)
    assert.equal(piezas.length,6)
    for(const t of piezas)comprobarMalla(t.mesh||t.plan.build(),14000)
  })

  check(titulo+'Quince portales de la Reina, Almanzor, Acosta y Hércules conservan cámara y acceso propio',()=>{
    const edificios=new Set()
    for(const [calle,numeros] of [['Reina',[2]],['Almanzor',[5,6]],['Hércules',[4,6,8,10]],['Acosta',[11,13,15,16,18,19,20,22]]]){
      for(const n of numeros){
        const nombre=calle+' '+n,entrada=addressEntry(city,nombre,origen)
        const {premise:t,access}=entrada
        assert.equal(t.number,String(n))
        assert.ok(t.street.includes(calle) && city.frontage[t.id]===t && t.modelo,nombre)
        assert.ok(!city.collision(...access,.388) && !city.net.surface(...access,.334,true),nombre)
        assert.ok(distance(access,t.wall)<9.6,nombre)
        const b=city.buildingAt(...t.wall,.085)
        assert.ok(b.frentesCentro && !b.passages,nombre)
        edificios.add(b)
        for(const proporcion of [9/19,16/9]){
          const sim=new Simulation(city)
          assert.ok(sim.visit(entrada,false))
          const {eye:[x,,z],hideActor}=sim.viewpoint(.6,proporcion)
          assert.ok(!hideActor && !city.buildingAt(x,z,.67),nombre)
        }
      }
    }
    assert.equal(edificios.size,14)
    for(const casa of edificios)for(const b of [casa,...sobreZocalo(city,casa)])for(const detalle of [true,false]){
      const m=new Mesh()
      drawBuilding(m,b,city,detalle)
      comprobarMalla(m,detalle?5700:1200)
    }
  })

  check(titulo+'La L1 desde la Reina 17 conserva la parada 409 y los vehículos pueden doblar en cada cruce',()=>{
    const salida=city.transit.find(s=>s.ref===408)
    assert.ok(salida.departures.some(d=>d.line===1 && d.next.ref===409))
    const cruces=new Set()
    for(const nombre of ['Calle Almanzor','Calle Hércules','Calle José María de Acosta','Calle de la Reina']){
      for(const e of city.net.names.get(nombre).edges)for(const n of [e.from,e.to]){
        const [x,z]=n.p
        if(x> -468 && x< -391 && z> -59 && z<37)cruces.add(n)
      }
    }
    let total=0
    for(const n of cruces)total+=giros(city,n)
    assert.ok(total>=32)
  })

  check(titulo+'Tras aparcar en Almanzor el GPS recorre los últimos metros hasta las dos vistas',()=>{
    for(const [zona,k,d] of esquinas){
      const sim=new Simulation(city),v=city.vistasBarrio.get(zona).get(k)
      assert.ok(sim.visit(districtEntry(zona,k),true) && sim.drive,k)
      advance(sim,.32)
      assert.ok(Math.abs(sim.walkPreview.total-d)<1,k)
      assert.ok(!carCollision(city,sim.car.x,sim.car.z,sim.car.yaw),k)
      sim.interact()
      advance(sim,1.56)
      const copia=new Simulation(city)
      copia.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!copia.drive && copia.goal?.corner===k,k)
      const ruta=copia.route.points
      for(let j=1;j<ruta.length;j++)paso(city,ruta[j-1],ruta[j])
      follow(copia,ruta.slice(1))
      advance(copia,.32)
      assert.ok(!copia.goal && distance(at(copia.player),v.access)<.165,k)
      assert.ok(!city.net.surface(...v.access,.334,true))
    }
  })
}
