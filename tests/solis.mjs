import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { sobreZocalo } from '../src/fincas.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { paso } from './aceras-centro.mjs'

export function checkSolis(check,city){
  const titulo='Solís · ',origen=[-214.14,281.817]

  check(titulo+'El recorrido a pie llega a las dos esquinas de Real y conserva el hueco de la Casa de los Leones',()=>{
    const visita=city.vistasBarrio.get('Casco histórico').get('CasaLeones')
    const entrada=addressEntry(city,'Solís 9',origen)
    assert.equal(entrada.premise,addressEntry(city,'Casa de los Leones',origen).premise)
    assert.equal(entrada.premise.title,'Casa de los Leones')
    assert.ok(distance(entrada.access,visita.access)<.01)
    assert.ok(distance(entrada.premise.wall,[-207.544,284.96])<.08)
    const calle=city.net.names.get('Calle Solís').edges
    assert.ok(calle.length===6 && calle.every(e=>e.road.foot))
    for(const e of calle)paso(city,e.a,e.b,e!==calle[0])
    const [luque,pasoFinal]=city.net.names.get('Calle Manuel Luque').edges
    assert.equal(luque.to,pasoFinal.from)
    assert.equal(pasoFinal.to,calle[3].to)
    assert.ok(pasoFinal.road.foot)
    assert.ok(luque.road.enlosado && !luque.road.oneway)
    paso(city,entrada.access,[-207.541,284.247],true)
  })

  check(titulo+'Los portales de Bendicho, Solís, Manuel Luque y Real se alcanzan fuera de la calzada',()=>{
    const vistas=new Set()
    for(const [nombre,plantas] of [['Bendicho 3',10],['Bendicho 9',3],['Solís 4',2],['Solís 5',2],
      ['Solís 9',1],['Solís 11',2],['Manuel Luque 1',6],['Real 66',5],['Real Arquitectos',5],['Real 70',2]]){
      const {premise:t,access}=addressEntry(city,nombre,origen)
      assert.ok(t && t.modelo && city.frontage[t.id]===t,nombre)
      assert.ok(distance(t.wall,access)<6,nombre)
      assert.ok(!city.collision(...access,.379) && !city.net.surface(...access,.334,true),nombre)
      const b=city.buildingAt(...t.wall,.077)
      assert.equal(b.levels,plantas,nombre)
      if(vistas.has(b))continue
      vistas.add(b)
      for(const finca of [b,...sobreZocalo(city,b)]){
        assert.ok(finca.frentesCentro.some(f=>typeof f==='function'))
        for(const detalle of [true,false]){
          const m=new Mesh()
          drawBuilding(m,finca,city,detalle)
          assert.ok(m.count>287 && m.count/3<(detalle?7600:2300),nombre)
          for(let j=0;j<m.n;j++)assert.ok(Number.isFinite(m.floats[j*7+1]),nombre)
        }
      }
    }
    assert.equal(vistas.size,9)
  })
}
