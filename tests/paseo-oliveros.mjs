import assert from 'node:assert/strict'
import { linkedWalk } from '../src/enlaces-pie.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Oliveros'
export function checkPaseoOliveros(check,city,plan){
  const titulo=plan+' · Paseo de Oliveros · ',real=city.survey
  const vistas=['BancoVillaespesa','NuevosMinisterios','BarLubrin','CafeLubrin','SantaTeresa','FuenteOliveros','JuegosOliveros']
  if(real)vistas.push('Alberti')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoOliveros',metros:real?247:297,
    fin:'FuenteOliveros',vistas,cruces:real?['Calle Hermanos Machado','Calle Rafael Alberti','Calle Canónigo Molina Alonso']:
      ['Avenida de la Estación','Calle de Núñez de Balboa','Calle de Juan Lirola']})

  check(titulo+'El 4 de Machado y el 9 de Alberti conservan sus direcciones y accesos',()=>{
    const r=city.vistasBarrio.get(barrio),bar=r.get('BarLubrin')
    for(const [key,nombre] of [['NuevosMinisterios','Calle Hermanos Machado 4'],['BarLubrin','Calle Rafael Alberti 9']]){
      const lugar=r.get(key),ficha=addressEntry(city,nombre,bar.access)
      assert.ok(ficha?.premise && distance(ficha.access,lugar.access)<.01,nombre)
      for(let j=1;j<lugar.streetWalk.points.length;j++){
        const [u,v]=lugar.streetWalk.points.slice(j-1,j+1)
        paso(city,u,v)
      }
    }
    const mesa=r.get('CafeLubrin')
    assert.ok(distance(mesa.seat.cafe.stand,mesa.access)<.01)
    if(!real)return
    assert.equal(savedPremise(city,{p:[335.31,552.354],name:'Lubrín'}).premise.id,196)
    assert.ok(city.stepAt(...bar.access)!=null)
  })

  check(titulo+'Se accede a los juegos desde el surtidor y al café desde el paseo',()=>{
    const vistas=city.vistasBarrio.get(barrio),p=vistas.get('FuenteOliveros').parkWalk.points
    for(const [a,fin] of [[p.at(-1),'JuegosOliveros'],[along(p[7],p[8],.5),'CafeLubrin']]){
      const q=linkedWalk(city,a,vistas.get(fin).access,true)
      assert.ok(q,fin)
      for(let j=1;j<q.points.length;j++)paso(city,q.points[j-1],q.points[j])
    }
  })
}
