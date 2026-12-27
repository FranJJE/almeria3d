import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { cajas, entrada, productos, tienda } from '../src/alcampo-plan.js'
import { galleryEntry, otherViews } from '../src/arrivals.js'
import { places } from '../src/almeria.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { mallOrigin } from '../src/mall-plan.js'
import { snapshot } from '../src/partida.js'
import { at, Simulation } from '../src/simulation.js'

const vista=nombre=>galleryEntry(new URLSearchParams({lugar:23,vista:nombre}))

// Probar el recorrido con todos los visitantes presentes. Los tramos son
// rectos y se detienen contra el mismo obstáculo que al mover al jugador.
function andar(s,u,v){
  const r=s.room,[x,z]=r.point(u,v),dx=x-s.player.x,dz=z-s.player.z
  const pasos=Math.ceil(Math.hypot(dx,dz)/.08)
  for(let i=0;i<pasos;i++)r.advance(s.player,dx/pasos,dz/pasos,true)
  assert.ok(distance(at(s.player),[x,z])<.01,'Paso cerrado hacia '+[u,v])
  assert.equal(r.deck,0)
}

function marcas(r,estado,nivel=0){
  const puntos=[]
  const g=new Proxy({arc(x,z){puntos.push([x,z])}},{get:(g,k)=>g[k]??(()=>{})})
  r.drawPlan(g,nivel,estado)
  return puntos
}

