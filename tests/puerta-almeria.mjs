import assert from 'node:assert/strict'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow, advance } from './a-pie.mjs'

export function checkPuertaAlmeria(check,city,plan,paseo){
  const titulo=plan+' · Puerta de Almería · ',real=city.survey
  const b=city.buildings.find(o=>o.cotaPuerta!=null)
  check(titulo+'Desde el parque se entra al enclave y se cruza entre las torres hasta la factoría',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry('Casco histórico','PuertaAlmeria'),false))
    for(const texto of ['Factoría de salazones','Enclave Arqueológico Puerta de Almería'])
      assert.equal(addressEntry(city,texto,at(s.walker))?.key,'PuertaAlmeria',texto)
    const {x,z,yaw,w}=frente(contorno(b),real?4:3),p=(u,v)=>offset([x,z],u,v,yaw)
    const paso=real?12.828:5.687,eje=w*3.196/11.097
    const puntos=[p(eje,real?7.416:2.537),p(eje,-1.69),p(-.444,-1.69),p(-.444,-paso),
      p(-3.157,-paso),p(2.385,-paso),p(2.385,real?-18.225:-8.071)]
    for(let i=1;i<puntos.length;i++)paseo(city,puntos[i-1],puntos[i])
    const v=real?-7.659:-3.67
    for(const u of [-2.496,1.832])assert.ok(city.collision(...p(u,v),.235))
    assert.ok(city.collision(...p(-1.039,real?-16.442:-7.217),.324))
    s.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
    follow(s,puntos.slice(1))
    const otra=new Simulation(city)
    otra.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(distance(at(otra.walker),at(s.walker))<.07)
    follow(otra,puntos.slice(0,-1).reverse())
    assert.ok(!city.collision(...at(otra.walker),.331))
  })
  if(real)check(titulo+'La reja lateral cierra la escalera y el banco deja paso a la puerta',()=>{
    const s=new Simulation(city)
    const {x,z,yaw}=frente(contorno(b),4),p=(u,v)=>offset([x,z],u,v,yaw)
    for(const v of [3.58,6.821])paseo(city,p(-7.431,v),p(8.57,v))
    assert.ok(city.collision(...p(7.294,-.894),.332))
    const pie=p(-.898,1.753)
    s.placeWalker(...pie,yaw+Math.PI)
    assert.ok(s.nearbyBench && s.interact())
    advance(s,1.531)
    assert.ok(s.walker.bench && s.interact())
    advance(s,1.649)
    assert.ok(!s.walker.bench && Math.abs(walkLevel(city,...at(s.walker))-b.cotaPuerta)<.042)
  })
}
