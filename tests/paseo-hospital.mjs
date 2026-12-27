import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

export function checkHospital(check,city,plan,paso){
  const titulo=plan+' · Del MUREC a la Puerta de Almería · '
  const vista=k=>districtEntry('Casco histórico',k)
  check(titulo+'El paseo retoma la acera, baja al parque y vuelve por la misma puerta',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoHospital')
    assert.ok(a && beginActivity(s,a))
    const {points,total,guidedWalk}=s.route
    assert.ok(guidedWalk && Math.abs(total-(city.survey?268:106))<1)
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],n=Math.ceil(distance(p,q)/.151)
      paso(city,p,q)
      for(let j=0;j<=n;j++){
        const xy=along(p,q,j/n)
        if(city.net.surface(...xy,.323,true))assert.ok(a.parkWalk.onCrossing(...xy),'Cruce fuera de ruta '+xy)
      }
    }
    const meta=s.resolve(vista('PuertaAlmeria')).access
    follow(s,points.slice(1,Math.floor(points.length/2)+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route.guidedWalk && t.route.total<total)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),meta)<.35)
    t.target(a.start)
    assert.ok(t.route.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),a.p)<.35)
  })
  check(titulo+'El paseo del enclave cruza la muralla, llega a las balsas y vuelve a la plaza',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoSalazones')
    assert.ok(a && beginActivity(s,a))
    const {points,total}=s.route
    assert.ok(s.route.guidedWalk && Math.abs(total-(city.survey?31:15))<1)
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
    follow(s,points.slice(1))
    assert.ok(distance(at(s.player),s.resolve(vista('Salazones')).access)<.32)
    s.target(a.start)
    follow(s,s.route.points.slice(1))
    assert.ok(distance(at(s.player),a.p)<.32)
    if(city.survey){
      const b=city.buildings.find(o=>o.cotaPuerta!=null)
      for(const [x,z] of [[-519,315],[-516,315],[-513,318]])
        assert.ok(city.land.height(x,z,true)<b.cotaPuerta-1.6)
    }
  })
  check(titulo+'El GPS continúa a pie desde cada parada, también al entrar en el museo',()=>{
    const s=new Simulation(city)
    const destinos=['Murec','Jardinero','PuertaAlmeria','PortonEnclave','Salazones']
    if(city.survey)destinos.push('PatioHospital','PanelMurec','Hospicio')
    for(const k of destinos){
      const v=vista(k),meta=s.resolve(v).access
      assert.ok(s.visit(v,true) && s.drive,k)
      assert.ok(s.walkPreview?.total<46,k)
      assert.ok(distance(s.walkPreview.points.at(-1),meta)<.04,k)
      advance(s,.34)
      s.interact()
      advance(s,1.66)
      assert.ok(!s.drive && s.route,k)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),meta)<.38,k)
    }
    for(const q of ['MUREC','Hospital Provincial','Museo del Realismo Español Contemporáneo'])
      assert.equal(addressEntry(city,q,[0,0])?.key,'Murec',q)
  })
}
