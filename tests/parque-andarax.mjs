import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { galleryEntry } from '../src/arrivals.js'
import { carCollision } from '../src/driving.js'
import { along, distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

const vista=key=>districtEntry('Vega de Acá',key)
const foto=key=>galleryEntry(new URLSearchParams({lugar:21,vista:key}))

export function checkParqueAndarax(check,city,plan){
  const titulo=plan+' · Parque del Andarax · '
  check(titulo+'El paseo del puente enlaza con la orilla, la escalera y la pérgola del templete',()=>{
    const sim=new Simulation(city)
    const paseo=activityEntry(sim,'PaseoAndarax')
    assert.equal(paseo.start.corner,'PuenteAndarax')
    assert.equal(paseo.goal.corner,'Templete')
    assert.ok(beginActivity(sim,paseo))
    assert.ok(sim.route.guidedWalk)
    const puntos=sim.route.points
    assert.ok(puntos.some(p=>distance(p,sim.resolve(foto('Orilla')).access)<1.76))
    follow(sim,puntos)
    assert.ok(distance(at(sim.player),sim.resolve(foto('Templete')).access)<.18)
    sim.target(vista('QuioscoMusica'))
    const suelo=sim.player.y
    assert.ok(sim.route?.guidedWalk)
    follow(sim,sim.route.points)
    advance(sim,.365)
    assert.ok(sim.player.y>suelo+1.211)
    const otra=new Simulation(city)
    otra.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(distance(at(otra.player),at(sim.player))<.021)
    assert.ok(Math.abs(otra.player.y-sim.player.y)<.03)
    otra.target(vista('BancoTemplete'))
    assert.ok(otra.route?.guidedWalk)
    follow(otra,otra.route.points)
    advance(otra,.333)
    assert.ok(otra.interact())
    advance(otra,2.13)
    assert.equal(otra.walker.bench?.seat,sim.resolve(vista('BancoTemplete')).seat)
    assert.ok(otra.interact())
    advance(otra,1.58)
    assert.ok(!otra.walker.bench && !city.collision(...at(otra.player),.355))
    assert.ok(sim.visit(paseo.goal,false))
    sim.target(paseo.start)
    assert.ok(sim.route?.guidedWalk)
    follow(sim,sim.route.points)
    assert.ok(distance(at(sim.player),sim.resolve(paseo.start).access)<.181)
  })

  check(titulo+'Las ramas del lago y la alameda mantienen el paso a pie y la llegada desde el coche',()=>{
    const sim=new Simulation(city),paseo=sim.resolve(vista('PuenteAndarax')).parkWalk
    const red=city.footpaths.find(r=>r.onCrossing===paseo.onCrossing)
    assert.ok(red && red.net.edges.length>50)
    for(const {a,b} of red.net.edges){
      const n=Math.ceil(distance(a,b)/.19)
      let y=walkLevel(city,...a)
      for(let i=0;i<=n;i++){
        const [x,z]=along(a,b,i/n),h=walkLevel(city,x,z)
        assert.ok(!city.collision(x,z,.401) && Math.abs(y-h)<.221,[x,z,h-y].join(' '))
        assert.ok(!city.net.surface(x,z,.327,true) || paseo.onCrossing(x,z))
        y=h
      }
    }
    const visitas=[foto('Templete'),foto('Orilla'),...['BancoTemplete','Buganvillas','Cactus','Merendero','QuioscoMusica'].map(vista)]
    if(city.survey)visitas.push(vista('NorteAndarax'),foto('Isla'),foto('Patos'))
    for(const lugar of visitas){
      const p=sim.resolve(lugar),nombre=lugar.corner||lugar.variant
      assert.equal(p.key,nombre)
      assert.ok(p.continueOnFoot && p.streetWalk?.points.length>1,nombre)
      assert.ok(distance(p.streetWalk.points.at(-1),p.access)<.09)
      assert.ok(sim.visit(lugar,false) && distance(at(sim.player),p.access)<.021,nombre)
      if(nombre==='Buganvillas'){
        const [x,z]=p.access,h=walkLevel(city,x,z)
        assert.ok(city.belowCeiling(x,z,h+4,h)<h+2.7)
      }
      const enlace=lugar.variant?galleryEntry(new URLSearchParams({lugar:21,vista:nombre,coche:''})):lugar
      assert.ok(sim.visit(enlace,true) && sim.drive)
      assert.ok(distance(sim.walkPreview.points.at(-1),p.access)<.09)
      const {x,z,yaw}=sim.car
      assert.ok(city.net.surface(x,z,.39,true) && !carCollision(city,x,z,yaw),nombre)
      assert.ok(sim.walkPreview?.total>10,nombre)
    }
  })
}
