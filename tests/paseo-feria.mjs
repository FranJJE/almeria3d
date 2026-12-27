import assert from 'node:assert/strict'
import { activities, activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { along, distance, offset } from '../src/math.js'
import { snapshot, restorable } from '../src/partida.js'
import { sidewalkPose } from '../src/paseantes.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vista=k=>districtEntry('La Goleta',k)
function reanudar(sim){
  const copia=new Simulation(sim.city)
  copia.resumeFrom(restorable(snapshot(sim),sim.city.map))
  return copia
}

export function checkPaseoFeria(check,city,world,plano){
  const titulo=plano+' · Paseo de la Feria · '
  check(titulo+'ida y vuelta desde la portada con una parada a mitad de camino',()=>{
    const sim=new Simulation(city),plan=activityEntry(sim,'PaseoFeria')
    assert.ok(beginActivity(sim,plan))
    assert.ok(sim.hour>21 && sim.route.guidedWalk)
    const {points,total}=sim.route,{signs,onCrossing}=plan.parkWalk
    assert.ok(signs.length && Math.abs(total-(city.survey?533:234))<1)
    assert.ok(distance(points[1],places[63].p)<.1)
    assert.deepEqual(points.at(-1),city.wheel.entry)
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      paso(city,a,b)
      const n=Math.ceil(distance(a,b)/.19)
      for(let j=0;j<=n;j++){
        const p=along(a,b,j/n)
        if(city.net.surface(...p,.33,true))assert.ok(onCrossing(...p),'Calzada fuera del paso en '+p)
        if(i>1 && p[0]<3038)assert.notEqual(city.net.surface(...p,.31)?.e.road.hw,'cycleway')
      }
    }
    const mitad=Math.floor(points.length/2)
    follow(sim,points.slice(1,mitad+1))
    const copia=reanudar(sim)
    assert.ok(copia.route.guidedWalk && copia.route.total<total)
    assert.equal(copia.goal.corner,'Taquilla')
    follow(copia,copia.route.points.slice(1))
    assert.ok(copia.canRide && !copia.goal)
    copia.target(vista('PortadaFeria'))
    assert.ok(copia.route.guidedWalk && Math.abs(copia.route.total-total)<.33)
    follow(copia,copia.route.points.slice(1))
    assert.ok(!copia.goal && distance(at(copia.player),plan.access)<.16)
  })

  check(titulo+'desde la noria hasta la pista, con guardado, regreso y desvío a primera fila',()=>{
    const sim=new Simulation(city),plan=activityEntry(sim,'PaseoConciertos')
    assert.ok(beginActivity(sim,plan))
    const {total,points}=sim.route
    assert.ok(plan.parkWalk.signs.length && Math.abs(total-(city.survey?141:491))<1)
    assert.ok(sim.hour>21 && sim.route.guidedWalk)
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      paso(city,a,b)
      const n=Math.ceil(distance(a,b)/.19)
      for(let j=0;j<=n;j++){
        const p=along(a,b,j/n)
        if(city.net.surface(...p,.33,true))assert.ok(plan.parkWalk.onCrossing(...p),'Fuera del paso en '+p)
      }
    }
    follow(sim,points.slice(1,3))
    const copia=reanudar(sim)
    assert.equal(copia.goal.corner,'Conciertos')
    assert.ok(copia.route.guidedWalk && copia.route.total<total)
    follow(copia,copia.route.points.slice(1))
    assert.ok(!copia.goal && distance(at(copia.player),points.at(-1))<.17)
    copia.target(vista('Atracciones'))
    assert.ok(copia.route.guidedWalk && Math.abs(copia.route.total-total)<.33)
    follow(copia,copia.route.points.slice(1))
    assert.ok(!copia.goal && distance(at(copia.player),plan.access)<.16)
    const noria=activityEntry(sim,'noria'),canta=activityEntry(sim,'Cantante')
    assert.ok(sim.travel(...noria.access,false))
    for(const meta of [canta,noria]){
      sim.target(meta)
      assert.ok(Math.abs(sim.route.total-(city.survey?170:531))<1)
      follow(sim,sim.route.points.slice(1))
      advance(sim,.31)
      assert.ok(!sim.goal && distance(at(sim.player),meta.access)<.16)
    }
    assert.ok(sim.canRide)
  })

  check(titulo+'la vista del lugar 64 encuadra la corona y el acceso de frente',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(places[64],false))
    advance(sim,.68)
    const {eye,target,fov}=sim.viewpoint(1/60,16/9)
    const {x,y,z}=city.wheel
    const a=Math.atan2(target[1]-eye[1],Math.hypot(target[0]-eye[0],target[2]-eye[2]))
    const d=Math.hypot(eye[0]-x,eye[2]-z)
    assert.ok(Math.atan2(y+15.52-eye[1],d)<a+fov/2-.021)
    assert.ok(Math.atan2(y-17.22-eye[1],d)>a-fov/2+.021)
    advance(sim,5.4,{forward:1,run:true})
    assert.ok(sim.canRide)
  })

  check(titulo+'desde el coche se llega a la taquilla por el acceso más cercano',()=>{
    const sim=new Simulation(city),plan=activityEntry(sim,'noria')
    assert.equal(plan.access,city.wheel.entry)
    assert.ok(sim.visit(vista('Taquilla'),true) && sim.drive)
    assert.equal(sim.goal.corner,'Taquilla')
    sim.target(plan)
    advance(sim,.33)
    assert.ok(Math.abs(sim.walkPreview.total-(city.survey?188:280))<1)
    assert.ok(sim.walkPreview.points.some(p=>distance(p,city.survey?[2938,625.9]:places[63].p)<.1))
    sim.interact()
    advance(sim,1.56)
    const copia=reanudar(sim)
    assert.ok(!copia.drive && copia.goal.activity==='noria' && copia.route.total<295)
    follow(copia,copia.route.points.slice(1))
    advance(copia,.32)
    assert.ok(!copia.goal && copia.canRide)
    assert.ok(copia.interact() && copia.ride)
    advance(copia,.85)
    copia.interact()
    assert.ok(!copia.ride && copia.canRide)
    assert.ok(distance(at(copia.walker),plan.access)<.17)
  })

  check(titulo+'al cambiar de plano en una cabina se baja en la estación de destino',()=>{
    const sim=new Simulation(city)
    assert.ok(beginActivity(sim,activityEntry(sim,'noria')))
    advance(sim,3.8)
    const [x,z]=city.survey?[3054.89,287]:[2999.63,615.54]
    const datos=snapshot(sim)
    Object.assign(sim.outside,{x,z})
    const otra=new Simulation(city)
    otra.resumeFrom(sim)
    assert.ok(otra.ride && otra.ride.index===sim.ride.index)
    otra.interact()
    assert.ok(otra.canRide && distance(at(otra.walker),city.wheel.entry)<.01)
    if(!city.survey)return
    for(const dx of [0,-.8]){
      datos.walker={x:x+dx,z,yaw:1.55}
      otra.resumeFrom(restorable(datos,city.map))
      assert.ok(distance(at(otra.walker),dx?[x+dx,z]:city.wheel.entry)<.01)
    }
  })

  check(titulo+'la taquilla se comunica con la calle del Látigo y las demás atracciones',()=>{
    const sim=new Simulation(city)
    const destinos=city.survey?{Cacharros:19,Latigo:34,AutosFeria:61,BarcaFeria:117,JetStar:61,RatonVacilon:172}:
      {Cacharros:20,Latigo:29}
    const acceso=sim.resolve(vista('Taquilla'))
    for(const [key,metros] of Object.entries(destinos)){
      const lugar=sim.resolve(vista(key)),puntos=lugar.streetWalk.points
      for(let j=1;j<puntos.length;j++)paso(city,puntos[j-1],puntos[j])
      assert.ok(sim.visit(vista(key),true) && sim.drive && sim.walkPreview.total>115)
      assert.ok(sim.visit(vista('Taquilla'),false))
      for(const meta of [lugar,acceso]){
        sim.target(vista(meta.key))
        assert.ok(Math.abs(sim.route.total-metros)<1.6,key+' · '+sim.route.total)
        follow(sim,sim.route.points.slice(1))
        advance(sim,.28)
        assert.ok(!sim.goal && distance(at(sim.player),meta.access)<.16)
      }
    }
    const parcelas=city.survey?[[3024,615.54],[3037.48,615.54],[3023,583.5],[3021.45,559],[3011.66,520.8],
      [3021.35,479.65],[2967.9,602.51]]:[[3078.92,287],[3093.74,287],[3070,325.7],[3093,444],[2876.96,693],
      [2876,441],[2876.96,578]]
    for(const [x,z] of parcelas){
      const bloque=city.buildingAt(x,z,0)
      assert.ok(bloque && bloque.monument)
      assert.ok(bloque.points.every(p=>city.land.channel.edge(...p)>.68 && !city.net.surface(...p,.33,true)))
      assert.ok(world.movingParts.some(p=>Math.hypot(p.x-x,p.z-z)<.01))
    }
  })

  check(titulo+'las dos mesas se enlazan con la noria sin volver a la portada',()=>{
    const sim=new Simulation(city),planes=activities(sim)
    const noria=planes.find(v=>v.activity==='noria')
    for(const nombre of ['LaPita','CasetaMunicipal']){
      const mesa=planes.find(p=>p.activity===nombre)
      assert.ok(sim.travel(...mesa.access,false))
      for(const meta of [noria,mesa]){
        sim.target(meta)
        const {points,total}=sim.route
        assert.ok(city.survey?total>545 && total<571:total>224 && total<268)
        assert.ok(points.every(p=>p[0]>=2882 && distance(p,places[63].p)>6))
        follow(sim,points.slice(1))
        advance(sim,.31)
        assert.ok(!sim.goal && distance(at(sim.player),meta.access)<.16)
      }
      assert.equal(sim.nearbyBench?.seat,mesa.seat)
    }
  })

  check(titulo+'los paseantes giran antes del bordillo y los puestos y las sillas quedan fuera del cauce',()=>{
    const tramos=city.promenades.filter(t=>t.x>2930 && t.x<3020 && Math.abs(t.z-236)<.32)
    if(city.survey)tramos.push(...city.promenades.filter(t=>t.x===2938 && t.z>258))
    assert.ok(tramos.length>=(city.survey?6:2))
    for(const tramo of tramos)for(let d=0;d<tramo.lap;d+=.14){
      const {x,y,z}=sidewalkPose(tramo,d)
      assert.ok(!city.collision(x,z,.37) && !city.net.surface(x,z,.33,true))
      assert.ok(Math.abs(walkLevel(city,x,z)-y)<.006)
    }
    const {objects}=world.fair
    if(city.survey)assert.equal(objects.filter(o=>o.far===685).length,21)
    assert.ok(objects.filter(o=>o.speed).length>=3)
    for(const {x,y,z,yaw,far,speed} of objects){
      if(far!==374 && !speed)continue
      const w=speed?10.481:3.26,d=speed?10.481:2.178
      for(const u of [-w,w])for(const v of [-d,d]){
        const p=offset([x,z],u,v,yaw)
        assert.ok(city.land.channel.edge(...p)>.68,'Cauce en '+p)
        assert.ok(city.land.base(...p)>y-(speed?.18:.79),'Sin apoyo en '+p)
      }
    }
  })
}
