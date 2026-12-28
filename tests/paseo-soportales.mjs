import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { linkedWalk } from '../src/enlaces-pie.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro'
export function checkSoportales(check,city,plan){
  const titulo=plan+' · Del convento al mirador del CIP · '
  const vistas=['ClarasVieja','SoportalClaras','ArcoJuez','PuertaCIP']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoSoportales',metros:city.survey?288:193,
    cruces:[],fin:'PuertaCIP',vistas})

  check(titulo+'El atajo de la esquina respeta los pilares y la calzada',()=>{
    const v=city.vistasBarrio.get(barrio),a=v.get(vistas[0]),b=v.get('PuertaCIP')
    const s=new Simulation(city)
    for(const [desde,hasta] of [[a,b],[b,a]]){
      const camino=linkedWalk(city,desde.access,hasta.access)
      assert.ok(camino && camino.total<(city.survey?96:62))
      assert.ok(s.visit(districtEntry(barrio,desde.key),false))
      const {points}=camino
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],true)
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),hasta.access)<.17)
    }
  })

  if(city.survey)check(titulo+'La fuente de Real tiene regreso a los soportales y a la recepción',()=>{
    const s=new Simulation(city)
    for(const [a,b] of [['BolaJovellanos','PuertaCIP'],['PuertaCIP','BolaJovellanos']]){
      assert.ok(s.visit(districtEntry(barrio,a),false))
      const q=city.vistasBarrio.get(barrio).get(b).access
      const ruta=linkedWalk(city,at(s.player),q)
      assert.ok(ruta && ruta.total<186)
      for(let i=1;i<ruta.points.length;i++)paso(city,ruta.points[i-1],ruta.points[i])
      follow(s,ruta.points.slice(1))
      assert.ok(distance(at(s.player),q)<.17)
    }
  })

  check(titulo+'Del portal al ascensor y a los prismáticos, con vuelta y salida',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.cip)
    assert.ok(s.visit(districtEntry(barrio,'PuertaCIP'),false) && s.doorway===r)
    assert.ok(s.interact() && s.room===r && !s.exterior)
    const p=(u,v)=>r.point(u,v)
    const subir=p(4.452,-3.124),codo=p(4.466,6.39),prismaticos=p(-3.973,6.453)
    assert.ok(r.blocked(...p(5.631,1.168)) && r.blocked(...p(4.293,-5.578)))
    assert.equal(s.viewpoint().room,r)
    follow(s,[p(4.48,2.911),subir])
    assert.equal(s.roomAction,'Subir al mirador')
    assert.ok(s.interact() && s.exterior && !s.viewpoint().room)
    assert.ok(s.walker.y>r.y+12 && r.blocked(...p(0,0)) && r.blocked(...p(-5.478,6.192)))
    follow(s,[codo,prismaticos])
    assert.ok(s.interact() && s.camera.scope)
    for(const zoom of [2,4,8]){
      advance(s,.5)
      const cam=s.viewpoint(0)
      assert.equal(cam.zoom,zoom)
      assert.ok(!cam.room && cam.eye[1]>r.y+13)
      s.changeCamera()
    }
    assert.ok(s.interact() && !s.camera.scope && s.room===r)
    const guardado=restorable(snapshot(s),city.map)
    follow(s,[codo,subir])
    assert.equal(s.roomAction,'Bajar a la recepción')
    assert.ok(s.interact() && !s.exterior && s.walker.y===r.y)
    follow(s,[p(4.47,2.948),p(4.91,3.719)])
    assert.equal(s.exitDoor,0)
    assert.ok(s.interact() && !s.room && s.doorway===r)
    const t=new Simulation(city)
    t.resumeFrom(guardado)
    assert.ok(!t.room && t.doorway===r && !city.collision(...at(t.player),.33))
    assert.ok(beginActivity(t,activityEntry(t,'MiradorCIP')))
    assert.ok(t.exterior && t.room===r && distance(prismaticos,at(t.player))<.01)
    assert.ok(t.interact() && t.camera.scope)
    t.interact()
    t.leaveRoom()
  })
}
