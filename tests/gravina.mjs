import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { sobreZocalo } from '../src/fincas.js'
import { addressEntry, directory, shopAccess } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

function mallas(city,b){
  for(const detalle of [true,false]){
    const m=new Mesh()
    drawBuilding(m,b,city,detalle)
    assert.ok(m.count>225 && m.count/3<(detalle?8600:2300))
    for(let i=0;i<m.n;i++){
      const y=m.floats[i*STRIDE/4+1]
      assert.ok(y>2 && y<28)
    }
  }
}

export function checkGravina(check,city){
  const titulo='Gravina · ',origen=[-162,301]

  check(titulo+'Desde Real hasta el santuario quedan dos aceras entre los naranjos y los escaparates',()=>{
    const e=city.net.names.get('Calle Gravina').edges.find(e=>e.len>40)
    const p=(u,d)=>offset(e.a,u,-d,e.yaw)
    for(const u of [-3.35,3.396])paso(city,p(u,1.975),p(u,42.442),true)
    const vecinos=city.streetProps.filter(t=>distance(p(0,20),[t.x,t.z])<19.2)
    assert.equal(vecinos.filter(t=>t.type==='tree' && t.copa==='naranjo').length,10)
    const solar=city.streetProps.filter(t=>t.type==='parked' && t.x>-161 && t.x<-127 && t.z>272 && t.z<294)
    assert.equal(solar.length,5)
    assert.ok(!city.buildingAt(-150,282,3))
  })

  check(titulo+'Ocho fichas a pie de fachada y un ático retranqueado en la esquina de la peluquería',()=>{
    const entradas=directory(city),casas=new Set()
    for(const [calle,n,local] of [['Gravina','3','Papelería Valero'],['Gravina','8','AM Stylos'],
      ['Real','72','Le Petit Bébé'],['Real','74'],['Real','85']]){
      const puerta=entradas.find(t=>t.door && t.premise.street==='Calle '+calle && t.premise.number===n)
      const ficha=addressEntry(city,calle+' '+n,origen)
      assert.equal(ficha.premise,local?addressEntry(city,local,origen).premise:puerta.premise)
      if(n==='85')assert.equal(ficha.premise,addressEntry(city,'La Bilbaina',origen).premise)
      for(const {premise:t,access} of new Set([shopAccess(city,puerta),ficha])){
        assert.ok(t.modelo && city.frontage[t.id]===t)
        assert.ok(distance(t.wall,access)<6.4)
        assert.ok(!city.collision(...access,.384) && !city.net.surface(...access,.334,true))
        const b=city.buildingAt(...t.wall,.077)
        if(casas.has(b))continue
        casas.add(b)
        const altos=sobreZocalo(city,b)
        assert.equal(altos.length,n==='8'?1:0)
        for(const piso of [b,...altos])mallas(city,piso)
      }
    }
    assert.equal(casas.size,5)
  })

  check(titulo+'La cámara de los portales 74 y 85 de Real evita las rejas de la acera opuesta',()=>{
    for(const nombre of ['Real 74','La Bilbaina']){
      const entrada=addressEntry(city,nombre,origen)
      for(const proporcion of [9/19,16/9]){
        const s=new Simulation(city)
        assert.ok(s.visit(entrada,false))
        const {eye:[x,,z],hideActor}=s.viewpoint(.6,proporcion)
        assert.ok(!hideActor && !city.buildingAt(x,z,.67),nombre)
        assert.ok(distance(at(s.player),entrada.premise.wall)<1.17,nombre)
      }
    }
  })

  check(titulo+'El arco de Braulio Moreno se cruza en ambos sentidos y recupera la partida bajo la bóveda',()=>{
    const calle=city.net.names.get('Calle Braulio Moreno').edges
    const e=calle.find(t=>t.road.foot && distance(t.a,[-178.44,319.17])<.05)
    assert.ok(e && calle.some(t=>t.from===e.to && t.road.enlosado && t.road.lanes===1))
    const p=(u,v=0)=>offset(e.a,u,v,Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0]))
    const medio=p(5.6)
    for(const s of [-1,0,1])paso(city,p(2.044,s),p(7.465,s),true)
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry('Casco histórico','ArcoBraulio'),false))
    const pie=at(sim.player),h=walkLevel(city,...medio)
    follow(sim,[medio])
    const techo=city.belowCeiling(...medio,h+8,h)
    assert.ok(techo>h+2.42 && techo<h+3.68)
    assert.ok(!city.buildingAt(...medio,.484))
    const copia=new Simulation(city)
    copia.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(!copia.drive && distance(at(copia.player),medio)<.166)
    follow(copia,[p(9.73),p(15.345,-.155),medio,pie])
    for(const [x,z] of [[-190.91,311.95],[-192.21,323.985],[-200.19,318.415]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      mallas(city,b)
    }
  })
}
