import assert from 'node:assert/strict'
import { district, places } from '../src/almeria.js'
import { aparcarHoya, bajaHoya, enHoya, ejeHoya, gradasHoya, mediaEscalera, paratas } from '../src/hoya-plan.js'
import { along, distance, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const puntos=['Hercules','BalconHoya',29,'AlbercaBaja','Partidor','Explanada','AlbercaAlta']
const entrada=k=>typeof k==='number'?places[k]:districtEntry('La Hoya',k)

export function checkParatas(check,city){
  const parque=city.vistasBarrio.get('La Hoya')
  const vista=k=>typeof k==='number'?city.entrances.get(k):parque.get(k)
  const ruta=(r,k)=>{
    assert.ok(r && r.points.length>1,String(k))
    assert.ok(distance(r.points.at(-1),vista(k).access)<.04,String(k))
    for(let i=1;i<r.points.length;i++)paso(city,r.points[i-1],r.points[i])
  }

  check('La Hoya · los siete destinos enlazan entre sí por los caminos y los cruces de los balates',()=>{
    for(const k of puntos)for(const otro of puntos){
      if(k===otro)continue
      const sim=new Simulation(city)
      sim.visit(entrada(k),false)
      sim.target(entrada(otro))
      ruta(sim.route,otro)
      if(k===29 && otro==='Explanada')assert.ok(sim.route.total<49)
    }
  })

  check('La Hoya · las siete llegadas en coche continúan a pie y conservan la meta al reanudar',()=>{
    for(const k of puntos){
      const sim=new Simulation(city)
      assert.ok(sim.visit(entrada(k),true) && sim.drive)
      assert.ok(distance(at(sim.player),k===29?vista(k).carAccess:aparcarHoya)<4.59)
      advance(sim,.35)
      ruta(sim.walkPreview,k)
      if(k===29)assert.ok(Math.abs(sim.walkPreview.total-239)<1)
      sim.interact()
      advance(sim,1.66)
      const copia=new Simulation(city)
      copia.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!copia.drive && copia.goal)
      ruta(copia.route,k)
      follow(copia,copia.route.points.slice(1))
      advance(copia,.32)
      assert.ok(!copia.goal && distance(at(copia.player),vista(k).access)<.19,String(k))
    }
    const barrio=new Simulation(city)
    assert.ok(barrio.visit(districtEntry('La Hoya'),true) && barrio.drive)
    assert.equal(district(...at(barrio.player)),'La Hoya')
    ruta(barrio.walkPreview,29)
    assert.ok(barrio.walkPreview.edges.some(e=>e.road.name==='Calle Patio Rey Moro'))
    const pista=city.net.nearest(...enHoya(80,16.5),{radius:3})?.e
    assert.ok(pista?.road.pistaHoya && pista.road.private && !pista.road.foot)
  })

  check('La Hoya · los cinco tramos de escalera tienen apoyo continuo y las rampas quedan libres',()=>{
    for(const [i,[z,salto,,,cruces]] of paratas.entries()){
      for(const u of cruces)paso(city,enHoya(u,z+3.818),enHoya(u,z-3.818))
      const x=gradasHoya(i)
      if(!x)continue
      const a=enHoya(x,z+mediaEscalera-.01),b=enHoya(x,z-mediaEscalera+.01)
      const y=city.stepAt(...a),h=city.stepAt(...b)
      assert.ok(y!=null && h-y>salto-.16 && h-y<salto+.14)
      let anterior=y
      for(let j=1;j<=111;j++){
        const c=city.stepAt(...along(a,b,j/111))
        assert.ok(c!=null && c>=anterior && c-anterior<.163)
        anterior=c
      }
    }
    assert.ok(city.collision(...enHoya(...bajaHoya),.33))
    const [u,v]=bajaHoya
    paso(city,enHoya(u-4,v+5.68),enHoya(u+4,v+5.68))
  })

  check('La Hoya · los bancos del balcón miran a la explanada y admiten sentarse y salir',()=>{
    const sim=new Simulation(city)
    for(const z of [-29.741,-13.804,7.928,20.18]){
      const p=enHoya(185-2.914,-21+z),a=ejeHoya[2]-Math.PI/2
      sim.visit(entrada('BalconHoya'),false)
      sim.placeWalker(...offset(p,0,-1.03,a),a)
      advance(sim,.34)
      assert.ok(availableBench(sim))
      sim.interact()
      advance(sim,1.67)
      assert.ok(sim.walker.bench && distance(at(sim.walker.bench.seat),p)<.028)
      sim.interact()
      advance(sim,1.97)
      assert.ok(!sim.walker.bench && !city.collision(...at(sim.player),.321))
    }
  })
}
