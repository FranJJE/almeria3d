import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { clips } from '../src/voice-bank.js'
import { advance, follow } from './a-pie.mjs'

export function checkLaVoz(check,city,plan){
  const titulo=plan+' · La Voz · ',barrio='Cortijo Grande'
  const sala=city.rooms.get(districtRooms.voz)
  check(titulo+'El Edificio Laura comparte dirección y puerta con la redacción',()=>{
    const sim=new Simulation(city)
    for(const nombre of ['La Voz de Almeria','Cadena SER','Mediterráneo 159','Avda. del Mediterráneo, 159']){
      const lugar=addressEntry(city,nombre,[0,0])
      assert.ok(lugar && sim.visit(lugar,false) && sim.doorway===sala,nombre)
    }
    const foto=addressEntry(city,'Edificio de La Voz de Almería',[0,0])
    assert.equal(foto.key,'LaVoz')
    assert.ok(sim.visit(foto,false))
    assert.ok(!city.net.surface(...at(sim.walker),.334,true))
    const {eye}=sim.viewpoint(1/60,16/9)
    assert.ok(!city.collision(eye[0],eye[2],.22))
    const puerta=city.vistasBarrio.get(barrio).get('PortalLaura')
    follow(sim,[puerta.access])
    assert.ok(sim.doorway===sala)
    const fachadas=city.frontage.filter(t=>t.title==='La Voz de Almería')
    assert.equal(fachadas.length,1)
    assert.equal(fachadas[0].number,'159')
    assert.ok(distance(fachadas[0].wall,puerta.face)<.01)
    const options=districtOptions(districtEntry(barrio),city)
    for(const key of ['Redaccion','PortadaVoz','RadioAlmeria']){
      assert.ok(options.some(o=>o.place.insideAt===key))
      assert.ok(sim.visit(districtEntry(barrio,key),false) && sim.room===sala)
      assert.ok(distance(at(sim.player),sala.point(...(sala.arrivals[key]||sala.entry)))<.02)
    }
    const partes=city.survey?[[1465.96,513.42],[1464.04,515.4]]:[[1486.33,493.76]]
    for(const [x,z] of partes){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.02)
      assert.ok(b?.modelo)
      const antes=structuredClone(b.points)
      const recuento=[false,true].map(detalle=>{
        const m=new Mesh(512)
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>0 && m.count%3===0)
        return m.n
      })
      assert.ok(recuento[1]>recuento[0])
      assert.deepEqual(b.points,antes)
    }
  })

  check(titulo+'El GPS conduce del coche a la puerta y permite elegir el estudio',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(barrio,'RadioAlmeria'),true))
    assert.ok(sim.drive && !sim.room && sim.goal?.corner==='PortalLaura')
    const destino=activityEntry(sim,'RadioAlmeria')
    sim.target(destino)
    advance(sim,.32)
    assert.ok(sim.walkPreview?.total>1)
    sim.interact()
    advance(sim,1.56)
    const copia=new Simulation(city)
    copia.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(!copia.drive && copia.goal?.activity===destino.activity)
    follow(copia,copia.route.points.slice(1))
    advance(copia,.32)
    assert.ok(copia.doorway===sala)
    assert.ok(copia.interact() && copia.room===sala)
    assert.equal(copia.roomAction,'Emitir · El Puche')
  })

  check(titulo+'De la portada a las ondas y vuelta a la avenida con el coche en su sitio',()=>{
    const textos=[],sim=new Simulation(city,{announce:(mensaje,ms)=>textos.push([mensaje,ms])})
    assert.ok(beginActivity(sim,activityEntry(sim,'sala-'+sala.id)))
    const coche=at(sim.car),p=(u,v)=>sala.point(u,v)
    const portada=p(...sala.arrivals.PortadaVoz),estudio=p(...sala.arrivals.RadioAlmeria)
    follow(sim,[p(0,4.458),portada])
    assert.equal(sim.roomAction,'Cambiar portada · El Puche')
    const haciaMesa=[p(-.194,2.822),p(0,-2.36),estudio]
    for(const [key,tema,fps] of [['radioGaleno','Plaza Galeno',30],['radioAlcampo','Alcampo',60],['radioPuche','El Puche',120]]){
      assert.ok(sim.interact())
      assert.equal(sim.roomAction,'Cambiar portada · '+tema)
      follow(sim,haciaMesa)
      assert.equal(sim.roomAction,'Emitir · '+tema)
      assert.ok(sim.interact())
      const estado=sim.roomState.boletin
      assert.equal(estado.voice,key)
      assert.equal(sim.roomAction,'Parar el boletín')
      assert.deepEqual(textos.at(-1),[clips[key][2],estado.duracion*1000])
      const copia=new Simulation(city)
      copia.resumeFrom(sim)
      assert.equal(copia.roomState.boletin.voice,key)
      assert.ok(copia.interact() && !copia.roomState.boletin)
      assert.equal(sim.roomState.boletin,estado)
      for(let j=0;j<Math.ceil(fps*estado.duracion);j++){
        assert.ok(sim.roomState.boletin)
        sim.update(1/fps)
      }
      assert.equal(sim.roomState.boletin,null)
      assert.equal(sim.roomAction,'Emitir · '+tema)
      follow(sim,[p(0,-2.36),p(-.194,2.822),portada])
    }
    const guardado=restorable(snapshot(sim),city.map)
    follow(sim,[p(0,4.458),p(...sala.entry)])
    assert.equal(sim.exitDoor,0)
    assert.ok(sim.interact() && !sim.room)
    assert.deepEqual(at(sim.car),coche)
    assert.ok(!city.collision(...at(sim.player),.346) && !city.net.surface(...at(sim.player),.348,true))
    sim.resumeFrom(guardado)
    assert.ok(!sim.room && sim.doorway===sala)
  })
}
