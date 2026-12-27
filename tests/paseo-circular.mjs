import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { along, distance } from '../src/math.js'
import { snapshot, restorable } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vista=k=>districtEntry('Oliveros',k)
const fuente=districtEntry('Centro','FuenteCircular')

function transitable(city,{points,guidedWalk}){
  assert.ok(guidedWalk)
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.1)
    paso(city,a,b)
    for(let j=0;j<=n;j++){
      const p=along(a,b,j/n)
      assert.ok(!city.collision(...p,.4),'Paso estrecho en '+p)
      assert.ok(!city.net.surface(...p,.33,true),'Salida a la calzada en '+p)
    }
  }
}

export function checkCircular(check,city,plan){
  const titulo=plan+' · Plaza Circular · '
  check(titulo+'El paseo bordea la fuente y continúa desde la partida guardada',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoCircular')
    assert.ok(a && beginActivity(s,a))
    assert.equal(a.start.corner,'SurtidoresCircular')
    assert.equal(s.goal.corner,'Telamones')
    const {points,total}=s.route
    assert.equal(Math.round(total),city.survey?66:38)
    transitable(city,s.route)
    follow(s,points.slice(1,5))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && t.route.total<total-5)
    follow(t,t.route.points.slice(1))
    advance(t,.3)
    assert.ok(!t.goal && distance(at(t.player),points.at(-1))<.32)
    t.target(a.start)
    transitable(city,t.route)
    follow(t,t.route.points.slice(1))
    advance(t,.3)
    assert.ok(!t.goal && distance(at(t.player),points[0])<.32)
  })
  check(titulo+'El GPS acompaña la bajada del coche y la llegada al mirador',()=>{
    for(const k of ['SurtidoresCircular','MiradoresPena','Telamones']){
      const s=new Simulation(city),v=vista(k),meta=s.resolve(v).access
      assert.ok(s.visit(v,true) && s.drive,k)
      advance(s,.35)
      assert.ok(s.walkPreview && distance(s.walkPreview.points.at(-1),meta)<.05,k)
      s.interact()
      advance(s,1.75)
      assert.ok(!s.drive && s.route?.guidedWalk && s.route.total<55,k+' · '+s.route?.total)
      follow(s,s.route.points.slice(1))
      advance(s,.3)
      assert.ok(!s.goal && distance(at(s.player),meta)<.32,k)
    }
  })
  check(titulo+'Del final del Paseo al portal sin dar la vuelta por la Rambla',()=>{
    const s=new Simulation(city),casa=vista('Telamones'),chaflan=vista('MiradoresPena')
    assert.equal(s.resolve(fuente).parkWalk.activity,'PaseoAlmeria')
    for(const [a,b] of [[fuente,casa],[casa,fuente],[casa,chaflan],[chaflan,fuente]]){
      s.visit(a,false)
      s.target(b)
      assert.ok(s.route?.total<55,a.corner+' a '+b.corner+' · '+s.route?.total)
      transitable(city,s.route)
      follow(s,s.route.points.slice(1))
      advance(s,.3)
      assert.ok(distance(at(s.player),s.resolve(b).access)<.32)
    }
  })
}
