import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { orbera } from '../src/ejes-centro.js'
import { along, distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vista=k=>districtEntry('Centro',k)

export function checkPaseoApolo(check,city,plan){
  const titulo=plan+' · De San Sebastián al Apolo · '
  check(titulo+'El GPS retoma el paseo en Purchena y vuelve desde la marquesina',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoApolo')
    assert.ok(a && beginActivity(s,a))
    assert.equal(a.start.corner,'Sebastian')
    assert.equal(s.goal.corner,'MarquesinaApolo')
    const {points,total}=s.route
    assert.ok(s.route.guidedWalk && Math.abs(total-(city.survey?378:347))<1)
    const giro=s.resolve(vista('EntradaOrbera')).access,terrazas=s.resolve(vista('Orbera')).access
    const parada=points.findIndex(p=>distance(p,giro)<.05)
    assert.ok(parada>1 && points.some(p=>distance(p,terrazas)<.05))
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],n=Math.ceil(distance(p,q)/.124)
      paso(city,p,q)
      for(let j=0;j<=n;j++){
        const xy=along(p,q,j/n)
        assert.ok(!city.collision(...xy,.404),'Estrechamiento junto a '+xy)
        if(city.net.surface(...xy,.33,true))assert.ok(a.parkWalk.onCrossing(...xy),'Cruce fuera de ruta '+xy)
      }
    }
    follow(s,points.slice(1,parada+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && t.route.total<total-60)
    follow(t,t.route.points.slice(1))
    advance(t,.3)
    assert.ok(!t.goal && distance(at(t.player),points.at(-1))<.32)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk && Math.abs(t.route.total-total)<.5)
    follow(t,t.route.points.slice(1))
    advance(t,.3)
    assert.ok(!t.goal && distance(at(t.player),points[0])<.32)
  })
  check(titulo+'El GPS conserva el acceso a pie al bajar del coche en las dos plazas',()=>{
    const s=new Simulation(city)
    for(const k of ['Sebastian','EntradaOrbera']){
      const v=vista(k),meta=s.resolve(v).access
      assert.ok(s.visit(v,true) && s.drive,k)
      advance(s,.34)
      assert.ok(s.walkPreview && distance(s.walkPreview.points.at(-1),meta)<.05,k)
      s.interact()
      advance(s,1.66)
      assert.ok(!s.drive && s.route?.guidedWalk && s.route.total<34,k)
      follow(s,s.route.points.slice(1))
      advance(s,.3)
      assert.ok(!s.goal && distance(at(s.player),meta)<.32,k)
    }
  })
  check(titulo+'Las visitas enlazan con el paseo de los colegios y el paso del Mercado',()=>{
    const s=new Simulation(city)
    const visitas=['Sebastian','EntradaOrbera','Orbera','MarquesinaApolo']
    for(const k of visitas){
      const v=vista(k)
      assert.ok(s.visit(v,false),k)
      const desde=s.resolve(v).access
      assert.ok(distance(at(s.player),desde)<.32,k)
      if(k==='EntradaOrbera')continue
      const meta=s.resolve(vista('EntradaOrbera'))
      const ruta=s.routeTo(meta,desde)
      assert.ok(ruta?.guidedWalk && distance(ruta.points.at(-1),meta.access)<.05,k)
    }
    assert.equal(s.resolve(vista('Orbera')).parkWalk.activity,'PaseoColegios')
    if(city.survey){
      assert.equal(s.resolve(vista('Espera')).parkWalk.activity,'PaseoSebastian')
      assert.ok(s.resolve(vista('Apolo')).parkWalk.edges.some(e=>e.road.name==='Paso de peatones'))
      const inicio=s.resolve(vista('Sebastian')),pasoApolo=orbera(191.93,-.14)
      for(const k of ['Apolo','MercadoOrbera','EMMA']){
        const fin=s.resolve(vista(k))
        for(const [a,b] of [[inicio,fin],[fin,inicio]]){
          const ruta=s.routeTo(b,a.access)
          assert.ok(ruta.guidedWalk && ruta.points.some(q=>distance(q,pasoApolo)<.06),k)
          assert.ok(distance(ruta.points.at(-1),b.access)<.05,k)
        }
      }
    }
  })
}
