import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Casco histórico'
export function checkAlmanzor(check,city,plan){
  const titulo=plan+' · Del patio de Baraka a la Culebra · '
  const real=!!city.land.ascent
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoAlmanzor',metros:real?231:182,
    cruces:real?['Calle Joaquín Santiesteban']:['Calle Almanzor','Calle de la Hoya'],fin:'Culebra',
    vistas:['PortalBaraka','Justicia','Culebra']})

  if(!real)check(titulo+'La cámara pasa sobre los vagones al mirar la fachada desde la parada',()=>{
    const traffic=new Traffic(city)
    for(const enabled of [false,true]){
      traffic.enabled=enabled
      const s=new Simulation(city,{traffic})
      assert.ok(s.visit(districtEntry(barrio,'PortalBaraka'),false))
      advance(s,.2)
      assert.ok(s.tren && traffic.tren===s.tren)
      for(const view of [0,1])for(const aspect of [.5625,1.77]){
        s.view=view
        s.resetCamera()
        s.camera.yaw=s.walker.yaw
        const v=s.viewpoint(1/60,aspect)
        assert.ok(!v.hideActor && v.eye[1]>s.walker.y+2.7)
      }
    }
  })

  check(titulo+'El patio deja paso a ambos lados de la fuente y se sale a la puerta',()=>{
    const s=new Simulation(city),lugar=districtEntry(barrio,'PortalBaraka')
    const r=city.rooms.get(districtRooms.baraka)
    assert.ok(s.visit(lugar,false) && r && s.doorway===r)
    const entrada=at(s.player)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    assert.ok(r.blocked(...p(0,.804)) && r.blocked(...p(0,-3.344)))
    const paso=x=>[p(x,3.073),p(x,-1.205)]
    follow(s,[...paso(-1.925),p(0,-1.662)])
    assert.equal(s.roomAction,'Servir té')
    assert.ok(s.interact())
    advance(s,.7)
    const guardado=restorable(snapshot(s),city.map)
    follow(s,[p(2.139,-1.633),...paso(1.925).reverse(),p(-.857,4.837)])
    assert.ok(!s.roomState.abierto && !s.viewpoint().hideActor)
    assert.ok(s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(entrada,at(s.player))<.918)
    const t=new Simulation(city)
    t.resumeFrom(guardado)
    assert.ok(!t.room && t.doorway===r && t.interact() && t.room===r)
    assert.ok(!t.roomState.abierto && !t.roomState.nivel)
  })

  check(titulo+'La altura del té depende del tiempo. La cámara no cambia el nivel y el grifo se corta solo',()=>{
    for(const fps of [20,30,60,120]){
      let aviso
      const s=new Simulation(city,{announce:m=>{aviso=m}})
      assert.ok(beginActivity(s,activityEntry(s,'TeMoruno')))
      assert.ok(s.room?.id===districtRooms.baraka && s.interact())
      const e=s.roomState
      assert.equal(s.roomAction,'Cerrar el grifo')
      for(let i=0;i<3.2*fps;i++)s.update(1/fps,{})
      const n=e.nivel
      assert.ok(Math.abs(n-3.2/4.2)<1e-6)
      for(const aspect of [.52,1,1.77]){
        const v=s.viewpoint(1/30,aspect)
        assert.ok(v.hideActor && v.eye.every(Number.isFinite) && v.fov>0)
      }
      assert.equal(e.nivel,n)
      assert.ok(s.interact() && !e.abierto && e.detalle>1)
      assert.match(aviso,/¡En la cenefa!/)
      assert.equal(s.roomAction,'Cambiar de vaso')
      advance(s,2.1)
      assert.ok(!e.detalle && e.nivel===n)
      assert.ok(s.interact() && e.nivel===0 && s.interact())
      advance(s,4.4)
      assert.ok(!e.abierto && e.nivel===1)
      assert.match(aviso,/Por encima/)
      assert.ok(s.interact() && s.interact())
      advance(s,.3)
      assert.ok(s.interact() && e.nivel<.1)
      assert.match(aviso,/Falta un poco/)
    }
  })
}
