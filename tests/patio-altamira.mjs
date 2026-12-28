import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { lugar } from '../src/galeria-altamira.js'
import { distance, offset } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { walkLevel } from '../src/suelo.js'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Altamira'
export function checkPatioAltamira(check,city,plan){
  const titulo=plan+' · Patio de Altamira · ',real=city.survey
  const vistas=['Pasaje','PatioAltamira','BancoAltamira','SalidaAltamira']
  if(real)vistas.push('PlazaMuseo','CafePacos','JuegosRonda')
  else vistas.push('RondaAltamira')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoAltamira',metros:real?231:19,
    cruces:real?['Calle Azorín']:[],fin:'SalidaAltamira',vistas})

  check(titulo+'El techo protege las tiendas y deja las palmeras al aire libre',()=>{
    const centro=real?lugar.real:lugar.local,p=(x,z)=>offset(centro,x,z,centro[2])
    const b=city.blocks.cell(...p(0,0)).find(o=>o.pasajeComercial)
    const y=city.land.base(b.cx,b.cz),acceso=city.vistasBarrio.get(barrio).get('Pasaje').access
    if(real)assert.ok(distance(acceso,[731.79,250.212])<.01)
    assert.ok(!city.buildingAt(...acceso,.473))
    const palmeras=real?[[-4.417,2.582],[4.504,2.831]]:[[-1.831,1.282]]
    for(const [x,z] of palmeras){
      const q=p(x,z)
      assert.ok(city.streetProps.some(o=>o.type==='palm' && distance(q,[o.x,o.z])<.02))
      assert.ok(city.collision(...q,.328) && !city.buildingAt(...q,0,4))
    }
    const a=real?p(4.628,-1.558):p(.35,-2.974)
    const h=walkLevel(city,...a)
    assert.ok(city.belowCeiling(...a,y+4,h)-h>2.05 && city.belowCeiling(...a,y+4,h)-h<2.82)
    paso(city,a,p(0,0),true)
    const cuenta=city.streetProps.length
    for(const detalle of [false,true]){
      const m=new Mesh()
      drawBuilding(m,b,city,detalle)
      assert.ok(m.count>300)
      for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])
        assert.ok(Number.isFinite(m.floats[i*STRIDE/4+j]))
    }
    assert.equal(city.streetProps.length,cuenta)
  })
}
