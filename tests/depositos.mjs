import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { eje, fila, fondo, tramo } from '../src/aljibe-bovedas.js'
import { along, distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

const barrio=key=>districtEntry('Barrio Alto',key)
const planAgua=s=>activityEntry(s,'sala-'+districtRooms.cistern)

function paso(city,points){
  let y=walkLevel(city,...points[0])
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.088)
    for(let j=1;j<=n;j++){
      const p=along(a,b,j/n),h=walkLevel(city,...p)
      assert.ok(Math.abs(y-h)<.211 && !city.collision(...p,.355),'Paso por '+p)
      y=h
    }
  }
}

export function checkDepositos(check,city,plan){
  const titulo=plan+' · Depósitos de Santa Isabel · '
  check(titulo+'Desde el coche y los rincones se llega a pie a la puerta azul',()=>{
    const s=new Simulation(city),agua=planAgua(s)
    const vistas=city.survey?['','Tapia','LosPinares','Orquidea','PuertaAzul']:['']
    for(const k of vistas){
      const item=barrio(k),lugar=s.resolve(item)
      assert.ok(s.visit(item,false) && distance(at(s.walker),lugar.access)<.02)
      assert.ok(lugar.streetWalk && lugar.continueOnFoot)
      paso(city,lugar.streetWalk.points)
      if(k!=='PuertaAzul')paso(city,s.routeTo(agua).points)
      assert.ok(s.visit(item,true) && s.drive && s.walkPreview)
      paso(city,s.walkPreview.points)
      s.interact()
      advance(s,1.58)
      assert.ok(!s.drive)
      paso(city,s.routeTo(agua).points)
    }
    assert.ok(s.visit(barrio(),true))
    const coche=at(s.player)
    s.target(agua)
    s.interact()
    advance(s,1.61)
    assert.ok(!s.drive && s.route)
    follow(s,s.route.points)
    assert.ok(s.interact() && s.room?.id===districtRooms.cistern)
    assert.deepEqual(at(s.car),coche)
    s.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!s.room && !s.drive && !city.collision(...at(s.walker),.33))
    assert.ok(distance(at(s.walker),agua.p)<2.5)
  })
  check(titulo+'Bóvedas, escalones y corte del segundo vaso con el depósito vacío',()=>{
    const s=new Simulation(city),agua=planAgua(s)
    assert.ok(beginActivity(s,agua))
    const r=s.room
    assert.ok(r?.id===districtRooms.cistern && r.pool<0)
    assert.equal(r.guests.length,2)
    assert.deepEqual(agua.access,r.doors[0].slice(0,2))
    for(let i=1;i<=6;i++)for(let j=-4;j<4;j++){
      const u=eje-(i-.5)*tramo,v=fila*(j+.5)
      assert.ok(!r.blocked(...r.point(u,v),.32,null,false))
      assert.ok(r.blocked(...r.point(eje-u,v)))
      assert.ok(r.blocked(...r.point(eje-i*tramo,fila*j)))
    }
    const inicio=at(s.player)
    advance(s,3.8,{forward:1})
    assert.ok(distance(at(s.player),inicio)>7)
    const [x,z]=r.exit
    s.placeWalker(...r.point(x,fondo-3.88),r.yaw+Math.PI)
    follow(s,[r.point(x,z-.336)])
    assert.ok(s.player.y-r.y>1.3)
    assert.ok(s.interact() && !s.room && !city.collision(...at(s.walker),.354))
    assert.ok(distance(at(s.walker),agua.p)<3)
    assert.ok(s.visit(barrio('SegundoVaso'),false) && s.room===r)
    const [u,v]=r.local(...at(s.player))
    assert.ok(u<eje && u>eje-tramo && Math.abs(v)<2*fila)
    advance(s,2.4,{forward:1})
    assert.ok(r.local(...at(s.player))[0]<eje)
    assert.ok(s.leaveRoom())
    assert.ok(beginActivity(s,activityEntry(s,'SegundoVaso')) && s.room===r)
  })
  if(!city.survey)return
  check(titulo+'Las antiguas llegadas guardadas quedan en la calle, fuera de la tapia',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(barrio(),false))
    const antes=snapshot(s)
    for(const [x,z] of [[764.03,-729.7],[750.32,-724.88]]){
      Object.assign(antes.walker,{x,z})
      s.resumeFrom(restorable(antes,city.map))
      assert.ok(!s.drive && !city.collision(...at(s.player),.332))
      const ruta=s.routeTo(planAgua(s))
      assert.ok(ruta && ruta.total<48)
      paso(city,ruta.points)
    }
  })
  check(titulo+'El paseo del parque conserva la llegada a los aljibes al retomar la partida',()=>{
    const s=new Simulation(city),ruta=activityEntry(s,'PaseoSantaIsabel')
    assert.ok(ruta?.category==='walk' && beginActivity(s,ruta))
    const {points,total}=s.route
    assert.ok(s.route.guidedWalk && total>98 && total<110)
    paso(city,points)
    const mayores=s.resolve(barrio('LosPinares')).access
    const i=points.findIndex(q=>distance(q,mayores)<.01)
    assert.ok(i>0 && i<points.length-1)
    follow(s,points.slice(1,i+1))
    s.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(s.route?.guidedWalk && s.goal.corner==='PuertaAzul' && s.route.total<total)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && s.doorway?.id===districtRooms.cistern)
    assert.ok(s.interact() && s.room?.id===districtRooms.cistern)
  })
}
