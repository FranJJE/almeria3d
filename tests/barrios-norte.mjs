import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { district } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { frente } from '../src/levante-arquitectura.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { checkGredos } from './gredos.mjs'

const ambos=[['Torrecárdenas','Atalaya'],['Piedras Redondas','AntoniaMerce'],['Araceli','Villamaria'],
  ['Araceli','Romero'],['Araceli','Chimenea'],['Torrecárdenas','Bernardino'],
  ['Los Ángeles','Esmeralda'],['El Quemadero','AveMaria'],['Barrio Alto','Amatisteros'],
  ['Los Ángeles','Caravaca'],['Plaza de Toros','DerechosHumanos'],['Los Ángeles','TresArcos'],
  ['Los Ángeles','Campita'],['El Quemadero','Fuentecica'],['Araceli','BancalesVillamaria'],
  ['Araceli','Gredos4'],['Araceli','RiegoVillamaria'],['Piedras Redondas','RiegoAntoniaMerce'],['Los Ángeles','RiegoEsmeralda']]
const plano=[['Plaza de Toros','VillaCecilia'],['Los Ángeles','MercadoAngeles'],['Barrio Alto','SanJose'],
  ['Plaza de Toros','Franciscanos'],['Barrio Alto','Palomas'],['Piedras Redondas','LosAlmendros'],
  ['Torrecárdenas','JardinDelgado'],['Araceli','CauceVillamaria'],['Araceli','CasasGredos'],['Araceli','Siracusa']]

