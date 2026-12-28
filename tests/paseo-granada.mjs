import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { linkedWalk } from '../src/enlaces-pie.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',vista=k=>districtEntry(barrio,k)
export function checkGranada(check,city,plan){
  const titulo=plan+' · Del centro al Bonillo · ',real=city.survey
  const vistas=['Nacar','Bonillo']
  if(real)vistas.push('Maeso','GranadaOcho')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoGranada',metros:real?170:162,fin:'Bonillo',vistas,
    cruces:real?['Puerta de Purchena','Calle Granada']:['Calle de Granada','Calle de San Sebastián']})

  check(titulo+'Desde el rótulo amarillo se llega a la barra y se vuelve a la acera al recuperar la partida',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.bonillo)
    assert.ok(s.visit(vista('Bonillo'),false) && s.doorway===r)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(x,z)=>r.point(x,z)
    const camino=[p(.649,1.851),p(.648,.609)]
    follow(s,camino)
    assert.equal(s.roomAction,'Pedir bravas')
    assert.ok(r.blocked(...p(.616,-.983)))
    assert.ok(r.blocked(...p(-.634,.1)))
    const guardado=restorable(snapshot(s),city.map)
    follow(s,[camino[0],p(...r.entry)])
    assert.ok(s.interact() && !s.room && s.doorway===r)
    s.resumeFrom(guardado)
    assert.ok(!s.room && s.doorway===r)
    assert.ok(!city.collision(...at(s.player),.386) && !city.net.surface(...at(s.player),.34,true))
    const sala=activityEntry(s,'sala-1013')
    assert.ok(beginActivity(s,sala,true) && s.drive)
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===r && s.interact() && s.room===r)
  })

  check(titulo+'Se sirven y retiran las dos raciones con el reloj de simulación',()=>{
    const s=new Simulation(city),a=activityEntry(s,'Bravas')
    assert.ok(beginActivity(s,a))
    assert.equal(s.roomAction,'Pedir las turbo')
    advance(s,.25)
    const estado=s.roomState,primera=estado.platos[0]
    assert.ok(primera>0 && primera<1 && !estado.platos[1])
    for(const view of [0,2,0]){
      s.view=view
      const cam=s.viewpoint(.027)
      assert.ok(cam.eye.every(Number.isFinite))
      assert.equal(cam.roomState.platos[0],primera)
    }
    assert.ok(s.interact())
    advance(s,1)
    assert.deepEqual(estado.platos,[1,1])
    assert.equal(s.roomAction,'Retirar los platos')
    assert.ok(s.interact())
    advance(s,1)
    assert.deepEqual(estado.platos,[0,0])
    assert.ok(s.interact() && s.roomAction==='Pedir las turbo')
    assert.ok(s.visit(vista('Bravas'),false) && s.roomAction==='Pedir las turbo')
    assert.equal(city.buildings.filter(b=>b.granada).length,real?10:5)
  })

  if(real)check(titulo+'Los portales de Granada y el ramal de Barea conservan los accesos del directorio',()=>{
    const zona=city.vistasBarrio.get(barrio),bar=zona.get('Bonillo')
    const p=[118.186,-285.971],nombre='Café Bar Bonillo'
    const t=savedPremise(city,{name:nombre,p})
    assert.equal(t?.premise.id,1672)
    assert.equal(t.access,bar.access)
    for(const texto of ['El Bonillo',nombre]){
      const f=addressEntry(city,texto,p)
      assert.equal(f?.premise.id,1672)
      assert.ok(distance(f.access,bar.access)<.01)
    }
    const camino=linkedWalk(city,zona.get('CafeBarea').access,bar.access,true)
    assert.ok(camino)
    for(let i=1;i<camino.points.length;i++)paso(city,camino.points[i-1],camino.points[i])
  })
}
