import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { stopChoices } from '../src/choices.js'
import { linkedWalk } from '../src/enlaces-pie.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, point } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { señalPeonza } from '../src/peonza.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Ciudad Jardín'
export function checkInfancia(check,city,world,plan){
  const titulo=plan+' · Plaza de la Infancia · '
  const real=city.survey,zona=city.vistasBarrio.get(barrio)
  const vistas=['PatioDarrical','PlazaInfancia','Peonza','BancoPatios']
  if(real)vistas.push('BalconesInfancia')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoInfancia',metros:real?180:27,cruces:[],fin:'BancoPatios',vistas})

  check(titulo+'Desde la parada de taxis a la peonza pasando por el quiosco y la farmacia',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'TaxisDarrical'),false))
    const {access}=zona.get('Peonza')
    const camino=linkedWalk(city,at(s.walker),access,true)
    assert.ok(camino)
    for(const k of ['Matias','Farmacia500','PatioDarrical']){
      assert.ok(camino.points.some(p=>distance(p,zona.get(k).access)<.17),k)
    }
    follow(s,camino.points.slice(1))
    assert.ok(distance(at(s.walker),access)<.175 && s.nearbyTop && !stopChoices(s).length)
    assert.ok(s.interact() && s.camera.peonza)
    advance(s,.25,{right:1})
    assert.ok(!s.camera.peonza)
    assert.ok(s.visit(districtEntry(barrio,'Matias'),false))
    assert.ok(!s.nearbyTop && !s.peonza)
  })

  check(titulo+'La punta marca la misma franja a distintas tasas y la mesa permite repetir',()=>{
    const {x,y,z}=city.peonza
    assert.ok(city.collision(x,z,.216))
    const parte=world.movingParts.find(t=>t.x===x && t.z===z)
    assert.equal(parte.motions.length,1)
    for(const hz of [20,30,60]){
      const s=new Simulation(city),textos=[]
      const a=activityEntry(s,'Peonza')
      assert.ok(a && beginActivity(s,a) && s.nearbyTop && !s.peonza)
      s.announce=t=>textos.push(t)
      for(const [t,color,aviso] of [[2,'dorada','¡En el aro'],[.7,'azul','En el azul'],[3.9,'roja','En el rojo']]){
        assert.ok(s.interact() && s.camera.peonza)
        assert.equal(señalPeonza(s),'Lanzando…')
        const lanzamiento=s.peonza
        assert.ok(s.interact() && s.peonza===lanzamiento)
        for(let i=0;i<Math.round(hz*t);i++)s.update(1/hz)
        const vista=s.viewpoint(0,.55)
        assert.ok(vista.hideActor && vista.peonza===lanzamiento)
        const dibujar=v=>parte.motions[0](v.time,null,v)
        const matriz=dibujar(vista)
        assert.deepEqual(matriz,dibujar(s.viewpoint(0,1.77)))
        const [u,h,v]=point(matriz,[0,0,0])
        const r=Math.hypot(u-x,v-z)
        assert.ok(Math.abs(h-y-.864)<.002)
        assert.equal(r>.309?'azul':r<.207?'roja':'dorada',color)
        assert.ok(señalPeonza(s).includes(color))
        assert.ok(s.interact() && textos.at(-1).includes(aviso))
        assert.equal(señalPeonza(s),'Frenando…')
        assert.ok(s.interact() && s.peonza===lanzamiento)
        advance(s,.55)
        assert.ok(señalPeonza(s).includes('Lanzar'))
        assert.ok(distance(at(s.player),a.access)<.13)
        const final=dibujar(s.viewpoint(0))
        assert.ok(Math.abs(.143*final[5]-.091*Math.hypot(final[1],final[9]))<.001)
      }
      s.interact()
      advance(s,6)
      assert.ok(!s.camera.peonza && señalPeonza(s).includes('Lanzar'))
      s.interact()
      s.look(.32,.08)
      assert.ok(!s.camera.peonza)
      advance(s,.48)
      s.interact()
      s.changeCamera()
      assert.ok(!s.camera.peonza)
    }
  })

  if(!real)return
  check(titulo+'Las puertas de las cuatro calles tienen acceso y dos niveles de detalle',()=>{
    const s=new Simulation(city),m=new Mesh()
    for(const [calle,...numeros] of [['Plaza de la Infancia',3,4],['Calle Adra',1,3],['Calle Cantoria',1,3],['Calle Sorbas',1,3]]){
      for(const n of numeros){
        const q=calle+' '+n,v=addressEntry(city,q,zona.get('PlazaInfancia').access)
        assert.equal(v?.premise?.kind,'door',q)
        assert.equal(v.premise.number,String(n))
        assert.ok(s.visit(v,false) && distance(at(s.player),v.access)<.165,q)
        assert.ok(!city.collision(...v.access,.364),q)
        assert.equal(s.location.area,'500 Viviendas',q)
      }
    }
    for(const [x,z] of [[1451.035,771.88],[1425.385,817.075],[1401.58,828.895],[1482.2,783.7],
      [1483.3,805.5],[1398.2,781.1],[1456.4,790.1]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.15)
      assert.ok(b?.modelo,[x,z].join())
      const [lejos,cerca]=[false,true].map(detalle=>{
        m.clear()
        drawBuilding(m,b,city,detalle)
        for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[i*7+j]))
        return m.count
      })
      assert.ok(lejos && lejos<cerca && cerca<22000,[x,z,lejos,cerca].join())
    }
  })
}
