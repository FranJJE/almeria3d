import test from 'node:test'
import assert from 'node:assert/strict'
import { times } from '../tools/tiempos.js'

test('Los percentiles de fluidez conservan el orden del recorrido y separan la peor muestra',()=>{
  const rows=Array.from({length:100},(_,i)=>100-i)
  assert.deepEqual(times(rows),{muestras:100,media:50.5,p50:50,p95:95,p99:99,máximo:100,'>33,3':67,'>50':50})
  assert.equal(rows[0],100)
  assert.equal(rows.at(-1),1)
})

test('Los límites de 30 y 20 fps se aplican antes del redondeo',()=>{
  const row=times([1000/30,1000/30+.001,50,50.001])
  assert.equal(row['>33,3'],3)
  assert.equal(row['>50'],1)
  assert.equal(row.máximo,50)
  assert.throws(()=>times([]),/Faltan muestras/)
})