export function checkNorte(check,plan,city,world){
  checkGredos(check,plan,city,world)
  check(plan+' · Los rincones del norte conservan su llegada y permiten volver en coche',()=>{
    const sim=new Simulation(city)
    for(const [name,key] of (city.survey?ambos.concat(plano):ambos)){
      const punto=city.vistasBarrio.get(name)?.get(key)
      assert.ok(punto,key)
      const opciones=districtOptions(districtEntry(name),city)
      const visita=opciones.find(o=>o.place.corner===key)
      assert.equal(visita?.name,punto.description,key)
      assert.ok(!city.collision(...punto.access,.351),key)
      assert.ok(!city.net.surface(...punto.access,.313,true),key)
      assert.ok(sim.visit(visita.place,false),key)
      assert.ok(distance(at(sim.player),punto.access)<.012,key)
      assert.equal(sim.camera.pitch,punto.pitch,key)
      const estado=restorable(snapshot(sim),city.map)
      assert.ok(estado,key)
      assert.ok(sim.visit(visita.place,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      sim.resumeFrom(estado)
      assert.ok(!sim.drive && distance(at(sim.player),punto.access)<.052,key)
    }
  })
  for(const [barrio,parque] of [['Barrio Alto','Amatisteros'],['Torrecárdenas','Bernardino Delgado']]){
    check(plan+' · El columpio de '+parque+' admite ambos asientos',()=>{
      const asientos=city.swings.filter(o=>o.swingPark===parque)
      assert.equal(asientos.length,2)
      assert.ok(asientos.every(o=>o.swingHeight>.359 && o.swingHeight<.703))
      assert.ok(asientos.includes(city.swingStops.get(barrio)?.seat))
      const sim=new Simulation(city)
      assert.ok(sim.visit(districtEntry(barrio,'Columpio'),false))
      assert.ok(asientos.includes(sim.walker.bench?.seat))
      for(const asiento of asientos)assert.ok(world.movingParts.some(part=>part.motions.some(f=>{
        const pose=f(0)
        return Math.hypot(pose[12]-asiento.x,pose[14]-asiento.z)<.001
      })))
    })
  }
  check(plan+' · La antigua refinería y los jardines de Bernardino Delgado se visitan desde sus barrios',()=>{
    const sim=new Simulation(city)
    const ubicaciones=[['Araceli','Romero'],['Araceli','Chimenea'],['Torrecárdenas','Bernardino']]
    if(city.survey)ubicaciones.push(['Torrecárdenas','JardinDelgado'])
    for(const [zona,clave] of ubicaciones){
      for(const conducir of [false,true]){
        assert.ok(sim.visit(districtEntry(zona,clave),conducir))
        assert.equal(district(...at(sim.player)),zona,clave)
      }
    }
    const tiro=city.survey?[1314.39,-1600.34]:[1278.93,-1591.8]
    assert.ok(city.collision(...tiro,.333))
    for(let i=0;i<16;i++)assert.ok(!city.collision(...offset(tiro,0,3.151,i*Math.PI/8),.333))
  })
  check(plan+' · Bernardino Delgado mantiene libre el paso entre parterres y juegos',()=>{
    const sim=new Simulation(city)
    if(city.survey){
      const p=v=>offset([1744.3,-2297.4],2.641,v,.645776)
      sim.travel(...p(-60.164),false)
      follow(sim,[p(-8.491)])
      sim.travel(...p(8.693),false)
      follow(sim,[p(43.741)])
    }else{
      const vista=sim.resolve(districtEntry('Torrecárdenas','Bernardino'))
      const puntos=vista.streetWalk?.points
      assert.ok(puntos && distance(puntos[0],[1752.57,-2313.69])<.06)
      assert.ok(sim.visit(vista,false))
      follow(sim,puntos.slice(0,-1).reverse())
      follow(sim,puntos.slice(1))
    }
  })
  if(!city.survey)check(plan+' · Los dos senderos de La Molineta se recorren desde la carretera de Granada',()=>{
    const sim=new Simulation(city)
    for(const key of ['TresArcos','Campita']){
      const destino=sim.resolve(districtEntry('Los Ángeles',key))
      const puntos=destino.streetWalk?.points
      assert.ok(puntos,key)
      assert.ok(distance(puntos[0],[70,-2026])<.1,key)
      assert.ok(sim.visit(destino,false),key)
      follow(sim,puntos.slice(0,-1).reverse())
      const ruta=sim.routeTo(destino)
      assert.ok(ruta && distance(ruta.points.at(-1),destino.access)<.01,key)
      follow(sim,ruta.points)
    }
  })
  check(plan+' · Se atraviesan los tres arcos de La Molineta entre las pilas de piedra',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset([-127.45,-2207.89],u,v,Math.atan2(-35.18,16.9))
    for(const s of [-1,1])assert.ok(city.collision(...p(s*2.301,0),.35))
    for(const u of [-4.418,0,4.418]){
      sim.travel(...p(u,2.52),false)
      follow(sim,[p(u,0)])
      const base=sim.groundY(...at(sim.player))
      const techo=city.belowCeiling(...at(sim.player),base+6,base)
      assert.ok(techo>base+1.8 && techo<base+4.4)
      follow(sim,[p(u,-2.52)])
    }
  })
  if(city.survey)check(plan+' · Villa Cecilia y Llano Amarillo se suben a pie desde la plaza',()=>{
    const sim=new Simulation(city)
    for(const lado of [-1,1]){
      const p=(u,v)=>offset([-53.23,-1011.9],u*lado,v,.478)
      sim.travel(...p(3.627,5.489),false)
      follow(sim,[p(3.627,1.816),p(.41,1.816),p(.41,.563)])
      assert.ok(sim.groundY(...at(sim.player))-city.land.base(-53.23,-1011.9)>2)
      follow(sim,[p(.41,1.816),p(3.627,1.816),p(3.627,5.489)])
    }
    const p=(u,v)=>offset([366.525,-889.935],u,v,.734)
    for(const u of [-9.752,5.819]){
      sim.travel(...p(u,11.233),false)
      follow(sim,[p(u,.894)])
      assert.ok(sim.groundY(...at(sim.player))-city.land.base(366.525,-889.935)>.71)
      follow(sim,[p(u,11.233)])
    }
  })
  if(city.survey)check(plan+' · Cortijo Fischer, del portillo a la galería del jardín',()=>{
    const sim=new Simulation(city)
    const acceso=(u,v)=>offset([-76.449,-1053.803],u,v,2.5748)
    for(const lado of [-1,1])assert.ok(city.collision(...acceso(lado*2.849,0),.32))
    for(let i=-5;i<=5;i++)
      assert.ok(!carCollision(city,...acceso(0,i),2.5748))
    sim.travel(...acceso(3.887,4.163),false)
    follow(sim,[acceso(3.887,-4.231),acceso(3.661,-12.732)])
    const b=city.buildingAt(-51.31,-1023.64),g=frente(b.points,14)
    const q=(u,v)=>offset([g.x,g.z],u,v,g.yaw)
    sim.travel(...q(0,9.742),false)
    follow(sim,[q(0,2.104),q(0,.693)])
    assert.ok(Math.abs(sim.groundY(...at(sim.player))-city.land.base(b.cx,b.cz)-2.087)<.015)
    const villa=districtEntry('Plaza de Toros','VillaCecilia')
    sim.target(villa)
    assert.ok(sim.route?.guidedWalk)
    follow(sim,sim.route.points.slice(1))
    advance(sim,.3)
    assert.ok(!sim.goal && distance(at(sim.player),sim.resolve(villa).access)<.31)
    assert.ok(sim.visit(villa,true))
    advance(sim,.4)
    sim.interact()
    advance(sim,1.66)
    assert.ok(!sim.drive && sim.route?.guidedWalk)
    follow(sim,sim.route.points.slice(1))
    advance(sim,.3)
    assert.ok(!sim.goal && distance(at(sim.player),sim.resolve(villa).access)<.31)
  })
  if(city.survey)check(plan+' · Cortijo Fischer, paseo por Armonía y vuelta tras guardar',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'PaseoFischer')
    assert.ok(item && beginActivity(sim,item))
    assert.equal(item.start.corner,'VillaCecilia')
    assert.equal(sim.goal.corner,'Caridad')
    const {points,total}=sim.route
    assert.ok(sim.route.guidedWalk && total>118 && total<121)
    const plan=sim.resolve(item.start).parkWalk
    const red=city.footpaths.find(k=>k.onCrossing===plan.onCrossing)
    for(const {a,b} of red.net.edges)assert.ok(red.canJoin(a,b) && red.canJoin(b,a))
    follow(sim,points.slice(1,7))
    sim.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(sim.route?.guidedWalk && sim.route.total<total-20)
    follow(sim,sim.route.points.slice(1))
    advance(sim,.35)
    assert.ok(!sim.goal && distance(at(sim.player),points.at(-1))<.32)
    sim.target(item.start)
    assert.ok(sim.route?.guidedWalk && Math.abs(sim.route.total-total)<.31)
    follow(sim,sim.route.points.slice(1))
    advance(sim,.35)
    assert.ok(!sim.goal && distance(at(sim.player),points[0])<.32)
    sim.target(districtEntry('Plaza de Toros','Palcos'))
    assert.ok(sim.route?.edges.some(e=>e.road.name==='Paseo de la Caridad'))
  })
  check(plan+' · Las fachadas del norte se reconstruyen en ambos niveles sin duplicar colisiones',()=>{
    const count=city.streetProps.length
    const sitios=city.survey?[[1602.9,-2880],[-51.31,-1023.64],[386.47,-906.17],[629.73,-538.85],
      [634,-562.74],[-315.44,-610.71],[-278.7,-598.7],[31.715,-527.855],[1117.35,-2380.52],
      [1269.5,-1569.9],[1318.7,-1583.7],[1270.7,-1523.5],[1320.2,-1551.3],[1348.1,-1577.8],
      [1737.8,-2319.5],[1803.1,-2325.4],[1751.2,-2277.2],[1709.3,-2303.6]]:
      [[1269.46,-1564.78],[1284.52,-1569.93],[1765.06,-2238.21],[1781.76,-2240.24]]
    for(const [x,z] of sitios){
      const b=city.blocks.cell(x,z).find(o=>Math.hypot(o.cx-x,o.cz-z)<.02 && o.modelo)
      assert.ok(b,[x,z].join())
      const vertices=[]
      for(const detalle of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,detalle)
        assert.ok(m.n>0 && m.count%3===0)
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7]+m.floats[i*7+1]+m.floats[i*7+2]))
        vertices.push(m.n)
      }
      assert.ok(vertices[0]<vertices[1])
    }
    assert.equal(city.streetProps.length,count)
  })
}
