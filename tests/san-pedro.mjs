import assert from 'node:assert/strict'
import { addressEntry } from '../src/map-fronts.js'
import { distance, heading, offset } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

export function checkPedro(check,city,plan){
  const titulo=plan+' · San Pedro · '
  check(titulo+'El atrio permite entrar por los tres vanos y cruzar entre columnas y puerta',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry('Centro','SanPedro'),false))
    for(const texto of ['Plaza de San Pedro','Iglesia de San Pedro'])
      assert.equal(addressEntry(city,texto,[0,0])?.key,'SanPedro')
    const {face}=city.vistasBarrio.get('Centro').get('SanPedro')
    const escala=city.survey?1:9.64/13.33
    const giro=city.survey?1.693383:1.425
    const p=(u,v)=>offset(face,u*escala,v*escala,giro)
    for(const u of [-4.393,-1.546,1.546,4.393])assert.ok(city.collision(...p(u,-.19),.184))
    for(const u of [-2.876,0,2.876]){
      const a=p(u,2.717),b=p(u,-1.551),c=p(-u,-1.551),d=p(-u,2.717)
      paso(city,a,b)
      if(u)paso(city,b,c)
      s.placeWalker(...a,heading(a,b))
      follow(s,[b,c,d])
    }
    assert.ok(city.collision(...p(0,-3.472),.189))
  })

  check(titulo+'El último tramo del GPS parte de la acera y llega a la plaza',()=>{
    const s=new Simulation(city),destino=districtEntry('Centro','SanPedro')
    assert.ok(s.visit(destino,true))
    const vista=s.resolve(destino)
    assert.ok(s.drive && s.walkPreview?.total<(city.survey?19:68))
    assert.ok(distance(s.walkPreview.points.at(-1),vista.access)<.05)
    advance(s,.34)
    s.interact()
    advance(s,1.66)
    assert.ok(!s.drive && s.route)
    follow(s,s.route.points.slice(1))
    assert.ok(distance(at(s.player),vista.access)<.35)
  })

  if(!city.survey)return
  check(titulo+'El paso desde Ricardos llega al pilón y los bancos permiten levantarse',()=>{
    const s=new Simulation(city),p=(u,v)=>offset([-97.21,-2.681],u,v,.019)
    for(const t of [[0,0],[-8.747,9.31],[7.571,-7.759],[6.345,10.281]])
      assert.ok(city.collision(...p(...t),.335))
    paso(city,p(0,20.428),p(0,3.376),true)
    paso(city,p(-14.451,0),p(-3.431,0),true)
    paso(city,p(13.547,0),p(3.473,0),true)
    for(const [u,v] of [[-7.581,-3.583],[-4.102,-7.168],[4.163,16.911],[8.892,16.931]]){
      const [x,z]=p(u,v)
      const banco=city.streetProps.find(o=>o.type==='bench' && Math.hypot(o.x-x,o.z-z)<.03)
      assert.ok(banco)
      if(banco.occupied)continue
      s.placeWalker(...offset([x,z],0,-.965,banco.yaw),banco.yaw)
      assert.ok(s.nearbyBench?.seat===banco && s.interact())
      advance(s,1.476)
      assert.ok(s.walker.bench?.seat===banco && s.interact())
      advance(s,1.66)
      assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.327))
    }
  })
}
