import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { bodySpec } from '../src/body-spec.js'
import { drawBuilding } from '../src/buildings.js'
import { busContact } from '../src/bus-control.js'
import { carCollision } from '../src/driving.js'
import { toldosCentro } from '../src/entoldado.js'
import { roadMesh } from '../src/ground.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { drivingLane } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const desde=[-18,-182],busca=(city,nombre)=>addressEntry(city,nombre,desde)

function recorrer(city,lados,d){
  const sim=new Simulation(city)
  const ruta=lados.flatMap(([local,i,v=d,ini=.1,fin=.1])=>{
    const f=frente(contorno(local),i)
    return [ini-f.w/2,f.w/2-fin].map(u=>offset([f.x,f.z],u,v,f.yaw))
  })
  for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i],true)
  sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
  follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
}

function giro(city,n,a,b){
  // Los autobuses que vienen por Tiendas entran desde su carril.
  // Al subir por Regocijos ya circulan por el eje de la calzada.
  const cerca=e=>along(n.p,e.from===n?e.b:e.a,Math.min(.997,6.31/e.len))
  const u=cerca(a),v=cerca(b),yaw=heading(u,n.p),lado=drivingLane(a.road)
  const inicio=offset(u,lado,0,yaw),centro=offset(n.p,lado,0,yaw)
  const cruce=a.road.name+' → '+b.road.name
  for(let i=0;i<=30;i++){
    const t=i/30,l=along(inicio,centro,t),r=along(centro,v,t),yaw=heading(l,r)
    const [x,z]=along(l,r,t)
    assert.ok(!carCollision(city,x,z,yaw),cruce)
    for(const line of [1,2])assert.ok(!busContact(city,null,{x,z,yaw,bus:true,line}),cruce)
  }
}

