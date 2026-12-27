import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { sobreZocalo } from '../src/fincas.js'
import { footAccess } from '../src/enlaces-pie.js'
import { placa } from '../src/estrellas.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtCorners, districtEntry, districtOptions } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { cornerMatches, terms } from '../src/search.js'
import { Simulation, at } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { checkHeredia } from './marques-heredia.mjs'

export function checkEstrellas(check,city,plan){
  checkHeredia(check,city,plan)
  check(plan+' · Paseo de la Fama · Cada nombre y cada año llevan a una estrella sin llenar el menú de barrios',()=>{
    const sim=new Simulation(city),desde=[360,127]
    assert.equal(city.estrellas.size,40)
    for(const q of ['Paseo de la Fama','Calle Poeta Villaespesa','FICAL','paseo de las estrellas'])
      assert.equal(addressEntry(city,q,desde).corner,'PaseoFama',q)
    const entradas=districtOptions(districtEntry('Centro'),city)
    assert.ok(entradas.some(t=>t.place.corner==='PaseoFama'))
    assert.ok(!entradas.some(t=>t.place.corner?.startsWith('EstrellaEduardo')))
    assert.ok(!districtCorners(city).some(t=>t.star))
    const ultimas=cornerMatches(terms('2026'),city).filter(t=>t.item.star)
    assert.deepEqual(ultimas.map(t=>t.item.star.name),['Enrique Cerezo','Emma Suárez','Tom Berenger','Paula Echevarría'])
    for(const [key,view] of city.estrellas){
      const {name,year}=view.star
      const encontrado=addressEntry(city,name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace('’',"'"),desde)
      assert.equal(encontrado?.corner,key,name)
      assert.equal(encontrado.star,view.star)
      assert.ok(year>=2012 && year<=2026)
      const destino=sim.resolve(districtEntry('Centro',key))
      assert.equal(destino.star,view.star)
      const camino=footAccess(city,destino)||accessWalk(city,destino)
      assert.ok(camino && distance(camino.points.at(-1),view.access)<.02,name)
      for(let i=1;i<camino.points.length;i++)paso(city,camino.points[i-1],camino.points[i],true)
      paso(city,view.access,view.face,true)
      assert.ok(Math.abs(walkLevel(city,...view.face)-view.star.y)<.008,name)
    }
  })

  check(plan+' · Paseo de la Fama · Se pueden leer las dos filas, ampliar y volver sin perder el GPS',()=>{
    const sim=new Simulation(city)
    assert.ok(beginActivity(sim,activityEntry(sim,'PaseoFama')))
    const goal=sim.goal
    for(const {star,access} of city.estrellas.values()){
      sim.placeWalker(...access,star.yaw)
      assert.equal(sim.nearbyStar,star,star.name)
      assert.equal(sim.location.name,star.name)
      assert.ok(sim.location.area.includes(String(star.year)))
      assert.equal(stopChoices(sim).length,0)
      const {yaw,pitch}=sim.camera
      assert.ok(!sim.doorway && sim.interact(),star.name)
      assert.equal(sim.camera.scope?.lens,star)
      for(const ratio of [.46,1.78]){
        const v=sim.viewpoint(0,ratio)
        assert.ok(v.inside)
        assert.ok(distance([v.target[0],v.target[2]],[star.x,star.z])<.001)
        assert.ok(2*Math.min(1,ratio)*Math.tan(v.fov/2)*(v.eye[1]-star.y)>.93)
      }
      const c=sim.viewpoint(0)
      sim.look(.83,-.31)
      sim.changeCamera()
      for(let i=0;i<14;i++)sim.update(1/30,{forward:1,right:1})
      const detalle=sim.viewpoint(0)
      assert.ok(detalle.fov<.62*c.fov && detalle.yaw===c.yaw)
      assert.ok(distance(at(sim.player),access)<.001)
      assert.ok(sim.interact() && !sim.camera.scope)
      assert.equal(sim.camera.yaw,yaw)
      assert.equal(sim.camera.pitch,pitch)
      assert.equal(sim.goal,goal)
    }
    const p=sim.resolve(districtEntry('Centro','Ficus'))
    sim.visit(p,false)
    const destino=addressEntry(city,'María de Medeiros',p.access)
    sim.target(destino)
    const otra=new Simulation(city)
    otra.resumeFrom(restorable(snapshot(sim),city.map))
    assert.equal(otra.goal.star,destino.star)
    assert.ok(distance(otra.route.points.at(-1),destino.access)<.02)
  })

  check(plan+' · Paseo de la Fama · La puerta de público y el portón del teatro permiten entrar y salir',()=>{
    const sim=new Simulation(city)
    for(const [x,z,,giro] of city.rooms.get(districtRooms.theatre).doors){
      sim.placeWalker(x,z,giro)
      assert.ok(!city.collision(x,z,.35))
      assert.ok(sim.interact() && sim.room?.id===districtRooms.theatre)
      assert.ok(sim.interact() && !sim.room && !city.collision(...at(sim.player),.35))
    }
    assert.ok(sim.visit(districtEntry('Centro','Palco'),false))
    assert.equal(sim.room?.id,districtRooms.theatre)
    assert.ok(sim.room.deck>0)
  })

  check(plan+' · Paseo de la Fama · El 52 deja libre la esquina del 54 con Poeta Villaespesa 2',()=>{
    const sim=new Simulation(city),desde=city.vistasBarrio.get('Centro').get('PaseoFama').access
    const busca=nombre=>addressEntry(city,nombre,desde)
    const banco=busca('Deutsche Bank'),torre=busca('Catalana Occidente')
    const paseo=busca('Paseo de Almería 54'),poeta=busca('Poeta Villaespesa 2'),plaza=busca('Marqués de Heredia 8')
    const casa=local=>city.buildingAt(...local.premise.wall,.074)
    assert.ok(casa(paseo)===casa(poeta) && casa(torre)===casa(banco) && casa(banco)!==casa(paseo))
    assert.equal(casa(torre).levels,12)
    assert.equal(banco.premise.street,'Paseo de Almería')
    assert.ok(city.frontage.filter(t=>t.title==='Deutsche Bank').length===1)
    if(city.survey)assert.equal(banco.premise.id,13)
    for(const [local,num] of [[banco,'52'],[torre,'52'],[paseo,'54'],[poeta,'2'],[plaza,'8']]){
      const t=local.premise
      assert.equal(t.number,num)
      assert.ok(city.frontage[t.id]===t && typeof t.modelo==='function')
      assert.ok(sim.visit(local,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw),local.name)
      assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.06,local.name)
      const puerta=offset(t.wall,0,.643,Math.atan2(t.dz,t.dx)),ruta=accessWalk(city,local)
      assert.ok(ruta && distance(ruta.points.at(-1),local.access)<.03,local.name)
      const puntos=ruta.points.concat([puerta])
      for(let j=1;j<puntos.length;j++)paso(city,puntos[j-1],puntos[j],j===puntos.length-1)
      for(let i=0;i<=24;i++){
        const p=along(local.access,puerta,i/24)
        assert.ok(walkLevel(city,...p)>city.land.base(...p),local.name+' · '+p)
      }
      sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
      follow(sim,puntos.slice(1).concat(puntos.slice(0,-1).reverse()))
    }
  })

  check(plan+' · Paseo de la Fama · Las tres casas conservan rótulos, miradores y barandillas al alejarse',()=>{
    const m=new Mesh()
    for(const [nombre,material] of [['Deutsche Bank',M.glass],['Poeta Villaespesa 2',M.rail],['Marqués de Heredia 8',M.rail]]){
      const visita=addressEntry(city,nombre,[25,285]),b=city.buildingAt(...visita.premise.wall,.1)
      const partes=b.plinth?[b,...sobreZocalo(city,b)]:[b]
      assert.equal(partes.length,nombre.endsWith('8')?2:1)
      let anterior=0
      for(const detalle of [false,true]){
        m.clear()
        for(const t of partes)drawBuilding(m,t,city,detalle)
        assert.ok(m.count>anterior,nombre)
        anterior=m.count
        const tipos=new Set()
        for(let i=0;i<m.n;i++){
          const j=i*7
          assert.ok(Number.isFinite(m.floats[j]+m.floats[j+1]+m.floats[j+2]),nombre)
          tipos.add(m.bytes[i*STRIDE+15])
        }
        assert.ok(tipos.has(material) && tipos.has(M.window),nombre)
        if(detalle)assert.ok(tipos.has(M.decal),nombre)
      }
    }
  })

  if(city.survey)check('Paseo de la Fama · El granito y el bronce cubren la losa de 85 cm sin huecos ni caras invertidas',()=>{
    const m=new Mesh()
    placa({m,h:(u,v)=>.06*u+.031*v},0,0,-1,.052,{lines:['Eduardo Fajardo']})
    const tipos=new Set(),lado=new Set()
    let area=0
    for(let i=0;i<m.count;i+=3){
      const [a,b,c]=m.indices.slice(i,i+3)
      const material=m.bytes[a*STRIDE+15]
      tipos.add(material)
      const x=j=>m.floats[j*7],z=j=>m.floats[j*7+2]
      if(m.floats[a*7+1]-.06*x(a)-.031*z(a)>.0591)continue
      const doble=(x(c)-x(a))*(z(b)-z(a))-(x(b)-x(a))*(z(c)-z(a))
      assert.ok(doble>0)
      area+=doble*.5
      for(const j of [a,b,c])lado.add(Math.round(1000*Math.abs(x(j))))
    }
    assert.ok(lado.has(425) && lado.has(410))
    assert.ok(Math.abs(area-.85**2)<1e-6)
    for(const mat of [M.sol,M.granito,M.metal,M.decal])assert.ok(tipos.has(mat))
  })
}
