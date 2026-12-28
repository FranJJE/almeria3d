import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { Simulation } from '../src/simulation.js'
import { paseoCapital } from './paseos-capital.mjs'

const sitio=k=>districtEntry('Centro',k)

export function checkSantaRita(check,city,plan){
  const titulo=plan+' · Santa Rita · '
  check(titulo+'El quiosco y la confitería mantienen la misma puerta en el mapa y al recuperar la partida',()=>{
    const s=new Simulation(city)
    const pan=city.frontage.find(t=>t.title==='Panadería Santa Rita')
    assert.ok(pan && pan.number==='1')
    if(city.survey){
      assert.ok(s.visit(sitio('QuioscoRita'),false))
      const t=new Simulation(city)
      t.resumeFrom(restorable({...snapshot(s),gps:{name:pan.title,p:[341.5,-241.9]}},city.map))
      assert.equal(t.goal?.premise,pan)
      assert.ok(t.route?.guidedWalk && distance(t.route.points.at(-1),pan.arrival.access)<.01)
    }
    for(const texto of ['Confitería Santa Rita','Plaza Santa Rita 1'])
      assert.equal(addressEntry(city,texto,[0,0])?.premise,pan,texto)
    const antes=city.frontage.length
    for(const [key,nombre] of [['ConfiteriaRita','Panadería Santa Rita'],['QuioscoRita','Quiosco Santa Rita']]){
      const destino=s.resolve(sitio(key))
      const q=addressEntry(city,nombre,[0,0])
      assert.ok(q && distance(q.access,destino.access)<.01,nombre)
      const t=city.frontage.filter(t=>t.title===nombre)
      assert.equal(t.length,1)
      const b=city.buildingAt(...t[0].wall,.04)
      assert.ok(b?.modelo && t[0].arrival)
      for(const cerca of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,cerca)
        assert.ok(m.count>300 && m.count/3<(cerca?8000:1200))
        for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])
          assert.ok(Number.isFinite(m.floats[i*STRIDE/4+j]))
      }
    }
    assert.equal(city.frontage.length,antes)
  })

  paseoCapital(check,city,titulo,{barrio:'Centro',ruta:'PaseoSantaRita',metros:53,
    cruces:city.survey?['Calle Santos Zárate']:[],fin:'BancoRita',
    vistas:['SantaRita','ConfiteriaRita','QuioscoRita','BancoRita','CafeRita']})
}
