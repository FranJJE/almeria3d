import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { accessWalk } from '../src/acceso-pie.js'
import { footAccess } from '../src/enlaces-pie.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { drawProp } from '../src/props.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'

export function checkParqueSalmeron(check,city,plan,paseo){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  const zona=plan+' · Parque Nicolás Salmerón · '
  const centro=real?[-271.565,474.805]:[-282.628,490.879]
  const nuevo=(u,v)=>offset(centro,u,v,.6028)
  const viejo=(u,v)=>offset([-814.11,255.32],u,v,.366)
  const ruta=puntos=>{
    for(let i=1;i<puntos.length;i++)paseo(city,puntos[i-1],puntos[i])
  }
  const llegada=v=>{
    assert.equal(city.collision(...v.access,.355),null,v.description)
    assert.ok(!city.net.surface(...v.access,.09,true),v.description)
    const camino=footAccess(city,v)||accessWalk(city,v)
    if(!camino)return assert.ok(city.net.nearest(...v.access,{walk:true,radius:.1}),v.description)
    assert.ok(distance(camino.points.at(-1),v.access)<.01,v.description)
    ruta(camino.points)
  }
  const busca=q=>addressEntry(city,q,[96,425])
  check(zona+'los estanques se rodean por las dos orillas y se cruza el templete a pie',()=>{
    for(const s of [-1,1]){
      const v=s*7.287
      ruta([[23,-1.7],[95,-1.7],[108,0],[162,0],[178,0],[181,v],[237,v],[245,0],
        [265,0],[266.3,v],[302.4,v],[307.3,1],[331.1,1]].map(q=>nuevo(...q)))
    }
    for(const x of [247,255.871])paseo(city,nuevo(x,-18),nuevo(x,18))
    const y=u=>walkLevel(city,...nuevo(u,0))
    assert.ok(Math.abs(y(131.808)-y(125.01)-.483)<.01)
    for(const q of [[206.672,0],[282.824,0],[184.44,5.56],[228.74,0],[333.979,1.311]])
      assert.equal(city.collision(...nuevo(...q),.355),'wall',q.join())
    // La esquina del estanque hacia Arapiles es curva.
    assert.equal(city.collision(...nuevo(228.795,4.99),.355),null)
    assert.equal(city.collision(...(real?[-823.517,251.98]:[-824.807,252.962]),.355),'wall')
  })
  check(zona+'la alameda llega desde la Puerta del Socorro hasta la Marina',()=>{
    const marina=city.vistasBarrio.get('Casco histórico').get('PlazaMarina').access
    const peces=new Simulation(city).resolve(places[32]).access
    if(!real){
      ruta([marina,peces,marina])
      assert.ok(!city.net.surface(...peces,.47,true))
      return ruta([[-880,281],[-694,316],[-525,381],[-462,409],[-376,448],[-308,481],marina,
      [-298.59,464.348],[-281,462.65],[-270,461],[-259,462.65],[-267,463],[-255.2,466.7],[-248.1,486.33],nuevo(23,-1.7)])
    }
    ruta([[-938.91,260.71],[-930.27,255.98],[-814.11,255.32],[-752.18,279.03],[-625.43,327.08],[-335.92,438.21],
      [-329.3,441.64],[-326.75,443.43],[-322.07,446.04],[-319.31,447.47],[-316.79,448.2],[-316.12,449.81],
      [-313.48,450.97],[-310.8,451.47],[-308.13,453.07],[-301.88,456.54],marina,
      viejo(571.752,-2.729),viejo(572.552,-11.313),[-272.79,449.71],[-258.22,454.61],
      [-249.14,456.64],peces,[-254.51,486.16],nuevo(23,-1.7)])
    ruta([[391.372,-34.871],[522.18,-34.872],[537.028,-33.259],[540.597,-32.527],
      [546.427,-32.527],[561.11,-32.527]].map(q=>viejo(...q)))
    paseo(city,viejo(391.372,-24.12),viejo(566.623,-24.12))
    for(const u of [362.23,365.274,366.692,395.483,443.74,503.47])paseo(city,viejo(u,-34),viejo(u,4))
    for(const u of [443.74,503.539]){
      const y=v=>walkLevel(city,...viejo(u,v))
      assert.ok(y(-35)-y(-22.94)>1.87)
      for(let i=0;i<19;i++){
        const v=-33.141+.426*i
        assert.ok(Math.abs(y(v+.054)-y(v+.352))<.005)
        if(i>0)assert.ok(y(v+.05)<y(v-.097))
      }
    }
  })
  check(zona+'el buscador y el GPS conectan cada fuente y paseo con su llegada',()=>{
    const sim=new Simulation(city)
    const vistas=[
      ['Centro','Delfines','Fuente de los Delfines'],['Centro','Remador','El Remador'],
      ['Centro','TempleteParque','Parque Nuevo'],['Centro','Jardinera','Jardinera de Almería'],
      ['La Chanca','Chafarinas','Fuente de Chafarinas'],['La Chanca','Salmeron'],
      ['Casco histórico','Discobolo','Discóbolo de Mirón'],['Casco histórico','BustoNavarro','Busto de Carlos Navarro Rodrigo'],
      ['Casco histórico','PlazaMarina','Glorieta de los Peces'],['Casco histórico','Alameda','Parque Viejo']
    ]
    if(real)vistas.push(['Casco histórico','SanLuis','Paseo de San Luis'])
    for(const [barrio,k,q] of vistas){
      const v=city.vistasBarrio.get(barrio)?.get(k)
      assert.ok(v,k)
      if(q)assert.equal(busca(q)?.corner,k,q)
      llegada(v)
      assert.ok(sim.visit(districtEntry(barrio,k),false),k)
      assert.ok(distance(at(sim.player),v.access)<.03,k)
    }
  })
  check(zona+'los bancos se abordan desde el paseo y las raíces siguen la cota del terreno',()=>{
    const sim=new Simulation(city)
    let bancos=0,ficus=0
    for(const o of city.streetProps){
      if(o.type!=='bench' && o.copa!=='centenario')continue
      const [x,z]=at(o),[u,v]=offset([0,0],x-centro[0],z-centro[1],-.6028)
      const [l,h]=offset([0,0],x+814.11,z-255.32,-.366)
      if(!(25<u && u<339 && Math.abs(v)<17 || 0<l && l<570 && Math.abs(h)<39))continue
      if(o.type==='bench'){
        sim.placeWalker(...offset([x,z],0,-.887,o.yaw),o.yaw)
        assert.equal(sim.nearbyBench?.seat,o,[x,z].join())
        bancos++
      }else{
        assert.ok(Number.isFinite(o.y))
        if(ficus++>0)continue
        const m=new Mesh()
        drawProp(m,new Mesh(),city,o,true)
        for(let i=0;i<m.n;i++){
          const k=i*7
          if(!Number.isFinite(m.floats[k]+m.floats[k+1]+m.floats[k+2]))assert.fail('Raíz fuera del alcorque')
        }
      }
    }
    assert.ok(ficus>=2 && bancos>=36)
  })
  if(!real)return
  check(zona+'las dos caras de Casa Ferrera y los portales del parque conservan sus direcciones',()=>{
    const calles=[
      ['Comandancia Naval','4'],['La Favorita','7'],['Parque Nicolás Salmerón 8','8'],
      ['Berlín Social Club','9'],['GARCAM','11'],['Parque Nicolás Salmerón 12','12'],
      ['Parque Nicolás Salmerón 17','17'],['Marrakech','18'],['COAAL','33'],['Paseo de San Luis 1','1'],['Paseo de San Luis 3','3']
    ]
    for(const [q,n] of calles){
      const t=busca(q)
      assert.equal(t?.premise?.number,n,q)
      assert.equal(city.frontage[t.premise.id],t.premise,q)
      llegada(t)
    }
    assert.equal(busca('Casa Ferrera').premise,busca('Berlín Social Club').premise)
    assert.equal(busca('Martínez Campos 33').premise,busca('COAAL').premise)
  })
  check(zona+'La Hormiguita tiene ocho sillas entre el acceso alto y las escaleras del ficus',()=>{
    const sim=new Simulation(city),k=busca('La Hormiguita')
    assert.equal(k.premise.title,'Kiosko La Hormiguita')
    assert.equal(busca('Quiosco La Hormiguita').premise,k.premise)
    llegada(k)
    const p=(u,v)=>viejo(551.06+u,-29.644+v)
    assert.equal(city.objectAt(...p(1.244,3.749),.281)?.copa,'centenario')
    ruta([p(3.802,-4.461),p(3.802,.238),p(9.365,.238),p(9.365,1.494),p(12.377,1.494),p(12.377,5.291)])
    const sillas=city.cafeSeats.filter(o=>distance(at(o),k.access)<5)
    assert.equal(sillas.length,8)
    for(const o of sillas){
      const [x,z]=k.access,[u]=offset([0,0],o.cafe.stand[0]-x,o.cafe.stand[1]-z,-.366)
      paseo(city,o.cafe.stand,offset(k.access,u,0,.366))
      sim.placeWalker(...o.cafe.stand,o.yaw)
      assert.equal(sim.nearbyBench?.seat,o)
    }
  })
  check(zona+'la terraza de La Favorita conserva el índice del local y el paso por Arapiles',()=>{
    const t=busca('La Favorita').premise,sim=new Simulation(city)
    for(const q of ['Motown','El Barril','Parque Nicolás Salmerón 7'])assert.equal(busca(q).premise,t)
    assert.equal(t.id,1321)
    const a=Math.atan2(t.dz,t.dx)
    paseo(city,offset(t.wall,-6.677,2.816,a),offset(t.wall,6.677,2.816,a))
    const sillas=city.cafeSeats.filter(o=>distance(at(o),t.wall)<6)
    assert.equal(sillas.length,6)
    for(const o of sillas){
      paseo(city,o.cafe.stand,offset(o.cafe.stand,0,1.366,a))
      sim.placeWalker(...o.cafe.stand,o.yaw)
      assert.equal(sim.nearbyBench?.seat,o)
    }
  })
}
