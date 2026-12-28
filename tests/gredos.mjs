import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { fountainSound } from '../src/audio.js'
import { drawBuilding } from '../src/buildings.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { caudal, dibujarRiego } from '../src/riego.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { SURFACE } from '../src/terrain.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const cultivos=[['RiegoVillamaria','tomates'],['RiegoEsmeralda','girasoles'],['RiegoAntoniaMerce','calabazas']]

function llegar(sim,plan,p){
  assert.ok(sim.visit(plan,true) && sim.drive)
  assert.ok(!carCollision(sim.city,...at(sim.car),sim.car.yaw))
  advance(sim,.4)
  assert.ok(sim.walkPreview?.total<60)
  sim.interact()
  advance(sim,1.743)
  assert.ok(sim.route && !sim.drive)
  follow(sim,sim.route.points.slice(1))
  assert.ok(distance(at(sim.player),p)<.18 && !sim.goal)
}

export function checkGredos(check,plan,city,world){
  const titulo=plan+' · Huertos y Sierra de Gredos · '
  const busca=q=>addressEntry(city,q,[929,-1745])
  const poses=s=>{
    const list=[]
    dibujarRiego(world,list,s.viewpoint(0))
    return list.map(a=>[...a.model])
  }
  check(titulo+'El paseo entre los bancales y la puerta del 4 se retoma con el GPS y admite la vuelta',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoGredos')
    assert.ok(a && beginActivity(s,a))
    assert.equal(a.start.corner,'BancalesVillamaria')
    assert.equal(s.goal?.corner,'Gredos4')
    const puntos=s.route.points,n=puntos.length,total=s.route.total
    assert.ok(s.route.guidedWalk)
    assert.equal(Math.round(total),city.survey?78:44)
    for(let i=1;i<n;i++){
      const via=s.route.edges[i-1].road.name
      paso(city,puntos[i-1],puntos[i],!via.startsWith('Paso de peatones'))
    }
    const p=activityEntry(s,'RiegoVillamaria').p,k=puntos.findIndex(t=>distance(t,p)<.01)
    assert.ok(k>1 && k<n-1)
    follow(s,puntos.slice(1,k+1))
    assert.equal(s.nearbyValve?.cultivo,'tomates')
    assert.ok(s.interact() && s.riego && s.route)
    follow(s,puntos.slice(k+1,k+3))
    assert.ok(!s.camera.riego)
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(t.route?.guidedWalk && !t.riego)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),puntos.at(-1))<.171)
    t.target(a.start)
    assert.ok(t.route?.guidedWalk && Math.abs(total-t.route.total)<.29)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),puntos[0])<.17)
    llegar(t,a.start,puntos[0])
    llegar(t,a.goal,puntos.at(-1))
  })

  check(titulo+'Las tres llaves riegan desde el pasillo, cierran a mano y se pueden visitar en coche',()=>{
    assert.equal(city.riegos?.length,3)
    assert.equal(world.mallasRiego?.length,3)
    const s=new Simulation(city)
    for(const [key,cultivo] of cultivos){
      const a=activityEntry(s,key)
      assert.ok(a && beginActivity(s,a))
      const toma=s.nearbyValve
      assert.equal(toma?.cultivo,cultivo)
      assert.ok(toma.bocas.length>=3)
      assert.equal(stopChoices(s).length,0)
      const previa=poses(s)
      assert.equal(previa.length,1)
      assert.ok(s.interact() && s.riego?.toma===toma)
      assert.equal(caudal(s.riego,s.time),0)
      advance(s,1.2)
      const cam=s.viewpoint(0,.52)
      assert.ok(cam.hideActor && cam.fov>1.3 && cam.riego?.toma===toma)
      const aspersores=poses(s),sonido=fountainSound(s)
      assert.ok(sonido?.gain>.07 && Math.abs(sonido.pan)<1)
      assert.equal(aspersores.length,1+toma.bocas.length*2)
      assert.ok(aspersores.flat().every(Number.isFinite))
      assert.notDeepEqual(previa[0],aspersores[0])
      assert.deepEqual(poses(s),aspersores)
      assert.ok(s.interact() && !s.camera.riego)
      advance(s,.6)
      assert.equal(caudal(s.riego,s.time),0)
      assert.equal(poses(s).length,toma.bocas.length+1)
      assert.ok(s.interact() && s.camera.riego)
      s.look(.23,-.047)
      assert.ok(!s.camera.riego)
      llegar(s,a,a.p)
      assert.ok(!s.riego && s.nearbyValve===toma && s.interact())
      advance(s,.35)
      s.changeCamera()
      assert.ok(!s.camera.riego && s.riego?.toma===toma)
      s.changeCamera()
      s.changeCamera()
      assert.ok(s.visit(districtEntry('Araceli','Gredos4'),false))
      assert.ok(!s.riego && !s.camera.riego && !s.nearbyValve)
    }
  })

  check(titulo+'El agua se corta a los diez segundos y se seca igual a 20, 30 y 120 Hz',()=>{
    for(const hz of [20,30,120]){
      const s=new Simulation(city)
      s.calm=hz===20
      assert.ok(beginActivity(s,activityEntry(s,'RiegoVillamaria')) && s.interact())
      assert.equal(!!s.camera.riego,!s.calm)
      assert.equal(s.riego.fin-s.riego.inicio,10)
      const pasar=n=>{for(let i=0;i<Math.round(hz*n);i++)s.update(1/hz,{})}
      pasar(4.6)
      assert.ok(!s.camera.riego && caudal(s.riego,s.time)===1)
      pasar(5.9)
      assert.equal(caudal(s.riego,s.time),0)
      assert.ok(poses(s).length>1)
      pasar(41)
      assert.ok(!s.riego && poses(s).length===1)
    }
  })

  check(titulo+'Los portales se buscan por dirección y cada fachada queda dentro de su manzana',()=>{
    const s=new Simulation(city)
    const lista=['Sierra de Gredos 4']
    if(city.survey)lista.push('Virgen del Pilar 24','Virgen del Rocío 1','Nuestra Señora del Río 23',
      'Virgen de Siracusa 26','Virgen de Siracusa 28','Virgen de Siracusa 30')
    for(const nombre of lista){
      const meta=busca(nombre),t=meta?.premise
      assert.equal(t?.number,nombre.split(' ').at(-1),nombre)
      assert.ok(t.arrival?.streetWalk && !city.net.surface(...meta.access,.313,true),nombre)
      llegar(s,meta,meta.access)
      assert.ok(s.visit(meta,false))
      const b=city.blocks.cell(...t.wall).find(b=>b.facades && [...b.facades.values()].flat().includes(t))
      assert.ok(b?.modelo,nombre)
    }
    const centro=city.survey?[926,-1725]:[892,-1753]
    const casas=city.buildings.filter(b=>b.modelo && distance([b.cx,b.cz],centro)<36)
    assert.ok(casas.length>=(city.survey?9:1))
    const m=new Mesh()
    for(const b of casas)for(const detalle of [true,false]){
      if(b.siracusa){
        const nivel=city.land.base(b.cx,b.cz)+b.height
        assert.ok(!b.datum && Math.abs(nivel-city.land.base(...b.siracusa.acera)-b.siracusa.alto)<.01)
      }
      m.clear()
      drawBuilding(m,b,city,detalle)
      assert.ok(m.n>50)
      for(let j=0;j<m.n*STRIDE/4;j+=STRIDE/4){
        const x=m.floats[j],z=m.floats[j+2]
        assert.ok(x>b.x0-2.85 && x<b.x1+2.85 && z>b.z0-2.85 && z<b.z1+2.85,b.modelo.name)
      }
    }
  })

  if(!city.survey)return
  check(titulo+'Se suben los seis peldaños del número 4 desde el paso de peatones',()=>{
    const t=busca('Sierra de Gredos 4').premise
    const yaw=Math.atan2(t.dz,t.dx),p=d=>offset(t.wall,0,d,yaw)
    const s=new Simulation(city),distancias=[.479,.793,1.125,1.478,1.789,2.1]
    let h=0
    for(const d of distancias){
      const y=walkLevel(city,...p(d))
      if(h)assert.ok(h-y>.158 && h-y<.177)
      h=y
    }
    paso(city,p(3.128),p(.41),true)
    s.placeWalker(...p(3.128),yaw)
    follow(s,[p(.427)])
    assert.ok(s.walker.y>h+.7)
    follow(s,[p(3.128)])
    assert.ok(s.walker.y<h)
  })
  check(titulo+'El canal y el lecho seco dejan libre el acceso al puente y conservan el extracto',()=>{
    const {land}=city
    assert.equal(land.ramblasGredos.length,2)
    for(const area of land.ramblasGredos)assert.equal(area.kind,'water')
    for(const p of [[853.9,-1751.25],[873.81,-1701.6]]){
      assert.equal(land.type(...p),SURFACE.river)
      assert.ok(!land.water(...p))
    }
    const s=new Simulation(city)
    for(const key of ['CauceVillamaria','CasasGredos','Siracusa']){
      const destino=districtEntry('Araceli',key)
      llegar(s,destino,s.resolve(destino).access)
    }
  })
}
