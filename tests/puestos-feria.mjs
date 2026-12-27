import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { carCollision } from '../src/driving.js'
import { along, distance, offset } from '../src/math.js'
import { eastParking } from '../src/parking-estadio.js'
import { restorable, snapshot } from '../src/partida.js'
import { sidewalkPose } from '../src/paseantes.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vista=k=>districtEntry('La Goleta',k)
const puestos='PuestosFeria',churros='ChurrosFeria',parking='AparcamientoFeria'
const patos='BarracasFeria',castillo='FeriaInfantil'

function recuperar(sim){
  const copia=new Simulation(sim.city)
  copia.resumeFrom(restorable(snapshot(sim),sim.city.map))
  return copia
}

function camino(sim,clave,cruce){
  sim.target(vista(clave))
  const {points,guidedWalk}=sim.route
  assert.ok(guidedWalk,clave)
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.19)
    paso(sim.city,a,b)
    for(let j=0;j<=n;j++){
      const p=along(a,b,j/n)
      if(sim.city.net.surface(...p,.33,true))assert.ok(cruce(...p),'Fuera de la cebra en '+p)
    }
  }
  return points
}

export function checkPuestosFeria(check,city,world,plano){
  const titulo=plano+' · Puestos de la Feria · '
  check(titulo+'las señales del patito llevan del Estadio al castillo y de vuelta por la portada',()=>{
    const sim=new Simulation(city),plan=activityEntry(sim,'PaseoInfantil')
    assert.ok(beginActivity(sim,plan))
    assert.ok(sim.hour>21 && sim.route.guidedWalk)
    const {points,total}=sim.route,{signs,onCrossing}=plan.parkWalk
    assert.ok(signs.length && Math.abs(total-(city.survey?210:277))<1)
    assert.equal(plan.start.corner,parking)
    assert.equal(sim.goal.corner,castillo)
    const portada=points.findIndex(p=>distance(p,places[63].p)<.1)
    assert.ok(portada>0 && points.some(p=>distance(p,sim.resolve(vista(patos)).access)<.1))
    follow(sim,points.slice(1,portada+1))
    const copia=recuperar(sim)
    assert.ok(copia.route.guidedWalk && copia.route.total<total)
    assert.equal(copia.goal.corner,castillo)
    follow(copia,copia.route.points.slice(1))
    assert.ok(!copia.goal && distance(at(copia.player),points.at(-1))<.16)
    const vuelta=camino(copia,parking,onCrossing)
    assert.ok(Math.abs(copia.route.total-total)<.33)
    follow(copia,vuelta.slice(1))
    assert.ok(!copia.goal && distance(at(copia.player),plan.access)<.16)
  })

  check(titulo+'cada mostrador conserva el dependiente y comparte malla con las otras ventas del mismo oficio',()=>{
    const {objects,meshes}=world.fair
    const puestos=objects.filter(o=>o.far===374)
    assert.equal(puestos.length,city.survey?66:101)
    assert.equal(objects.filter(o=>o.far===685).length,city.survey?21:40)
    const tipos=[...meshes.keys()].filter(k=>k.startsWith('puestoFeria'))
    assert.ok(tipos.length>=7 && tipos.length<puestos.length/4)
    for(const k of tipos)assert.ok(meshes.has(k.replace('puesto','mostrador')))
    for(const {x,y,z,yaw} of puestos){
      assert.ok(objects.some(o=>o.far<60 && o.x===x && o.y===y && o.z===z && o.yaw===yaw))
      assert.equal(city.vendors.filter(p=>Math.hypot(p.x-x,p.z-z)<1.717).length,1)
    }
    const barracas=objects.filter(o=>o.far===264 || o.far===329)
    assert.equal(barracas.length,city.survey?35:11)
    for(const {x,y,z,yaw,far} of barracas){
      const b=city.buildingAt(x,z)
      assert.ok(b?.monument)
      for(const p of b.points){
        assert.ok(Math.abs(city.land.base(...p)-y)<.75)
        assert.ok(!city.net.surface(...p,.38))
      }
      const q=offset([x,z],0,far===264?3.58:6.11,yaw)
      assert.ok(!city.collision(...q,.356),'Mostrador en '+q)
    }
  })

  if(city.survey)check(titulo+'las reservas de Feria conservan los coches y el paso por los dos laterales del Estadio',()=>{
    const [x,z,a]=eastParking
    const aparcados=city.streetProps.filter(p=>{
      if(p.type!=='parked' || p.padHeight!==-.042)return false
      const [u,v]=offset([0,0],p.x-x,p.z-z,-a)
      return Math.abs(u)<105 && v>-159 && v<186
    })
    assert.equal(aparcados.length,204)
    for(const [u,v] of [[94.25,12.88],[94.07,173.46]])
      assert.ok(city.collision(...offset(eastParking,u,v,a),.118),'Señal de plazas reservadas')
    for(const u of [86.13,102.2])for(const [desde,hasta] of [[8,50],[55,179]]){
      for(let v=desde;v<hasta;v+=.62)for(const yaw of [a,a+Math.PI]){
        const p=offset(eastParking,u,v,a)
        assert.ok(!carCollision(city,...p,yaw),'Paso de coches en '+p)
      }
    }
  })

  check(titulo+'desde el aparcamiento por el paso de Árbol del Paraíso hasta los churros y vuelta',()=>{
    let sim=new Simulation(city)
    const cruce=sim.resolve(vista('PortadaFeria')).parkWalk.onCrossing
    const mesa=sim.resolve(vista(churros)),plaza=sim.resolve(vista(parking))
    assert.ok(sim.visit(vista(parking),false))
    const caminoMesa=camino(sim,churros,cruce)
    assert.ok(caminoMesa.some(p=>distance(p,places[63].p)<.1))
    assert.ok(Math.abs(sim.route.total-(city.survey?109.82:177.41))<.2)
    follow(sim,caminoMesa.slice(1,3))
    sim=recuperar(sim)
    assert.equal(sim.goal.corner,churros)
    follow(sim,sim.route.points.slice(1))
    advance(sim,.31)
    assert.equal(sim.nearbyBench?.seat,mesa.seat)
    assert.ok(sim.interact())
    advance(sim,3.8)
    assert.equal(sim.walker.bench?.seat,mesa.seat)
    assert.ok(sim.walker.bench.cafe && mesa.seat.cafe.churro)
    assert.ok(sim.interact())
    advance(sim,4.27)
    assert.ok(!sim.walker.bench && !city.collision(...at(sim.player),.36))
    follow(sim,camino(sim,parking,cruce).slice(1))
    assert.ok(distance(at(sim.player),plaza.access)<.16)
    const libres=city.cafeSeats.filter(p=>distance([p.x,p.z],mesa.access)<4.5)
    assert.equal(libres.length,4)
    for(const p of libres){
      sim.placeWalker(...p.cafe.stand,p.yaw)
      assert.equal(sim.nearbyBench?.seat,p)
      assert.ok(Math.abs(walkLevel(city,p.x,p.z)-p.y)<.012)
    }
  })

  check(titulo+'la actividad del café llega a la silla y el guardado deja al paseante al lado',()=>{
    const sim=new Simulation(city)
    const plan=activityEntry(sim,churros)
    assert.ok(plan?.seat && plan.seat===sim.resolve(vista(churros)).seat)
    assert.ok(sim.visit(plan.start,false))
    assert.equal(sim.walker.bench?.seat,plan.seat)
    assert.ok(sim.hour>21)
    advance(sim,2.4)
    const copia=recuperar(sim)
    assert.ok(!copia.walker.bench)
    assert.equal(copia.nearbyBench?.seat,plan.seat)
  })

  check(titulo+'los patitos enlazan con el castillo, la taquilla y las salidas desde el coche',()=>{
    const sim=new Simulation(city)
    const cruce=sim.resolve(vista('PortadaFeria')).parkWalk.onCrossing
    assert.ok(sim.visit(vista(puestos),false))
    for(const k of [patos,castillo,'Taquilla']){
      const puntos=camino(sim,k,cruce)
      if(city.survey && k==='Taquilla')assert.ok(puntos.some(p=>distance(p,[2938,518.47])<.1))
      follow(sim,puntos.slice(1))
      advance(sim,.32)
      assert.ok(!sim.goal && distance(at(sim.player),sim.resolve(vista(k)).access)<.16)
    }
    assert.ok(sim.canRide)
    for(const k of [parking,puestos,churros,patos,castillo]){
      assert.ok(sim.visit(vista(k),true) && sim.drive)
      assert.ok(!carCollision(city,...at(sim.car),sim.car.yaw))
      assert.ok(sim.walkPreview && sim.walkPreview.total<186)
      sim.interact()
      advance(sim,1.56)
      const copia=recuperar(sim)
      assert.ok(!copia.drive && copia.goal?.corner===k,k)
      follow(copia,copia.route.points.slice(1))
      advance(copia,.32)
      assert.ok(!copia.goal && distance(at(copia.player),sim.resolve(vista(k)).access)<.16,k)
    }
  })

  check(titulo+'las vallas dejan libres el carril bici, las calles de servicio y los pasos de la zona infantil',()=>{
    const tramos=city.promenades.filter(t=>t.x>2896 && t.x<2903 && t.z>272 && t.z<620)
    assert.equal(tramos.length,city.survey?5:2)
    for(const tramo of tramos)for(let d=0;d<tramo.lap;d+=.143){
      const {x,y,z}=sidewalkPose(tramo,d)
      assert.ok(!city.collision(x,z,.37) && !city.net.surface(x,z,.33,true))
      assert.ok(Math.abs(walkLevel(city,x,z)-y)<.006)
    }
    const vallas=city.survey?[[2869.66,356.72],[2876.147,454.71],[2855.062,583.576]]:
      [[2859.646,280.78],[2857.816,447.71]]
    for(const p of vallas)assert.ok(city.collision(...p,.128),'Tramo de verja en '+p)
    const cruces=city.survey?[[2837.92,212.85],[2857.99,414.95],[2852.22,516.07],
      [2816.37,211.11],[2902.92,256.188],[2923.815,415],[2923.423,518.47],[2898.26,407.754]]:
      [[2844,147.85],[2817,140.004],[2843.1,351.18]]
    const cruce=city.vistasBarrio.get('La Goleta').get('PortadaFeria').parkWalk.onCrossing
    for(const p of city.survey?[[2844,147.85],[2843.1,351.18]]:[[2837.92,212.85],[2857.99,414.95]]){
      assert.ok(!cruce(...p),'Paso de otro plano en '+p)
    }
    for(const p of cruces){
      assert.ok(cruce(...p),'Paso fuera del GPS en '+p)
      const bordillo=city.net.nearest(...p,{drive:true,radius:1})
      assert.ok(bordillo && !carCollision(city,...p,bordillo.e.yaw),'Cruce en '+p)
    }
    if(!city.survey)return
    for(const [a,b] of [[[2857.99,414.95],[2938,415]],[[2852.22,516.07],[2865.36,518.12]],
      [[2865.36,518.12],[2938,518.47]],[[2898.26,415],[2898.26,629.7]]])paso(city,a,b)
    const zona=([x,z])=>x>2817 && x<2895 && z>120 && z<635
    const bici=city.net.edges.filter(e=>e.road.hw==='cycleway' && (zona(e.a)||zona(e.b)))
    assert.equal(bici.length,112)
    for(const e of bici)for(let j=0;j<=e.len;j+=.25)for(const d of [-.51,0,.51]){
      const p=offset(along(e.a,e.b,j/e.len),d,0,e.yaw)
      assert.ok(!city.collision(...p,.34),'Bici bloqueada en '+p)
    }
  })
}
