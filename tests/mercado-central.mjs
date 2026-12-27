import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { bodySpec } from '../src/body-spec.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { drivingLane } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vista=key=>districtEntry('Centro',key)

function idaYVuelta(sim,puntos){
  for(let i=1;i<puntos.length;i++)paso(sim.city,puntos[i-1],puntos[i],true)
  sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
  follow(sim,puntos.slice(1).concat(puntos.slice(0,-1).reverse()))
}

function gps(sim,inicio,fin){
  const ruta=sim.routeTo(fin,inicio.access)
  assert.ok(ruta && distance(ruta.points.at(-1),fin.access)<.059,fin.name)
  for(let j=1;j<ruta.points.length;j++)paso(sim.city,ruta.points[j-1],ruta.points[j])
  return ruta.points
}

export function checkMercadoCentral(check,city,plan){
  const titulo=plan+' · Mercado Central · '
  const h=city.halls.find(o=>o.name==='Mercado Central')
  const yaw=Math.atan2(h.sin,h.cos)
  const p=(u,v)=>offset(at(h),u,v,yaw)
  const cerca=o=>distance(at(o),at(h))<39
  check(titulo+'Se da la vuelta a las islas sin atravesar los puestos de los vendedores',()=>{
    const sim=new Simulation(city)
    const puestos=city.vendors.filter(o=>cerca(o) && city.hallAt(...at(o))===h)
    assert.equal(puestos.length,city.survey?24:12)
    for(const o of puestos)assert.ok(city.collision(...at(o),.328))
    if(city.survey){
      idaYVuelta(sim,[p(0,0),p(0,10.816),p(30.63,10.816),p(30.63,-10.816),
        p(-30.7,-10.816),p(-30.7,10.816),p(0,10.816)])
    }else{
      idaYVuelta(sim,[p(0,24.3),p(0,-24.3)])
      for(const s of [-1,1])idaYVuelta(sim,[p(0,19),p(10*s,19),p(10*s,-19),p(0,-19)])
    }
  })
  if(!city.survey)return
  check(titulo+'Desde La Espera a Barea y de Aguilar de Campoo a la terraza se conserva el GPS a mitad del paseo',()=>{
    for(const [key,inicio,fin,metros] of [['PaseoSebastian','Espera','CafeBarea',30],
      ['PaseoMercado','AguilarCampoo','TerrazaMercado',143]]){
      const s=new Simulation(city),plan=activityEntry(s,key)
      assert.ok(plan && beginActivity(s,plan))
      assert.equal(plan.start.corner,inicio)
      assert.equal(s.goal.corner,fin)
      assert.equal(Math.round(s.route.total),metros)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      const i=Math.ceil((points.length-1)*.5)
      follow(s,[...points.slice(1,i),along(points[i-1],points[i],.5)])
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(t.route?.guidedWalk)
      follow(t,t.route.points.slice(1))
      advance(t,.3)
      assert.ok(!t.goal && distance(at(t.player),points.at(-1))<.2)
      assert.equal(t.nearbyBench?.seat,t.resolve(vista(fin)).seat)
      t.target(plan.start)
      assert.ok(t.route?.guidedWalk)
      follow(t,t.route.points.slice(1))
      assert.ok(distance(at(t.player),points[0])<.2)
    }
  })

  check(titulo+'Se baja del coche y se sigue a pie hasta el atrio, los puestos y las tres mesas',()=>{
    for(const [k,max] of [['Sebastian',32],['Espera',18],['CafeBarea',47],['AguilarCampoo',163],
      [14,211],['NaveMercado',192],['CafeMercado',188],['TerrazaMercado',191]]){
      const s=new Simulation(city),lugar=k===14?places[14]:vista(k)
      assert.ok(s.visit(lugar,true) && s.drive,k)
      if(!s.goal)s.target(lugar)
      advance(s,.3)
      assert.ok(s.walkPreview?.total<max,k)
      const {points}=s.walkPreview
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
      s.interact()
      advance(s,1.5)
      assert.ok(!s.drive && s.route?.total<max+3,k)
      follow(s,s.route.points.slice(1))
      advance(s,.3)
      assert.ok(!s.goal && distance(at(s.player),s.resolve(lugar).access)<.23,k)
    }
  })


  check(titulo+'Las dos escalinatas y las dos rampas salvan el desnivel del anillo',()=>{
    const cota=(u,v)=>walkLevel(city,...p(u,v))
    for(const s of [-1,1]){
      paso(city,p(-39,s*1.871),p(-33,s*1.871),true)
      paso(city,p(s*1.536,23.614),p(s*1.536,17),true)
      paso(city,p(30.254,s*1.216),p(38.609,s*1.216),true)
      paso(city,p(s*1.563,-23.669),p(s*1.563,-17),true)
    }
    for(const y of [i=>cota(-36.32-i*.342,0),i=>cota(0,19.66+i*.344)]){
      assert.equal(y(0),h.y+h.floor)
      for(let i=1;i<=5;i++)assert.ok(y(i-1)-y(i)>.118 && y(i-1)-y(i)<.185)
    }
    for(const y of [t=>cota(31.52+t*4.52,0),t=>cota(0,-19.51-t*2.94)]){
      assert.ok(y(0)-y(1)>.55)
      for(let i=1;i<20;i++)assert.ok(Math.abs(y(i/20)-y(0)-(y(1)-y(0))*i/20)<.013)
    }
  })

  check(titulo+'Se llega a las dos mesas, se toma asiento y se reanuda la partida de pie',()=>{
    const sim=new Simulation(city),plaza=sim.resolve(places[14])
    for(const nombre of ['CafeMercado','TerrazaMercado']){
      const lugar=vista(nombre),fin=sim.resolve(lugar)
      // La red interior ya incluye el origen. No duplicar el primer punto.
      const puntos=gps(sim,plaza,fin)
      assert.ok(distance(puntos[0],plaza.access)<.01)
      idaYVuelta(sim,puntos)
      gps(sim,fin,plaza)
      assert.ok(sim.visit(lugar,true) && !carCollision(city,...at(sim.car),sim.car.yaw))
      assert.ok(sim.visit(lugar,false) && fin.seat)
      advance(sim,2.1)
      assert.equal(sim.walker.bench?.seat,fin.seat)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(at(sim.walker),fin.access)<.035)
    }
    const sillas=city.cafeSeats.filter(o=>{
      const [x,z]=offset([0,0],o.x-h.x,o.z-h.z,-yaw)
      return Math.abs(x)<44 && Math.abs(z)<23
    })
    assert.equal(sillas.length,24)
    for(const o of sillas){
      sim.placeWalker(...o.cafe.stand,o.yaw)
      assert.equal(sim.nearbyBench?.seat,o)
      assert.ok(Math.abs(walkLevel(city,...o.cafe.stand)-o.y)<.148)
    }
    const bancos=city.streetProps.filter(o=>o.type==='bench' && cerca(o))
    assert.ok(bancos.length>=4 && bancos.some(o=>!o.occupied))
    for(const banco of bancos){
      sim.placeWalker(...offset(at(banco),0,-1.13,banco.yaw),banco.yaw)
      assert.equal(sim.nearbyBench?.seat,banco)
    }
  })

  check(titulo+'Los comercios de Ulpiano Díaz tienen una sola ficha, GPS, parada y puerta',()=>{
    const sim=new Simulation(city),plaza=sim.resolve(places[14])
    const fichas=new Set()
    for(const [nombre,numero,alias] of [
      ['Maldita Rita','1'],['Santa Madonna','3'],['Dry Martina','6','Vermutería Dry Martina'],
      ['La Bodeguilla del Medio de la Calle','7','La Bodeguilla del Medio'],
      ['Joyería Díaz','8','Relojería Díaz'],['Sixtina 13','8','La Sixtina'],['Plaza Market','9'],
      ['Grosella y Menta','10'],['Jamoneria Cruz','10','Charcutería Cruz'],['Cafés Ortega Andújar','10','Mar de Café Ortega'],
      ['Motel Club','10'],['Modas Maribel','10'],['Bar Tomate','11','Antiguo Spar'],
      ['Bazar Martínez','13','Sombrerería Martínez'],['Joyería Bretones','13'],['Arango','20','La Esquinica'],
      ['Camerino','20'],['Bar Habibi','','Habibi']
    ]){
      const buscar=q=>addressEntry(city,q,at(h))
      const local=buscar(nombre),t=local?.premise
      assert.equal(t?.title,nombre)
      assert.equal(t.number,numero,nombre)
      if(alias)assert.equal(buscar(alias)?.premise,t,nombre)
      assert.equal(city.frontage.filter(o=>o.title===nombre && distance(o.wall,at(h))<72).length,1,nombre)
      fichas.add(t.id)
      gps(sim,plaza,local)
      gps(sim,local,plaza)
      assert.ok(sim.visit(local,true) && !carCollision(city,...at(sim.car),sim.car.yaw),nombre)
      assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.06,nombre)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(distance(at(sim.player),local.access)<.06,nombre)
    }
    assert.equal(fichas.size,18)
  })

  check(titulo+'La fila del 10 y las esquinas de Aguilar, Orberá y Juan Leal conservan sus alzados',()=>{
    const m=new Mesh()
    for(const [x,z] of [[109.105,-8.24],[154.045,8.49],[130.37,-73.89],[80.725,-64.535],[89.27,-5.685],
      [79.965,-14.705],[76.295,-41.31],[57.58,-48.475],[93.4,-64.305],[105.09,-65.76]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.03)
      assert.ok(b.modelo || b.frentesCentro.some(f=>typeof f==='function'))
      for(const detalle of [false,true]){
        m.clear()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>300)
        for(let i=0;i<m.n*7;i+=7){
          const v=m.floats
          if(!(v[i]>=b.x0-2 && v[i]<=b.x1+2 && v[i+2]>=b.z0-2 && v[i+2]<=b.z1+2 &&
            Number.isFinite(v[i+1])))assert.fail('Vértice en '+[x,z])
        }
      }
    }
  })

  check(titulo+'Los turismos y camiones pasan entre la plaza y Orberá por García Alix',()=>{
    const tramos=city.net.names.get('Calle García Alix').edges.filter(e=>distance(at(h),e.b)<58)
    assert.ok(tramos.length>=5)
    for(const e of tramos){
      assert.ok(e.road.oneway && !e.road.foot)
      const n=Math.ceil(e.len/.205)
      for(let i=0;i<=n;i++){
        const q=offset(along(e.a,e.b,i/n),drivingLane(e.road),0,e.yaw)
        for(const tipo of [undefined,bodySpec(7)])assert.ok(!carCollision(city,...q,e.yaw,null,tipo))
      }
    }
  })
}
