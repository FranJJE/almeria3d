import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { linkedWalk } from '../src/enlaces-pie.js'
import { along, distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Oliveros'
export function checkPreventorio(check,city,plan){
  const titulo=plan+' · Del andén al Preventorio · ',real=city.survey
  const vistas=['Darsenas','Espacio2','BancoPreventorio','PuertaArte','CarlosCano','RondaBarcelona']
  if(real)vistas.push('CartelArte')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoPreventorio',metros:real?310:319,fin:'RondaBarcelona',vistas,
    cruces:real?['']:['Acceso a la Estación','','Plaza de la Estación']})

  check(titulo+'El museo se puede visitar desde el vestíbulo, a pie y al volver a la partida',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.arte)
    assert.ok(s.visit(districtEntry(barrio,'PuertaArte'),false) && s.doorway===r)
    if(real){
      const zona=city.vistasBarrio.get(barrio)
      assert.ok(city.stepAt(...at(s.player))>city.land.base(...at(s.player))+.29)
      assert.ok(!r.nearby(...zona.get('CartelArte').access))
      const recorrido=zona.get('Darsenas').parkWalk.points
      assert.ok(recorrido.some(p=>distance(p,at(s.player))<.01))
    }
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    assert.ok(r.blocked(...p(0,0)) && r.blocked(...p(-3.54,-4.19)))
    follow(s,[p(2.118,4.212),p(2.118,-4.178),p(-1.708,-4.178),p(-1.708,2.127),p(0,2.127)])
    assert.equal(s.roomAction,'Girar las velas')
    const guardado=restorable(snapshot(s),city.map)
    follow(s,[p(...r.entry)])
    assert.ok(s.interact() && !s.room && s.doorway===r)
    s.resumeFrom(guardado)
    assert.ok(!s.room && s.doorway===r)
    assert.ok(!city.collision(...at(s.player),.386) && !city.net.surface(...at(s.player),.34,true))
    const sala=activityEntry(s,'sala-1014')
    assert.ok(beginActivity(s,sala,true) && s.drive)
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===r && s.interact() && s.room===r)
  })

  check(titulo+'Tres vientos toma impulso y frena igual a 24 y 120 Hz sin avanzar al dibujar',()=>{
    function giro(hz){
      const s=new Simulation(city)
      assert.ok(beginActivity(s,activityEntry(s,'TresVientos')))
      assert.equal(s.roomAction,'Frenar las velas')
      const e=s.roomState
      for(let j=0;j<hz;j++)s.update(1/hz)
      assert.ok(e.velocidad>1.3 && e.velocidad<1.57)
      const copia=Object.assign(Object.create(s.room),{ready:false,handle:null,obstacles:[],guests:[]})
      const antes={...e},modelos=t=>copia.upload({upload:m=>m},t,e).filter(item=>item.motion).map(item=>item.model)
      const velas=modelos(1)
      assert.equal(velas.length,3)
      for(const vista of [2,0]){
        s.view=vista
        assert.ok(s.viewpoint(1/24).eye.every(Number.isFinite))
        assert.deepEqual(modelos(15),velas)
        assert.deepEqual(e,antes)
      }
      assert.ok(s.interact())
      assert.equal(s.roomAction,'Girar las velas')
      for(let j=0;j<3*hz;j++)s.update(1/hz)
      assert.ok(e.velocidad<.002 && e.angulo>antes.angulo)
      assert.notDeepEqual(modelos(1),velas)
      return e.angulo
    }
    assert.ok(Math.abs(giro(24)-giro(120))<1e-8)
  })

  if(real)check(titulo+'La acera de las galerías conduce a la plaza sin cruzar la glorieta',()=>{
    const zona=city.vistasBarrio.get(barrio),ruta=zona.get('Darsenas').parkWalk
    const to=zona.get('RondaBarcelona').access
    for(let i=ruta.points.length-7;i<ruta.points.length;i++){
      const p=along(ruta.points[i-1],ruta.points[i],.5)
      const camino=linkedWalk(city,p,to,true)
      assert.ok(camino)
      for(let j=1;j<camino.points.length;j++)paso(city,camino.points[j-1],camino.points[j],true)
    }
    const otro=linkedWalk(city,to,city.entrances.get(27).views.Galerias.access,true)
    assert.ok(otro && distance(otro.points[0],to)<.01)
    for(let i=1;i<otro.points.length;i++)paso(city,otro.points[i-1],otro.points[i])
  })
}
