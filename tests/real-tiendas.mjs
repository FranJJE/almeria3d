import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { accessWalk } from '../src/acceso-pie.js'
import { carCollision } from '../src/driving.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { drivingLane } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const cruce=[-188.28,-65.92],lector=[-196.6,-64.62],azara=[-163.11,-90.74]
const locales=[
  ['El Quincho','9',1650],['La Chumbera','10',1214],['La Plazuela','9',1240],
  ['Cervecería Las Tiendas','25',1251],['Mikami','27',1252],['El Valenciano','34',1253],
  ['Comic Orión','32',1254],['Almacenes Barcelona','22',1256],['Santiveri','25',1257],
  ['Droguería Juanjo','13',1258],['Arte21','20',1263],['Taskilla El Chato','30',1761],
  ['Real 31','31'],['Suitié','36'],['Co-Shopping','28'],['Calle de las Tiendas 24','24'],
  ['LaOficina','26'],['Calle de las Tiendas 29','29'],['Lectoral Sirvent 2','2'],['La Sirena','25']
]

function recorrer(city,sim,ruta){
  for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i])
  sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
  follow(sim,ruta.slice(1))
  assert.ok(distance(at(sim.player),ruta.at(-1))<.168)
}

export function checkRealTiendas(check,city,plan){
  const titulo=plan+' · Tiendas, Real y Jovellanos · '
  const busca=nombre=>addressEntry(city,nombre,cruce)

  check(titulo+'Azara 2 conserva la ficha de Muñoz y el 3 queda en la acera opuesta',()=>{
    const sim=new Simulation(city),tienda=busca('Jamones Muñoz'),casa=busca('Calle Azara 3')
    assert.equal(tienda?.premise?.id,85)
    assert.equal(busca('Azara 2')?.premise?.id,tienda.premise.id)
    assert.equal(casa?.premise?.kind,'door')
    assert.ok(tienda.premise.dx*casa.premise.dx<-.89)
    for(const local of [tienda,casa]){
      const t=local.premise
      assert.equal(typeof t.modelo,'function')
      assert.ok(t.arrival && distance(t.arrival.access,local.access)<.01)
      const p=offset(t.wall,0,.543,Math.atan2(t.dz,t.dx))
      paso(city,local.access,p,true)
      assert.ok(sim.visit(local,true) && !carCollision(city,...at(sim.car),sim.car.yaw))
      assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.06)
      follow(sim,[p,local.access])
    }
  })

  check(titulo+'La ruta de Azara bordea las mesas por el hotel y se retoma antes de Las Tiendas',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoAzara')
    assert.ok(a && beginActivity(s,a))
    assert.equal(a.start.corner,'SombrillasTorreluz')
    assert.equal(s.goal?.corner,'BolaJovellanos')
    assert.equal(Math.round(s.route?.total),138)
    const puntos=s.route.points
    for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i],true)
    assert.ok(puntos.some(p=>distance(p,busca('Taberna Torreluz').access)<1.2))
    const esquina=puntos.findIndex(p=>distance(p,[-133.6,-78.85])<.1)
    assert.ok(esquina>0)
    follow(s,puntos.slice(1,esquina+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && t.route.total<s.route.total+1 && t.route.total>90)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),puntos.at(-1))<.17)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk && t.route.total>137)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),puntos[0])<.17)
    assert.ok(t.visit(a.start,true) && t.walkPreview?.total<12)
    advance(t,.37)
    t.interact()
    advance(t,1.67)
    assert.ok(!t.drive && t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),puntos[0])<.17)
  })

  check(titulo+'El plano conserva las fichas y dirige al escaparate de la parcela correcta',()=>{
    const sim=new Simulation(city)
    const paseo=city.net.names.get('Calle de las Tiendas').edges.filter(e=>e.road.foot)
    for(const [nombre,numero,id] of locales){
      const destino=busca(nombre),t=destino?.premise
      assert.equal(t?.number,numero,nombre)
      if(id)assert.equal(t.id,id,nombre)
      assert.equal(city.frontage[t.id],t)
      assert.equal(typeof t.modelo,'function',nombre)
      const b=city.buildingAt(...t.wall,.051)
      assert.ok(b?.frentesCentro?.some((fn,i)=>typeof fn==='function' && b.facades.get(i)?.includes(t)),nombre)
      assert.ok(!city.collision(...destino.access,.346) && !city.net.surface(...destino.access,.334,true),nombre)
      assert.ok(sim.visit(destino,true) && !carCollision(city,...at(sim.car),sim.car.yaw),nombre)
      assert.ok(sim.visit(destino,false) && distance(at(sim.player),destino.access)<.057,nombre)
      for(const e of paseo)for(let j=0;j<=32;j++)
        assert.ok(!sim.touchCar(...along(e.a,e.b,j/32)),'Coche en la franja peatonal de '+nombre)
      const camino=accessWalk(city,destino)
      if(camino)for(let i=1;i<camino.points.length;i++)paso(city,camino.points[i-1],camino.points[i])
      const p=offset(t.wall,0,.448,Math.atan2(t.dz,t.dx))
      if(nombre!=='La Sirena')paso(city,destino.access,p)
      else{
        // La medianera se ve desde Real. Para llegar al portal hay
        // que doblar la esquina del 29 y seguir la franja blanca.
        const q=city.net.nearest(...p,{walk:true,radius:5})
        recorrer(city,sim,[destino.access,cruce,[q.x,q.z],p])
      }
    }
    const puga=busca('Jovellanos 7')
    assert.equal(puga.premise.id,347)
    assert.equal(puga.access,city.vistasBarrio.get('Centro').get('CasaPuga').access)
    for(const [consulta,id,x,z] of [['Calle Real 9',1240,-175.46,-35.79],['Jovellanos 1',1240,-175.46,-35.79],
      ['Casco Antiguo',1240,-175.46,-35.79],['Calle Azara 13',1258,-152.86,-82.16],
      ['Calle de las Tiendas 30',1761,-184.82,-72.09],['Calle de las Tiendas 22',1256,-164.91,-90.69],
      ['Calle de las Tiendas 20',1263,-160.64,-95.23],['Calle de las Tiendas 34',1253,-204.67,-63.45]]){
      const t=busca(consulta).premise
      assert.equal(t.id,id,consulta)
      assert.ok(distance(t.wall,[x,z])<.08,consulta)
    }
    assert.equal(busca('Restaurante Real 31').premise,busca('Calle de las Tiendas 31').premise)
    assert.equal(busca('LaOficina').premise.kind,'door')
    assert.equal(busca('Antigua Droguería Juanjo').premise.kind,'door')
    assert.equal(busca('Mural de La Sirena').premise.kind,'door')
  })

  check(titulo+'Los veladores dejan paso al salir hacia la fuente, Azara, Mariana y Real',()=>{
    const sim=new Simulation(city),bola=[-180.389,-30.267]
    assert.ok(city.collision(...bola,.343))
    assert.ok(city.obstacles.cell(...bola).some(t=>t.type==='tree' && distance(at(t),bola)<1.683))
    for(const [nombre,cuantas] of [['La Plazuela',8],['Real 31',2],['La Chumbera',2],['Cervecería Las Tiendas',2]]){
      const t=busca(nombre).premise
      const sillas=city.cafeSeats.filter(s=>distance(at(s),t.wall)<(nombre==='La Plazuela'?9.629:nombre==='La Chumbera'?9.422:4.991))
      assert.equal(sillas.length,cuantas,nombre)
      for(const s of sillas){
        const p=s.cafe.stand
        assert.ok(!city.collision(...p,.338) && !city.net.surface(...p,.334,true))
        sim.placeWalker(...p,s.yaw)
        assert.ok(availableBench(sim)?.seat===s && sim.interact(),nombre)
        advance(sim,1.94)
        assert.equal(sim.walker.bench?.seat,s)
        sim.resumeFrom(restorable(snapshot(sim),city.map))
        assert.ok(!sim.walker.bench && distance(at(sim.player),p)<.026,nombre)
      }
    }
    const real=[-178.31,-38.84]
    recorrer(city,sim,[[-133.6,-78.85],[-155.04,-84.25],azara,cruce,lector,[-217.09,-55.47]])
    recorrer(city,sim,[cruce,real,[-171.055,-16.279]])
    recorrer(city,sim,[real,[-189.6,-29.54]])
  })

  check(titulo+'Desde el mural de La Sirena hasta Casa Puga, cruzando Jovellanos a la altura de la fuente',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoJovellanos')
    assert.ok(a && beginActivity(s,a))
    assert.equal(a.start.corner,'MuralSirena')
    assert.equal(s.goal.corner,'CasaPuga')
    assert.equal(Math.round(s.route.total),71)
    const puntos=s.route.points,fuente=s.resolve(districtEntry('Centro','BolaJovellanos'))
    const i=puntos.findIndex(p=>distance(p,fuente.access)<.01)
    assert.ok(i>0)
    for(let n=1;n<puntos.length;n++)paso(city,puntos[n-1],puntos[n],n!==i+2)
    follow(s,puntos.slice(1,i+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && t.route.total<36)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && t.doorway?.id===1010)
    assert.ok(t.interact() && t.room?.id===1010 && t.interact() && !t.room)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),puntos[0])<.17)
  })

  check(titulo+'Tras bajar del coche se llega a pie a la fuente, a Real y a los faroles de Azara',()=>{
    const sim=new Simulation(city)
    for(const [key,d] of [['BolaJovellanos',8],['MuralSirena',45],['CasaPuga',5],['FarolesAzara',39]]){
      const destino=districtEntry('Centro',key),fin=sim.resolve(destino).access
      assert.ok(sim.visit(destino,true) && sim.drive)
      assert.ok(sim.walkPreview?.total<d && sim.goal?.corner===key)
      advance(sim,.34)
      sim.interact()
      advance(sim,1.66)
      assert.ok(!sim.drive && sim.route)
      follow(sim,sim.route.points.slice(1))
      assert.ok(!sim.goal && distance(at(sim.player),fin)<.19)
    }
  })

  check(titulo+'Lectoral Sirvent conserva ambos sentidos y la acera llega al 2',()=>{
    const sim=new Simulation(city)
    const ejes=city.net.names.get('Calle Lectoral Sirvent').edges
    assert.equal(ejes.length,2)
    for(const e of ejes){
      assert.ok(e.road.enlosado && !e.road.oneway && !e.road.foot)
      assert.equal(drivingLane(e.road),0)
      for(let j=0;j<=96;j++)for(const giro of [e.yaw,e.yaw+Math.PI])
        assert.ok(!carCollision(city,...along(e.a,e.b,j/96),giro))
    }
    const portal=busca('Lectoral Sirvent 2').premise
    const finca=city.buildingAt(...portal.wall,.061),p=contorno(finca)
    const {yaw}=frente(p,12),acera=u=>offset(p[12],u,.511,yaw)
    paso(city,acera(1),acera(19),true)
    recorrer(city,sim,[acera(1),acera(portal.u),acera(19),acera(1)])
  })
}
