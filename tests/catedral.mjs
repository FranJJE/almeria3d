import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry, directory } from '../src/map-fronts.js'
import { distance, nearest, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const origen=[-300.67,196.61]
const p=(u,v)=>offset(origen,u,v,.331)

export function checkCatedral(check,city,world){
  const titulo='Catedral · ',barrio='Casco histórico',vistas=city?.vistasBarrio.get(barrio)

  check(titulo+'El GPS termina en la acera de cada templo y en las dos terrazas tras aparcar',()=>{
    for(const [zona,k,d] of [[barrio,'Episcopal',14],[barrio,'TerrazaCatedral',14],[barrio,'SolPortocarrero',26],
      [barrio,'Espronceda',27],[barrio,'CasaLeones',46],[barrio,'ArcoBraulio',8],['Centro','Bilbaina',15],
      ['Centro','Milagro',17],['Centro','JardinesMar',12],['Centro','VirgenMar',8],['Centro','Marimorena',18]]){
      const sim=new Simulation(city),v=city.vistasBarrio.get(zona).get(k)
      assert.ok(sim.visit(districtEntry(zona,k),true) && sim.drive,k)
      advance(sim,.32)
      assert.ok(Math.abs(sim.walkPreview.total-d)<1,k)
      assert.ok(!carCollision(city,sim.car.x,sim.car.z,sim.car.yaw),k)
      const tramo=v.streetWalk.points
      for(let j=1;j<tramo.length;j++)paso(city,tramo[j-1],tramo[j],j>1)
      sim.interact()
      advance(sim,1.56)
      const copia=new Simulation(city)
      copia.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!copia.drive && copia.goal?.corner===k,k)
      const ruta=copia.route.points
      for(let j=1;j<ruta.length;j++)paso(city,ruta[j-1],ruta[j])
      follow(copia,ruta.slice(1))
      advance(copia,.32)
      assert.ok(!copia.goal && distance(at(copia.player),v.access)<.165,k)
      if(!v.seat)continue
      assert.equal(copia.nearbyBench?.seat,v.seat)
      assert.ok(copia.interact())
      advance(copia,2.1)
      assert.equal(copia.walker.bench?.seat,v.seat)
      const otra=new Simulation(city)
      assert.ok(beginActivity(otra,activityEntry(otra,zona+'-'+k)))
      advance(otra,2.1)
      assert.equal(otra.walker.bench?.seat,v.seat)
    }
  })

  check(titulo+'El Rincón de Espronceda y la Casa de los Puche quedan unidos a los dos brazos de Bendicho',()=>{
    const sede=vistas.get('Espronceda'),busto=vistas.get('Bendicho'),puche=vistas.get('Puche')
    const ficha=addressEntry(city,'Agrupación de Cofradías',puche.access)
    assert.equal(ficha.premise,addressEntry(city,'Rincón de Espronceda 1',busto.access).premise)
    assert.ok(distance(ficha.access,sede.access)<.01)
    assert.equal(ficha.premise,addressEntry(city,'Cisneros 8',puche.access).premise)
    const dos=addressEntry(city,'Cisneros 2',sede.access),seis=addressEntry(city,'Cisneros 6',sede.access)
    assert.equal(seis.premise,addressEntry(city,'Plaza Bendicho 6',sede.access).premise)
    for(const puerta of [dos,seis]){
      const {wall}=puerta.premise
      assert.equal(city.frontage[puerta.premise.id],puerta.premise)
      assert.ok(distance(wall,puerta.access)<7)
      assert.equal(typeof puerta.premise.modelo,'function')
      const b=city.buildingAt(...wall,.075)
      for(const detalle of [true,false]){
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>300 && m.count/3<(detalle?19800:3600))
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7+1]))
      }
    }
    const s=new Simulation(city)
    for(const [a,b,d] of [[puche,busto,31.54],[busto,sede,60.41],[sede,puche,67]]){
      const camino=city.net.route(a.access,b.access,false)
      assert.ok(Math.abs(camino.total-d)<.35)
      assert.ok(distance(camino.points[0],a.access)<.02 && distance(camino.points.at(-1),b.access)<.02)
      for(let j=1;j<camino.points.length;j++)paso(city,camino.points[j-1],camino.points[j])
      assert.ok(s.visit(districtEntry(barrio,a.key),false))
      follow(s,camino.points.slice(1))
      assert.ok(distance(at(s.player),b.access)<.17)
    }
    const tramos=city.net.names.get('Rincón de Espronceda').edges
    assert.ok(tramos[0].from.edges.some(e=>e.road.name==='Calle Cisneros'))
    for(const e of tramos)paso(city,e.a,e.b,true)
    // Cruzar la cancela abierta, pisar cada huella y volver a los adoquines.
    const q=d=>offset([-198.61,261.685],-1.195,d,.680872)
    const huellas=[3.348,3.002,2.658,2.343,1.956,1.617,.681].map(q)
    for(let i=1;i<huellas.length;i++){
      const subida=walkLevel(city,...huellas[i])-walkLevel(city,...huellas[i-1])
      assert.ok(subida>.16 && subida<.17)
    }
    const tramo=[sede.access,q(4.84),q(3.892),...huellas]
    for(let i=1;i<tramo.length;i++)paso(city,tramo[i-1],tramo[i],true)
    assert.ok(s.visit(districtEntry(barrio,'Espronceda'),false))
    follow(s,tramo.slice(1))
    assert.ok(Math.abs(s.walker.y-walkLevel(city,...tramo.at(-1)))<.017)
    follow(s,tramo.reverse().slice(1))
    assert.ok(distance(at(s.player),sede.access)<.167)
  })

  check(titulo+'El crucero de mármol conserva 24 palmeras y el GPS elude sus alcorques',()=>{
    const palmeras=city.streetProps.filter(t=>{
      if(t.type!=='palm')return false
      const [x,z]=offset([0,0],t.x-origen[0],t.z-origen[1],-.331)
      return x>-14 && x<32 && z>-56 && z< -24
    })
    assert.equal(palmeras.length,24)
    const agujas=world.hands.filter(h=>distance(at(h),[-317.31,167.98])<.064)
    assert.deepEqual(agujas.map(h=>h.minute).sort(),[false,true])
    for(const h of agujas)assert.ok(h.y>39 && h.y<41 && Math.abs(h.yaw+.5*Math.PI-.331)<.001)
    for(const d of [-20.59,-13.09,-5.59,5.59,13.09,20.59]){
      for(const v of [-27.15,-34.65,-45.83,-53.33]){
        const pos=p(9.17+d,v),t=palmeras.find(q=>distance(at(q),pos)<.02)
        assert.ok(t && t.height>18)
        assert.ok(Math.abs(t.y-walkLevel(city,...pos))<.055)
        assert.ok(city.collision(...pos,.32))
        for(const e of city.net.grid.cell(...pos))assert.ok(nearest(...pos,e.a,e.b).d>1.01)
      }
    }
    for(const e of city.net.edges){
      if(!e.road.foot || distance(e.a,p(9.17,-40.24))>33)continue
      paso(city,e.a,e.b)
    }
    for(const u of [4.914,9.17,13.412])paso(city,p(u,-54.78),p(u,-20.127),true)
  })

  check(titulo+'La portada queda sobre la puerta de la nave y se sale a la misma plaza al reanudar',()=>{
    const s=new Simulation(city),room=city.rooms.get(3),entrada=city.entrances.get(3)
    assert.ok(s.visit(places[3],false))
    assert.ok(distance(at(s.walker),entrada.access)<.01)
    assert.ok(distance(room.doors[0],p(9.17,-19.86))<.01)
    follow(s,[p(9.17,-19.86)])
    assert.equal(s.doorway,room)
    assert.ok(s.interact() && s.room===room)
    // Al cambiar de motor sigue dentro. La partida en disco arranca
    // en la calle ante la puerta utilizada para entrar.
    const r=new Simulation(city)
    r.resumeFrom(s)
    assert.ok(r.room===room && distance(at(s.walker),at(r.walker))<.01)
    assert.ok(r.leaveRoom() && !r.room && !r.drive)
    r.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!r.room && r.doorway===room && distance(at(r.walker),at(s.outside))<.035)
    assert.ok(!city.collision(...at(r.walker),.34))
    follow(r,[entrada.access])
    const plan=world.landmarks.find(t=>distance(at(t),origen)<.01 && t.radius===97).plan
    assert.equal(world.hands.filter(t=>distance(at(t),p(-25.036,-21.668))<.055).length,2)
    assert.ok(plan.count/3<30000)
    const mesh=plan.build()
    let sol=0,portada=0
    for(let i=0;i<mesh.n;i++){
      const mat=mesh.bytes[i*STRIDE+15]
      if(mat!==M.sol && mat!==M.portada)continue
      const q=[mesh.floats[i*7],mesh.floats[i*7+2]]
      if(mat===M.sol && distance(q,p(44.49,.417))<1.265)sol++
      if(mat===M.portada && distance(q,entrada.face)<8.547)portada++
    }
    assert.ok(sol>150 && portada>12)
  })

  check(titulo+'Del Palacio Episcopal al Sol por Cubo y de allí a Bendicho en los dos sentidos',()=>{
    const s=new Simulation(city),catedral=city.entrances.get(3)
    for(const [key,nombre] of [['Episcopal','Palacio Episcopal'],['SolPortocarrero','Sol de Portocarrero'],['TerrazaCatedral']]){
      const v=vistas.get(key),destino=districtEntry(barrio,key)
      if(nombre)assert.equal(addressEntry(city,nombre,catedral.access)?.key,key)
      assert.ok(v && s.visit(destino,false),key)
      assert.ok(distance(at(s.walker),v.access)<.012 && !city.net.surface(...v.access,.334,true),key)
      const ruta=accessWalk(city,s.resolve(destino))
      assert.ok(ruta && distance(ruta.points.at(-1),v.access)<.017,key)
      for(let j=1;j<ruta.points.length;j++)paso(city,ruta.points[j-1],ruta.points[j])
      const guardado=restorable(snapshot(s),city.map)
      assert.ok(guardado && s.visit(destino,true),key)
      assert.ok(!carCollision(city,s.car.x,s.car.z,s.car.yaw),key)
      s.resumeFrom(guardado)
      assert.ok(!s.drive && distance(at(s.walker),v.access)<.053,key)
    }
    const sol=vistas.get('SolPortocarrero'),bendicho=vistas.get('Bendicho')
    const llegada=city.net.route(sol.access,bendicho.access,false)
    // Antes el GPS terminaba en la calzada, a 16 m de la visita.
    assert.ok(distance(llegada.points.at(-1),bendicho.access)<.012)
    assert.ok(Math.abs(llegada.total-62.68)<.25 && llegada.edges.some(e=>e.road?.foot && e.road.name==='Plaza Bendicho'))
    const coche=city.net.route([-251.98,168.13],[-253.83,232.64],true)
    assert.ok(coche && coche.edges.every(e=>!e.road.foot))
    const enlace=city.net.names.get('Plaza Bendicho').edges
    assert.ok(enlace.filter(e=>!e.road.foot).every(e=>e.road.oneway && e.road.width===3.21))
    const a=city.net.route(catedral.access,sol.access,false)
    assert.ok(a.total<92)
    const puntos=[catedral.access,...a.points,sol.access,...llegada.points]
    for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i])
    assert.ok(s.visit(places[3],false))
    follow(s,puntos.slice(1))
    follow(s,puntos.reverse().slice(1))
    const cipres=p(46.24,15.57)
    assert.ok(city.features.cell(...cipres).some(o=>o.type==='cypress' && distance(at(o),cipres)<.08))
    const tramo=[15.935,16.573,17.018,17.385].map(v=>p(47.211,v))
    paso(city,tramo[0],tramo.at(-1),true)
    for(let i=1;i<tramo.length;i++)assert.ok(walkLevel(city,...tramo[i])-city.land.base(...tramo[i])>.098*i)
  })

  check(titulo+'Se llega a la mesa desde el centro, se toma el café y se vuelve frente al Hotel Catedral 8',()=>{
    const lugar=vistas.get('TerrazaCatedral'),s=new Simulation(city)
    const hotel=addressEntry(city,'Plaza de la Catedral 8',lugar.access)
    assert.equal(hotel?.premise?.title,'Hotel Catedral')
    assert.equal(directory(city).filter(t=>t.name==='Hotel Catedral').length,1)
    const paseo=p(9.17,-30.916)
    paso(city,paseo,lugar.access,true)
    assert.ok(s.travel(...paseo,false))
    follow(s,[lugar.access])
    assert.equal(s.nearbyBench?.seat,lugar.seat)
    assert.ok(s.interact())
    advance(s,2.1)
    assert.ok(s.walker.bench?.cafe)
    const r=new Simulation(city)
    r.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!r.walker.bench && r.nearbyBench?.seat===lugar.seat)
    assert.ok(s.interact())
    advance(s,2.724)
    assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.328))
    follow(s,[paseo])
    assert.ok(s.visit(hotel,false))
    paso(city,hotel.access,p(36.981,-32.74),true)
    follow(s,[p(36.981,-32.74),hotel.access])
    assert.ok(s.visit(hotel,true) && !carCollision(city,s.car.x,s.car.z,s.car.yaw))
    const plan=activityEntry(s,barrio+'-TerrazaCatedral')
    assert.ok(plan?.seat===lugar.seat && beginActivity(s,plan))
    advance(s,2.1)
    assert.equal(s.walker.bench?.seat,lugar.seat)
  })

  check(titulo+'Los cinco frentes conservan su parcela al cambiar el nivel de detalle',()=>{
    const m=new Mesh()
    for(const [x,z] of [[-277.775,124.165],[-315.275,128.66],[-247.1,149.165],[-246.655,218.19],[-269.59,245.09]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.043)
      assert.ok(b?.modelo)
      const pts=b.points.map(q=>q.slice()),h=b.height
      let anterior=0
      for(const detalle of [false,true]){
        m.clear()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>anterior && m.count/3<(detalle?6600:500))
        anterior=m.count
        for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[7*i+j]))
        assert.equal(b.height,h)
        assert.deepEqual(b.points,pts)
      }
    }
  })
}
