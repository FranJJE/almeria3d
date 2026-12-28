import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { salidaChicle } from '../src/chicles.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, offset, point } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const cruce=[230.648,143.33]

export function checkMendez(check,city,world,plan){
  const titulo=plan+' · Méndez Núñez · '
  const busca=nombre=>addressEntry(city,nombre,cruce)
  const salir=(sim,destino,fin)=>{
    assert.ok(sim.visit(destino,true) && sim.drive)
    assert.ok(!carCollision(city,...at(sim.car),sim.car.yaw))
    assert.ok(sim.walkPreview?.total<100)
    advance(sim,.4)
    sim.interact()
    advance(sim,1.67)
    assert.ok(!sim.drive && sim.route)
    follow(sim,sim.route.points.slice(1))
    assert.ok(!sim.goal && distance(at(sim.player),fin)<.19)
  }
  check(titulo+'El paseo entre Reyes y el 14 de Javier Sanz se retoma antes de subir la escalinata',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoMendez')
    assert.ok(a && beginActivity(s,a))
    assert.equal(a.start.corner,'MendezNunez')
    assert.equal(s.goal?.corner,'EscalinataSindical')
    assert.equal(Math.round(s.route?.total),118)
    const puntos=s.route.points,k=puntos.findIndex(p=>distance(p,cruce)<.1)
    assert.ok(k>1)
    for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i],true)
    follow(s,puntos.slice(1,k+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && t.route.total>28 && t.route.total<41)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),puntos.at(-1))<.17)
    assert.ok(t.walker.y-city.land.base(...at(t.walker))>.5)
    assert.ok(distance(busca('Javier Sanz 14').premise.wall,at(t.walker))<.7)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk && t.route.total>117)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),puntos[0])<.17)
    for(const k of ['EscalinataSindical','Chicles','CafeMendez']){
      const destino=districtEntry('Centro',k)
      salir(t,destino,t.resolve(destino).access)
    }
  })

  check(titulo+'Los portales y los escaparates a ambos lados conservan el paso a pie desde Javier Sanz',()=>{
    const sim=new Simulation(city)
    const puertas=['15','16','17','19','20','21'].map(n=>['Portal Méndez Núñez '+n,n])
    for(const [q,numero] of [...puertas,['Mamuhi','15'],['NAF NAF','17'],['Anglophone','18'],
      ['Chitón','19'],['Impasto','20'],['El Gato del Cabo','21'],['Calzados Trote','22'],
      ['El Mundo de las Chuches','23'],['Hortensia','25'],['XAXO','12'],['Lalá','12']]){
      const destino=busca(q),t=destino?.premise
      assert.equal(t?.number,numero,q)
      assert.equal(t.kind==='door',q.startsWith('Portal'),q)
      assert.ok(city.frontage[t.id]===t && t.arrival?.streetWalk,q)
      assert.equal(typeof t.modelo,'function',q)
      const ruta=t.arrival.streetWalk.points
      for(let j=2;j<ruta.length;j++)paso(city,ruta[j-1],ruta[j],true)
      salir(sim,destino,destino.access)
      assert.ok(sim.visit(destino,false) && distance(at(sim.player),destino.access)<.06,q)
    }
    assert.equal(busca('Chi Ton').premise.id,194)
    assert.equal(busca('Impasto Burgers').premise.id,1234)
    assert.equal(busca('Mundo de los chuches').premise.id,359)
    for(const key of ['MendezNunez','EscalinataSindical']){
      for(const q of ['XAXO','Lalá']){
        const meta=busca(q)
        assert.ok(sim.visit(districtEntry('Centro',key),false))
        sim.target(meta)
        const ruta=sim.route.points
        for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i],true)
        follow(sim,ruta.slice(1))
        assert.ok(!sim.goal && distance(at(sim.player),meta.access)<.18)
      }
    }
  })

  check(titulo+'Se puede tomar un café en el 19 y ocupar las sillas libres de los tres locales',()=>{
    const sim=new Simulation(city),a=activityEntry(sim,'CafeMendez')
    assert.ok(a?.seat && beginActivity(sim,a))
    advance(sim,2)
    assert.ok(sim.walker.bench?.seat===a.seat && sim.interact())
    advance(sim,1.7)
    assert.ok(!sim.walker.bench)
    const sillas=city.cafeSeats.filter(s=>distance(at(s),[204,145])<15)
    assert.equal(sillas.length,8)
    for(const silla of sillas){
      const p=silla.cafe.stand
      assert.ok(!city.collision(...p,.338) && !city.net.surface(...p,.334,true))
      sim.placeWalker(...p,silla.yaw)
      assert.ok(sim.nearbyBench?.seat===silla && sim.interact())
      advance(sim,1.94)
      assert.ok(sim.walker.bench?.seat===silla)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(at(sim.walker),p)<.026)
    }
  })

  check(titulo+'La máquina de chicles entrega una sola bola por vuelta y libera la cámara al moverse',()=>{
    const m=city.chicles,acciones=[],textos=[]
    const sim=new Simulation(city)
    sim.event=k=>acciones.push(k)
    sim.announce=t=>textos.push(t)
    const a=activityEntry(sim,'Chicles')
    assert.ok(a && beginActivity(sim,a))
    assert.ok(sim.nearbyGumballs && !stopChoices(sim).length)
    assert.ok(city.collision(m.x,m.z,.18))
    const partes=world.movingParts.filter(t=>t.x===m.x && t.z===m.z)
    assert.equal(partes.length,2)
    for(const [sabor,nombre] of ['fresa','limón','manzana','mora','fresa'].entries()){
      const clicks=acciones.filter(k=>k==='click').length
      assert.ok(sim.interact() && sim.nearbyGumballs)
      assert.equal(sim.chicle.sabor,sabor%4)
      assert.ok(textos.at(-1).includes(nombre))
      advance(sim,.3)
      assert.ok(sim.interact())
      assert.equal(acciones.filter(k=>k==='click').length,clicks+1)
      const cam=sim.viewpoint(0,.52)
      assert.ok(cam.hideActor && cam.fov>1 && cam.chicle.sabor===sabor%4)
      for(const t of partes){
        const dibujar=c=>t.motions[0](c.time,null,c)
        const pose=dibujar(cam)
        assert.deepEqual(pose,dibujar(sim.viewpoint(0)))
        assert.ok(pose.every(Number.isFinite))
      }
      advance(sim,1.1)
    }
    sim.look(.3,.15)
    assert.ok(!sim.camera.chicles)
    sim.interact()
    sim.changeCamera()
    assert.ok(!sim.camera.chicles)
    advance(sim,1.3)
    sim.interact()
    advance(sim,.04,{right:1})
    assert.ok(!sim.camera.chicles)
    assert.ok(sim.visit(districtEntry('Centro','MendezNunez'),false))
    assert.ok(!sim.chicle && !sim.nearbyGumballs)
    sim.placeWalker(...offset([m.x,m.z],.829,-.334,m.giro),m.giro)
    assert.ok(!sim.nearbyGumballs)
  })

  check(titulo+'La rueda oculta los otros tres sabores al caer la bola en la bandeja',()=>{
    for(let sabor=0;sabor<4;sabor++){
      const centros=t=>Array.from({length:4},(_,i)=>point(salidaChicle(t,sabor),
        [Math.sin(i*Math.PI/2)*.129,0,Math.cos(i*Math.PI/2)*.129]))
      const fuera=p=>p[2]>.227
      assert.ok(!centros(.48).some(fuera))
      assert.equal(centros(.74).filter(fuera).length,1)
      assert.ok(centros(.74)[sabor][1]>centros(.808)[sabor][1])
      assert.ok(centros(.87)[sabor][1]>centros(.808)[sabor][1])
      const [x,y,z]=centros(1.37)[sabor]
      assert.ok(Math.abs(x)<.01 && Math.abs(y-.361)<.001 && z>.25 && z<.31)
      assert.ok(!centros(3.43).some(fuera))
    }
  })
}
