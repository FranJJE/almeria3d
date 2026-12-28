import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { aros, posicionAro, soltarCometa } from '../src/cometa.js'
import { pintarCometa } from '../src/cometa-modelo.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { clamp, distance, look, offset, point } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtCorners } from '../src/rincones.js'
import { Simulation, at } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { accesoNorte } from './norte-equipamientos.mjs'

const foco=[7460,245]

export function checkCostacabana(check,city,world,plan){
  const titulo=plan+' · Costacabana · '
  check(titulo+'El GPS de la cometa llega desde el coche y al salir se recupera el paseo por las tablas',()=>{
    const s=new Simulation(city),a=activityEntry(s,'Cometa')
    assert.ok(a && city.cometa && world.mallasCometa?.length)
    assert.equal(a.start.corner,city.survey?'BajadaMilton':'Cometa')
    assert.ok(!soltarCometa(s))
    assert.ok(s.visit(a,true) && s.drive)
    const aparcado=at(s.car)
    assert.ok(!carCollision(city,...aparcado,s.car.yaw))
    advance(s,.48)
    s.interact()
    advance(s,1.9)
    assert.ok(!s.drive && s.route?.guidedWalk)
    const paseo=s.route.points
    follow(s,paseo.slice(1))
    assert.ok(!s.goal && s.nearbyKite)
    s.interact()
    advance(s,2.1,{forward:1})
    assert.ok(s.cometa && !s.nearbyKite && distance(at(s.walker),city.cometa.access)<.01)
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!t.cometa && t.nearbyKite && !t.drive && distance(at(t.car),aparcado)<.1)
    s.interact()
    assert.ok(!s.cometa && s.nearbyKite)
    follow(s,paseo.slice(0,-1).reverse())
    assert.ok(!s.nearbyKite && distance(at(s.car),aparcado)<.1)
  })

  check(titulo+'Se cruzan los cinco aros en las tres vistas y se puede seguir volando o empezar de nuevo',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'Cometa')))
    for(let i=0;i<3;i++){
      const vuelo=s.cometa
      assert.equal(vuelo.camara,i)
      assert.equal(vuelo.indice,0)
      for(let j=0;j<310 && vuelo.indice<aros.length;j++){
        const [u,v]=aros[vuelo.indice]
        s.update(1/30,{turn:clamp((u-vuelo.giro)*6,-1,1)*(i===2?-1:1),forward:clamp((v-vuelo.altura)*6,-1,1)})
      }
      assert.equal(vuelo.indice,5)
      const antes=vuelo.giro
      advance(s,.8,{right:.42})
      assert.ok(Math.abs(vuelo.giro-antes)>.109 && vuelo.indice===5)
      s.changeCamera()
      assert.ok(soltarCometa(s))
    }
    assert.equal(s.cometa.camara,0)
    s.visit(activityEntry(s,'Cometa').start,false)
    assert.ok(!s.cometa && s.nearbyKite)
  })

  check(titulo+'El viento, la cinta y el hilo avanzan con el reloj de simulación, sin depender de las cámaras',()=>{
    const s=new Simulation(city)
    let muestra
    for(const hz of [20,30,60,120]){
      assert.ok(beginActivity(s,activityEntry(s,'Cometa')))
      for(const teclas of [{right:.27},{turn:-.492,forward:.54},{forward:-.24},{}])
        for(let i=0;i<hz;i++)s.update(1/hz,teclas)
      const {pos,cola}=s.cometa
      if(!muestra)muestra=structuredClone({pos,cola})
      assert.deepEqual({pos,cola},muestra)
      const list=[]
      for(let i=0;i<3;i++){
        const cam=s.viewpoint(1/24)
        assert.equal(!!cam.hideActor,i===1)
        pintarCometa(world,list,cam)
        s.changeCamera()
      }
      assert.ok(list.length>60 && list.every(o=>o.model.every(Number.isFinite)))
      assert.deepEqual({pos,cola},muestra)
      for(let i=1;i<cola.length;i++){
        const largo=Math.hypot(...cola[i].map((x,j)=>x-cola[i-1][j]))
        assert.ok(Math.abs(largo-.338)<.0001)
      }
    }
  })

  check(titulo+'La cometa y el aro siguen en pantalla al maniobrar en horizontal o vertical',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'Cometa')))
    for(let c=0;c<3;c++){
      for(const [right,forward] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
        advance(s,2.5,{right,forward})
        const {pos,indice}=s.cometa
        const aro=posicionAro(indice)
        for(const [ancho,alto] of [[390,844],[844,390],[1280,720]]){
          const aspect=ancho/alto,cam=s.viewpoint(0,aspect,alto),vista=look(cam.eye,cam.target)
          for(const p of [pos,aro.subarray(12,15)]){
            const [x,y,z]=point(vista,point(city.cometa.base,p)),h=-z*Math.tan(cam.fov/2)
            assert.ok(Math.abs(x)<.959*h*aspect && Math.abs(y)<.951*h,[c,ancho,right,forward,x,y,h].join(' '))
          }
        }
      }
      s.changeCamera()
    }
  })

  if(!city.survey)return
  check(titulo+'De la cancela de Brighton al mar por las aceras de Luxor y Milton, con vuelta y partida guardada',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoCostacabana')
    assert.ok(a && beginActivity(s,a))
    assert.ok(s.route?.guidedWalk)
    assert.equal(a.start.corner,'CasaLuxor')
    assert.equal(s.goal?.corner,'BajadaMilton')
    const {points,edges,total}=s.route
    assert.equal(Math.round(total),301)
    const pasoLuxor=edges.findIndex(e=>e.road.name==='Paso de peatones de Luxor')
    assert.ok(pasoLuxor>2)
    const via=city.net.nearest(...points[pasoLuxor+1],{drive:true,radius:.4})
    assert.ok(via?.e.crossings?.some(d=>Math.abs(d-via.t*via.e.len)<.1))
    for(const [i,e] of edges.entries())paso(city,points[i],points[i+1],e.road.name!=='Paso de peatones de Luxor')
    follow(s,points.slice(1,pasoLuxor+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && t.goal?.corner==='BajadaMilton')
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),a.goal.access)<.164)
    assert.ok(t.nearbyKite && t.interact() && t.cometa)
    t.interact()
    t.target(a.start)
    assert.ok(t.route?.guidedWalk && Math.abs(t.route.total-total)<.16)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),points[0])<.17)
  })

  check(titulo+'La puerta, los patios, la terraza y la playa tienen acceso desde el coche',()=>{
    const s=new Simulation(city)
    const vistas=districtCorners(city).filter(v=>v.name==='Costacabana')
    for(const k of ['CasaLuxor','GaleriasLuxor','PiscinaLuxor','TerrazaLagarto','CafeLagarto','CafeAmigos','EsquinaLuxor','Milton','BajadaMilton']){
      const vista=vistas.find(v=>v.key===k)
      assert.ok(vista,k)
      accesoNorte(s,vista)
    }
    const direcciones=['Avenida Brighton 92','Avenida de Luxor 61','Avenida de Luxor 79','Avenida de Luxor 81',
      ...[3,6,7,10,11,14].map(n=>'Calle Milton '+n)]
    for(const nombre of direcciones){
      const a=addressEntry(city,nombre,[0,0])
      assert.equal(a?.premise?.number,nombre.split(' ').at(-1),nombre)
      assert.ok(!city.collision(...a.access,.482) && !city.net.surface(...a.access,.368,true),nombre)
      assert.ok(s.visit(a,true) && s.drive)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
      advance(s,.41)
      s.interact()
      advance(s,1.8)
      assert.ok(s.route && !s.drive)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),a.access)<.173,nombre)
    }
  })

  check(titulo+'Los chalés, las dos alas y el pabellón bajo conservan sus siluetas a distancia',()=>{
    const casas=city.buildings.filter(b=>b.patioMilton)
    const m=new Mesh()
    assert.ok(casas.length>=16 && casas.every(b=>!b.comercio && b.type!=='retail'))
    const b=city.frontage.find(t=>t.title==='Casa Luxor')
    assert.equal(b?.number,'92')
    const alas=city.buildings.find(o=>o.facades?.get(11)?.includes(b))
    const pabellon=city.buildingAt(7430,195)
    assert.ok(alas?.height>10 && pabellon?.height>4 && pabellon.height<5)
    for(const edificio of [...casas,alas,pabellon])for(const detalle of [true,false]){
      m.clear()
      drawBuilding(m,edificio,city,detalle)
      assert.ok(m.count>0 && m.n>0)
      for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])
        assert.ok(Number.isFinite(m.floats[i*STRIDE/4+j]))
    }
  })

  for(const [key,nombre,n] of [['CafeLagarto','El Lagarto',6],['CafeAmigos','Los Amigos',4]]){
    check(titulo+'Se llega a las '+n+' sillas de '+nombre+' y se puede dejar la mesa',()=>{
      const s=new Simulation(city),a=activityEntry(s,key)
      if(key==='CafeAmigos'){
        const porche=city.buildings.find(b=>Math.abs(b.cx-7471.115)<.01 && Math.abs(b.cz-192.145)<.01)
        assert.ok(porche?.modelled && porche.minHeight>2.6 && !porche.comercio)
        assert.equal(addressEntry(city,'Café Bar Los Amigos',[0,0])?.premise?.number,'79')
      }
      assert.ok(a && s.visit(a,true) && s.drive)
      advance(s,.47)
      s.interact()
      advance(s,1.8)
      assert.ok(!s.drive && s.route?.guidedWalk)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && s.nearbyBench?.seat===a.seat)
      s.interact()
      advance(s,2.1)
      assert.ok(s.walker.bench?.seat===a.seat)
      assert.ok(beginActivity(s,a))
      const lugar=at(s.player)
      const libres=city.cafeSeats.filter(t=>distance(at(t),lugar)<18)
      assert.equal(libres.length,n)
      for(const silla of libres){
        const antes=offset(silla.cafe.stand,-.584,0,silla.yaw+(silla.cafe.side>0?Math.PI:0))
        paso(city,antes,silla.cafe.stand)
      }
      advance(s,3)
      assert.ok(s.walker.bench?.seat.cafe)
      s.interact()
      advance(s,4)
      assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.328))
      assert.ok(distance(at(s.player),a.start.access)<.17)
    })
  }

  check(titulo+'Las cuatro pasarelas de levante prolongan el paseo hasta la arena sin escalones ni sombrillas en medio',()=>{
    const pasos=[...new Set(city.steps.scan(7350,200,7700,451))].filter(b=>b.profile && b.w<1.1 && b.d>8)
    assert.equal(pasos.length,4)
    for(const t of pasos){
      const p=v=>[t.x-v*t.s,t.z+v*t.c]
      const a=p(-t.d-2.772),b=p(t.d-.139)
      assert.ok(!city.land.water(...b) && distance(a,foco)<215)
      paso(city,a,b,true)
    }
  })
}
