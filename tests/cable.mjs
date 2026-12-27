import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { galleryEntry } from '../src/arrivals.js'
import { places } from '../src/almeria.js'
import { llegadaCable, pieCable, sobreCable } from '../src/cable-plan.js'
import { shorePoint } from '../src/coast.js'
import { terrainMesh } from '../src/ground.js'
import { along, distance, heading, nearest, offset } from '../src/math.js'
import { escaleraMemorial, explanadaAlmadrabillas, placaMemorial } from '../src/memorial.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, deckAt, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const barrio='Las Almadrabillas'
const punto=(q,u,v=0)=>offset(q,u,v,q[2])

function reanudar(sim){
  const guardado=restorable(snapshot(sim),sim.city.map)
  assert.ok(guardado.deck)
  const d=deckAt(...at(guardado.walker),sim.city.cable)
  guardado.walker.onDeck=d.d<d.width && !d.outside
  sim.resumeFrom(guardado)
  assert.ok(sim.walker.onDeck)
  assert.ok(Math.abs(sim.walker.y-d.y)<.035)
}

export function checkCable(check,city,world,plan){
  const titulo=plan+' · Cable Inglés · '
  check(titulo+'El paseo del memorial a la arena rodea las columnas y regresa a la placa',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'PaseoAlmadrabillas')
    assert.ok(item?.category==='walk' && beginActivity(sim,item))
    const {points,total}=sim.route
    assert.ok(sim.route.guidedWalk && Math.abs(total-(city.survey?100:73))<.5)
    const enPlaza=points.findIndex(p=>distance(p,places[34].access)<.02)
    assert.ok(enPlaza>0)
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],true)
    follow(sim,points.slice(1,enPlaza+1))
    sim.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(sim.route?.guidedWalk && sim.goal.key==='PlayaCable' && sim.route.total<total)
    follow(sim,sim.route.points.slice(1))
    assert.ok(!sim.goal && distance(at(sim.player),item.goal.access)<.16)
    sim.target(districtEntry(barrio,'Tolerancia'))
    assert.ok(sim.route?.guidedWalk && Math.abs(sim.route.total-total)<.2)
    follow(sim,sim.route.points.slice(1))
    assert.ok(!sim.goal && distance(at(sim.player),item.p)<.16)
    sim.target(places[34])
    assert.ok(distance(sim.route.points.at(-1),places[34].access)<.02)
    follow(sim,sim.route.points.slice(1))
    assert.ok(distance(at(sim.player),places[34].access)<.16)
  })

  check(titulo+'La rampa y los accesos del memorial se recorren desde el coche',()=>{
    for(const destino of [places[1],places[34],...['PuertaCable','PlayaCable','Tolerancia'].map(k=>districtEntry(barrio,k))]){
      const sim=new Simulation(city),meta=sim.resolve(destino)
      const nombre=meta.description||meta.name
      assert.ok(sim.visit(destino,true),nombre)
      advance(sim,.35)
      assert.ok(sim.walkPreview?.total<183,nombre)
      sim.interact()
      advance(sim,1.66)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.drive && sim.goal && sim.route?.total<187,nombre)
      const {points}=sim.route
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
      follow(sim,points.slice(1))
      assert.ok(!sim.goal && distance(at(sim.player),meta.access)<.16,nombre)
      if(destino.id===1)assert.ok(sim.canBoard)
    }
  })

  check(titulo+'Desde el coche o desde Qué hacer, el GPS sigue por las vías hasta el mirador',()=>{
    for(const enCoche of [true,false]){
      const sim=new Simulation(city)
      if(enCoche){
        assert.ok(sim.visit(places[33],true))
        advance(sim,.35)
        assert.ok(sim.walkPreview?.total<605)
        sim.interact()
        advance(sim,1.66)
        sim.resumeFrom(restorable(snapshot(sim),city.map))
        const {points}=sim.route
        const cancela=points.findIndex(p=>distance(p,llegadaCable)<.035)
        assert.ok(cancela>0)
        follow(sim,points.slice(1,cancela+1))
        assert.ok(sim.canBoard)
        sim.interact()
      }else assert.ok(beginActivity(sim,activityEntry(sim,'lugar-1')))
      assert.ok(sim.walker.onDeck && sim.goal?.id===33 && sim.route?.guidedWalk && sim.route.deck)
      assert.ok(Math.abs(sim.route.total-530)<.6)
      follow(sim,sim.route.points.slice(1,4))
      reanudar(sim)
      assert.equal(sim.goal.id,33)
      follow(sim,sim.route.points.slice(1))
      assert.ok(!sim.goal && distance(at(sim.walker),places[33].access)<.16)
      assert.ok(Math.abs(sim.walker.y-17)<.031)
    }
  })

  check(titulo+'Las fotos desde las vías conservan altura, sentido y destino al volver hacia tierra',()=>{
    const sim=new Simulation(city)
    const foto=(vista,coche=false)=>galleryEntry(new URLSearchParams('lugar=33&vista='+vista+(coche?'&coche':'')))
    const imagenes=['Bahia','ViasCable','ExplanadaCable','TierraCable']
    for(const key of imagenes){
      const sitio=foto(key)
      assert.ok(key===foto(key,true).variant && sim.visit(sitio,false))
      assert.ok(sim.walker.onDeck && distance(at(sim.player),sitio.access)<.012)
      const suelo=deckAt(...at(sim.player),city.cable)
      assert.ok(!suelo.outside && suelo.d<suelo.width && Math.abs(suelo.y-sim.player.y)<.02)
      assert.ok(Math.cos(sim.camera.yaw-heading(sitio.access,sitio.face))>.999)
      if(key==='ExplanadaCable')assert.ok(sim.camera.pitch>.7 && suelo.d>1.65)
    }
    const bahia=sim.resolve(foto('Bahia'))
    assert.deepEqual(bahia.face,[-135,1056])
    assert.ok(sim.visit(foto('ExplanadaCable',true),true))
    assert.ok(sim.walkPreview?.total<420)
    sim.visit(places[33],false)
    for(const [key,metros] of [['ViasCable',102],['ExplanadaCable',122],['Bahia',213]]){
      const sitio=foto(key)
      sim.target(sitio)
      reanudar(sim)
      assert.equal(sim.goal.variant,key)
      assert.ok(sim.route?.guidedWalk && sim.route.deck && sim.route.total<metros,key)
      follow(sim,sim.route.points.slice(1))
      assert.ok(!sim.goal && distance(at(sim.player),sitio.access)<.16,key)
    }
  })

  check(titulo+'Desde el parque se entra al tablero, se reanuda en altura y se vuelve por la rampa',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(barrio,'PuertaCable'),false))
    const acceso=at(sim.player),pie=city.survey?pieCable:punto(llegadaCable,-7.5)
    assert.ok(sim.routeTo(places[1]).total<distance(acceso,llegadaCable)+1)
    assert.ok(sim.routeTo(places[33]).deck)
    follow(sim,[pie,llegadaCable])
    assert.ok(sim.canBoard)
    assert.ok(Math.abs(walkLevel(city,...at(sim.walker))-city.cable[0][2])<.032)
    sim.interact()
    assert.ok(sim.walker.onDeck)
    follow(sim,city.cable.slice(1,4))
    reanudar(sim)
    assert.ok(sim.routeTo(places[33]).deck)
    follow(sim,[...city.cable.slice(4,-1),places[33].access])
    assert.ok(Math.abs(sim.walker.y-17)<.031)
    reanudar(sim)
    assert.ok(sim.routeTo(places[1]).total>520)
    follow(sim,city.cable.slice(0,-1).reverse())
    assert.ok(sim.canLeaveDeck)
    sim.interact()
    assert.ok(!sim.walker.onDeck)
    assert.ok(distance(at(sim.walker),punto(llegadaCable,-7))<.035)
    follow(sim,[acceso,pie])
    if(city.survey)for(let d=-30.5;d<=0;d+=.25)for(const s of [-1,1]){
      assert.ok(city.collision(...punto(llegadaCable,d,2.218*s),.285))
      assert.ok(!city.collision(...punto(llegadaCable,d,1.396*s),.355))
    }
  })

  check(titulo+'Las llegadas a la puerta, el memorial y la orilla se recorren de ida y vuelta',()=>{
    const sim=new Simulation(city)
    for(const key of ['PuertaCable','Tolerancia','PlayaCable']){
      const visita=sim.resolve(districtEntry(barrio,key))
      const {points}=accessWalk(city,visita)
      assert.ok(points.length>=2)
      assert.ok(distance(points.at(-1),visita.access)<.01)
      assert.ok(sim.visit(visita,false))
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j],n=Math.ceil(distance(a,b)/.15)
        let h=walkLevel(city,...a)
        for(let i=0;i<=n;i++){
          const q=along(a,b,i/n),y=walkLevel(city,...q)
          assert.ok(!city.collision(...q,.346) && Math.abs(y-h)<.174,key+' en '+q)
          h=y
        }
      }
      follow(sim,[...points.slice(0,-1).reverse(),...points.slice(1)])
    }
    const fustes=city.streetProps.filter(o=>o.type==='wall' && o.radius===.207 &&
      distance([o.x,o.z],explanadaAlmadrabillas)<18)
    assert.equal(fustes.length,142)
    for(const o of fustes)assert.ok(city.collision(o.x,o.z,.322))
    for(const p of [placaMemorial,escaleraMemorial])assert.ok(city.collision(...punto(explanadaAlmadrabillas,...p),.315))
  })

  check(titulo+'Las mallas próximas y lejanas caben en sus sectores y conservan cotas finitas',()=>{
    const acceso=punto(llegadaCable,city.survey?-15.82:-3.75)
    const sectores=world.landmarks.filter(l=>l.plan && (distance([l.x,l.z],acceso)<.045 ||
      city.cable.slice(0,-1).some((q,j)=>nearest(l.x,l.z,q,city.cable[j+1]).d<.07)))
    assert.ok(sectores.length>=12)
    for(const l of sectores){
      const m=l.plan.build()
      assert.ok(m.count>0 && m.count<64000)
      for(let k=0;k<m.n*7;k+=7){
        const v=m.floats
        assert.ok(Number.isFinite(v[k]+v[k+1]+v[k+2]+v[k+5]+v[k+6]))
        assert.ok(Math.hypot(v[k]-l.x,v[k+2]-l.z)<l.radius)
      }
    }
  })

  if(!city.survey)return
  check(titulo+'Hay agua entre las pilas y siguen en seco el acceso, la playa y el Club de Mar',()=>{
    const {land}=city
    const a=city.cable.at(-2),b=city.cable.at(-1),ang=Math.atan2(b[1]-a[1],b[0]-a[0])
    for(let d=15;d<=163;d+=2)for(const v of [-7,-3.5,0,3.5,7]){
      const q=offset(a,d,v,ang)
      assert.ok(land.water(...q),q.join())
    }
    for(const p of [[82,890],[124,876],[107,851],[89,883],[119,893],[134,894],[115,880],
      llegadaCable.slice(0,2),pieCable])assert.ok(!land.water(...p),p.join())
    assert.equal(shorePoint(land.shore,83,891).style,'sand')
    assert.equal(shorePoint(land.shore,103,920).style,'wall')
    const borde=land.shore.pieces.find(e=>e.esquina && distance(e.a,[38.43,882.29])<.1)
    assert.ok(borde && borde.esquina.every(Number.isFinite))
    for(const detalle of [true,false]){
      const m=new Mesh()
      terrainMesh(city,0,864,96,detalle,m)
      let arena=0
      for(let i=0;i<m.n;i++)if(m.bytes[i*STRIDE+15]===M.sand){
        const x=m.floats[i*7],z=m.floats[i*7+2]
        if(x>65 && x<95 && z>870 && z<894)arena++
      }
      assert.ok(arena>6)
    }
    assert.equal(city.map.roads.filter(sobreCable).length,2)
    assert.ok(!city.net.edges.some(e=>sobreCable(e.road)))
    const entrada=city.net.edges.find(e=>e.road.name==='Acceso al Cable Inglés').road
    assert.ok(distance(entrada.points[0],llegadaCable)<.035)
    assert.ok(distance(entrada.points[1],pieCable)<.035)
  })
}
