import test from 'node:test'
import assert from 'node:assert/strict'
import { Agenda,claveAgenda,diaAlmeria,misionDelDia,rotuloDia } from '../src/agenda.js'
import { distintivos,misiones } from '../src/misiones.js'

const inicio=diaAlmeria(Date.UTC(2026,11,28,12))
const memoria=()=>({
  getItem(clave){assert.equal(clave,claveAgenda);return this.valor??null},
  setItem(clave,valor){assert.equal(clave,claveAgenda);this.valor=valor}
})

test('Hoy en Almería cambia a medianoche peninsular incluso al adelantar y atrasar el reloj',()=>{
  const dia=fecha=>diaAlmeria(Date.parse(fecha+'Z'))
  for(const [antes,despues] of [
    ['2026-03-28T22:59:59.999','2026-03-29T21:59:59.999'],
    ['2026-10-24T21:59:59.999','2026-10-25T22:59:59.999']
  ]){
    const primero=dia(antes)
    assert.equal(diaAlmeria(Date.parse(antes+'Z')+1),primero+1)
    assert.equal(dia(despues),primero+1)
    assert.equal(diaAlmeria(Date.parse(despues+'Z')+1),primero+2)
  }
  assert.equal(dia('2026-10-25T00:30'),dia('2026-10-25T01:30'))
  assert.match(rotuloDia(dia('2026-12-31T23:00')),/1 de enero/)
})

test('Cada ciclo ofrece las 30 postales sin repeticiones, también antes del estreno',()=>{
  const ids=new Set(misiones.map(m=>m.id))
  assert.equal(misiones.length,30)
  assert.equal(ids.size,30)
  assert.equal(new Set(misiones.map(m=>m.imagen)).size,30)
  for(const desde of [inicio-107,inicio,inicio+201]){
    const ciclo=misiones.map((_,i)=>misionDelDia(desde+i).id)
    assert.deepEqual(new Set(ciclo),ids)
    assert.equal(misionDelDia(desde+30).id,ciclo[0])
  }
  for(const m of misiones){
    assert.ok(m.dato && m.titulo && m.postal && m.historia && m.min<=7)
    for(const pasos of [m.pasos,m.local?.pasos].filter(Boolean)){
      assert.ok(pasos.length>=2 && pasos.length<=3 && pasos[0].plan)
      for(const p of pasos)if(p.tipo==='elegir' && p.respuesta!=null)assert.ok(p.opciones[p.respuesta] && p.pista)
    }
  }
})

test('Al retomar se conservan el paso y la salida, una segunda pestaña no rebobina ni duplica el día',()=>{
  const store=memoria(),a=new Agenda(inicio,store),b=new Agenda(inicio,store)
  a.guardar({activa:true,paso:1,salida:true})
  b.guardar({paso:0})
  assert.equal(b.hoy.paso,1)
  assert.ok(b.hoy.activa && b.hoy.salida)
  b.guardar({activa:false})
  const c=new Agenda(inicio,store)
  assert.ok(!c.hoy.activa && c.hoy.salida)
  c.guardar({activa:true})
  c.guardar({},true)
  a.guardar({activa:true})
  b.guardar({},true)
  assert.ok(a.completa && !a.hoy.activa)
  assert.equal(b.dias.size,1)
  const d=new Agenda(inicio+1,store)
  assert.ok(!d.completa && !d.hoy.activa && !d.hoy.salida)
  assert.equal(d.hoy.paso,0)
  assert.ok(d.postales.has(misionDelDia(inicio).id))
})

test('Los días sueltos suman para los distintivos y repetir un encargo no duplica la postal',()=>{
  const store=memoria()
  for(let i=0;i<50;i++){
    const a=new Agenda(inicio+7*i,store)
    a.guardar({},true)
    assert.equal(a.dias.size,i+1)
    assert.equal(a.postales.size,Math.min(i+1,30))
  }
  assert.deepEqual(distintivos.map(([meta])=>meta),[7,15,30,50])
})

test('Las entradas dañadas se ignoran y es posible jugar con el almacenamiento bloqueado',()=>{
  const store=memoria(),id=misionDelDia(inicio).id
  for(const valor of ['','{','null','[]',JSON.stringify({dias:[null,[],[1e18,id],[inicio,'?']],
    hoy:{dia:inicio,id,paso:77,activa:true}})]){
    store.valor=valor
    const a=new Agenda(inicio,store)
    assert.ok(!a.hoy.activa && !a.completa)
    assert.equal(a.postales.size,0)
  }
  const falla=()=>{throw Error('Bloqueado')}
  const a=new Agenda(inicio,{getItem:falla,setItem:falla})
  a.guardar({activa:true})
  assert.ok(a.sinGuardar && a.hoy.activa)
  a.guardar({},true)
  assert.ok(a.completa)
  a.cambiar(inicio+1)
  assert.ok(a.postales.has(id) && !a.completa)
})
