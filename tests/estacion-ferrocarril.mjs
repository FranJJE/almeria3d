import assert from 'node:assert/strict'
import { galleryEntry } from '../src/arrivals.js'
import { places } from '../src/almeria.js'
import { footAccess } from '../src/enlaces-pie.js'
import { along, distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { advance, follow } from './a-pie.mjs'

const estacion=places[8],reloj={...estacion,variant:'Reloj'},anden={...estacion,variant:'Anden'}
const terminal=['Intermodal','Taquillas','Darsenas','PatioIntermodal'].map(k=>districtEntry('Oliveros',k))

function comprobar(city,points){
  let y=walkLevel(city,...points[0])
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.119)
    for(let j=1;j<=n;j++){
      const q=along(a,b,j/n),nivel=walkLevel(city,...q)
      assert.equal(city.collision(...q,.346),null,'Paso ocupado en '+q)
      assert.ok(Math.abs(nivel-y)<.218,'Desnivel en '+q)
      y=nivel
    }
  }
}

export function checkEstacionHistorica(check,city,world,plan){
  const titulo=plan+' · Estación histórica · '
  check(titulo+'El paseo del andén a las taquillas pasa por el reloj, se reanuda y se desanda',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'PaseoEstaciones')
    assert.ok(item?.category==='walk' && beginActivity(sim,item))
    const {points,total}=sim.route
    assert.ok(sim.route.guidedWalk && Math.abs(total-(city.survey?171:183))<.5)
    for(const sitio of [anden,reloj,estacion,terminal[0],terminal[1]]){
      const acceso=sim.resolve(sitio).access
      assert.ok(points.some(p=>distance(p,acceso)<.025))
    }
    comprobar(city,points)
    follow(sim,points.slice(1,9))
    sim.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(sim.route?.guidedWalk && sim.goal.key==='Taquillas' && sim.route.total<total)
    follow(sim,sim.route.points.slice(1))
    assert.ok(!sim.goal && distance(at(sim.player),item.goal.access)<.16)
    sim.target(districtEntry('Oliveros','AndenHistorico'))
    assert.ok(sim.route?.guidedWalk && Math.abs(sim.route.total-total)<.2)
    follow(sim,sim.route.points.slice(1))
    assert.ok(!sim.goal && distance(at(sim.player),item.p)<.16)
  })

  check(titulo+'La foto del reloj o del andén sigue marcada al salir del coche y guardar',()=>{
    const fotos=['Anden','Reloj'].map(k=>galleryEntry(new URLSearchParams('lugar=8&vista='+k+'&coche')))
    assert.deepEqual(fotos.map(v=>v.variant),['Anden','Reloj'])
    for(const sitio of [estacion,...fotos,...terminal,districtEntry('Oliveros','AndenHistorico'),districtEntry('Oliveros','EstacionNoche')]){
      const sim=new Simulation(city),referencia=sim.resolve(sitio)
      const nombre=referencia.description||referencia.name
      assert.ok(sim.visit(sitio,true))
      advance(sim,.35)
      assert.ok(sim.walkPreview?.total<241,nombre)
      comprobar(city,sim.walkPreview.points)
      sim.interact()
      advance(sim,1.66)
      const s=new Simulation(city)
      s.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!s.drive && s.goal && s.route?.total<245,nombre)
      assert.ok(distance(s.goal.access,referencia.access)<.02,nombre)
      comprobar(city,s.route.points)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),referencia.access)<.16,nombre)
    }
  })

  check(titulo+'El reloj se ve entre los faroles y se puede pasar bajo la marquesina',()=>{
    const sim=new Simulation(city)
    const {x,y,z,point:p,front,scale}=city.station
    assert.ok(world.landmarks.some(t=>t.blend && Math.hypot(t.x-x,t.z-z)<.1))
    assert.ok(city.buildingAt(x,z,0,15*scale)?.monument)
    for(const signo of [-1,1]){
      assert.ok(city.collision(...p(signo*20.085,-7.111),.051))
      assert.equal(city.collision(...p(signo*20.609,-8.381),.428),null)
    }
    for(const u of [-4.25,0,4.25]){
      const q=p(u,-front-1.6)
      assert.equal(city.collision(...q,.36),null)
      const cota=city.belowCeiling(...q,Infinity,walkLevel(city,...q))
      // El límite del ojo incluye el margen de seguridad bajo el vuelo.
      assert.ok(cota>y+3.89*scale && cota<y+4.2*scale)
    }
    assert.ok(sim.visit(reloj,false))
    const [u,h,v]=sim.viewpoint(0).eye
    const centro=p(0,-front-.464)
    for(let i=0;i<60;i++){
      const t=i/60,q=along([u,v],centro,t)
      const o=city.objectAt(...q,.24)
      if(o)assert.ok(h+(y+8.086*scale-h)*t>walkLevel(city,...q)+o.height+.21)
    }
  })

  check(titulo+'El GPS une la plaza, el reloj y el andén con las cuatro vistas de la Intermodal',()=>{
    const sim=new Simulation(city)
    const puntos=[estacion,reloj,anden,...terminal]
    for(const origen of puntos){
      assert.ok(sim.visit(origen,false))
      const q=at(sim.player),calle=footAccess(city,sim.resolve(origen))
      assert.ok(calle && distance(calle.points.at(-1),q)<.06)
      comprobar(city,calle.points)
      for(const destino of puntos){
        if(origen===destino)continue
        const lugar=sim.resolve(destino),ruta=sim.routeTo(lugar,q)
        assert.ok(ruta && distance(ruta.points[0],q)<.06)
        assert.ok(distance(ruta.points.at(-1),lugar.access)<.06)
        if(origen===estacion && destino===terminal[0])assert.ok(ruta.total<85)
        if(origen===anden && destino===terminal[1])assert.ok(ruta.total<(city.survey?172:184))
        comprobar(city,ruta.points)
      }
    }
  })

  check(titulo+'Se puede retomar el paseo a taquillas y volver al andén por fuera del vestíbulo',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(anden,false))
    const inicio=at(sim.player)
    sim.target(terminal[1])
    const hasta=sim.goal.access,rumbo=sim.route.points
    follow(sim,rumbo.slice(0,Math.floor(rumbo.length/2)))
    const parada=at(sim.player),partida=restorable(snapshot(sim),city.map)
    assert.ok(sim.visit(estacion,true))
    sim.resumeFrom(partida)
    assert.ok(!sim.drive && distance(at(sim.player),parada)<.025)
    assert.equal(sim.goal.key,'Taquillas')
    follow(sim,sim.route.points)
    assert.ok(distance(at(sim.player),hasta)<.17)
    sim.target(anden)
    follow(sim,sim.route.points)
    assert.ok(!sim.room && distance(at(sim.player),inicio)<.17)
  })

  check(titulo+'La llegada antigua conserva el acceso a la calle al cargar la partida',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(estacion,false))
    assert.ok(!city.net.surface(...at(sim.player),.32,true))
    const q=city.survey?[690.74,571.91]:[691,578]
    sim.placeWalker(...q,.027)
    const datos=restorable(snapshot(sim),city.map)
    sim.visit(places[3],false)
    sim.resumeFrom(datos)
    assert.ok(!sim.drive && distance(at(sim.player),q)<.026)
    sim.target(terminal[0])
    assert.ok(sim.route && distance(sim.route.points.at(-1),sim.goal.access)<.08)
  })
}
