import assert from 'node:assert/strict'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Ciudad Jardín'
export function checkTagarete(check,city,plan){
  const titulo=plan+' · Del Tagarete a Lima · ',real=city.survey
  const vistas=['Tagarete','BodegaVicente']
  if(real)vistas.push('TallerVargas','PortalTagarete','Locomotora','Moratin13','CalleLima')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoTagarete',metros:real?162:23,
    cruces:real?['Calle Locomotora','Calle Lima']:[''],fin:'BodegaVicente',vistas})

  check(titulo+'El paso delante de las mesas queda libre sin pisar la calzada',()=>{
    const visitas=city.vistasBarrio.get(barrio),destino=visitas.get('BodegaVicente')
    const ficha=addressEntry(city,'Calle Lima 61',destino.access)
    assert.equal(ficha.premise?.title,'Bodega Ank Vicente')
    assert.deepEqual(ficha.access,destino.access)
    const t=ficha.premise,p=u=>offset(t.wall,u,1.422,Math.atan2(t.dz,t.dx))
    assert.equal(t.toneles.length,2)
    for(const [x] of t.toneles)assert.ok(city.collision(...offset(t.wall,x,.55,Math.atan2(t.dz,t.dx)),.1))
    paso(city,p(-3.64),p(3.64),true)
    if(!real)return
    assert.equal(savedPremise(city,{p:[1279.59,535.01],name:'Bodega Ank Vicente'}).premise.id,1431)
    assert.equal(savedPremise(city,{p:[1275.83,536.48],name:'Calle Lima, 57'}).premise.id,1430)
    for(const [nombre,vista] of [['Calle Ferrocarril 85','TallerVargas'],['Calle Ferrocarril 83','PortalTagarete'],
      ['Leandro Fernández de Moratín 13','Moratin13']]){
      const local=addressEntry(city,nombre,destino.access)
      assert.ok(distance(local.access,visitas.get(vista).access)<.01,nombre)
    }
  })
}
