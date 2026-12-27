import assert from 'node:assert/strict'
import { activities, activityEntry, activityMatches, beginActivity } from '../src/actividades.js'
import { contact, freeStep, vehicleParts } from '../src/contactos.js'
import { distance, offset } from '../src/math.js'
import { ModeloTren } from '../src/modelo-tren.js'
import { restorable, snapshot } from '../src/partida.js'
import { avanceTren, colocarTren, cochesTren, puntoTren, rutaTren, tramoTren } from '../src/ruta-tren.js'
import { terms } from '../src/search.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'

const cerca=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' ≈ '+b)
function salir(city,traffic){
  const sim=new Simulation(city,{traffic})
  assert.ok(beginActivity(sim,activityEntry(sim,'TrenTuristico')))
  assert.ok(sim.passenger?.train)
  return sim
}

export function checkTrenTuristico(check,city,plan){
  const titulo=plan+' · Tren turístico · '
  check(titulo+'Tres postes, tres accesos libres y billete incluso sin tráfico',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.enabled=false
    const list=activities(sim)
    for(const text of ['trenecito','tren turístico','locomotora'])
      assert.equal(activityMatches(list,terms(text),'travel',at(sim.player))[0]?.activity,'TrenTuristico')
    const postes=city.streetProps.filter(o=>o.type==='paradaTren')
    assert.equal(postes.length,3)
    const destinos=['TrenRegente','TrenAlcazaba','TrenEstacion']
    for(const [i,key] of destinos.entries()){
      const item=activityEntry(sim,key)
      const poste=postes.find(p=>p.variant===i)
      assert.ok(distance(at(poste),item.p)<4.87)
      assert.ok(!city.net.surface(...item.p,.24,true))
      assert.ok(!city.collision(...item.p,.41))
      assert.ok(beginActivity(sim,item))
      assert.ok(sim.boarding?.train)
      assert.ok(distance(at(sim.player),item.p)<.02)
      const coche=at(sim.car),tren=sim.tren
      assert.equal(tren.coches.length,4)
      for(const c of tren.coches)assert.ok(!freeStep(sim,c.x,c.z))
      assert.ok(sim.interact())
      assert.equal(sim.passenger.stop.i,i)
      assert.equal(sim.passenger.next.i,(i+1)%3)
      assert.ok(sim.interact())
      assert.ok(!sim.passenger && !sim.drive)
      assert.ok(distance(at(sim.player),item.p)<.05)
      assert.deepEqual(at(sim.car),coche)
    }
  })
  check(titulo+'La máquina y los tres remolques caben en las curvas y llegan al mismo punto',()=>{
    const ruta=rutaTren(city)
    assert.ok(ruta.total>(city.survey?4800:3600))
    assert.ok(distance(puntoTren(ruta,-1),puntoTren(ruta,ruta.total-1))<.001)
    const tren={ruta,coches:cochesTren.map(()=>({}))}
    for(let d=0;d<ruta.total;d+=.68){
      colocarTren(city,tren,d)
      const c=tren.coches[2]
      assert.ok(city.net.surface(c.x,c.z,.04,true),'Fuera de la calzada en '+d)
      for(const z of [-1.6,0,1.6]){
        const p=offset(at(c),0,z,c.yaw)
        assert.ok(!city.collision(...p,1.025),'Obstáculo en '+p)
      }
      assert.ok(Math.max(Math.abs(c.pitch),Math.abs(c.roll))<.26)
      for(let j=1;j<tren.coches.length;j++){
        const a=tren.coches[j-1],b=tren.coches[j]
        const enganche=offset(at(a),0,cochesTren[j-1].largo/2,a.yaw)
        const lanza=offset(at(b),0,-cochesTren[j].largo/2,b.yaw)
        const gap=distance(enganche,lanza)
        assert.ok(gap>.69 && gap<1.46,'Enganche en '+d+' m · '+gap)
      }
    }
    for(const {i,s} of ruta.stops){
      const tramo=tramoTren(ruta,i)
      const t=tramo.horario.duracion
      assert.deepEqual(avanceTren(tramo,0),{s,speed:0})
      assert.deepEqual(avanceTren(tramo,t),{s:ruta.stops[i+1]?.s??ruta.total,speed:0})
      let v=0
      for(let j=.1;j<t;j+=.1){
        const {speed}=avanceTren(tramo,j)
        assert.ok(speed>0 && speed<=6.601 && Math.abs(speed-v)<.136)
        v=speed
      }
    }
  })
  check(titulo+'Pedir y cancelar parada, bajar con avance rápido, guardar y volver a subir',()=>{
    const sim=salir(city)
    const coche=at(sim.car),ruta=rutaTren(city)
    sim.update(4)
    assert.ok(!sim.passenger.wait && sim.passenger.vehicle.speed>0)
    sim.interact()
    assert.ok(sim.passenger.called)
    sim.interact()
    assert.ok(!sim.passenger.called)
    const primera=sim.passenger.stop
    for(let j=0;sim.passenger.stop===primera && j<1100;j++)sim.update(.05,{brake:true})
    assert.equal(sim.passenger.stop.i,1)
    assert.ok(sim.passenger.wait)
    sim.update(13)
    const saved=snapshot(sim),restaurado=new Simulation(city)
    restaurado.resumeFrom(restorable(saved,city.map))
    assert.ok(!restaurado.drive && !restaurado.passenger)
    assert.ok(distance(at(restaurado.walker),ruta.stops[1].p)<.06)
    assert.ok(distance(at(restaurado.car),coche)<.06)
    sim.interact()
    for(let j=0;sim.passenger && j<1700;j++)sim.update(.05,{brake:true})
    assert.ok(!sim.passenger)
    assert.ok(distance(at(sim.walker),ruta.stops[2].p)<.05)
    assert.ok(sim.boarding?.train && sim.interact())
    const tramo=sim.passenger.route
    sim.update(tramo.horario.duracion+3)
    assert.equal(sim.passenger.stop.i,0)
    assert.ok(sim.passenger.wait)
    cerca(sim.tren.recorrido,ruta.total)
    sim.update(12)
    sim.recover()
    assert.ok(distance(at(sim.walker),primera.p)<.05)
    assert.deepEqual(at(sim.car),coche)
  })
  check(titulo+'La máquina espera antes del cruce y vuelve a arrancar al despejar la calzada',()=>{
    const sim=salir(city)
    assert.ok(sim.interact())
    const {tren}=sim,maquina=tren.coches[0]
    const cruce=puntoTren(tren.ruta,tren.s+20)
    sim.placeWalker(...cruce,maquina.yaw)
    for(let i=0;i<30*23;i++)sim.update(1/30)
    assert.ok(tren.recorrido>2 && tren.recorrido<7.5)
    assert.equal(maquina.speed,0)
    assert.ok(distance(at(maquina),cruce)>cochesTren[0].largo/2+1.6)
    sim.placeWalker(...tren.stop.p,maquina.yaw)
    for(let i=0;i<30*6;i++)sim.update(1/30)
    assert.ok(tren.recorrido>20 && maquina.speed>0)
  })
  check(titulo+'Tres cámaras, ruedas y enganches sin adelantar ni un segundo al repetir el dibujo',()=>{
    const sim=salir(city)
    let uploads=0
    const model=new ModeloTren({upload:m=>{
      uploads++
      const {vertices,indices}=m.data()
      assert.ok(vertices.length && indices.length)
      return {id:uploads}
    }})
    const count=uploads
    const frame=()=>{
      const camera=sim.viewpoint(0,16/9),items=[],people={draw(){}}
      assert.ok(camera.eye.concat(camera.target).every(Number.isFinite))
      model.draw(items,sim.tren,people,sim.time,camera)
      for(const {model} of items)assert.ok(model.every(Number.isFinite))
      return items.map(o=>[o.mesh.id,...o.model])
    }
    const before=frame()
    assert.ok(before.length>=24)
    assert.deepEqual(frame(),before)
    assert.equal(sim.tren.recorrido,0)
    for(const i of [2,0,1]){
      sim.changeCamera()
      assert.equal(sim.passenger.view,i)
      assert.equal(sim.viewpoint(0,.61).inside,i!==1)
      assert.deepEqual(frame(),frame())
    }
    sim.update(9)
    assert.notDeepEqual(frame(),before)
    assert.equal(uploads,count)
  })
  check(titulo+'Misma posición a 30 y 120 Hz y paso libre en una salida con tráfico',()=>{
    const a=salir(city),b=salir(city)
    for(let i=0;i<30*18;i++)a.update(1/30)
    for(let i=0;i<120*18;i++)b.update(1/120)
    cerca(a.tren.recorrido,b.tren.recorrido)
    for(const [i,c] of a.tren.coches.entries()){
      assert.ok(distance(at(c),at(b.tren.coches[i]))<.001)
      assert.ok(!vehicleParts(a.car,true).some(v=>contact(c.huella,v)))
    }
    const traffic=new Traffic(city)
    const s=salir(city,traffic)
    for(let i=0;i<140;i++){
      s.update(1/24)
      for(const v of traffic.cars)for(const h of vehicleParts(v))
        assert.ok(!s.tren.coches.some(c=>contact(c.huella,h)))
    }
    assert.ok(s.tren.recorrido>2)
    assert.ok(s.visit({p:[1273,225]},false))
    assert.ok(!s.passenger && !s.tren && !traffic.tren)
  })
}
