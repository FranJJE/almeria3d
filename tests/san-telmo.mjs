import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { galleryEntry, otherViews } from '../src/arrivals.js'
import { along, distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

const faro=places[17]
const enlace=vista=>galleryEntry(new URLSearchParams({lugar:17,vista}))
const vistas=['Subida','Reja','Bahia','Prismaticos']

function comprobar(city,ruta,destino){
  assert.ok(ruta && !ruta.drive && distance(ruta.points.at(-1),destino)<.02)
  let y=walkLevel(city,...ruta.points[0])
  for(let i=1;i<ruta.points.length;i++){
    const a=ruta.points[i-1],b=ruta.points[i]
    const n=Math.ceil(distance(a,b)/.079)
    for(let k=1;k<=n;k++){
      const q=along(a,b,k/n),h=walkLevel(city,...q)
      assert.ok(!city.collision(...q,.354),q.join())
      assert.ok(Math.abs(h-y)<.208,q+' · '+y+' → '+h)
      y=h
    }
  }
}

export function checkSanTelmo(check,city,plan){
  check(plan+' · El paseo al faro sigue los rellanos al guardar y baja por los mismos peldaños',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoSanTelmo')
    assert.ok(a?.category==='walk' && beginActivity(s,a))
    const {points,total}=s.route
    assert.ok(s.route.guidedWalk && Math.round(total)===(city.survey?216:195))
    comprobar(city,s.route,s.resolve(enlace('Reja')).access)
    follow(s,points.slice(1,Math.floor(points.length/2)+1))
    s.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(s.route?.guidedWalk && s.route.total<total && s.goal.corner==='Reja')
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),a.goal.access)<.18)
    s.target(enlace('Subida'))
    assert.ok(s.route?.guidedWalk && Math.abs(s.route.total-total)<.2)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),a.p)<.18)
  })
  check(plan+' · Las vistas del faro y del mirador conservan el destino tras aparcar',()=>{
    const s=new Simulation(city)
    for(const k of ['',...vistas]){
      const lugar=galleryEntry(new URLSearchParams({lugar:17,vista:k,coche:''}))
      assert.deepEqual(lugar,k?enlace(k):faro)
      const destino=s.resolve(lugar)
      assert.ok(s.visit(lugar,true) && s.drive && s.walkPreview)
      comprobar(city,s.walkPreview,destino.access)
      s.interact()
      advance(s,1.67)
      comprobar(city,s.route,destino.access)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),destino.access)<.18 && !s.goal,k)
    }
    const noche=districtEntry('Barranco Caballar','LuzFaro')
    assert.ok(s.visit(noche,false) && s.hour>=20 && distance(at(s.player),s.resolve(faro).access)<.02)
  })
  check(plan+' · San Telmo mantiene una sola baliza y la escalera acaba en la reja cerrada',()=>{
    const sim=new Simulation(city)
    assert.equal(city.beacons.length,1)
    const [x,y,z]=city.beacons[0],entrada=sim.resolve(faro)
    assert.ok(distance([x,z],entrada.p)<.02 && Math.abs(y-77.123)<.027)
    assert.ok(city.buildingAt(x,z,.2) && city.buildingAt(x+12,z,.2))
    const opciones=otherViews(faro,city)
    for(const clave of vistas){
      const punto=sim.resolve(enlace(clave))
      assert.equal(opciones.find(o=>o.place.corner===clave)?.name,punto.description)
      assert.ok(sim.visit(enlace(clave),false))
      assert.ok(distance(at(sim.player),punto.access)<.02)
      assert.ok(sim.viewpoint(0).eye.every(Number.isFinite))
      if(clave==='Prismaticos')assert.ok(sim.nearbyScope)
    }
    const puerta=sim.resolve(enlace('Reja')),fin=puerta.access
    const base=puerta.streetWalk.points.at(-2),a=heading(base,fin)
    assert.ok(city.collision(...offset(fin,-1.62,0,a),.334))
    assert.ok(city.collision(...offset(fin,0,-1.724,a),.334))
    let anterior=walkLevel(city,...base),cuenta=0
    for(let i=1;i<=180;i++){
      const q=along(base,fin,i/180),h=walkLevel(city,...q)
      if(h-anterior>.1)cuenta++
      anterior=h
    }
    assert.equal(cuenta,22)
    assert.ok(anterior-walkLevel(city,...base)>3.7)
  })

  check(plan+' · San Telmo enlaza la carretera y las dos ramas a pie sin pasar por la batería',()=>{
    const sim=new Simulation(city)
    const mirador=districtEntry('Barranco Caballar')
    for(const destino of [faro,mirador,districtEntry('Barranco Caballar','Calle'),...vistas.map(enlace)]){
      const punto=sim.resolve(destino)
      assert.ok(sim.visit(destino,true))
      assert.ok(distance(at(sim.car),punto.carAccess)<2.57)
      sim.target(destino)
      comprobar(city,sim.parkingPreview(sim.goal,sim.route),punto.access)
      sim.interact()
      assert.ok(!sim.drive && sim.transfer)
      advance(sim,1.67)
      comprobar(city,sim.route,punto.access)
    }
    assert.ok(sim.visit(enlace('Subida'),false))
    for(const clave of ['Reja','Prismaticos']){
      const punto=sim.resolve(enlace(clave)),ruta=sim.routeTo(punto)
      comprobar(city,ruta,punto.access)
      if(clave==='Prismaticos')assert.ok(ruta.total<81)
      follow(sim,ruta.points.slice(1))
    }
    assert.ok(sim.nearbyScope)
    const vuelta=sim.resolve(enlace('Reja'))
    sim.target(enlace('Reja'))
    const guardada=restorable(snapshot(sim),city.map)
    assert.ok(sim.visit(faro,true))
    sim.resumeFrom(guardada)
    assert.ok(!sim.drive && sim.nearbyScope)
    assert.equal(sim.goal.corner,'Reja')
    comprobar(city,sim.route,vuelta.access)
    const antiguas=city.survey?[[-2496.347,1294.512],[-2491.514,1290.618]]:[[-2527.76,1300.326],[-2522.927,1296.432]]
    for(const p of [[-2505,1266],...antiguas]){
      const guardado=snapshot(sim)
      guardado.walker.x=p[0]
      guardado.walker.z=p[1]
      sim.resumeFrom(restorable(guardado,city.map))
      assert.ok(distance(at(sim.walker),p)<.026)
      comprobar(city,sim.route,vuelta.access)
    }
    if(city.survey){
      // En la antigua prolongación artificial el camino ocupaba parte
      // de la batería. Al recuperar allí, salir al sendero más próximo.
      const guardado=snapshot(sim),p=[-2495.237,1282.382]
      assert.ok(city.collision(...p,.338))
      Object.assign(guardado.walker,{x:p[0],z:p[1]})
      sim.resumeFrom(restorable(guardado,city.map))
      assert.ok(!sim.drive && !city.collision(...at(sim.player),.338))
      assert.ok(distance(at(sim.player),p)<16)
      comprobar(city,sim.route,vuelta.access)
    }
  })
}