export function checkAlcampo(check,city,plan){
  const titulo=plan+' · Alcampo · '
  check(titulo+'La torre tiene su propia vista desde la avenida y deja libre el acceso al aparcamiento',()=>{
    const sim=new Simulation(city)
    const torre=city.survey?offset(mallOrigin,85.147,155.926,mallOrigin[2]):[1561.16,-1419.52]
    assert.ok(city.collision(...torre,.33))
    const opcion=otherViews(places[23],city).find(o=>o.place.variant==='Alcampo')
    assert.ok(opcion && sim.visit(opcion.place,false))
    const p=at(sim.player)
    assert.ok(!sim.room && !city.net.surface(...p,.33,true))
    assert.ok(distance(p,torre)>35 && distance(p,torre)<54)
    const hacia=offset(p,0,-distance(p,torre),sim.camera.yaw)
    assert.ok(distance(hacia,torre)<15)
    if(!city.survey){
      for(let x=1544;x<=1573;x+=.5)assert.ok(!city.collision(x,-1410,2.1))
      for(let z=-1434;z<=-1405;z+=.5)assert.ok(!city.collision(1573,z,2.1))
    }
  })

  check(titulo+'El mapa y Qué hacer abren la tienda 109 de la planta baja',()=>{
    const sim=new Simulation(city),r=city.rooms.get(23)
    const opciones=otherViews(places[23],city)
    assert.equal(r.doors.length,city.survey?3:2)
    for(const [nombre,accion] of [['Hipermercado','Ver lista de la compra'],['Frescos','Coger tomates · 1,50 €'],['Cajas','Ver lista de la compra']]){
      const lugar=vista(nombre)
      assert.equal(lugar.insideAt,nombre)
      assert.ok(opciones.some(o=>o.place.insideAt===nombre))
      const item=activityEntry(sim,nombre)
      assert.ok(beginActivity(sim,item))
      assert.equal(sim.room?.id,23)
      assert.equal(sim.roomAction,accion)
      const punto=at(sim.player)
      assert.ok(!r.blocked(...punto))
      assert.ok(sim.visit(lugar,false))
      assert.ok(distance(at(sim.player),punto)<.001)
      assert.equal(sim.roomAction,accion)
      assert.equal(r.action(sim.roomState,...r.local(...punto),5.34),undefined)
      assert.deepEqual(marcas(r,sim.roomState,5.34),[])
      assert.equal(galleryEntry(new URLSearchParams({lugar:23,vista:nombre,coche:''})),places[23])
    }
    assert.equal(vista('Alcampo').variant,'Alcampo')
    for(const texto of ['Alcampo','Hipermercado Alcampo','Alcampo Almería']){
      const destino=addressEntry(city,texto,at(sim.player))
      assert.equal(destino.insideAt,'Hipermercado')
      assert.ok(sim.visit(destino,false))
      assert.equal(sim.room, r)
      assert.equal(sim.roomAction,'Ver lista de la compra')
    }
  })

  check(titulo+'De la cinta a los frescos, cobro con tique y regreso a la galería',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(vista('Interior'),false))
    const r=s.room,estado=s.roomState,calle=snapshot(s).walker,coche=at(s.car)
    andar(s,-6.45,r.entry[1])
    andar(s,-6.45,r.arrivals.Hipermercado[1])
    andar(s,...r.arrivals.Hipermercado)
    assert.equal(s.roomAction,'Ver lista de la compra')
    s.interact()
    assert.equal(marcas(r,estado).length,3)
    const avanzar=(x,z)=>andar(s,...tienda(x,z))
    avanzar(entrada,-10)
    assert.equal(s.roomAction,'Ver lista de la compra')
    s.interact()
    assert.equal(s.room,r)
    for(const [i,p] of productos.entries()){
      avanzar(entrada,p.nombre==='pan'?p.z+1.79:p.z)
      const accion=s.roomAction
      assert.ok(accion.startsWith('Coger '+p.nombre))
      const antes=s.viewpoint().roomState
      s.interact()
      assert.equal(antes.cesta.length,i)
      assert.ok(s.roomAction.startsWith('Devolver '+p.nombre))
      if(i===0){
        const copia=new Simulation(city)
        copia.resumeFrom(s)
        assert.equal(copia.roomAction,s.roomAction)
        copia.interact()
        assert.equal(copia.roomAction,accion)
        assert.ok(s.roomAction.startsWith('Devolver '+p.nombre))
      }
      s.interact()
      assert.equal(s.roomAction,accion)
      s.interact()
    }
    assert.deepEqual(marcas(r,estado),cajas.map(p=>tienda(p.x,p.z)))
    for(const caja of cajas){
      const pt=tienda(caja.x,-6.78)
      assert.ok(!r.blocked(...r.point(...pt)))
      assert.equal(r.action(estado,...pt,0),'Pagar 6,30 € · Caja '+caja.numero)
    }
    avanzar(entrada,-6.78)
    avanzar(cajas[0].x,-6.78)
    assert.equal(s.roomAction,'Pagar 6,30 € · Caja 1')
    s.interact()
    assert.deepEqual(marcas(r,estado),[tienda(cajas[0].x,cajas[0].z)])
    const piezas=(r.mobiles||r.handle).filter(p=>p.motion)
    assert.equal(piezas.length,4)
    const dibujar=t=>piezas.map(o=>o.motion(t,s.viewpoint().roomState))
    const inicio=dibujar(1)
    assert.deepEqual(dibujar(2),inicio)
    for(let i=0;i<36;i++)s.update(1/30)
    const mitad=dibujar(3)
    assert.notDeepEqual(mitad[0],inicio[0])
    assert.ok(mitad.every(m=>m.every(Number.isFinite)))
    const otro=r.start()
    for(let i=0;i<144;i++)r.advanceMotion(otro,1/120)
    assert.ok(!otro.caja && !otro.cesta.length && !otro.tiempo)
    assert.ok(piezas.every(o=>!o.motion(3,otro)))
    for(let i=0;i<144;i++)s.update(1/120)
    assert.ok(dibujar(4)[3][13]>mitad[3][13]+.3)
    assert.equal(s.roomAction,'Recoger tique')
    avanzar(cajas[1].x,-6.78)
    assert.notEqual(s.roomAction,'Recoger tique')
    avanzar(cajas[0].x,-6.78)
    s.interact()
    assert.equal(s.roomAction,'Ver lista de la compra')
    assert.ok(!estado.cesta.length && !estado.caja)
    assert.ok(dibujar(5).every(m=>!m))
    avanzar(-1.74,-6.78)
    avanzar(-1.74,2.68)
    assert.equal(s.roomAction,undefined)
    assert.deepEqual(snapshot(s).walker,calle)
    s.interact()
    assert.ok(!s.room && !s.roomState && !city.collision(...at(s.player),.32))
    assert.deepEqual(at(s.car),coche)
  })
}
