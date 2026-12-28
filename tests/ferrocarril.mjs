import assert from 'node:assert/strict'
import { activities, activityEntry, activityMatches, beginActivity } from '../src/actividades.js'
import { catalogue, roadBody } from '../src/body-spec.js'
import { carCollision } from '../src/driving.js'
import { addLocalMatches, addressEntry, directory } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { cornerMatches, terms } from '../src/search.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const hermandad='Casa Hermandad del Encuentro',dulces='Dulces Travesuras'
const mar='Pescadería La Mar Chica',goloso='El Rincón Goloso'
const nombres=[hermandad,'Portal Ferrocarril 13','Ferrocarril 15',dulces,'Portal Ferrocarril 65',mar,goloso]

export function checkFerrocarril(check,city){
  const busca=nombre=>addressEntry(city,nombre,[43,0])
  check('Ferrocarril · El portón granate está a la izquierda del 15 y las tres tiendas comparten el 65',()=>{
    const calle=directory(city).filter(t=>t.premise.street==='Calle Ferrocarril')
    const fichas=nombres.map(n=>busca(n).premise)
    for(const [i,t] of fichas.entries()){
      assert.equal(t.number,['13','13','15','65','65','65','65'][i])
      assert.ok(t.dx>.94 && typeof t.modelo==='function')
      assert.ok(city.frontage[t.id]===t && calle.some(item=>item.premise===t))
      const b=city.buildingAt(...t.wall,.052)
      assert.ok(b && [...b.facades.values()].some(fila=>fila.includes(t)))
      if(i)assert.ok(fichas[i-1].wall[0]<t.wall[0])
      assert.ok(!city.collision(...t.arrival.access,.38) && !city.net.surface(...t.arrival.access,.334,true))
    }
    const [casa,trece,quince,pasteleria,portal,pescado,rincon]=fichas
    assert.deepEqual([rincon,pasteleria,quince,trece].map(t=>t.id),[543,547,650,3175])
    assert.ok(distance(casa.wall,[1010,598])<1 && distance(trece.wall,quince.wall)<8)
    for(const [a,b] of [[pasteleria,portal],[portal,pescado],[pescado,rincon]])assert.equal(a.r,b.l)
    assert.ok(distance(rincon.wall,[1161,626.6])<.2)
    for(const title of [hermandad,dulces,mar,goloso])assert.equal(city.frontage.filter(t=>t.title===title).length,1)
    assert.ok(!busca('Baterías Cazorla') && !city.frontage.some(t=>t.title==='Dulce Mar'))
    assert.equal(busca('Dulce Mar').premise.id,pasteleria.id)
    assert.equal(busca('La Mar Chica').premise.id,pescado.id)
    assert.equal(busca('Rincon goloso').premise.id,rincon.id)
    assert.equal(busca('Ferrocarril 65').premise.id,portal.id)
    assert.equal(busca('Calle Ferrocarril, 13').premise.id,trece.id)
    assert.equal(busca('Fisio10').premise.street,'Calle Amanecer')
    assert.equal(busca('Cajamar Jaén').premise.street,'Calle Jaén')
  })

  check('Ferrocarril · Intro abre la ficha escrita antes del paseo y conserva la ruta como alternativa',()=>{
    const sim=new Simulation(city),planes=activities(sim),aqui=at(sim.player)
    for(const [texto,nombre] of [[hermandad,hermandad],['Dulce Mar',dulces],[dulces,dulces],['La Mar Chica',mar],
      [goloso,goloso],['Ferrocarril 65','Calle Ferrocarril, 65'],['Paseo de Almería 27','Paseo de Almería, 27'],
      ['Neuroeducamos','Neuroeducamos'],['Psicología infantil','Neuroeducamos']]){
      const palabras=terms(texto),rutas=activityMatches(planes,palabras,'all',aqui)
      const lista=[...rutas,...cornerMatches(palabras,city).map(v=>v.item)]
      addLocalMatches(city,palabras,aqui,lista)
      const primero=lista[0]
      assert.equal(primero.name,nombre,texto)
      assert.ok(primero.premise && rutas.every(p=>lista.includes(p)))
      if(nombre===goloso)assert.ok(lista.some(p=>p.activity==='PaseoFerrocarril'))
      assert.ok(!lista.some(v=>v.rincon && v.access===primero.premise.arrival.access))
    }
  })

  check('Ferrocarril · Los destinos de una partida anterior conservan el GPS hasta la puerta correcta',()=>{
    const sim=new Simulation(city)
    sim.visit(busca(hermandad),false)
    const partida=snapshot(sim)
    for(const [name,p,nuevo] of [['Dulce Mar',[1148.5,629],dulces],[goloso,[1114.6,634.5],goloso],
      ['Baterías Cazorla',[1015.9,600.6],'Ferrocarril 15'],['Calle Ferrocarril, 13',[1004.8,595.5],'Ferrocarril 13']]){
      const t=new Simulation(city)
      t.resumeFrom(restorable({...partida,gps:{name,p}},city.map))
      const destino=busca(nuevo)
      assert.equal(t.goal?.premise?.id,destino.premise.id)
      assert.ok(t.route && distance(t.route.points.at(-1),destino.access)<.01)
      assert.ok(distance(at(sim.player),at(t.player))<.01)
    }
  })

  check('Ferrocarril · El paseo vuelve al 13 y recupera la partida entre los dos pasos de peatones',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoFerrocarril')
    assert.ok(a && beginActivity(s,a) && s.route?.guidedWalk)
    const {points,total}=s.route
    assert.ok(total>157 && total<161)
    const cruces=[]
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      paso(city,a,b)
      const n=Math.ceil(distance(a,b)/.11)
      for(let j=0;j<=n;j++){
        const p=along(a,b,j/n)
        const r=city.net.surface(...p,.334,true)
        if(!r)continue
        assert.ok(r.e.crossings?.some(d=>Math.abs(d-r.e.len*r.t)<1.6),'Fuera del paso en '+p)
        if(cruces.at(-1)!==r.e.road.name)cruces.push(r.e.road.name)
      }
    }
    assert.deepEqual(cruces,['Calle Andalucía','Calle Jaén'])
    follow(s,points.slice(1,8))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && t.route.total<74 && t.route.total>67)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),busca(goloso).access)<.17)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk && t.route.total>157)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),busca(hermandad).access)<.17)
  })

  check('Ferrocarril · Los doce coches libran los bajos y el GPS continúa a pie hasta cada puerta',()=>{
    const e=city.net.nearest(1010,603,{drive:true}).e
    assert.equal(e.road.name,'Calle Ferrocarril')
    for(let garage=0;garage<catalogue.length;garage++){
      const body=roadBody({garage})
      for(let d=0;d<e.len;d+=.49)
        assert.ok(!carCollision(city,...along(e.a,e.b,d/e.len),e.yaw,null,body),catalogue[garage].name)
    }
    for(const nombre of nombres){
      const s=new Simulation(city),destino=busca(nombre)
      assert.ok(s.visit(destino,true) && s.drive && s.walkPreview?.total<30,nombre)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
      advance(s,.4)
      s.interact()
      advance(s,1.67)
      assert.ok(!s.drive && s.route)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),destino.access)<.17)
      if(destino.premise.title)assert.ok(s.location.name.includes(destino.premise.title),nombre)
      if(nombre==='Portal Ferrocarril 65')assert.equal(s.location.name,'Ferrocarril, 65 · Portal')
    }
  })
}
