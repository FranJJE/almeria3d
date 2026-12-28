import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { places } from '../src/almeria.js'
import { bodySpec } from '../src/body-spec.js'
import { drawBuilding } from '../src/buildings.js'
import { remo } from '../src/chanca-plan.js'
import { carCollision } from '../src/driving.js'
import { addressEntry, directory, shopAccess } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { drivingLane, laneCount } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { plazaPavia } from '../src/pavia-plan.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vista=key=>districtEntry('La Chanca',key)
const plaza=city=>(u,v)=>city.survey?offset(plazaPavia,u,v,plazaPavia[2]):[-896+u,114+v]

function paseo(sim,puntos,acera=true){
  for(let i=1;i<puntos.length;i++)paso(sim.city,puntos[i-1],puntos[i],acera)
  sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
  follow(sim,puntos.slice(1))
  follow(sim,puntos.slice(0,-1).reverse())
}

function visitar(sim,lugar){
  const {city}=sim,destino=sim.resolve(lugar),{access}=destino
  const nombre=destino.description||destino.name
  assert.ok(!city.collision(...access,.34) && !city.net.surface(...access,.334,true),nombre)
  assert.ok(sim.visit(lugar,false) && distance(at(sim.player),access)<.025,nombre)
  const partida=restorable(snapshot(sim),city.map)
  assert.ok(partida,nombre)
  assert.ok(sim.visit(lugar,true) && !carCollision(city,...at(sim.car),sim.car.yaw),nombre)
  sim.resumeFrom(partida)
  assert.ok(!sim.drive && distance(at(sim.player),access)<.048,nombre)
}

// Comprobar ambos carriles de las calles de doble sentido y el de
// fuera de Arquímedes. En los cruces recorrer sólo los giros permitidos.
function carriles(city){
  const vehiculos=[undefined,bodySpec(7)]
  const libre=(p,yaw,name)=>{
    for(const modelo of vehiculos)assert.ok(!carCollision(city,...p,yaw,null,modelo),name+' en '+p)
  }
  const vias=new Set()
  for(const [name,ancho,carriles,sentido] of [
    ['Plaza de Pavía',3.35,1,true],['Plaza de Pavía',3.25,1,true],['Plaza de Pavía',5.42,2,true],
    ['Plaza de Pavía',4.83,1,true],['Calle Bergantín',4.94,2,false],['Calle José Garat',4.94,2,false],
    ['Calle de Juan Goytisolo',5.28,2,false],['Calle Remo',3.78,1,true],
    ['Calle Ancla',4.117,1,true],['Calle Hernández',4.117,1,true],['Calle Socorro',3.244,1,true]
  ]){
    const tramos=city.net.names.get(name).edges.filter(e=>e.road.width===ancho)
    assert.ok(tramos.length,name)
    for(const e of tramos){
      const r=e.road
      vias.add(e)
      assert.equal(r.oneway,sentido)
      assert.equal(laneCount(r),carriles)
      for(const giro of r.oneway?[0]:[0,Math.PI])for(const exterior of r.oneway && carriles===2?[true,false]:[false]){
        const yaw=e.yaw+giro,u=drivingLane(r,exterior),n=Math.ceil(e.len/.205)
        for(let i=0;i<=n;i++)libre(offset(along(e.a,e.b,i/n),u,0,yaw),yaw,name)
      }
    }
  }
  let giros=0
  for(const n of new Set([...vias].flatMap(e=>[e.from,e.to]))){
    const calles=n.edges.filter(e=>!e.road.foot)
    const entradas=calles.filter(e=>e.to===n || !e.road.oneway)
    const salidas=calles.filter(e=>e.from===n || !e.road.oneway)
    const cerca=e=>along(n.p,e.from===n?e.b:e.a,Math.min(.5,3.54/e.len))
    for(const a of entradas)for(const b of salidas){
      if(a===b || !vias.has(a) && !vias.has(b))continue
      const u=cerca(a),v=cerca(b)
      for(let i=0;i<=30;i++){
        const t=i/30,l=along(u,n.p,t),r=along(n.p,v,t)
        libre(along(l,r,t),heading(l,r),a.road.name+' → '+b.road.name)
      }
      giros++
    }
  }
  assert.ok(giros>=45)
}

