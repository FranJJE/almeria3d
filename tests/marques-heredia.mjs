import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { accessWalk } from '../src/acceso-pie.js'
import { places } from '../src/almeria.js'
import { catalogue } from '../src/body-spec.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { sobreZocalo } from '../src/fincas.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { villaespesaLocal } from '../src/plazas-plan.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vista=key=>districtEntry('Centro',key)

function comprobarRuta(city,camino,acera){
  assert.ok(camino?.length>1)
  for(let i=1;i<camino.length;i++)paso(city,camino[i-1],camino[i],acera)
}

function vuelta(sim,puntos){
  sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
  follow(sim,puntos.slice(1).concat(puntos.slice(0,-1).reverse()))
}

export function checkHeredia(check,city,plan){
  const titulo=plan+' · Marqués de Heredia · ',real=city.survey
  const origen=real?[57.43,296.64,Math.atan2(6.42,-51.42)]:villaespesaLocal
  const p=(u,v)=>offset(origen,u,v,origen[2])

  check(titulo+'Desde las estrellas hasta el quiosco y el desayuno, sin desvíos por la calzada',()=>{
    const sim=new Simulation(city)
    for(const nombre of ['Plaza de los Burros','Marqués de Heredia','Quiosco de Marqués de Heredia'])
      assert.equal(addressEntry(city,nombre,p(52,0))?.corner,'MarquesHeredia',nombre)
    for(const key of ['MarquesHeredia','ChurrosColon']){
      const destino=vista(key),llegada=sim.resolve(destino)
      assert.ok(sim.visit(destino,true) && !carCollision(city,...at(sim.car),sim.car.yaw))
      assert.ok(sim.visit(vista('PaseoFama'),false))
      sim.target(destino)
      const partida=restorable(snapshot(sim),city.map)
      assert.ok(partida)
      sim.resumeFrom(partida)
      assert.equal(sim.goal.corner,key)
      assert.ok(sim.route.total<(real?148:69))
      const puntos=sim.route.points
      comprobarRuta(city,puntos,true)
      assert.ok(distance(puntos.at(-1),llegada.access)<.026)
      follow(sim,puntos.slice(1))
      assert.ok(distance(at(sim.player),llegada.access)<.17)
      if(key==='ChurrosColon')assert.equal(availableBench(sim)?.seat,llegada.seat)
      assert.ok(sim.visit(destino,false))
      if(key==='ChurrosColon'){
        advance(sim,2.1)
        assert.ok(sim.walker.bench?.seat.cafe.churro)
        assert.equal(sim.walker.bench.seat,llegada.seat)
      }
    }
  })

  check(titulo+'Desde Villaespesa hasta los Refugios y de vuelta, con una parada a mitad de camino',()=>{
    const sim=new Simulation(city),a=activityEntry(sim,'PaseoBurros')
    assert.ok(a && beginActivity(sim,a))
    assert.equal(a.start.corner,'HaciaBurros')
    assert.equal(sim.goal.corner,'MarquesHeredia')
    assert.equal(Math.round(sim.route.total),real?82:48)
    comprobarRuta(city,sim.route.points,true)
    const puntos=sim.route.points,inicio=puntos[0],fin=puntos.at(-1)
    const i=real?3:1
    follow(sim,[...puntos.slice(1,i),along(puntos[i-1],puntos[i],.5)])
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),fin)<.18)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),inicio)<.18)
  })

  check(titulo+'Desde el coche a las terrazas y entre el quiosco y la mesa en menos de diez metros',()=>{
    const sim=new Simulation(city)
    for(const k of ['HaciaBurros','MarquesHeredia','ChurrosColon']){
      const destino=vista(k),p=sim.resolve(destino).access
      assert.ok(sim.visit(destino,true))
      assert.equal(sim.goal.corner,k)
      assert.ok(sim.walkPreview?.total<(real?96:105))
      comprobarRuta(city,sim.walkPreview.points)
      advance(sim,.34)
      sim.interact()
      advance(sim,1.66)
      assert.ok(!sim.drive && sim.route)
      comprobarRuta(city,sim.route.points)
      follow(sim,sim.route.points.slice(1))
      assert.ok(distance(at(sim.player),p)<.18)
    }
    for(const k of ['MarquesHeredia','ChurrosColon']){
      sim.target(vista(k))
      assert.ok(sim.route?.total<(real?10:6))
      comprobarRuta(city,sim.route.points,true)
      follow(sim,sim.route.points.slice(1))
      assert.ok(distance(at(sim.player),sim.resolve(vista(k)).access)<.18)
    }
  })

  check(titulo+'El banco curvo, las sillas y sus accesos quedan libres al guardar y volver',()=>{
    const sim=new Simulation(city)
    const centro=real?p(38.854,76.466):p(53.134,14.861)
    assert.equal(city.collision(...centro,.34),'wall')
    const banco=city.obstacles.cell(...centro).find(t=>t.pew && distance(at(t),centro)<2.57)
    assert.ok(banco)
    const terraza=real?p(50.7,45.563):p(57.133,13.463)
    const sillas=city.cafeSeats.filter(t=>distance(at(t),terraza)<(real?23:2))
    assert.equal(sillas.filter(s=>s.cafe.churro).length,2)
    assert.equal(sillas.length,real?14:2)
    for(const seat of [banco,...sillas]){
      const pie=seat.cafe?.stand||offset(at(seat),0,-.854,seat.yaw)
      assert.ok(!city.collision(...pie,.346) && !city.net.surface(...pie,.334,true))
      assert.ok(Math.abs(walkLevel(city,...pie)-seat.y)<.146)
      sim.placeWalker(...pie,seat.yaw)
      assert.equal(availableBench(sim)?.seat,seat)
      assert.ok(sim.interact())
      advance(sim,2.065)
      assert.equal(sim.walker.bench?.seat,seat)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(at(sim.player),pie)<.024)
    }
  })

  if(!real)return
  check(titulo+'Los portales, la esquina con Lachambre y las terrazas comparten el paso desde Villaespesa',()=>{
    const sim=new Simulation(city),desde=p(17,0)
    const local=nombre=>addressEntry(city,nombre,desde)
    assert.equal(local('La Uva Roja').premise.id,295)
    assert.equal(local('La Cava').premise,local('La Uva Roja').premise)
    assert.equal(local('El Aroma').premise.id,612)
    assert.equal(local('Droguería Puerta del Sol').premise.id,1522)
    assert.equal(local('Marqués de Heredia 8').premise.kind,'door')
    assert.equal(local('Capitol').premise,local('Tentempié').premise)
    assert.notEqual(local('Capitol').premise,local('La Esquinita').premise)
    for(const nombre of ['La Cava','Colón','Ópera Prima','La Cueva de 1900','Capitol Centro','La Esquinita','Alessandro']){
      const {title,wall}=local(nombre).premise
      assert.equal(city.frontage.filter(t=>t.title===title && distance(t.wall,wall)<62).length,1)
    }
    for(const [nombre,num] of [['La Uva Roja','7'],['La Cueva de 1900','1'],['Cafetería Colón','1'],
      ['Ópera Prima','22'],['Centro de Negocios Ofalia 22','22'],['El Aroma','28'],
      ['La Esquinita','8'],['Capitol Centro','28'],['Heladería Alessandro','1'],
      ...[5,6,7,8].map(n=>['Portal Marqués de Heredia '+n,String(n)])]){
      const llegada=local(nombre),t=llegada.premise
      assert.equal(t.number,num,nombre)
      assert.ok(t===city.frontage[t.id] && typeof t.modelo==='function')
      assert.ok(sim.visit(llegada,true) && !carCollision(city,...at(sim.car),sim.car.yaw),nombre)
      if(num==='8')assert.ok(sim.planRoute(llegada,at(sim.car),false)?.total<90)
      assert.ok(sim.visit(llegada,false) && distance(at(sim.player),llegada.access)<.039)
      const puerta=offset(t.wall,0,.673,Math.atan2(t.dz,t.dx)),ruta=accessWalk(city,llegada)
      const pasos=[...ruta.points,puerta]
      comprobarRuta(city,pasos,true)
      vuelta(sim,pasos)
    }
    const este=[p(50.12,3.713),p(45.424,21.476),p(30.612,79.735)]
    comprobarRuta(city,este,true)
    vuelta(sim,este)
    for(const nombre of ['Portal Marqués de Heredia 6','Ópera Prima','Colón','La Cueva de 1900',
      'La Esquinita','Capitol Centro','Gelateria Alessandro']){
      sim.visit(vista('PaseoFama'),false)
      sim.target(local(nombre))
      assert.ok(sim.route.total<149,nombre)
      comprobarRuta(city,sim.route.points,true)
    }
  })

  check(titulo+'Lachambre mantiene el giro de las furgonetas y deja libres las dos aceras',()=>{
    const sim=new Simulation(city),tramos=city.net.names.get('Calle Lachambre').edges
    const furgon=catalogue.find(t=>t.id===7).b
    assert.deepEqual(tramos[0].a,[5.74,214.77])
    assert.deepEqual(tramos.at(-1).b,[60.74,219.13])
    for(const e of tramos){
      assert.ok(e.road.oneway && e.road.lanes===1 && !e.road.foot && e.road.width<4)
      for(let j=0;j<=42;j++)assert.ok(!carCollision(city,...along(e.a,e.b,j/42),e.yaw,null,furgon))
    }
    const sentidos=['Calle Ricardos','Calle Doctor Gómez Ulla','Calle Conde Ofalia','Calle Lachambre','Calle Rueda López']
    const ruta=city.net.route([-85.81,32.72],[119.99,231.51],true)
    assert.deepEqual([...new Set(ruta.edges.map(e=>e.road.name))],sentidos)
    assert.ok(city.net.route([24.62,62.19],[119.99,231.51],true))
    const coche=new Simulation(city)
    for(const k of ['HaciaBurros','MarquesHeredia','ChurrosColon']){
      assert.ok(coche.visit(vista(k),true))
      const salida=coche.routeTo(coche.resolve(places[30]))
      assert.ok(salida?.drive && salida.edges.some(e=>e.road.name==='Calle Rueda López'))
    }
    const ultimo=city.net.names.get('Calle Conde Ofalia').edges.at(-1),salida=tramos[0]
    assert.equal(ultimo.to,salida.from)
    const giro=ultimo.b,u=along(giro,ultimo.a,3.54/ultimo.len),v=along(giro,salida.b,3.54/salida.len)
    for(let i=0;i<=30;i++){
      const t=i/30,l=along(u,giro,t),r=along(giro,v,t)
      assert.ok(!carCollision(city,...along(l,r,t),heading(l,r),null,furgon))
    }
    for(const [nombre,lados] of [['La Cueva de 1900',[7,0]],['Droguería Puerta del Sol',[1,2]]]){
      const t=addressEntry(city,nombre,p(30,81)).premise,b=city.buildingAt(...t.wall,.04)
      const camino=lados.flatMap(i=>{
        const {x,z,w,yaw}=frente(contorno(b),i)
        return [-1,1].map(s=>offset([x,z],s*(w*.5-.061),.941,yaw))
      })
      comprobarRuta(city,camino,true)
      vuelta(sim,camino)
    }
    const drogueria=addressEntry(city,'Droguería Puerta del Sol',p(30,81))
    sim.visit(vista('PaseoFama'),false)
    sim.target(drogueria)
    const camino=sim.route.points
    comprobarRuta(city,camino.slice(0,-1),true)
    assert.ok(distance(camino.at(-2),camino.at(-1))<5.4)
    assert.ok(!city.net.surface(...camino.at(-1),.334,true))
    paso(city,camino.at(-2),camino.at(-1))
    vuelta(sim,camino)
  })

  check(titulo+'Los frentes conservan las galerías, antepechos y rótulos en ambos niveles de detalle',()=>{
    const m=new Mesh()
    for(const nombre of ['La Uva Roja','La Cueva de 1900','Ópera Prima','Cafetería Colón','Droguería Puerta del Sol',
      'La Esquinita','Capitol Centro','Gelateria Alessandro']){
      const t=addressEntry(city,nombre,p(46,45)).premise,b=city.buildingAt(...t.wall,.072)
      const partes=[b,...sobreZocalo(city,b)]
      assert.ok(partes.every(q=>q.frentesCentro?.some(f=>typeof f==='function')),nombre)
      let anterior=0
      for(const detalle of [false,true]){
        m.clear()
        for(const q of partes)drawBuilding(m,q,city,detalle)
        assert.ok(m.count>anterior,nombre)
        anterior=m.count
        const tipos=new Set()
        for(let i=0;i<m.n;i++){
          const j=i*7
          assert.ok(Number.isFinite(m.floats[j]+m.floats[j+1]+m.floats[j+2]),nombre)
          tipos.add(m.bytes[i*STRIDE+15])
        }
        assert.ok(tipos.has(M.decal) && tipos.has(M.marble),nombre)
      }
    }
  })
}
