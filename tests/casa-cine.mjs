import assert from 'node:assert/strict'
import { activities,activityEntry,beginActivity } from '../src/actividades.js'
import { districtEntry } from '../src/rincones.js'
import { piesPostales } from '../src/postales.js'
import { places } from '../src/almeria.js'
import { galleryEntry,otherViews } from '../src/arrivals.js'
import { along,distance } from '../src/math.js'
import { restorable,snapshot } from '../src/partida.js'
import { at,Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance,follow } from './a-pie.mjs'

const entrada=places[18],enlace=vista=>galleryEntry(new URLSearchParams({lugar:18,vista}))
function paso(city,puntos){
  let h=walkLevel(city,...puntos[0])
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i],n=Math.ceil(distance(a,b)/.067)
    for(let k=1;k<=n;k++){
      const p=along(a,b,k/n),y=walkLevel(city,...p)
      assert.ok(Math.abs(y-h)<.21 && !city.collision(...p,.355),'Paso por '+p)
      h=y
    }
  }
}

export function checkCasaCine(check,city,world,plan){
  const titulo=plan+' · Casa del Cine · '
  check(titulo+'Desde el coche, la cancela conduce tanto al jardín como a la puerta del museo',()=>{
    const s=new Simulation(city),casa=s.resolve(entrada),r=city.rooms.get(18),corto=activities(s).find(t=>t.activity==='Postales')
    assert.ok(casa.continueOnFoot && corto.continueOnFoot && r)
    if(city.survey)assert.equal(city.net.nearest(...casa.carAccess,{drive:true}).e.road.name,'Camino Romero')
    assert.deepEqual(corto.access,r.doors[0].slice(0,2))
    for(const sitio of [casa,corto]){
      assert.ok(s.visit(entrada,true))
      const coche=at(s.player)
      s.target(sitio)
      const previa=s.parkingPreview(s.goal,s.route)
      assert.ok(distance(previa.points.at(-1),sitio.access)<.01)
      paso(city,previa.points)
      s.interact()
      advance(s,1.51)
      assert.ok(!s.drive && s.route)
      paso(city,s.route.points)
      follow(s,s.route.points)
      assert.ok(distance(at(s.player),sitio.access)<.21)
      if(sitio===corto){
        assert.ok(s.interact() && s.room===r && s.roomAction==='Siguiente postal')
        assert.deepEqual(at(s.car),coche)
      }
    }
  })
  check(titulo+'El paseo de las pérgolas lleva a la fuente y el porche en los dos sentidos',()=>{
    const s=new Simulation(city),item=activityEntry(s,'PaseoRomero')
    const barrio=k=>districtEntry('La Loma',k)
    assert.ok(item?.category==='walk' && beginActivity(s,item))
    const {points,total}=s.route
    for(const aspecto of [16/9,1,9/16]){
      s.resetCamera()
      const [x,,z]=s.viewpoint(.1,aspecto).eye
      assert.ok(distance([x,z],at(s.player))>1.3 && !city.objectAt(x,z,.15))
    }
    assert.ok(s.route.guidedWalk && Math.abs(total-(city.survey?69:61))<.5)
    paso(city,points)
    const fuente=s.resolve(barrio('FuenteCine')).access
    const i=points.findIndex(p=>distance(p,fuente)<.02)
    assert.ok(i>0 && i<points.length-1)
    follow(s,points.slice(1,i+1))
    s.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(s.route?.guidedWalk && s.goal.key==='PorcheCine' && s.route.total<total)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && s.doorway?.id===18)
    s.target(barrio('PergolaCine'))
    assert.ok(s.route?.guidedWalk && Math.abs(s.route.total-total)<.2)
    assert.ok(s.interact() && s.room?.id===18 && s.interact() && !s.room)
    // Se sale unos pasos por delante de la puerta, ya en el porche.
    assert.ok(s.route?.guidedWalk && s.route.points.some(p=>distance(p,fuente)<.02))
    paso(city,s.route.points)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),item.p)<.16)
  })
  check(titulo+'Las visitas desde la calzada conservan el tramo a pie hasta cada rincón del jardín',()=>{
    const s=new Simulation(city)
    const visitas=['PortadaCine','PorcheCine','PergolaCine','FuenteCine','JardinCine']
    if(city.survey)visitas.push('EstanqueCine')
    for(const sitio of [entrada,...visitas.map(k=>districtEntry('La Loma',k))]){
      assert.ok(s.visit(sitio,true) && s.drive && s.goal && s.walkPreview)
      const fin=s.resolve(sitio).access
      const cartel=s.resolve(districtEntry('La Loma','PortadaCine')).access
      const acceso=city.survey?s.resolve(entrada).streetWalk.points[1]:cartel
      assert.ok(s.walkPreview.points.some(p=>distance(p,acceso)<.02))
      assert.ok(distance(s.walkPreview.points.at(-1),fin)<.02)
      paso(city,s.walkPreview.points)
      s.interact()
      advance(s,1.58)
      assert.ok(!s.drive && s.route && distance(s.route.points.at(-1),fin)<.02)
      paso(city,s.route.points)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),fin)<.18)
    }
  })
  check(titulo+'El mirador se abre en el piso alto y desde la chimenea se ve el salón',()=>{
    const s=new Simulation(city),r=city.rooms.get(18)
    for(const k of ['MiradorCine','ChimeneaCine']){
      const lugar=otherViews(entrada,city).find(t=>t.place.insideAt===k)?.place
      assert.deepEqual(lugar,enlace(k))
      const plan=activityEntry(s,k)
      assert.ok(plan && beginActivity(s,plan) && s.room===r && !s.roomAction)
      assert.equal(s.player.y>r.y+3.74,k==='MiradorCine')
      assert.ok(!r.blocked(...at(s.player)) && s.interact() && !s.room)
    }
  })
  check(titulo+'El paseo bajo, las dos cotas y la llegada anterior enlazan sin atravesar la casa',()=>{
    const s=new Simulation(city),casa=s.resolve(entrada),r=city.rooms.get(18),museo=activities(s).find(t=>t.activity==='sala-18')
    const p=(u,v)=>r.point(u,v)
    assert.ok(s.visit(entrada,false))
    const anterior=city.survey?[2067.48818,-1280.799]:[2067,-1278]
    const origenes=[anterior,p(-20.8,13.3),p(-13.8,2.4),p(-3.64,14.4),p(city.survey?7.25:3.2,5.26),...r.doors]
    if(city.survey)origenes.push(p(-24.4,23.53),p(-8.2,28.46))
    for(const origen of origenes){
      for(const meta of [casa,museo]){
        if(distance(origen,meta.access)<.1)continue
        const ruta=s.routeTo(meta,origen.slice(0,2))
        assert.ok(distance(ruta.points[0],origen)<.01 && distance(ruta.points.at(-1),meta.access)<.01)
        paso(city,ruta.points)
      }
    }
    for(const [x,z] of r.doors){
      s.placeWalker(x,z,0)
      assert.ok(s.interact() && s.room===r && s.interact() && !s.room)
      assert.ok(distance([x,z],at(s.player))<=2.4)
      paso(city,[[x,z],at(s.player)])
    }
    s.placeWalker(...anterior,0)
    s.target(museo)
    const recuperada=new Simulation(city)
    recuperada.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(distance(at(recuperada.player),anterior)<.01 && recuperada.goal.activity===museo.activity)
    follow(recuperada,recuperada.route.points)
    assert.equal(recuperada.doorway,r)
    assert.ok(recuperada.interact() && recuperada.room===r)
    const copia=new Simulation(city)
    copia.resumeFrom(restorable(snapshot(recuperada),city.map))
    assert.ok(!copia.room && copia.doorway===r)
    copia.target(places[9])
    const portal=casa.streetWalk.points[0]
    const i=copia.route.points.findIndex(q=>distance(q,portal)<.12)
    assert.ok(i>0)
    paso(city,copia.route.points.slice(0,i+1))
  })
  check(titulo+'Subir la escalera de mármol, regresar por el arco y cambiar la proyección sin mover la cámara',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(enlace('Interior'),false))
    const r=s.room,p=(u,v)=>r.point(u,v)
    assert.equal(r.id,18)
    const subida=[p(-4.26,3.54),p(-4.26,-2.16),p(2.94,-2.16),p(2.94,5.533),p(0,6.97)]
    follow(s,subida)
    assert.ok(at(s.player).every(Number.isFinite) && s.player.y>r.y+3.74)
    for(const vista of [0,1,2]){
      s.view=vista
      const {room,eye}=s.viewpoint(.18)
      assert.ok(r===room && eye.every(Number.isFinite))
    }
    follow(s,subida.reverse())
    assert.ok(Math.abs(s.player.y-r.y)<.06)
    follow(s,[p(.904,2.614),p(.904,-4.36),p(2.655,-4.416),p(...r.arrivals.Postales)])
    advance(s,.62)
    assert.equal(s.roomAction,'Siguiente postal')
    const fotograma=s.viewpoint(0)
    const visible=frame=>r.upload(world.renderer,frame.time,frame.roomState).filter(o=>o.model)
    const inicial=visible(fotograma)
    assert.equal(inicial.length,1)
    const vistas=new Set(),mensajes=[]
    s.announce=texto=>mensajes.push(texto)
    assert.equal(piesPostales.length,8)
    for(let indice=1;indice<=8;indice++){
      const antes=at(s.player)
      assert.ok(s.interact() && s.room===r)
      advance(s,.216)
      assert.equal(s.roomState.foto,indice%8)
      assert.equal(mensajes.at(-1),piesPostales[indice%8]+' · '+(indice%8+1)+' de 8')
      assert.ok(distance(at(s.player),antes)<.012)
      const actual=visible(s.viewpoint(0))
      assert.equal(actual.length,1)
      vistas.add(actual[0].motion)
      assert.equal(visible(fotograma)[0].motion,inicial[0].motion)
    }
    assert.equal(vistas.size,8)
    const directa=otherViews(entrada,city).find(t=>t.place.insideAt==='Postales')
    assert.deepEqual(directa.place,enlace('Postales'))
    assert.ok(s.visit(directa.place,false) && s.roomAction==='Siguiente postal')
    follow(s,[p(2.655,-4.416),p(.904,-4.36),p(.904,-1.03)])
    assert.ok(!s.roomAction && s.interact() && !s.room && !s.drive)
  })
}
