import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { carCollision } from '../src/driving.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { addressEntry, directory, shopAccess } from '../src/map-fronts.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

function transitable(city,puntos,acera=false){
  for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i],acera)
}

export function checkRefugios(check,city,plan){
  const sitio=key=>districtEntry('Centro',key)
  check(plan+' · Refugios · El acceso del pabellón conserva la plaza, los locales y la sala del Cervantes',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.refugio)
    assert.ok(r)
    if(city.survey){
      assert.equal(s.resolve(districtEntry('Centro','Palco')).roomId,districtRooms.theatre)
      for(const nombre of ['La Castiza','El Rinconcillo']){
        const local=directory(city).find(t=>t.name===nombre)
        assert.ok(local,nombre)
        const pared=city.buildingAt(...local.p,.14)
        assert.equal(pared?.type,'commercial',nombre)
        const visita=shopAccess(city,local)
        assert.ok(visita.access && !city.collision(...visita.access,.335),nombre)
      }
    }
    assert.ok(s.visit(sitio('Refugios'),false))
    assert.ok(!s.room)
    const car=at(s.car)
    for(let i=0;i<180&&!s.doorway;i++)s.update(1/30,{forward:1,run:true})
    assert.equal(s.doorway?.id,r.id)
    assert.ok(s.interact())
    assert.equal(s.room?.id,r.id)
    assert.equal(r.deck,9)
    assert.ok(!s.found.has(r.id))
    const back=new Simulation(city)
    back.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!back.room && !city.collision(...at(back.walker),.34))
    assert.ok(distance(at(back.walker),r.doors[0])<2.71)
    assert.deepEqual(at(s.car),car)
    for(const key of ['VestibuloRefugios','GaleriaRefugios','Despensa','Quirofano']){
      assert.ok(s.visit(sitio(key),false),key)
      assert.equal(s.room?.id,r.id,key)
      const p=r.arrivals[key]||r.entry
      assert.ok(distance(at(s.walker),r.point(...p))<.002,key)
      assert.equal(r.deck,p[4]||0,key)
      if(key==='Despensa'||key==='Quirofano'){
        for(let i=0;i<25;i++)s.update(1/30,{forward:1,run:true})
        assert.ok(r.local(...at(s.walker))[0]<-1.812,key)
      }
      assert.ok(s.leaveRoom())
    }
  })
  check(plan+' · Refugios · Por la plaza hasta el quiebro del portón y desde Cazard entre los bolardos',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.refugio)
    for(const [clave,alias,lado] of [['PabellonRefugios','Pabellón de los Refugios',0],
      ['SalidaRefugios','Salida General Tamayo',1]]){
      const visita=sitio(clave),desde=s.resolve(visita),umbral=r.doors[lado].slice(0,2)
      assert.equal(addressEntry(city,alias,[0,0])?.corner,clave)
      paso(city,desde.access,umbral,true)
      assert.ok(s.visit(visita,false))
      for(let i=0;i<120&&!s.doorway;i++)s.update(1/30,{forward:1,run:true})
      assert.ok(s.doorway===r && s.interact() && s.room===r)
      assert.ok(Math.abs(r.local(...at(s.walker))[1])>254)
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!t.room && !city.collision(...at(t.walker),.34) && distance(at(t.walker),umbral)<2.71)
    }
    const meta=activityEntry(s,'sala-1006'),plaza=s.resolve(sitio('Refugios'))
    const esquina=s.resolve(sitio('PabellonRefugios'))
    const puntos=[plaza,esquina,meta]
    for(const desde of puntos)for(const hasta of puntos){
      if(desde===hasta)continue
      const ruta=s.planRoute(hasta,desde.access,false)
      assert.ok(ruta && ruta.total<(city.survey?22:10))
      transitable(city,ruta.points,true)
      assert.ok(distance(ruta.points.at(-1),hasta.access)<.01)
    }
  })
  if(city.survey)check(plan+' · Refugios · Salir a Pablo Cazard junto al lucernario sin rodear el teatro',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.refugio)
    const puerta=r.doors[1].slice(0,2)
    assert.ok(s.travel(...puerta,false) && s.interact() && s.room===r && s.leaveRoom())
    for(const clave of ['PabloCazard','SalidaRefugios','PabloCazard']){
      const destino=s.resolve(sitio(clave))
      s.target(destino)
      const ruta=s.route
      assert.ok(ruta && ruta.total<27)
      transitable(city,ruta.points,true)
      follow(s,ruta.points.slice(1))
      assert.ok(distance(at(s.walker),destino.access)<.17)
    }
  })
  check(plan+' · Refugios · El GPS enlaza coche y pasarela incluso al cargar la partida',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.refugio)
    const sala=activityEntry(s,'sala-1006')
    for(const nombre of ['GaleriaRefugios','Despensa','Quirofano']){
      const destino=activityEntry(s,nombre)
      assert.deepEqual(destino.access,sala.access)
      assert.equal(destino.streetWalk,sala.streetWalk)
    }
    for(const clave of ['PabellonRefugios','SalidaRefugios','Refugios']){
      const visita=sitio(clave),meta=clave==='Refugios'?sala:s.resolve(visita)
      assert.ok(meta.continueOnFoot && meta.streetWalk)
      transitable(city,meta.streetWalk.points)
      assert.ok(s.visit(visita,true) && !carCollision(city,s.car.x,s.car.z,s.car.yaw))
      s.target(meta)
      const previa=s.parkingPreview(s.goal,s.route)
      assert.ok(previa && distance(previa.points.at(-1),meta.access)<.02)
      transitable(city,previa.points)
      s.interact()
      advance(s,1.56)
      const coche=at(s.car)
      assert.ok(!s.drive && s.route)
      transitable(city,s.route.points)
      if(meta===sala){
        follow(s,s.route.points.slice(1,-1))
        s.resumeFrom(restorable(snapshot(s),city.map))
        assert.ok(s.route && distance(at(s.car),coche)<.024)
        transitable(city,s.route.points)
      }
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.walker),meta.access)<.173)
      if(meta===sala)assert.ok(s.interact() && s.room===r)
    }
    const cristal=r.point(0,254)
    follow(s,[cristal,r.point(-1.69,254),r.point(2.159,254),cristal])
    assert.equal(r.deck,9)
    assert.ok(r.blocked(...r.point(-2.649,254.925),.32))
    assert.ok(r.blocked(...r.point(3.64,254.614),.32))
  })
  check(plan+' · Refugios · Atravesar las dos escaleras, la galería y las puertas en ambos sentidos',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.refugio)
    assert.equal(r.doors.length,2)
    for(const [lado,hz] of [[0,30],[1,60]]){
      const [x,z]=r.doors[lado]
      assert.ok(!city.collision(x,z,.35))
      assert.ok(!city.net.surface(x,z,.36,true))
      assert.ok(s.travel(x,z,false) && s.interact())
      assert.equal(s.room?.id,r.id)
      assert.equal(r.deck,9)
      const car=at(s.car)
      let bajo=0,anterior=r.deck
      for(let i=0;i<hz*102 && s.exitDoor!==1-lado;i++){
        s.update(1/hz,{forward:1,run:true})
        assert.ok(Math.abs(r.deck-anterior)<.201)
        anterior=r.deck
        if(r.deck===0)bajo++
        if(i%4===0){
          const [u,h,v]=s.viewpoint(.01).eye
          assert.ok([u,h,v].every(Number.isFinite))
          assert.ok(!r.blocked(u,v,.01,h),'Cámara en '+r.local(u,v))
        }
      }
      assert.ok(bajo>hz*71)
      assert.equal(r.deck,9)
      assert.equal(s.exitDoor,1-lado)
      assert.ok(s.interact() && !s.room)
      assert.ok(distance(at(s.walker),r.doors[1-lado])<2.41)
      assert.ok(!city.collision(...at(s.walker),.34))
      assert.deepEqual(at(s.car),car)
    }
  })
}
