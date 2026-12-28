import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { galleryEntry, otherViews } from '../src/arrivals.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { markerAt, orderedPlaces, visiblePlaces } from '../src/map-places.js'
import { along, distance } from '../src/math.js'
import { airStart } from '../src/panoramas.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { landmarksFor, terms } from '../src/search.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const nombre='Compañía de María',id=79
const enlace=(q='')=>galleryEntry(new URLSearchParams('lugar=79'+q))

export function checkCompania(check,city,plan){
  const titulo=plan+' · '+nombre+' · '
  check(titulo+'La ficha aparece una vez en Lugares y Patrimonio y se puede pulsar sobre el edificio',()=>{
    const s=new Simulation(city),lugar=s.resolve(enlace())
    assert.equal(places[78].name,'Llama y planta al viento')
    assert.equal(lugar.name,nombre)
    assert.equal(lugar.id,id)
    assert.ok(city.buildingAt(...lugar.p))
    for(const filtro of ['all','heritage','alpha','near','pending'])
      assert.equal(orderedPlaces(filtro,s).filter(p=>p.id===id).length,1,filtro)
    for(const q of [nombre,'compania maria','Edificio de la Compañía de María','Colegio de la Compañía de María','Orberá 35']){
      const resultados=landmarksFor(terms(q),city).map(v=>s.resolve(v))
      assert.equal(resultados[0]?.id,id,q)
      assert.equal(resultados.filter(v=>v.access===lugar.access).length,1,q)
    }
    const original=s.resolve(districtEntry('Centro','CompaniaMaria'))
    assert.equal(original.id,undefined)
    assert.equal(original.parkWalk.activity,'PaseoJavierSanz')
    assert.equal(addressEntry(city,nombre,[0,0]).access,lugar.access)
    assert.equal(original.access,lugar.access)
    if(city.survey)assert.deepEqual(airStart(s,lugar),airStart(s,original))
    for(const zoom of [.145,.35,1.35]){
      const xy=([x,z])=>[320+(x-lugar.p[0])*zoom,240+(z-lugar.p[1])*zoom]
      const hits=visiblePlaces(s,xy,640,480,zoom)
      assert.equal(markerAt(hits,320,240)?.id,id)
    }
    assert.ok(s.visit(lugar,false))
    advance(s,.25)
    assert.ok(s.found.has(id))
    assert.ok(!orderedPlaces('pending',s).some(p=>p.id===id))
  })

  check(titulo+'Entre la fachada y el portón el GPS cruza por las marcas en ambos sentidos',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(enlace(),false))
    for(const objetivo of [enlace('&vista=PuertaCompania'),enlace()]){
      s.target(objetivo)
      assert.ok(s.route?.guidedWalk)
      const {points}=s.route
      let cruza=false
      for(let i=1;i<points.length;i++){
        const n=Math.ceil(distance(points[i-1],points[i])/.134)
        for(let j=1;j<=n;j++){
          const q=along(points[i-1],points[i],j/n)
          const r=city.net.surface(...q,.328,true)
          if(!r)continue
          assert.ok(r.e.crossings?.some(d=>Math.abs(d-r.e.len*r.t)<1.55),String(q))
          cruza=true
        }
      }
      assert.ok(cruza)
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),s.resolve(objetivo).access)<.18)
    }
  })

  check(titulo+'Desde el coche se puede reanudar la guía a la fachada o al portón',()=>{
    const opciones=otherViews(places[id],city)
    const porton=opciones.find(v=>v.place.variant==='PuertaCompania')
    assert.equal(porton?.name,'Portón de la Compañía de María')
    for(const v of [enlace(),enlace('&vista=PuertaCompania&coche')]){
      const s=new Simulation(city),lugar=s.resolve(v)
      const clave=v.variant||'CompaniaMaria'
      assert.equal(lugar.access,s.resolve(districtEntry('Centro',clave)).access)
      assert.equal(lugar.variant,v.variant)
      assert.ok(s.visit(v,true))
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
      advance(s,.34)
      assert.ok(s.walkPreview && s.goal?.id===id)
      s.interact()
      advance(s,1.76)
      assert.ok(!s.drive && s.route?.guidedWalk)
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.equal(t.goal?.id,id)
      assert.equal(t.goal.variant,v.variant)
      assert.ok(t.route?.guidedWalk)
      follow(t,t.route.points.slice(1))
      advance(t,.3)
      assert.ok(!t.goal && distance(at(t.player),lugar.access)<.21)
      assert.ok(t.visit(v,false))
      assert.ok(distance(at(t.player),lugar.access)<.051)
    }
  })
}