export function checkPurchena(check,city,plan){
  const titulo=plan+' · Puerta de Purchena · '
  const bloque=nombre=>city.buildingAt(...busca(city,nombre).premise.wall,.037)
  check(titulo+'El plano lleva a cada comercio y a cada portal de las dos plazas',()=>{
    const sim=new Simulation(city)
    const locales=[['Carl’s Jr.',1],['Alquímico',1],['Portal Puerta de Purchena 2',2],['ALE-HOP',2],
      ['Bao Nails',2],['Portal Puerta de Purchena 3',3],['llaollao',3],['La Innata',4],['Pronovias',5],
      ['Bordados Almería',2],['Portal Regocijos 2',2],['Bellablack',14],['Óptica Zeppelin',1],
      ['Portal Plaza del Carmen 1',1],['Estética Naturamar',6],['Portal Plaza Manuel Pérez García 6',6],
      ['No seas...',5],['Portal Plaza Manuel Pérez García 1',1],['El Rinconcillo',2],['La Castiza',10]]
    for(const [nombre,numero] of locales){
      const local=busca(city,nombre),t=local?.premise
      assert.equal(t?.number,String(numero),nombre)
      assert.equal(city.frontage[t.id],t)
      if(!local.door)assert.equal(city.frontage.filter(q=>q.title===nombre && distance(q.wall,desde)<100).length,1,nombre)
      const b=city.buildingAt(...t.wall,.037)
      assert.ok(b.modelo && [...b.facades.values()].some(f=>f.includes(t)),nombre)
      const umbral=offset(t.wall,0,.481,Math.atan2(t.dz,t.dx))
      paso(city,umbral,local.access,true)
      const r=accessWalk(city,local)
      assert.ok(r && distance(r.points.at(-1),local.access)<.02,nombre)
      for(let i=1;i<r.points.length;i++)paso(city,r.points[i-1],r.points[i])
      assert.ok(sim.visit(local,true) && !carCollision(city,...at(sim.car),sim.car.yaw),nombre)
      assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.06,nombre)
    }
    assert.equal(busca(city,'Enyis').premise,busca(city,'Bellablack').premise)
    assert.equal(busca(city,'Gestoría Arcos').premise,busca(city,'Portal Puerta de Purchena 2').premise)
    assert.equal(busca(city,'Hostal Universal').premise,busca(city,'Portal Puerta de Purchena 3').premise)
    assert.equal(busca(city,'Oasis').premise,busca(city,'La Castiza').premise)
  })

  check(titulo+'Se puede rodear las cuatro esquinas sin entrar en la calzada',()=>{
    const sur=bloque('llaollao'),norte=bloque('Pronovias'),algarra=bloque('La Innata')
    recorrer(city,[[bloque('Alquímico'),6],[bloque('ALE-HOP'),0],[sur,0],[sur,1]],1.159)
    recorrer(city,[[algarra,0],[algarra,1],[norte,10],[norte,11,.681,.1,1.3]],.681)
    const torre=bloque('Bellablack'),romero=bloque('No seas...'),optica=bloque('Óptica Zeppelin')
    recorrer(city,[[torre,6],[torre,0],[torre,1]],.776)
    recorrer(city,[[romero,3,.834,6.6,.07],[romero,0],[bloque('Estética Naturamar'),0],
      [optica,0],[optica,1,.812,.02,.02],[optica,2,.61]],.834)
  })

  check(titulo+'Regocijos queda a ras y las dos salidas admiten los giros desde Tiendas',()=>{
    const van=bodySpec(7)
    for(const nombre of ['Calle Regocijos','Plaza del Carmen']){
      const via=city.net.names.get(nombre).edges
      const tramos=via.filter(e=>e.road.regocijos || nombre==='Plaza del Carmen')
      assert.equal(tramos.length,nombre==='Plaza del Carmen'?6:4)
      for(const e of tramos){
        assert.ok(e.road.oneway && e.road.lanes===1 && e.road.width<3.51)
        for(let i=0;i<=60;i++){
          const [x,z]=along(e.a,e.b,i/60)
          assert.ok(!carCollision(city,x,z,e.yaw,null,van),nombre)
          for(const line of [1,2])assert.ok(!busContact(city,null,{x,z,yaw:e.yaw,bus:true,line}),nombre)
        }
      }
      for(const n of [tramos[0].from,...tramos.map(e=>e.to)]){
        const calles=n.edges.filter(e=>!e.road.foot)
        for(const a of calles)for(const b of calles){
          if(a===b || !tramos.includes(a) && !tramos.includes(b))continue
          if((a.to===n || !a.road.oneway) && (b.from===n || !b.road.oneway))giro(city,n,a,b)
        }
      }
      if(!tramos[0].road.regocijos)continue
      assert.equal(via[3].to,via[4].from)
      assert.equal(via[4].road.lanes,2)
      const e=tramos[2],m=new Mesh()
      roadMesh(city,[{e,start:0,end:e.len}],true,m)
      let losas=0
      for(let i=0;i<m.n;i++)if(m.bytes[i*STRIDE+15]===M.paving){
        const [x,y,z]=m.floats.subarray(i*7,i*7+3)
        if(Math.abs(y-city.land.base(x,z)-.004)<.002)losas++
      }
      assert.ok(losas>30)
      for(const t of [.18,.52,.84]){
        const origen=along(e.a,e.b,t)
        const p=u=>offset(origen,u,0,e.yaw)
        paso(city,p(-2.526),p(2.526))
        for(const u of [-2.526,0,2.526])assert.ok(Math.abs(walkLevel(city,...p(u))-city.land.base(...p(u))-.013)<.002)
      }
    }
  })

  check(titulo+'La franja de mármol llega sin cortes desde Santiago hasta Jovellanos',()=>{
    const tramos=city.net.names.get('Calle de las Tiendas').edges.filter(e=>e.road.foot)
    assert.equal(tramos.length,5)
    let junta=[]
    for(const e of tramos){
      const m=new Mesh(),inicio=[],fin=[]
      roadMesh(city,[{e,start:0,end:e.len}],true,m)
      for(let i=0;i<m.n;i++){
        const ny=m.bytes[i*STRIDE+13]
        assert.ok(ny>0 && ny<=127)
        if(m.bytes[i*STRIDE+15]!==M.marble)continue
        const [x,y,z]=m.floats.subarray(i*7,i*7+3)
        if(distance([x,z],e.a)<.39)inicio.push([x,y,z])
        if(distance([x,z],e.b)<.39)fin.push([x,y,z])
      }
      assert.equal(inicio.length,2)
      assert.equal(fin.length,2)
      for(const p of junta)assert.ok(inicio.some(q=>Math.hypot(...p.map((x,i)=>x-q[i]))<.001))
      junta=fin
    }
  })

  check(titulo+'El entoldado de Tenor Iribarne y San Francisco deja libre la calle fuera de verano',()=>{
    for(const entoldado of [true,false]){
      const paños=[0,0]
      const mundo={city,entoldado,attachLandmark(x,z,{raw:m}){
        for(let i=0;i<m.n;i++)if(m.bytes[i*STRIDE+15]===M.cloth){
          const [u,h,v]=m.floats.subarray(i*7,i*7+3)
          assert.ok(h-city.land.base(u,v)>5)
          paños[z< -90?0:1]++
        }
      }}
      for(const _ of toldosCentro(mundo)){}
      for(const n of paños)assert.ok(entoldado?n>512:n===0)
    }
  })

  for(const [marca,prueba,tope,calles] of [
    ['casco','Las calles junto a las Claras permiten los giros hasta Floridablanca',3.3,{Mariana:6,Jovellanos:5}],
    ['realSur','Giros de coche y furgoneta entre Gerona y Manuel Luque por Real, Gravina y Murillo',3.4,{Real:34,Gravina:3,Murillo:3,'Manuel Luque':1}]
  ])check(titulo+prueba,()=>{
    const tramos=city.net.edges.filter(e=>e.road[marca])
    const furgoneta=bodySpec(7)
    for(const [nombre,n] of Object.entries(calles))
      assert.equal(tramos.filter(e=>e.road.name==='Calle '+nombre).length,n)
    for(const e of tramos){
      assert.ok(e.road.lanes===1 && e.road.width<tope && !e.road.foot)
      if(e.road.cycle?.[1])assert.ok(e.ciclocalle)
      for(let i=0;i<=60;i++)assert.ok(!carCollision(city,...along(e.a,e.b,i/60),e.yaw,null,furgoneta),e.road.name)
    }
    const nodos=new Set(tramos.flatMap(e=>[e.from,e.to]))
    for(const n of nodos){
      const calles=n.edges.filter(e=>!e.road.foot)
      const proximo=e=>along(n.p,e.from===n?e.b:e.a,Math.min(.997,6.31/e.len))
      for(const a of calles)for(const b of calles){
        if(a===b || a.road.oneway && a.to!==n || b.road.oneway && b.from!==n)continue
        const origen=proximo(a),destino=proximo(b)
        const p=offset(origen,drivingLane(a.road),0,heading(origen,n.p))
        const q=offset(destino,drivingLane(b.road),0,heading(n.p,destino))
        const giro=a.road.name+' → '+b.road.name
        for(let i=0;i<=50;i++){
          const t=i/50,l=along(p,n.p,t),r=along(n.p,q,t),yaw=heading(l,r),pos=along(l,r,t)
          assert.ok(!carCollision(city,...pos,yaw),giro+' · '+pos)
          assert.ok(!carCollision(city,...pos,yaw,null,furgoneta),giro+' · furgoneta · '+pos)
        }
      }
    }
  })

  check(titulo+'Los miradores se mantienen en la malla lejana y las alas de cada pareja comparten cornisa',()=>{
    const a=bloque('La Innata'),b=bloque('Pronovias')
    const hotel=bloque('La Dulce Alianza'),anexo=bloque('Alquímico')
    const techo=t=>city.land.base(t.cx,t.cz)+t.height
    assert.ok(Math.abs(techo(a)-techo(b))<.002)
    assert.ok(Math.abs(techo(hotel)-techo(anexo))<.002)
    for(const [c,i,atico] of [[a,1,0],[b,10,0],[hotel,2,3.117]]){
      const f=frente(contorno(c),i),bajo=techo(c)-atico-7.2
      for(const detalle of [true,false]){
        const m=new Mesh()
        drawBuilding(m,c,city,detalle)
        assert.ok(m.count/3<(detalle?11000:2600))
        let vidrios=0
        for(let k=0;k<m.n;k++){
          const [x,y,z]=m.floats.subarray(k*7,k*7+3)
          assert.ok(Number.isFinite(x+y+z))
          if(y<bajo || m.bytes[k*STRIDE+15]!==M.window)continue
          const [u,v]=offset([0,0],x-f.x,z-f.z,-f.yaw)
          if(v>.771 && Math.abs(u)<2.78)vidrios++
        }
        assert.ok(vidrios>=24,c.name || c.cx)
      }
    }
  })

  check(titulo+'Las tres pilas dejan paso y es posible sentarse junto a los Refugios y recuperar la partida',()=>{
    const p=[-3.286,-152.829]
    for(let i=0;i<3;i++){
      const ang=.917+i*Math.PI*2/3
      assert.ok(city.collision(...offset(p,0,.509,ang),.015))
      assert.ok(!city.collision(...offset(p,0,1.024,ang),.337))
    }
    const s=new Simulation(city),bar=busca(city,'La Castiza')
    const mesa=city.cafeSeats.filter(o=>distance([o.x,o.z],bar.access)<4.384)
    assert.equal(mesa.length,2)
    for(const silla of mesa){
      paso(city,bar.access,silla.cafe.stand,true)
      assert.ok(s.travel(...silla.cafe.stand,false))
      assert.ok(s.nearbyBench?.seat===silla && s.interact())
      advance(s,2.65)
      const vuelta=new Simulation(city)
      vuelta.resumeFrom(restorable(snapshot(s),city.map))
      assert.equal(vuelta.nearbyBench?.seat,silla)
      assert.ok(!city.collision(...at(vuelta.player),.336))
      assert.ok(s.interact())
      advance(s,2.57)
      assert.ok(!s.walker.bench && distance(silla.cafe.stand,at(s.player))<.015)
    }
    assert.ok(s.visit(districtEntry('Centro','Refugios'),false))
  })
}
