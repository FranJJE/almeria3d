import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { galleryEntry, otherViews } from '../src/arrivals.js'
import { along, distance, offset } from '../src/math.js'
import { snapshot, restorable } from '../src/partida.js'
import { Simulation, at } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

export function checkCentrosComerciales(check,city,world,plan){
  const titulo=plan+' · Centros comerciales · '
  for(const [id,key,longitud] of [[23,'PaseoMediterraneo',city.survey?162:92],[25,'PaseoTorrecardenas',city.survey?198:92]]){
    check(titulo+key+' se recorre en ambos sentidos y recupera el GPS a mitad de camino',()=>{
      const sim=new Simulation(city),item=activityEntry(sim,key)
      assert.ok(item?.category==='walk' && beginActivity(sim,item))
      const coche=at(sim.car)
      assert.ok(sim.route?.guidedWalk)
      assert.equal(Math.round(sim.route.total),longitud)
      const opciones=otherViews({id},city)
      for(const punto of [item.start,item.goal]){
        const enlace=galleryEntry(new URLSearchParams({lugar:id,vista:punto.variant}))
        const vista=opciones.find(v=>v.place?.variant===punto.variant)
        assert.ok(vista)
        for(const lugar of [enlace,vista.place])assert.ok(distance(sim.resolve(lugar).access,punto.access)<.01)
      }
      const {points}=item.parkWalk
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.135)
        let nivel=walkLevel(city,...a)
        for(let j=0;j<=n;j++){
          const q=along(a,b,j/n),y=walkLevel(city,...q)
          assert.ok(!city.collision(...q,.393),'Paso cortado en '+q)
          assert.ok(Math.abs(y-nivel)<.183,'Desnivel en '+q)
          nivel=y
        }
      }
      follow(sim,points.slice(1,Math.ceil(points.length/2)))
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(sim.goal?.variant===item.goal.variant && sim.route?.guidedWalk && sim.route.total<longitud)
      follow(sim,sim.route.points.slice(1))
      assert.ok(!sim.goal && distance(at(sim.player),item.goal.access)<.16)
      if(id===23){
        assert.equal(sim.doorway?.id,23)
        assert.ok(sim.interact())
        assert.equal(sim.room?.id,23)
        assert.ok(sim.room.local(...at(sim.player))[1]<-70)
        assert.ok(sim.leaveRoom())
        assert.ok(distance(at(sim.player),item.goal.access)<5)
      }
      sim.target(item.start)
      assert.ok(sim.route?.guidedWalk)
      follow(sim,sim.route.points.slice(1))
      assert.ok(!sim.goal && distance(at(sim.player),item.p)<.16)
      assert.ok(distance(at(sim.car),coche)<.06)
    })
  }
  check(titulo+'Cada entrada abre su pareja de hojas y conserva el lado al salir de la galería',()=>{
    const sim=new Simulation(city),sala=city.rooms.get(23)
    const puertas=city.correderas
    assert.equal(puertas.length,2)
    const [a,b]=sala.doors
    const conjunto=world.movingParts.find(p=>p.motions.length===4 && distance(at(p),along(a,b,.5))<3)
    assert.ok(conjunto)
    const dibujar=()=>conjunto.motions.map(f=>Array.from(f(sim.time)))
    for(const [i,puerta] of puertas.entries()){
      const [x,z,r,yaw]=sala.doors[i]
      assert.ok(sim.travel(...offset([x,z],0,r+1.37,yaw),false))
      advance(sim,1.3)
      assert.equal(puerta.apertura,0)
      const cerradas=dibujar()
      sim.placeWalker(x,z,yaw)
      advance(sim,.3)
      assert.ok(puerta.apertura>.45 && puerta.apertura<.55)
      advance(sim,.4)
      assert.equal(puerta.apertura,1)
      assert.equal(puertas[1-i].apertura,0)
      const abiertas=dibujar()
      assert.deepEqual(abiertas,dibujar())
      for(let j=0;j<4;j++){
        const pos=m=>[m[12],m[14]]
        const d=distance(pos(cerradas[j]),pos(abiertas[j]))
        assert.ok((j>>1)===i?d>1.86 && d<1.89:d===0)
      }
      assert.equal(sim.doorway?.id,23)
      assert.ok(sim.interact() && sim.room?.id===23)
      const v=sala.local(...at(sim.player))[1]
      assert.ok(i===0?v>70:v< -70)
      advance(sim,1.2)
      assert.equal(puerta.apertura,0)
      assert.ok(sim.leaveRoom())
      assert.ok(distance(at(sim.player),[x,z])<r)
      assert.ok(!city.collision(...at(sim.player),.32))
    }
  })
}
