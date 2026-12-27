import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

export function checkGuitarra(check,city,plan){
  const titulo=plan+' · Museo de la Guitarra · '
  const vista=k=>districtEntry('Casco histórico',k),id=districtRooms.guitar
  check(titulo+'El paseo baja a la ronda, se recupera a mitad y vuelve a la Catedral',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoGuitarra')
    assert.ok(a && beginActivity(s,a))
    const {points,total}=s.route
    assert.ok(s.route.guidedWalk && Math.abs(total-(city.survey?143:144))<1)
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i]
      paso(city,p,q,city.survey || !a.parkWalk.onCrossing((p[0]+q[0])/2,(p[1]+q[1])/2))
    }
    const meta=s.resolve(vista('PuertaGuitarra')).access
    follow(s,points.slice(1,1+Math.floor(points.length/2)))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route.guidedWalk && t.route.total<total)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),meta)<.32)
    assert.ok(t.interact() && t.room?.id===id)
    assert.ok(t.leaveRoom())
    t.target(a.start)
    assert.ok(t.route.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),a.p)<.32)
  })
  check(titulo+'El GPS aparca fuera del paseo y lleva a pie al portal y a los rótulos',()=>{
    for(const k of ['GaleriaCatedral','LetrasGuitarra','PuertaGuitarra',undefined]){
      const s=new Simulation(city),v=vista(k),meta=s.resolve(v).access
      assert.ok(s.visit(v,true) && s.drive,k)
      assert.ok(s.walkPreview?.total<65 && distance(s.walkPreview.points.at(-1),meta)<.04,k)
      advance(s,.34)
      s.interact()
      advance(s,1.66)
      assert.ok(!s.drive && s.route,k)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),meta)<.35,k)
      if(k==='PuertaGuitarra')assert.ok(s.interact() && s.room?.id===id)
    }
    if(city.survey){
      assert.equal(addressEntry(city,'Claustro de la Catedral',[0,0])?.key,'GaleriaCatedral')
      assert.equal(addressEntry(city,'Claustro',[0,0])?.key,'Claustro')
    }
    for(const q of ['Museo de la Guitarra','Museo de la Guitarra Española Antonio de Torres','Ronda del Beato Diego Ventaja'])
      assert.equal(addressEntry(city,q,[0,0])?.key,'PuertaGuitarra',q)
  })
  check(titulo+'La galería alta, el banco del lutier y las seis cuerdas comparten salida',()=>{
    const s=new Simulation(city),puerta=s.resolve(vista('PuertaGuitarra')).access
    for(const [k,y] of [['CajaGuitarra',7.56],['Taller',3.78],['Tocar',0]]){
      const a=activityEntry(s,k)
      assert.ok(a && beginActivity(s,a))
      assert.equal(s.room.id,id)
      assert.ok(Math.abs(s.room.deck-y)<.001 && Math.abs(s.walker.y-s.room.y-y)<.001)
      assert.equal(s.roomState.playing,k==='Tocar')
      for(const view of [0,2]){
        s.view=view
        assert.ok(s.viewpoint(.02).eye.every(Number.isFinite))
      }
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!t.room && distance(at(t.player),puerta)<.23)
      assert.ok(s.leaveRoom() && !city.collision(...at(s.player),.359))
      // Al salir se dan unos pasos hasta quedar en la acera, de cara al portal.
      assert.ok(distance(at(s.player),puerta)<3)
      paso(city,at(s.player),puerta,true)
    }
  })
}
