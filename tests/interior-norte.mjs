import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { stopChoices } from '../src/choices.js'
import { accionDamas } from '../src/damas.js'
import { dibujarDamas } from '../src/mesa-damas.js'
import { restorable, snapshot } from '../src/partida.js'
import { district } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench, rise, sitDown } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const visitas=[['San Luis','SanIndalecio'],['San Luis','Almanzora'],['San Luis','Damas'],['La Loma','Lectura'],['La Loma','Villablanca'],
  ['Regiones Devastadas','CasasRegiones'],['Regiones Devastadas','CentroIsidro']]
const incluidas=['Gonzaga','CasasAvion','PorticosAvion','BalaustradaAvion'].map(k=>['San Luis',k])

export function checkInteriorNorte(check,city,world,plan){
  check(plan+' · Damas en San Luis · Se llega del coche al tablero y se retoma la ruta guardada junto al toldo',()=>{
    const sim=new Simulation(city),meta=districtEntry('San Luis','Damas')
    assert.ok(sim.visit(meta,true) && sim.drive)
    assert.ok(sim.walkPreview?.total<(city.survey?31:16))
    advance(sim,.4)
    sim.interact()
    advance(sim,1.81)
    assert.ok(sim.route?.guidedWalk)
    const puntos=sim.route.points
    for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i])
    follow(sim,puntos.slice(1,-2))
    const copia=new Simulation(city)
    copia.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(!copia.drive && copia.route)
    follow(copia,copia.route.points.slice(1))
    assert.ok(!copia.goal && copia.nearbyDamas && !stopChoices(copia).length)
    assert.ok(copia.interact() && copia.damas)
    copia.resumeFrom(restorable(snapshot(copia),city.map))
    assert.ok(!copia.damas && copia.nearbyDamas)
    follow(copia,puntos.slice(1,-1).reverse())
  })

  check(plan+' · Damas en San Luis · Se puede dejar la partida en la mesa y dibujar dos vistas sin mover las fichas',()=>{
    const sim=new Simulation(city),a=activityEntry(sim,'Damas')
    assert.ok(a && beginActivity(sim,a) && sim.damas)
    const s=sim.damas,cam=sim.viewpoint(0)
    assert.ok(cam.hideActor && cam.damas===s && !stopChoices(sim).length)
    const coche=at(sim.car),peaton=at(sim.walker)
    accionDamas(sim,'damasElegir')
    accionDamas(sim,'damasElegir')
    advance(sim,.12)
    const foto=()=>{
      const lista=[]
      dibujarDamas(world,lista,sim.viewpoint(0))
      assert.equal(lista.length,24)
      return lista.map(p=>Array.from(p.model))
    }
    const antes=foto()
    assert.deepEqual(foto(),antes)
    assert.ok(sim.interact() && !sim.damas && sim.nearbyDamas)
    advance(sim,.81)
    const plaza=foto()
    assert.ok(plaza.every(p=>Math.abs(p[13]-city.mesaDamas.y)<.003))
    assert.ok(sim.interact() && sim.damas===s)
    assert.deepEqual(foto(),antes)
    advance(sim,1.76)
    assert.ok(s.ultimo && s.turno===1 && !s.vuelo)
    assert.ok(sim.interact())
    assert.ok(distance(at(sim.car),coche)<.017 && distance(at(sim.walker),peaton)<.04)
    assert.ok(sim.visit(districtEntry('San Luis','Almanzora'),false) && !sim.nearbyDamas)
  })
  if(city.survey)check(plan+' · San Luis · De los soportales a las damas, se guarda en el paso de peatones y se vuelve por la plaza',()=>{
    const sim=new Simulation(city),a=activityEntry(sim,'PaseoSanLuis')
    assert.ok(a && beginActivity(sim,a) && sim.route?.guidedWalk)
    assert.equal(a.start.corner,'PorticosAvion')
    assert.equal(sim.goal?.corner,'Damas')
    assert.equal(Math.round(sim.route.total),69)
    const camino=sim.route.points
    const k=camino.findIndex(p=>city.net.surface(...p,.33,true))
    assert.ok(k>1)
    const cruce=city.net.nearest(...camino[k],{drive:true,radius:.1})
    assert.ok(cruce?.e.crossings?.some(d=>Math.abs(d-cruce.t*cruce.e.len)<.1))
    for(let i=1;i<camino.length;i++)paso(city,camino[i-1],camino[i],i!==k && i!==k+1)
    follow(sim,camino.slice(1,k+1))
    const copia=new Simulation(city)
    copia.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(copia.route?.guidedWalk && copia.route.total>47 && copia.route.total<50)
    follow(copia,copia.route.points.slice(1))
    assert.ok(!copia.goal && copia.nearbyDamas && copia.interact() && copia.damas)
    assert.ok(copia.interact() && !copia.damas)
    copia.target(a.start)
    assert.ok(copia.route?.guidedWalk && copia.route.total>68)
    follow(copia,copia.route.points.slice(1))
    assert.ok(!copia.goal && distance(at(copia.player),camino[0])<.18)
    assert.ok(copia.visit(districtEntry('San Luis','CasasAvion'),false))
    copia.target(a.goal)
    assert.ok(copia.route?.guidedWalk && copia.route.total<48)
    const tramo=copia.route.points
    for(let i=1;i<tramo.length;i++)paso(city,tramo[i-1],tramo[i],true)
    follow(copia,tramo.slice(1))
    assert.ok(!copia.goal && copia.nearbyDamas)
  })

  if(city.survey)check(plan+' · San Luis · Los seis portales y los dos lados de Avión tienen paso desde el coche',()=>{
    const sim=new Simulation(city),plaza=[1352,-1137]
    const llegar=(destino,p)=>{
      assert.ok(!city.collision(...p,.39) && !city.net.surface(...p,.33,true))
      assert.ok(sim.visit(destino,true) && sim.drive)
      assert.ok(!carCollision(city,...at(sim.car),sim.car.yaw))
      advance(sim,.43)
      sim.interact()
      advance(sim,1.76)
      assert.ok(sim.route?.guidedWalk && sim.route.total<23)
      const puntos=sim.route.points
      for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i])
      follow(sim,puntos.slice(1))
      assert.ok(!sim.goal && distance(at(sim.player),p)<.18)
    }
    for(const q of ['Avión 40A','Avión 40B','Avión 40C','Plaza Cuevas del Almanzora 4','Halcón 8','Avión 41']){
      const d=addressEntry(city,q,plaza)
      assert.equal(d?.premise?.number,q.split(' ').at(-1),q)
      assert.equal(d.premise.kind,'door')
      assert.ok(d.premise.arrival?.streetWalk)
      llegar(d,d.access)
      assert.ok(sim.visit(d,false) && distance(at(sim.player),d.access)<.06)
    }
    for(const k of ['CasasAvion','PorticosAvion','BalaustradaAvion']){
      const d=districtEntry('San Luis',k)
      llegar(d,sim.resolve(d).access)
    }
  })
  check(plan+' · Los rincones de San Luis, La Loma y Regiones conservan su acera y barrio en coche',()=>{
    const sim=new Simulation(city)
    for(const [barrio,key] of city.survey?visitas.concat(incluidas):visitas){
      const punto=city.vistasBarrio.get(barrio)?.get(key)
      assert.ok(punto,key)
      const visita=districtEntry(barrio,key)
      assert.ok(sim.visit(visita,false),key)
      assert.ok(distance(at(sim.player),punto.access)<.012,key)
      assert.ok(!city.collision(...punto.access,.351),key)
      assert.ok(!city.net.surface(...punto.access,.313,true),key)
      assert.ok(sim.visit(visita,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      assert.equal(district(x,z),barrio,key)
    }
  })
  if(!city.survey)check(plan+' · El GPS cruza el pasaje hasta los juegos de Villablanca',()=>{
    const sim=new Simulation(city)
    const parque=sim.resolve(districtEntry('La Loma','Villablanca'))
    assert.ok(parque.streetWalk)
    assert.ok(sim.visit(parque,false))
    follow(sim,parque.streetWalk.points.slice(0,-1).reverse())
    const ruta=sim.routeTo(parque)
    assert.ok(ruta && distance(ruta.points.at(-1),parque.access)<.01)
    follow(sim,ruta.points)
  })
  check(plan+' · Se puede sentar y levantar en los dos lados de la mesa y en la pendiente de Alhadra',()=>{
    const sim=new Simulation(city)
    const puntos=city.survey?[[1944.62,-908.05],[1951.02,-904.28],[1938.05,-896.12],
      [1344,-1143.87],[1347.72,-1144.89]]:[[1965.83,-903.82],[1973.26,-903.82],[1966.58,-890.21]]
    for(const [x,z] of puntos){
      const asiento=city.streetProps.find(o=>o.type==='bench' && Math.hypot(o.x-x,o.z-z)<.017)
      assert.ok(asiento,[x,z].join())
      const pie=offset([asiento.x,asiento.z],0,-.854,asiento.yaw)
      sim.travel(...pie,false)
      const oferta=availableBench(sim)
      assert.equal(oferta?.seat,asiento)
      assert.ok(sitDown(sim,oferta))
      advance(sim,1.87)
      assert.equal(sim.walker.bench.seat,asiento)
      rise(sim.walker)
      advance(sim,1.31)
      assert.ok(!sim.walker.bench)
      assert.ok(distance(at(sim.player),pie)<.022)
    }
  })
  check(plan+' · Las fachadas de San Luis y Regiones conservan la huella al volver a generar su malla',()=>{
    const puntos=city.survey?[[1311.86,-695.85],[1259.03,-819.32],[1202.19,-496.52],[1203.57,-553],
      ...city.buildings.filter(b=>b.avion || b.modelo && b.cx>1307 && b.cx<1367 && b.cz< -1109 && b.cz> -1128)
        .map(b=>[b.cx,b.cz])]:[[1186.69,-540.17]]
    for(const [x,z] of puntos){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.021 && t.modelo)
      assert.ok(b,[x,z].join())
      const antes=structuredClone(b.points)
      const vertices=[]
      for(const detalle of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,detalle)
        assert.ok(m.n>0 && m.count%3===0)
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7]+m.floats[i*7+1]+m.floats[i*7+2]))
        vertices.push(m.n)
      }
      assert.ok(vertices[0]<vertices[1])
      assert.deepEqual(b.points,antes)
    }
  })
}