export function checkPavia(check,city,plan){
  const p=plaza(city),titulo=plan+' · Pavía · '
  check(titulo+'El pasillo bajo las velas y las dos vueltas a las barracas quedan abiertos',()=>{
    const sim=new Simulation(city)
    visitar(sim,places[28])
    visitar(sim,vista('Barracas'))
    const limite=city.survey?32.8:21
    for(const u of [-1.36,0,1.43])paseo(sim,[p(u,-limite),p(u,limite)])
    for(const s of [-1,1]){
      const x=s>0?14.861:-15.247
      paseo(sim,[p(0,-20.916),p(x,-20.916),p(x,20.916),p(0,20.916)])
      for(const v of [-16.49,-13,-6,0,6,13,16.49])assert.ok(city.collision(...p(s*8,v),.329))
    }
    assert.equal(city.hallAt(...p(0,0))?.name,'Mercado de Pavía')
    const ruta=city.net.route(p(0,-limite),p(0,limite),false)
    assert.ok(ruta.total<limite*2+.34 && ruta.edges.every(e=>e.road.foot))
  })

  check(titulo+'El GPS enlaza La Chanca con el mercado y el quiosco de churros',()=>{
    const sim=new Simulation(city),quiosco=vista('DesayunoPavia')
    visitar(sim,places[20])
    if(city.survey)visitar(sim,vista('Remo'))
    for(const [a,b] of [[places[20],places[28]],[places[28],places[20]],[places[28],quiosco],[quiosco,places[28]]]){
      const fin=sim.resolve(b),inicio=sim.resolve(a).access
      const r=sim.routeTo(fin,inicio)
      assert.ok(r && distance(r.points.at(-1),fin.access)<.06,b.name)
      for(let j=1;j<r.points.length;j++)paso(city,r.points[j-1],r.points[j])
      if(b===quiosco)paseo(sim,r.points)
    }
    const vistaMesa=sim.resolve(quiosco)
    assert.ok(vistaMesa.seat.cafe.churro && sim.visit(quiosco,false))
    advance(sim,2.1)
    assert.equal(sim.walker.bench?.seat,vistaMesa.seat)
    sim.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(!sim.walker.bench && distance(at(sim.walker),vistaMesa.access)<.035)
    const sillas=city.cafeSeats.filter(v=>distance(at(v),p(0,0))<34)
    assert.equal(sillas.length,city.survey?14:2)
    assert.equal(sillas.filter(s=>s.cafe.churro).length,2)
    for(const silla of sillas){
      sim.placeWalker(...silla.cafe.stand,silla.yaw)
      assert.equal(sim.nearbyBench?.seat,silla)
    }
  })

  check(titulo+'Los alzados de barrio se conservan al cambiar de detalle',()=>{
    const edificios=city.survey?[[-841.37,121.52],[-869.77,159.78],[-870.13,158.07],[-947.62,138.01],[-875.07,78.24],
      [-1177.29,100.66],[-1135.82,120.03],[-1133.73,112.1],[-1186.09,70.71]]:
      [[-1145.85,99.03],[-1129.4,113.99],[-1172.82,93.27]]
    for(const [x,z] of edificios){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.03)
      assert.ok(b?.modelo,[x,z].join())
      const malla=new Mesh()
      for(const detalle of [false,true]){
        malla.clear()
        drawBuilding(malla,b,city,detalle)
        assert.ok(malla.count>60)
        // Los tendidos pueden cruzar la calle. Las pilastras del 5 y los
        // balcones de la plaza sólo deben sobresalir unos centímetros o metros.
        const margen=x< -1000?16:3,v=malla.floats
        for(let k=0;k<malla.n*7;k+=7){
          if(!(v[k]>=b.x0-margen && v[k]<=b.x1+margen && Number.isFinite(v[k+1]) &&
            v[k+2]>=b.z0-margen && v[k+2]<=b.z1+margen))assert.fail('Vértice en '+[x,z])
        }
      }
    }
  })

  if(!city.survey)return
  check(titulo+'Cada portal y tienda tiene acera, acceso, coche y partida',()=>{
    const sim=new Simulation(city)
    const locales=directory(city).filter(t=>t.premise.street==='Plaza de Pavía' ||
      /Bergantín|Goytisolo|Remo|José Garat/.test(t.premise.street) && distance(t.p,remo(0,0))<60)
    assert.ok(locales.length>=34)
    for(const t of locales){
      const lugar=shopAccess(city,t)
      visitar(sim,lugar)
      const enlace=accessWalk(city,lugar)
      assert.ok(enlace && distance(enlace.points.at(-1),lugar.access)<.027,lugar.name)
      for(let i=1;i<enlace.points.length;i++)paso(city,enlace.points[i-1],enlace.points[i])
    }
    for(const [name,num] of [['Portal Plaza de Pavía 5','5'],['La Costurera de Almería','9'],
      ['Café Bar Pireo','12'],['Farmacia Plaza Pavía','28-31'],['Farmacia Dori Martín','37'],
      ['Plaza de Pavía 18','18'],['Plaza de Pavía 20','20'],['Calle Remo 6','6'],['Calle Bergantín 10','10']]){
      assert.equal(addressEntry(city,name,p(0,0))?.premise?.number,num,name)
    }
    assert.ok(distance(addressEntry(city,'Plaza de Pavía 5',p(0,0)).p,p(-14.26,44.48))<.119)
    paseo(sim,[remo(-53.11,-2.425),remo(-4.614,-2.425)])
    paseo(sim,[remo(-53.11,3.657),remo(-4.614,3.657)])
    paseo(sim,[remo(-53.11,-17.719),remo(-5.614,-17.719)])
    paseo(sim,[remo(-51.11,-38.121),remo(-5.068,-37.459)])
    paseo(sim,[remo(3.488,9.96),remo(3.488,-11.584)])
    paseo(sim,[p(27.475,-32.941),p(27.723,34.672)])
    paseo(sim,[p(-16.596,43.983),p(15.731,42.112)])
    paseo(sim,[p(-18.241,-43.719),p(18.168,-43.712)])
    paseo(sim,[p(-27.301,-37.586),p(-28.671,-22.46),p(-29.128,.392),p(-31.241,36.69)])
  })

  check(titulo+'El coche y la furgoneta de reparto completan los carriles y los giros',()=>carriles(city))
}
