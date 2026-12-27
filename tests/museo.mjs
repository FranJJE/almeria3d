import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const zona=clave=>districtEntry('Altamira',clave)

function recorrer(city,puntos,acera=false){
  for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i],acera)
}

export function checkMuseo(check,city,plan){
  const titulo=plan+' · Museo de Almería · ',real=city.survey
  const sala=city.rooms.get(districtRooms.museum)
  const frente=real?[727.18,144.075,2.013024256224231]:[756.321,146.183,1.5492169432283618]
  const p=(u,v)=>offset(frente,u,v,frente[2])
  check(titulo+'El acceso de Altamira mantiene la calle y añade las vistas de la plaza',()=>{
    const s=new Simulation(city)
    assert.equal(s.resolve(zona()).roomId,districtRooms.museum)
    assert.deepEqual(s.resolve(zona('Calle')).access,real?[588.86,-6.13]:[577.72,46.86])
    for(const nombre of ['Museo de Almería','Museo Arqueológico de Almería','Plaza del Museo'])
      assert.equal(addressEntry(city,nombre,[0,0])?.corner,'PlazaMuseo',nombre)
    const claves=['PlazaMuseo']
    if(real)claves.push('RondaMuseo')
    for(const clave of claves){
      const visita=zona(clave),destino=s.resolve(visita)
      assert.equal(destino.key,clave)
      assert.ok(s.visit(visita,false) && distance(at(s.walker),destino.access)<.02)
      assert.ok(!city.net.surface(...at(s.walker),.334,true))
      const [x,,z]=s.viewpoint(.01).eye
      assert.ok(distance([x,z],at(s.walker))>2.31)
      assert.ok(s.visit(visita,true) && !carCollision(city,s.car.x,s.car.z,s.car.yaw))
      if(destino.streetWalk)recorrer(city,destino.streetWalk.points)
    }
    assert.ok(s.visit(zona(),false))
    for(let i=0;i<600 && !s.doorway;i++)s.update(1/60,{forward:1,run:true})
    assert.ok(s.doorway===sala && s.interact() && s.room===sala)
    assert.ok(s.interact() && !s.room && !city.collision(...at(s.walker),.346))
  })

  check(titulo+'El GPS enlaza coche, plaza y puerta de sala-1001 y vuelve a pie tras guardar',()=>{
    const s=new Simulation(city),meta=activityEntry(s,'sala-1001')
    assert.ok(meta?.continueOnFoot && meta.category==='culture')
    assert.deepEqual(meta.access,sala.doors[0].slice(0,2))
    if(real)assert.equal(city.net.nearest(...meta.carAccess,{drive:true}).e.road.name,'Calle Hermanos Pinzón')
    const destinos=[meta,s.resolve(zona('PlazaMuseo'))]
    if(real)destinos.push(s.resolve(zona('RondaMuseo')))
    for(const destino of destinos){
      assert.ok(s.visit(destino===meta?zona():destino,true))
      s.target(destino)
      const previa=s.parkingPreview(s.goal,s.route)
      assert.ok(previa && distance(previa.points.at(-1),destino.access)<.01)
      recorrer(city,previa.points)
      s.interact()
      advance(s,1.56)
      assert.ok(!s.drive && s.route)
      const coche=at(s.car)
      recorrer(city,s.route.points)
      const tramo=s.route.points.slice(1,Math.max(2,Math.floor(s.route.points.length/2)))
      follow(s,tramo)
      s.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(s.route && distance(s.route.points.at(-1),destino.access)<.02)
      assert.ok(distance(at(s.car),coche)<.024)
      recorrer(city,s.route.points)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.walker),destino.access)<.173)
      if(destino===meta)assert.ok(s.interact() && s.room===sala)
    }
  })

  check(titulo+'El GPS une la plaza y el porche en ambos sentidos sin salir a la calzada',()=>{
    const s=new Simulation(city)
    const puntos=[s.resolve(zona()),s.resolve(zona('PlazaMuseo')),activityEntry(s,'sala-1001')]
    const unir=(desde,hasta,max)=>{
      const ruta=s.planRoute(hasta,desde.access,false)
      assert.ok(ruta && ruta.total<max && distance(ruta.points.at(-1),hasta.access)<.02)
      recorrer(city,ruta.points,true)
    }
    for(const a of puntos)for(const b of puntos)if(a!==b)unir(a,b,real?36:14)
    if(!real)return
    const ronda=s.resolve(zona('RondaMuseo'))
    const norte=p(-29.991,-73.294),sur=p(-29.991,-55.296)
    const cruce=city.net.nearest(...p(-29.991,-64.452),{drive:true,radius:1})
    assert.ok(cruce.e.crossings.some(d=>Math.abs(d-cruce.t*cruce.e.len)<.1))
    for(const punto of puntos){
      unir({access:p(-27.827,-55.296)},punto,125)
      for(const [a,b] of [[ronda,punto],[punto,ronda]]){
        const ruta=s.planRoute(b,a.access,false)
        assert.ok(ruta.total<170)
        for(let i=1;i<ruta.points.length;i++){
          const [l,r]=ruta.points.slice(i-1,i+1)
          const cruza=distance(l,norte)+distance(r,sur)<.03 || distance(r,norte)+distance(l,sur)<.03
          paso(city,l,r,!cruza)
        }
      }
    }
  })

  check(titulo+'Las visitas de las galerías empiezan a la altura de sus vitrinas',()=>{
    for(const [key,nivel] of [['LosMillares',4.32],['ElArgar',8.64],['RomaAlmeria',8.64]]){
      const s=new Simulation(city),plan=activityEntry(s,key)
      assert.ok(plan && beginActivity(s,plan))
      assert.equal(s.room,sala)
      assert.ok(Math.abs(s.room.deck-nivel)<.001)
      const inicio=at(s.player)
      assert.ok(!sala.blocked(...inicio))
      advance(s,.27,{forward:1})
      assert.ok(distance(at(s.player),inicio)>.2)
      assert.ok(Math.abs(s.room.deck-nivel)<.001)
      assert.ok(s.visit(zona(key),false))
      assert.equal(s.room,sala)
      assert.ok(distance(at(s.player),inicio)<.02)
      assert.ok(Math.abs(s.room.deck-nivel)<.001)
      assert.ok(s.visit(zona(key),true) && s.drive && !s.room)
      assert.ok(s.walkPreview?.total<65,key)
    }
  })

  check(titulo+'La segunda planta y la posición ante el museo sobreviven a la recarga',()=>{
    const s=new Simulation(city),meta=activityEntry(s,'sala-1001')
    assert.ok(beginActivity(s,meta) && s.room===sala)
    assert.ok(!s.found.has(sala.id))
    for(const [x,z,giro,alto] of [[8.5,8,0,4.32],[-8.5,-8,Math.PI,8.64]]){
      s.placeWalker(...sala.point(x,z),sala.yaw+giro)
      s.resetCamera()
      advance(s,7.36,{forward:1})
      assert.ok(Math.abs(sala.deck-alto)<.01)
    }
    const punto=at(s.walker),guardada=restorable(snapshot(s),city.map)
    const otra=new Simulation(city)
    otra.resumeFrom(s)
    assert.ok(otra.room===sala && Math.abs(otra.room.deck-8.64)<.001)
    assert.ok(distance(at(otra.walker),punto)<.01)
    // El guardado persistente del juego devuelve al umbral exterior.
    otra.resumeFrom(guardada)
    assert.ok(!otra.room && otra.doorway===sala)
    assert.ok(!city.collision(...at(otra.walker),.342) && otra.interact() && otra.room===sala)
    otra.placeWalker(...sala.point(0,16.76),sala.yaw+Math.PI)
    assert.equal(otra.exitDoor,0)
    assert.ok(otra.leaveRoom() && !city.collision(...at(otra.walker),.35))
  })

  check(titulo+'Los cubos y los alcorques dejan acceso por ambos lados y los bancos admiten sentarse',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(zona(),false))
    for(let i=0;i<5;i++){
      const u=real?-10.918+i*4.651:-5.941+i*2.636,v=real?10.727:4.693
      assert.ok(city.collision(...p(u,v),.314))
      if(i<4)paso(city,p(u+(real?2.36:1.318),v-1.6),p(u+(real?2.36:1.318),v+1.6),true)
    }
    const plantas=city.streetProps.filter(t=>{
      if(!['palm','bench'].includes(t.type))return false
      const [u,v]=offset([0,0],t.x-frente[0],t.z-frente[1],-frente[2])
      return Math.abs(u)<(real?12:6.7) && v>6 && v<(real?41:12.33)
    })
    assert.equal(plantas.filter(t=>t.type==='palm').length,real?16:8)
    const bancos=plantas.filter(t=>t.type==='bench' && !t.occupied)
    assert.ok(bancos.length>=2)
    for(const banco of bancos){
      const pie=offset(at(banco),0,-.952,banco.yaw)
      s.placeWalker(...pie,banco.yaw)
      assert.ok(s.nearbyBench?.seat===banco && s.interact())
      advance(s,1.45)
      assert.ok(s.walker.bench?.seat===banco)
      assert.ok(s.interact())
      advance(s,1.66)
      assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.327))
    }
    if(!real){
      paso(city,p(-7,-17.44),p(7,-17.44),true)
      return
    }
    assert.ok(!city.collision(708,127,.363) && !city.collision(726.647,141.415,.363))
    assert.ok(s.visit(zona('Banco'),false) && s.walker.bench)
  })

  if(!real)return
  check(titulo+'La escalinata de Azorín, la acera de Ronda y el jardín de Doctor Ferrán enlazan de ida y vuelta',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(zona(),false))
    const altos=[]
    for(let i=0;i<6;i++)altos.push(walkLevel(city,...p(15.951,19.5+(i+.5)*(27.695-19.5)/6)))
    for(let j=1;j<altos.length;j++)assert.ok(Math.abs(altos[j-1]-altos[j]-.122)<.001)
    const puntos=[[15.93,47.79],[15.94,27.78],[15.93,17.521],[.834,17.404],[.801,12.41],
      [-9.314,12.528],[-15.839,12.569],[-21.413,9.992],[-25.018,9.992],[-25.01,-50.12],
      [-27.88,-50.234],[-27.827,-55.296],[21.803,-55.296],[22.182,-2.116],[21.369,25.612],[21.029,46.841]].map(q=>p(...q))
    recorrer(city,puntos,true)
    s.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
    follow(s,puntos.slice(1).concat(puntos.slice(0,-1).reverse()))
  })

  check(titulo+'Los Pacos y Clave Informática conservan sus fichas y la terraza deja libre la acera',()=>{
    const s=new Simulation(city),aqui=p(0,0)
    const bar=addressEntry(city,'Cafetería Los Pacos',aqui)
    assert.equal(bar?.premise?.number,'36')
    assert.equal(addressEntry(city,'Azorín 36',aqui)?.premise?.id,bar.premise.id)
    assert.equal(addressEntry(city,'Clave Informática',aqui)?.premise?.number,'26')
    assert.ok(s.visit(bar,false))
    const t=bar.premise,giro=Math.atan2(t.dz,t.dx)
    paso(city,offset(t.wall,-2.87,.954,giro),offset(t.wall,7.586,.954,giro),true)
    const sillas=city.cafeSeats.filter(o=>distance(at(o),t.wall)<4.448)
    assert.equal(sillas.length,4)
    for(const silla of sillas){
      const pie=silla.cafe.stand
      assert.ok(!city.collision(...pie,.348) && !city.net.surface(...pie,.35,true))
      assert.ok(Math.abs(silla.y-walkLevel(city,...pie))<.108)
      s.placeWalker(...pie,silla.yaw)
      assert.ok(s.nearbyBench?.seat===silla && s.interact())
      advance(s,2.114)
      assert.ok(s.walker.bench?.seat===silla)
      s.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!s.walker.bench && distance(at(s.walker),pie)<.023)
    }
  })
}
