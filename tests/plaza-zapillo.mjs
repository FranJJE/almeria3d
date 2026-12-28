import assert from 'node:assert/strict'
import { catalogue, roadBody } from '../src/body-spec.js'
import { carCollision } from '../src/driving.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='El Zapillo'
export function checkPlazaZapillo(check,city,plan){
  const titulo=plan+' · Plaza del Zapillo · ',real=city.survey
  const vistas=['AtrioPio','PlazaZapillo','Refresqueria','BancoZapillo','ChurrosZapillo']
  if(real)vistas.push('CalleTejar','JuegosZapillo','BuzonZapillo')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoTejar',metros:real?89:28,
    cruces:real?['Calle Manuel Sánchez','Calle Villaricos']:['Calle Manuel Sánchez'],fin:'BancoZapillo',vistas})

  check(titulo+'La refresquería tiene un solo acceso y junto al puesto se sirven churros',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'PioX'),false))
    assert.ok(distance(at(s.walker),real?[1372.65,1463.03]:[1362.08,1487.89])<.05)
    assert.ok(!city.collision(...at(s.walker),.37))
    const acceso=s.resolve(districtEntry(barrio,'Refresqueria')).access
    for(const nombre of ['Refresqueria','Tienda Francis','Plaza del Zapillo 6']){
      const ficha=addressEntry(city,nombre,acceso)
      assert.ok(ficha?.premise && distance(ficha.access,acceso)<.01,nombre)
      assert.equal(ficha.premise.number,'6')
      assert.ok(city.buildingAt(...ficha.premise.wall,.04)?.modelo)
    }
    assert.ok(s.resolve(districtEntry(barrio,'ChurrosZapillo')).seat?.cafe?.churro)
    if(!real)return
    for(const centro of [[1372.5,1529.5],[1365.4,1538.3]]){
      const b=city.buildingAt(...centro)
      assert.ok(b?.modelo && !b.comercio)
    }
    const anterior=savedPremise(city,{name:'Refresqueria',p:[1372.41,1509.15]})
    assert.equal(anterior.premise.id,436)
    assert.ok(distance(anterior.access,acceso)<.01)
    assert.equal(addressEntry(city,'Calle Tejar 7',acceso).premise.id,1968)
    assert.equal(addressEntry(city,'Joyería Benavides',acceso).premise.id,322)
  })
  if(!real)return
  check(titulo+'Los doce coches libran los portales, la portada y las dos esquinas',()=>{
    const tramos=city.net.edges.filter(e=>e.road.tejar)
    assert.equal(tramos.length,5)
    for(const e of tramos){
      assert.ok(e.road.oneway && e.road.lanes===1)
      for(let garage=0;garage<catalogue.length;garage++){
        const body=roadBody({garage})
        for(let d=0;d<e.len;d+=.49){
          const p=along(e.a,e.b,d/e.len)
          assert.ok(!carCollision(city,...p,e.yaw,null,body),catalogue[garage].name+' en '+e.road.name+' '+p)
        }
      }
    }
  })
}
