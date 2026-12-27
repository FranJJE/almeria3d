import assert from 'node:assert/strict'
import { along, distance, offset } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { snapshot, restorable } from '../src/partida.js'
import { places } from '../src/almeria.js'
import { districtEntry } from '../src/rincones.js'
import { footAccess } from '../src/enlaces-pie.js'
import { walkLevel } from '../src/suelo.js'
import { jardin } from '../src/cerro-sendas.js'
import { drawBuilding } from '../src/buildings.js'
import { Mesh } from '../src/mesh.js'

export function checkCerro(check,city,plan,paseo){
  const zona=plan+' · San Cristóbal · '
  const real=city.survey
  const p=(u,v)=>real?offset([-410.99,-273.62],u,v,-.7325):offset([-404.67,-270.31],u,v,-.052)
  const ruta=(...points)=>{
    for(let i=1;i<points.length;i++)paseo(city,points[i-1],points[i])
  }
  check(zona+'la plaza, los jardines y el mirador conservan sus salidas y la llegada anterior',()=>{
    const sim=new Simulation(city)
    const entrada=sim.resolve(places[10])
    assert.ok(sim.visit(places[10],false))
    assert.ok(distance(at(sim.player),entrada.access)<.02)
    assert.ok(distance(entrada.face,p(0,0))<.03)
    assert.ok(sim.viewpoint().eye.every(Number.isFinite))
    const visitas=city.vistasBarrio.get('La Hoya')
    for(const sitio of [entrada,visitas.get('SanCristobal'),visitas.get('JardinesCerro')]){
      const camino=footAccess(city,sitio)
      assert.ok(camino)
      assert.deepEqual(camino.points.at(-1),sitio.access)
      const calle=city.net.nearest(...camino.points[0],{walk:true,radius:.1})
      assert.ok(calle && (!real || city.net.mainComponent(false)[calle.e.id]))
      ruta(...camino.points)
    }
    const guardada=snapshot(sim)
    Object.assign(guardada.walker,{x:-396,z:-236})
    sim.resumeFrom(restorable(guardada,city.map))
    assert.ok(distance(at(sim.player),[-396,-236])<.03)
    if(!real)ruta(at(sim.player),p(0,34.71),p(0,15.93))
    assert.ok(sim.visit(places[10],true))
    assert.ok(distance(at(sim.player),entrada.carAccess)<2.78)
    const via=city.net.nearest(...at(sim.player),{radius:4})
    assert.equal(via.e.road.name,'Camino de San Cristóbal')
    assert.ok(sim.viewpoint().eye.every(Number.isFinite))
  })
  check(zona+'al aparcar se puede seguir a pie con el GPS hasta la plaza y los jardines',()=>{
    const sim=new Simulation(city)
    for(const sitio of [places[10],districtEntry('La Hoya','JardinesCerro')]){
      assert.ok(sim.visit(sitio,true))
      sim.interact()
      for(let i=0;i<64;i++)sim.update(.025)
      assert.equal(sim.drive,false)
      sim.target(sitio)
      assert.ok(sim.route?.total<(sitio.id===10?32:121))
      assert.ok(distance(sim.route.points.at(-1),sim.resolve(sitio).access)<.1)
      ruta(...sim.route.points)
    }
    if(real){
      assert.ok(sim.travel(-310.75,-95.33,false))
      sim.target(places[10])
      assert.ok(sim.route?.total<280)
      ruta(...sim.route.points)
    }
  })
  if(!real)return
  check(zona+'desde el camino se cruzan los seis tiros y se baja a Pósito por las dos ramas',()=>{
    const giros=[[-379.62,-239.67],[-377.35,-237.08],[-382.53,-232.31],[-381.31,-230.7],
      [-375.46,-235.05],[-373.58,-233.29],[-379.14,-228.7],[-377.85,-226.9],
      [-372.2,-230.94],[-370.46,-229.18],[-375.51,-224.87],[-374.37,-222.99],[-368.12,-227.45]]
    const cruce=[-339.27,-192.88],pie=[-310.1,-143.53],plaza=[-392.01,-249.59]
    ruta([-406.66,-267.39],plaza,[-381.06,-259.74])
    ruta(plaza,...giros,[-353.33,-219.57],[-351.5,-216.08],[-345.26,-204.16],[-340.83,-195.72],cruce)
    let h=walkLevel(city,...giros[0])
    for(let i=1;i<giros.length;i++)for(let j=1;j<=93;j++){
      const punto=along(giros[i-1],giros[i],j/93)
      const cota=walkLevel(city,...punto)
      assert.ok(cota<=h+.001 && h-cota<.21)
      h=cota
    }
    assert.ok(walkLevel(city,...giros[0])-h>8)
    ruta(cruce,[-328.45,-200.95])
    ruta(cruce,[-338.65,-191.77],[-332.81,-180.56],[-324.8,-166.98],[-319.07,-164.18],
      [-314.07,-173.73],[-311.47,-172.58],[-309.38,-146.86],pie)
    ruta(cruce,[-356.52,-183.8],[-357.96,-186.3],[-362.71,-183.26],[-332.09,-127.98],
      [-329.59,-129.03],[-311.16,-138.98],pie)
    ruta(jardin(1.751,46.84),jardin(19,46.84))
    ruta(pie,[-307.15,-143.15],[-307.36,-141.57],[-311.99,-108.59],[-304.9,-102.05],
      [-310.75,-95.33],[-305.52,-94.2])
    for(const vía of city.net.edges.filter(e=>e.road.hw==='cycleway' && distance(e.a,[-305,-94])<22)){
      const n=Math.ceil(vía.len/.138)
      for(let i=0;i<=n;i++){
        const q=along(vía.a,vía.b,i/n)
        if(distance(q,[-311,-95])>14)continue
        assert.equal(city.stepAt(...q),null)
        assert.equal(city.collision(...q,vía.road.width/2+.152),null)
      }
    }
  })
  check(zona+'las dos manzanas de dúplex conservan el desnivel en ambas calidades',()=>{
    for(const [x,z] of [[-317.89,-256.17],[-300,-252.91]]){
      const b=city.buildings.find(o=>Math.hypot(o.cx-x,o.cz-z)<.31)
      assert.ok(b.modelo)
      let anterior=0
      for(const detalle of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>anterior)
        anterior=m.count
        let min=Infinity,max=-Infinity
        for(let i=0;i<m.n;i++){
          const j=i*7,y=m.floats[j+1]
          assert.ok(Number.isFinite(m.floats[j]+y+m.floats[j+2]))
          min=Math.min(min,y)
          max=Math.max(max,y)
        }
        assert.ok(max-min>10)
      }
    }
  })
}
