import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { galleryEntry } from '../src/arrivals.js'
import { along, distance, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { boardingPlaces } from '../src/platforms.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { libraryFrame } from '../src/ual-biblioteca.js'
import { onCampus } from '../src/ual-plan.js'
import { advance, follow } from './a-pie.mjs'

function libre(city,puntos){
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i],n=Math.ceil(distance(a,b)/.112)
    let y=walkLevel(city,...a)
    for(let j=1;j<=n;j++){
      const p=along(a,b,j/n),h=walkLevel(city,...p)
      assert.ok(!city.collision(...p,.338),'Obstáculo en '+p)
      assert.ok(Math.abs(y-h)<.22,'Salto al pisar '+p)
      y=h
    }
  }
}

export function checkCampus(check,city,plan){
  const vista=vista=>galleryEntry(new URLSearchParams({lugar:19,vista}))
  const base=city.survey?libraryFrame:[5346,1204,-.069]
  const q=(u,v)=>offset(base,u,v,base[2])
  check(plan+' · Campus de la UAL, puertas de la Biblioteca, rampa y patio',()=>{
    const sim=new Simulation(city)
    const limite=city.survey?55:38,puerta=city.survey?36.047:17.6795
    libre(city,[q(0,limite),q(0,-limite)])
    libre(city,[q(5.923,puerta+18.28),q(5.923,puerta+1.49),q(0,puerta+1.49),q(0,0)])
    for(const s of [-1,1])assert.equal(city.hallAt(...q(0,s*(puerta-4)))?.name,'Biblioteca Nicolás Salmerón')
    assert.ok(!city.hallAt(...q(0,0)))
    for(const clave of ['Aulario','Biblioteca']){
      const lugar=vista(clave),espera=city.entrances.get(19).views[clave].access
      assert.ok(sim.visit(lugar,false))
      assert.ok(distance(at(sim.player),espera)<.05)
      const partida=restorable(snapshot(sim),city.map)
      sim.visit(vista(''),false)
      sim.resumeFrom(partida)
      assert.ok(distance(at(sim.player),espera)<.07)
    }
  })
  check(plan+' · Campus de la UAL, paseo del Aulario III al patio, pausa y vuelta',()=>{
    const s=new Simulation(city),paseo=activityEntry(s,'PaseoCampus')
    assert.ok(paseo && beginActivity(s,paseo))
    const {points,total,guidedWalk}=s.route
    assert.ok(guidedWalk && Math.abs(total-(city.survey?329:155))<1)
    libre(city,points)
    follow(s,points.slice(1,Math.floor(points.length/2)+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route.guidedWalk && t.route.total<total)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),q(0,0))<.35)
    t.target(paseo.start)
    assert.ok(t.route.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),paseo.p)<.35)
  })
  check(plan+' · Campus de la UAL, al aparcar se mantiene el destino a pie',()=>{
    const s=new Simulation(city)
    for(const clave of ['Aulario','Biblioteca']){
      const lugar=galleryEntry(new URLSearchParams({lugar:19,vista:clave,coche:''}))
      assert.equal(lugar.variant,clave)
      assert.ok(s.visit(lugar,true))
      const meta=city.entrances.get(19).views[clave].access
      assert.ok(s.drive && s.walkPreview?.total<480)
      assert.ok(distance(s.walkPreview.points.at(-1),meta)<.05)
      advance(s,.34)
      s.interact()
      advance(s,1.66)
      assert.ok(!s.drive && s.route)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),meta)<.35)
    }
  })
  check(plan+' · Campus de la UAL, GPS entre los paseos y los edificios',()=>{
    const sim=new Simulation(city)
    sim.visit(vista(''),false)
    const destinos=['Biblioteca','Aulario']
    if(city.survey)destinos.push('PatioUAL','NorteUAL','FuenteUAL')
    for(const clave of destinos){
      const lugar=vista(clave),destino=sim.resolve(lugar)
      const ruta=sim.routeTo(destino)
      assert.ok(ruta.guidedWalk,clave)
      assert.ok(distance(ruta.points.at(-1),destino.access)<.05,clave)
      libre(city,ruta.points)
      sim.visit(lugar,false)
    }
    if(city.survey){
      const parada=boardingPlaces(city).find(item=>item.platform.ref===144)
      const acceso=onCampus(-4.35,172.265)
      const ruta=sim.routeTo({id:19,access:acceso})
      assert.ok(ruta.guidedWalk)
      libre(city,[...ruta.points,parada.access])
    }
  })
}
