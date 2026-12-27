import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { galleryEntry, otherViews } from '../src/arrivals.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, nearest, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

const vista=k=>galleryEntry(new URLSearchParams({lugar:11,vista:k}))

function comprobarPaso(city,points){
  let y=walkLevel(city,...points[0])
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.135)
    for(let k=1;k<=n;k++){
      const p=along(a,b,k/n),h=walkLevel(city,...p)
      assert.ok(!city.collision(...p,.338),'Obstáculo en '+p)
      assert.ok(Math.abs(y-h)<.241,'Escalón en '+p)
      y=h
    }
  }
}

export function checkToros(check,city,plan){
  const titulo=plan+' · Plaza de Toros · '
  const {x,z,a,r}=city.land.arena
  check(titulo+'Puerta Grande, Sombra y Sol tienen paso franco hasta el albero',()=>{
    const sim=new Simulation(city),llegada=places[11],vistas=otherViews(llegada,city)
    if(city.survey)assert.ok(!city.net.surface(...sim.resolve(llegada).access,.334,true))
    const sombra=vista('Sombra'),sol=vista('Sol')
    assert.deepEqual(sombra,districtEntry('Plaza de Toros'))
    assert.deepEqual(sol,districtEntry('Plaza de Toros','Sol'))
    assert.equal(sim.resolve(sombra).description,'Puerta de Sombra')
    assert.equal(sim.resolve(sol).description,'Puerta de Sol')
    assert.ok(sim.resolve(sombra).access[0]<x && sim.resolve(sol).access[0]>x)
    for(const k of ['Sol','Sombra'])assert.ok(vistas.some(({name})=>name==='Puerta de '+k))
    for(const lugar of [llegada,sol,sombra,vista('Ruedo')]){
      assert.ok(sim.visit(lugar,false))
      assert.ok(distance(at(sim.player),sim.resolve(lugar).access)<.067)
      assert.ok(sim.visit(lugar,true) && sim.drive)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw) && city.net.surface(x,z,.283,true))
    }
    sim.visit(llegada,false)
    for(const giro of [a,a+Math.PI/2,a-Math.PI/2]){
      const p=(u,v)=>offset([x,z],u,v,giro)
      for(const u of [-.776,0,.776])comprobarPaso(city,[p(u,r+5.33),p(u,19)])
      const salida=p(0,r+5.33)
      sim.placeWalker(...salida,heading(salida,[x,z]))
      follow(sim,[[x,z],salida])
      assert.ok(distance(at(sim.player),salida)<.157)
    }
    for(let k=0;k<20;k++){
      const q=offset([x,z],0,r-1,a+k*Math.PI/10)
      assert.equal(!!city.collision(...q,.328),![0,5,15].includes(k),'Lado '+k)
    }
  })

  check(titulo+'El GPS entre Vilches y Sol cruza el ruedo incluso al recuperar la partida',()=>{
    const sim=new Simulation(city)
    for(const [origen,destino] of [[places[11],vista('Sol')],[vista('Sol'),vista('Sombra')],[vista('Sombra'),places[11]]]){
      sim.visit(origen,false)
      sim.target(destino)
      const ruta=sim.route
      assert.ok(ruta.points.some(p=>distance(p,[x,z])<.2))
      comprobarPaso(city,ruta.points)
      const mitad=ruta.points.findIndex(p=>distance(p,[x,z])<.2)
      follow(sim,ruta.points.slice(0,mitad+1))
      const otra=new Simulation(city)
      otra.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(distance(at(otra.player),[x,z])<.207)
      assert.deepEqual(otra.goal?.access,sim.resolve(destino).access)
      comprobarPaso(city,otra.route.points)
      follow(otra,otra.route.points)
      assert.ok(distance(at(otra.player),sim.resolve(destino).access)<.231)
    }
  })

  check(titulo+'La isleta, las aceras y los corrales dejan libres los carriles de la circunvalación',()=>{
    const centro=[x,z]
    let muestras=0
    for(const e of city.net.edges){
      if(e.road.foot || nearest(x,z,e.a,e.b).d>98)continue
      const n=Math.ceil(distance(e.a,e.b)/.56)
      for(let i=0;i<n;i++){
        const [u,v]=along(e.a,e.b,i/n)
        for(const lado of [-.25,0,.25]){
          const d=lado*e.road.width,px=u-e.dz*d,pz=v+e.dx*d
          if(distance(centro,[px,pz])>90)continue
          const libre=!city.collision(px,pz,.395) && walkLevel(city,px,pz)-city.land.base(px,pz)<.08
          assert.ok(libre,e.road.name+' ('+px+', '+pz+')')
          muestras++
        }
      }
    }
    assert.ok(muestras>100)
  })

  check(titulo+'El paseo entre Sol y Sombra se reanuda en el albero y se puede desandar',()=>{
    const s=new Simulation(city),paseo=activityEntry(s,'SolYSombra')
    assert.ok(paseo && beginActivity(s,paseo))
    const {points,total}=s.route
    assert.equal(Math.round(total),city.survey?83:87)
    comprobarPaso(city,points)
    const mitad=points.findIndex(p=>distance(p,[x,z])<.15)
    assert.ok(mitad>0 && mitad<points.length-1)
    follow(s,points.slice(1,mitad+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),points.at(-1))<.2)
    t.target(paseo.start)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),points[0])<.2)
  })

  check(titulo+'Al llegar en coche se conserva el último tramo de cada visita',()=>{
    const plazas=['Sol','Sombra','Ruedo'].map(vista=>galleryEntry(new URLSearchParams({lugar:11,vista,coche:''})))
    if(city.survey)plazas.push(districtEntry('Plaza de Toros','Palcos'),districtEntry('Plaza de Toros','CafeJijona'))
    for(const lugar of plazas){
      const s=new Simulation(city),destino=s.resolve(lugar)
      assert.ok(s.visit(lugar,true) && s.drive)
      assert.ok(s.walkPreview?.total<101)
      comprobarPaso(city,s.walkPreview.points)
      s.interact()
      advance(s,1.52)
      assert.ok(!s.drive && s.route?.total<101)
      follow(s,s.route.points.slice(1))
      advance(s,.3)
      assert.ok(!s.goal && distance(at(s.player),destino.access)<.2)
      if(lugar.corner==='CafeJijona'){
        assert.equal(s.nearbyBench?.seat,destino.seat)
        assert.ok(s.visit(lugar,false) && s.walker.bench?.seat===destino.seat)
      }
    }
  })

  if(!city.survey)return
  check(titulo+'Al volver a una partida antigua se puede salir de las dependencias ahora cerradas',()=>{
    const sim=new Simulation(city)
    sim.visit(places[11],false)
    const guardado=snapshot(sim)
    for(const [x,z] of [[174.2,-800],[207.2,-816],[188.6,-818.11]]){
      assert.ok(city.collision(x,z,.33))
      const datos={...guardado,walker:{...guardado.walker,x,z}}
      sim.resumeFrom(restorable(datos,city.map))
      assert.ok(!sim.drive && !city.collision(...at(sim.player),.329))
      assert.ok(distance([x,z],at(sim.player))<34)
      assert.ok(!carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
    }
  })

  check(titulo+'Los portales de Vilches, Calvario, Restoy y Usandizaga miran a sus aceras',()=>{
    const desde=[224,-707],sim=new Simulation(city)
    const consultas=[
      ['Heladería Jijona','33'],['Siempre Bella Nails','31'],['Ygabsa','72'],['Carnicería Sáez','72'],
      ['Portal Restoy 72','72'],['Portal Restoy 107','107'],['Portal Calvario 83','83'],['Portal Calvario 75','75'],
      ['Portal Calvario 61','61'],['Portal Calle Arqueros 29','29'],['Portal Calle Beata Soledad Torres Acosta 44','44'],
      ['Portal Usandizaga 2','2'],['Portal Manuel de Falla 1','1'],['Portal Tomás Bretón 1','1'],
      ...[29,31,33,42,44,46,50].map(n=>['Portal Vilches '+n,String(n)])
    ]
    for(const [nombre,numero] of consultas){
      const lugar=addressEntry(city,nombre,desde),t=lugar?.premise
      assert.equal(t?.number,numero,nombre)
      assert.equal(city.frontage[t.id],t)
      const b=city.buildingAt(...t.wall,.103)
      assert.ok(b?.modelo && [...b.facades.values()].some(f=>f.includes(t)),nombre)
      const p=offset(t.wall,0,.511,Math.atan2(t.dz,t.dx))
      for(const q of [p,lugar.access])assert.ok(!city.net.surface(...q,.334,true) && !city.collision(...q,.338),nombre)
      assert.ok(sim.visit(lugar,false) && distance(at(sim.player),lugar.access)<.057)
      assert.ok(sim.visit(lugar,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
    }
  })

  check(titulo+'La terraza de la esquina de Vilches deja libres la puerta y sus cuatro sillas',()=>{
    const sim=new Simulation(city),local=addressEntry(city,'Heladería Jijona',[x,z])
    const mesa=city.cafeSeats.filter(seat=>distance(at(seat),local.p)<6)
    assert.equal(mesa.length,4)
    for(const seat of mesa){
      const p=seat.cafe.stand
      assert.ok(!city.collision(...p,.331) && !city.net.surface(...p,.338,true))
      assert.ok(Math.abs(seat.y-walkLevel(city,...p))<.113)
      sim.placeWalker(...p,heading(p,at(seat)))
      assert.equal(availableBench(sim)?.seat,seat)
      sim.interact()
      advance(sim,2)
      assert.equal(sim.walker.bench?.seat,seat)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(p,at(sim.player))<.024)
    }
  })

  check(titulo+'Las casas y corrales cambian el detalle sin mover las colisiones ni el directorio',()=>{
    const n=city.streetProps.length,d=city.frontage.length
    const muestras=[[210.68,-691.98],[245.2,-701.64],[188.47,-692.62],[143.01,-731.97],
      [127.06,-757.98],[156.92,-722.93],[259.09,-715.01],[271.21,-795.56],[153.8,-803.9],[217.5,-808.6]]
    for(const [x,z] of muestras){
      const b=city.blocks.cell(x,z).find(q=>q.modelo && Math.hypot(q.cx-x,q.cz-z)<.1)
      assert.ok(b)
      const medir=detalle=>{
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.n>0 && m.count%3===0)
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7]+m.floats[i*7+1]+m.floats[i*7+2]))
        return m.count
      }
      assert.ok(medir(false)<medir(true))
    }
    assert.equal(city.streetProps.length,n)
    assert.equal(city.frontage.length,d)
  })
}
