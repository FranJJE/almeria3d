import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { weigh } from '../src/balanza.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { Traffic } from '../src/traffic.js'
import { followPark } from '../src/paseo-vega.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Los Ángeles'
export function checkLlano(check,city,plan){
  const titulo=plan+' · Plaza de abastos de Los Ángeles · ',real=city.survey
  const vistas=['MercadoAngeles','NaveAngeles','LonjaAngeles','BalanzaAngeles']
  if(real)vistas.push('RamblaAngeles','BancoLopan','LlanoAmarillo','FrutaAngeles')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoAngeles',metros:real?221:26,fin:'BalanzaAngeles',vistas,
    cruces:real?['Calle Fernández Caballero','Calle Lopán','Calle Llano Amarillo']:[]})

  check(titulo+'Cada entrada comunica la plaza con los pasillos y la salida opuesta',()=>{
    const {p,puertas,y,luces}=city.abastosAngeles
    assert.equal(luces.length,real?7:2)
    for(const x of puertas){
      assert.ok(!city.collision(...p(x,0),.57))
      assert.ok(city.collision(...p(x+1.524,0),.35))
      paso(city,p(x,real?11.2:7.6),p(x,-2.681),true)
      const q=p(x,-4.615)
      assert.equal(city.hallAt(...q).name,'Mercado de Los Ángeles')
      assert.equal(walkLevel(city,...q),y)
    }
    const l=real?puertas[0]:-1.226,r=real?puertas.at(-1):1.226
    paso(city,p(l,-4.615),p(r,-4.615),true)
    if(real){
      const stop=city.transit.find(s=>s.ref===281)
      assert.ok(stop.lines.includes(18))
      const salida=city.vistasBarrio.get(barrio).get('RamblaAngeles')
      assert.ok(distance([stop.post.x,stop.post.z],salida.access)<2.79)
    }
  })

  if(real)check(titulo+'Desde la línea 18 se llega a los puestos por los pasos peatonales',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    const plaza=boardingPlaces(city).find(v=>v.platform.ref===281)
    const stop=plaza.platform,departure=stop.departures.find(d=>d.line===18)
    assert.ok(departure && s.visit({...plaza,departure},false))
    const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
    assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}))
    assert.ok(leavePassenger(s))
    const meta=activityEntry(s,'PaseoAngeles').goal
    s.target(meta)
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.nearbyScale===city.abastosAngeles.scale)
  })

  check(titulo+'Cada balanza conserva su cámara, los pedidos y la salida de su barrio',()=>{
    const s=new Simulation(city),balanza=activityEntry(s,'BalanzaAngeles')
    const {scale}=city.abastosAngeles
    assert.ok(balanza && beginActivity(s,balanza))
    assert.equal(s.weighing?.scale,scale)
    const camara=s.viewpoint(0,1.77)
    assert.ok(distance([camara.eye[0],camara.eye[2]],scale.face)<1.61)
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!t.weighing && t.nearbyScale===scale)
    assert.ok(t.interact() && !followPark(t))
    for(const pedido of ['01','012','001122']){
      for(const tipo of pedido)weigh(t.weighing,'fruit'+tipo)
      weigh(t.weighing,'weigh')
    }
    assert.ok(t.weighing.finished && followPark(t))
    assert.ok(!t.weighing && t.route?.guidedWalk)
    const meta=activityEntry(t,'PaseoAngeles').start
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),meta.access)<.17)
    assert.ok(beginActivity(t,activityEntry(t,'Balanza')))
    assert.equal(t.weighing.scale,city.quemadero.scale)
    assert.equal(t.weighing.index,0)
  })
}
