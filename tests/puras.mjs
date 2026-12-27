import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { codoValente } from '../src/valente-plan.js'
import { bodySpec } from '../src/body-spec.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const sitio=key=>districtEntry('Casco histórico',key)

export function checkPuras(check,city,plan){
  check(plan+' · Las Puras · Buscar las fachadas y llegar al pie de cada una desde el coche',()=>{
    const s=new Simulation(city)
    const vistas=[['LasPuras','Convento de las Puras'],['CasaValente','Casa del poeta José Ángel Valente']]
    if(city.survey)vistas.push(['CompasPuras','Compás de las Puras'])
    for(const [key,nombre] of vistas){
      const destino=sitio(key),v=s.resolve(destino)
      assert.equal(addressEntry(city,nombre,[0,0])?.corner,key)
      assert.ok(v.access && v.face && v.carAccess && v.streetWalk)
      assert.ok(!city.net.surface(...v.access,.365,true))
      assert.ok(s.visit(places[47],true))
      s.target(destino)
      assert.ok(s.route?.drive && distance(s.route.points.at(-1),v.carAccess)<.1)
      assert.ok(s.visit(destino,true))
      const car=at(s.car)
      assert.ok(!carCollision(city,...car,s.car.yaw))
      s.interact()
      advance(s,2.1)
      assert.ok(!s.drive && s.route?.guidedWalk)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.walker),v.access)<.176)
      assert.deepEqual(at(s.car),car)
    }
    const portal=addressEntry(city,'José Ángel Valente 7',[0,0])
    if(!city.survey){
      assert.equal(portal.corner,'CasaValente')
      return
    }
    assert.equal(portal.premise.kind,'door')
    assert.deepEqual(portal.access,s.resolve(sitio('CasaValente')).access)
    assert.ok(distance(portal.face,portal.premise.wall)<.211)
    const tramos=city.net.names.get('Calle José Angel Valente').edges
    for(const e of tramos){
      assert.ok(e.road.oneway)
      for(let d=2.75;d<e.len-2.75;d+=.391)
        assert.ok(!carCollision(city,...along(e.a,e.b,d/e.len),e.yaw))
    }
    // Al girar bajo la torre, el morro barre el borde del atrio y la
    // trasera se acerca a la esquina de los balcones. Probar ambos lados.
    const [antes,recorte,despues]=tramos.slice(-3),codo=codoValente
    assert.ok(recorte.len>3 && recorte.len<4)
    for(let i=0;i<=60;i++){
      const p=along(recorte.a,recorte.b,i/60)
      assert.ok(!carCollision(city,...p,recorte.yaw,null,bodySpec(7)))
    }
    for(const d of [4,6]){
      const a=offset(codo,0,d,antes.yaw),b=offset(codo,0,-d,despues.yaw)
      for(let j=0;j<=36;j++){
        const t=j/36,x=along(a,codo,t),z=along(codo,b,t)
        assert.ok(!carCollision(city,...along(x,z,t),heading(x,z)))
      }
    }
  })

  if(city.survey)check(plan+' · Las Puras · Del portón de Cervantes al fondo del compás y de vuelta',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(sitio('CompasPuras'),false))
    const inicio=at(s.player),pasillo=[[-294.95,75.264],[-310.612,75.349]]
    paso(city,inicio,pasillo[0],true)
    paso(city,...pasillo,true)
    follow(s,pasillo)
    follow(s,[pasillo[0],inicio])
    assert.ok(distance(at(s.walker),inicio)<.173)
    for(const [key,p] of [['LasPuras',[-324.621,124.177]],['CasaValente',[-364.639,108.141]]]){
      const v=s.resolve(sitio(key))
      paso(city,v.access,p,key==='LasPuras')
      assert.ok(s.visit(sitio(key),false))
      follow(s,[p,v.access])
    }
  })

  check(plan+' · Las Puras · Guardar el paseo, seguir a la Casa del Poeta y regresar por Valente',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoPuras')
    assert.ok(a && beginActivity(s,a))
    assert.ok(s.route?.guidedWalk)
    const {points}=s.route
    // Sólo los cruces perpendiculares ante la iglesia y la casa dejan la acera.
    for(let i=1;i<points.length;i++){
      const cruzar=i===points.length-1 || city.survey && i===2
      paso(city,points[i-1],points[i],!cruzar)
    }
    follow(s,points.slice(1,1+Math.floor(points.length/2)))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.equal(t.goal?.corner,'CasaValente')
    assert.ok(t.route?.guidedWalk)
    const car=at(t.car)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.walker),points.at(-1))<.173)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.walker),points[0])<.173)
    assert.deepEqual(at(t.car),car)
  })
}
