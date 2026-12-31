import test from 'node:test'
import assert from 'node:assert/strict'
import { avanzarGolpes,caidaPose,impulso,inercia,jinete,puntoContacto } from '../src/golpes.js'
import { chassis,contact,standing } from '../src/contactos.js'
import { bodySpec,coupe,trafficSpec } from '../src/body-spec.js'
import { moveBus } from '../src/bus-control.js'
import { bikeStep,newBike } from '../src/bicicleta.js'
import { newScooter,scooterStep } from '../src/scooter.js'
import { driveCar } from '../src/driving.js'
import { newDriver } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { point } from '../src/math.js'
import { SURFACE } from '../src/terrain.js'

const flat=()=>0
const cerca=(a,b,tol,msg='')=>assert.ok(Math.abs(a-b)<tol,msg+' '+a+' frente a '+b)

// Explanada con una avenida recta hacia el norte.
function escena({speed=0,muro=null}={}){
  const e={a:[0,400],b:[0,-400],dx:0,dz:-1,len:800,yaw:0,id:1,
    road:{width:9,major:true,name:'Avenida',hw:'primary'},from:{edges:[]},to:{edges:[]}}
  e.from.edges.push(e);e.to.edges.push(e)
  const city={land:{base:flat,height:flat,type:()=>SURFACE.town},
    net:{surface:()=>({delta:-2}),grid:{cell:()=>[e],near:()=>[]},nearest:()=>({e,d:0,t:.5})},
    collision:(x,z,r)=>muro!=null && z-r<=muro?'wall':null,
    buildingAt:()=>muro==null?null:{points:[[-200,muro],[200,muro],[200,muro-9],[-200,muro-9]]},
    stepAt:()=>null,obstacles:{cell:()=>[]}}
  const traffic=new Traffic(city),car=newDriver(),events=[]
  car.speed=speed
  const sim={city,car,traffic,time:0,distanceDriven:0,impact:0,lastNotice:0,events,
    event:(...a)=>events.push(a),announce(){}}
  const tick=(s,forward=0,extra={},hz=120)=>{
    for(let i=0;i<Math.round(s*hz);i++){
      driveCar(sim,1/hz,{forward,right:0,...extra})
      avanzarGolpes(traffic,1/hz,car,car)
      sim.impact=Math.max(0,sim.impact-1.95/hz)
      sim.time+=1/hz
    }
  }
  const coche=(x,z,yaw=0,extra={})=>{
    const a={id:traffic.cars.length,x,z,yaw,speed:0,style:1,side:1,e,reverse:false,dist:400-z,base:8,stuck:0,gait:1,phase:0,age:0,...extra}
    traffic.cars.push(a)
    return a
  }
  const persona=(x,z)=>{
    const a={id:0,x,z,y:0,yaw:1.57,speed:1,style:2,side:1,e,reverse:false,dist:400-z,base:1.2,stuck:0,gait:1,phase:0,age:0}
    traffic.peds.push(a)
    return a
  }
  return {sim,car,traffic,tick,coche,persona,events,e}
}

test('El impulso conserva la cantidad de movimiento y el giro, y nunca crea energía',()=>{
  const b=bodySpec(1),v=bodySpec(7)
  for(const [px,pz,nx,nz] of [[0,0,0,1],[.8,0,0,1],[-.6,.2,.6,.8],[.3,-.1,-.8,.6]]){
    const a={x:0,z:2.2,vx:1.3,vz:-14,w:.2,...inercia(b)},q={x:.7,z:-2.3,vx:0,vz:-3,w:0,...inercia(v)}
    const total=()=>{
      const [m,n]=[1/a.im,1/q.im]
      return {x:m*a.vx+n*q.vx,z:m*a.vz+n*q.vz,
        l:a.w/a.ii+q.w/q.ii+m*(a.x*a.vz-a.z*a.vx)+n*(q.x*q.vz-q.z*q.vx),
        e:m*(a.vx**2+a.vz**2)+n*(q.vx**2+q.vz**2)+a.w**2/a.ii+q.w**2/q.ii}
    }
    const antes=total()
    assert.ok(impulso(a,q,nx,nz,px,pz)>0)
    const luego=total()
    for(const k of ['x','z','l'])cerca(luego[k],antes[k],1e-6*Math.abs(antes[k])+1e-6,k)
    assert.ok(luego.e<antes.e)
    assert.equal(impulso(a,q,nx,nz,px,pz),0,'tras separarse no se repite')
  }
})

test('El punto de contacto queda en el centro del tramo que se toca',()=>{
  const a=chassis({x:0,z:0,yaw:0},coupe),q=chassis({x:1.1,z:-4.5,yaw:0},trafficSpec({style:1}))
  const [x,z]=puntoContacto(a,q)
  assert.ok(x>.4 && x<.7,x)
  cerca(z,-2.3,.1)
})

test('Por alcance se empuja al coche de delante, que desliza, enciende la emergencia y para',()=>{
  const s=escena({speed:14}),a=s.coche(0,-9)
  s.tick(.6)
  assert.ok(a.golpe && a.hazards)
  assert.ok(s.car.speed>2 && s.car.speed<10,s.car.speed)
  assert.equal(s.events.filter(e=>e[0]==='bump').length,1)
  s.tick(2,0,{brake:true})
  assert.ok(a.z< -12,a.z)
  assert.equal(contact(chassis(s.car),chassis(a,trafficSpec(a))),null)
  cerca(a.yaw,0,.03)
  s.tick(5,0,{brake:true})
  assert.equal(a.golpe,null)
  assert.ok(a.rejoin)
  cerca(a.dist,400-a.z,.01)
  assert.equal(s.traffic.golpes.length,0)
})

test('Un golpe en la esquina hace girar a los dos coches en sentido coherente',()=>{
  const izquierda=escena({speed:16}),derecha=escena({speed:16})
  const a=izquierda.coche(1.2,-9),b=derecha.coche(-1.2,-9)
  izquierda.tick(1.2);derecha.tick(1.2)
  assert.ok(Math.abs(a.yaw)>.1,a.yaw)
  cerca(a.yaw,-b.yaw,.02)
  cerca(izquierda.car.yaw,-derecha.car.yaw,.02)
  assert.ok(Math.abs(izquierda.car.yaw)>.03)
})

test('Una furgoneta se desplaza menos que un urbano con el mismo golpe',()=>{
  const recorrido=style=>{
    const s=escena({speed:12}),a=s.coche(0,-9,0,{style})
    s.tick(3,0,{brake:true})
    return -9-a.z
  }
  const urbano=[...Array(12).keys()].sort((a,b)=>trafficSpec({style:a}).length*trafficSpec({style:a}).y-trafficSpec({style:b}).length*trafficSpec({style:b}).y)
  assert.ok(recorrido(urbano.at(-1))<recorrido(urbano[0])*.92)
})

test('El golpe se transmite en cadena y se detiene ante una fachada',()=>{
  const s=escena({speed:20,muro:-24}),a=s.coche(0,-9),b=s.coche(0,-15.2)
  s.tick(5,0,{brake:true})
  assert.ok(b.z< -15.3,b.z)
  assert.ok(b.z-2.1>-24)
  assert.equal(contact(chassis(a,trafficSpec(a)),chassis(b,trafficSpec(b))),null)
})

test('Los autobuses, los contactos lentos y la calle sin tráfico conservan la parada en seco',()=>{
  const bus=escena({speed:14}),a=bus.coche(0,-12,0,{bus:true,line:3})
  bus.tick(1)
  assert.ok(!a.golpe && a.z===-12)
  const lento=escena({speed:2.1}),q=lento.coche(0,-5)
  lento.tick(1.2)
  assert.ok(!q.golpe && q.z===-5)
})

test('Una persona atropellada cae a un lado, se levanta y retoma la acera',()=>{
  for(const speed of [5,12,24]){
    const s=escena({speed}),p=s.persona(.3,-3.2)
    s.tick(.8,0,{brake:true})
    assert.ok(p.golpe,speed)
    assert.ok(p.x>.8,'aparta el cuerpo de las ruedas '+p.x)
    s.tick(1.4,0,{brake:true})
    cerca(p.golpe.ang,Math.PI/2,.01)
    assert.equal(p.golpe.alto,0)
    assert.equal(contact(chassis(s.car),standing(p)),null)
    s.tick(8,0,{brake:true})
    assert.equal(p.golpe,null)
    assert.equal(s.traffic.golpes.length,0)
    for(const v of [p.x,p.z,p.yaw,p.dist])assert.ok(Number.isFinite(v))
  }
})

test('A paso de maniobra el coche se detiene ante el peatón sin derribarlo',()=>{
  const s=escena({speed:1.8}),p=s.persona(0,-2.9)
  s.tick(1.5)
  assert.ok(!p.golpe)
  assert.equal(s.car.speed,0)
})

test('Quien va en bici o patinete vuelca hacia el lado del golpe y vuelve a rodar',()=>{
  const s=escena({speed:9})
  const a={id:3,x:.4,z:-6,y:0,yaw:Math.PI/2,speed:4,style:2,steer:0,lean:0,e:s.e,dist:20}
  s.traffic.riders.list.push(a)
  s.tick(1.5,0,{brake:true})
  // Empujado hacia su izquierda desde el sur, y el balanceo positivo
  // tumba hacia la izquierda.
  assert.ok(a.golpe.lado===-1 && a.lean>1.2,a.lean)
  s.tick(7,0,{brake:true})
  assert.equal(a.golpe,null)
  assert.equal(a.lean,0)
})

test('El resultado de un choque apenas depende de los fotogramas por segundo',()=>{
  const run=hz=>{
    const s=escena({speed:15}),a=s.coche(.8,-9)
    s.tick(3,0,{brake:true},hz)
    return [s.car.x,s.car.z,a.x,a.z]
  }
  const x=run(120),y=run(240)
  for(let i=0;i<4;i++)cerca(x[i],y[i],.45)
})

test('El cuerpo tendido se dibuja a ras de calzada y dentro de su huella',()=>{
  for(const sentido of [-1,1])for(const yaw of [0,1.1,-2.4]){
    const p={x:3,y:.5,z:-8,yaw,golpe:{ang:Math.PI/2,alto:0,rumbo:.7,sentido,sube:0}}
    const m=caidaPose(p)
    for(const y of [.05,.93,1.7]){
      const [x,h,z]=point(m,[0,y,0])
      cerca(h,.67,.01)
      assert.ok(Math.hypot(x-3,z+8)<.9)
    }
    p.golpe.ang=0
    cerca(point(caidaPose(p),[0,0,0])[1],.5,1e-6)
  }
})

function autobus(line=3,speed=9){
  const s=escena()
  s.car.x=0;s.car.z=0
  const {car}=s
  Object.assign(car,{bus:true,line,articulated:line===11,speed,door:0,yaw:0,steer:0,lean:0,dive:0,odometer:0,
    work:{assist:false,trip:0,s:0,blocked:0}})
  s.sim.traffic.neighbours=null
  const tick=(t,forward=0,extra={})=>{
    for(let i=0;i<Math.round(t*120);i++){
      moveBus(s.sim,1/120,{forward,right:0,...extra})
      avanzarGolpes(s.traffic,1/120,car,car)
      s.sim.impact=Math.max(0,s.sim.impact-1.95/120)
      s.sim.time+=1/120
    }
  }
  return {...s,tick}
}

test('El Surbus aparta un turismo perdiendo poca velocidad y mantiene el rumbo',()=>{
  for(const line of [1,3,11]){
    const s=autobus(line),a=s.coche(.4,-9.5)
    s.tick(.7,.3)
    assert.ok(a.golpe && a.z< -9.7,line+' '+a.z)
    assert.ok(s.car.speed>5.5 && s.car.speed<9,line+' '+s.car.speed)
    assert.equal(s.car.x,0)
    s.tick(3,0,{brake:true})
    assert.equal(s.car.speed,0)
  }
  const turismo=escena({speed:9}),b=turismo.coche(.4,-5.5)
  turismo.tick(.7)
  assert.ok(turismo.car.speed<6 && b.golpe)
})

test('El Surbus derriba a quien alcanza y se detiene ante otro autobús o a paso lento',()=>{
  const s=autobus(),p=s.persona(.5,-7)
  s.tick(.6)
  assert.ok(p.golpe && p.x>1)
  s.tick(9,0,{brake:true})
  assert.equal(p.golpe,null)
  const otro=autobus(),b=otro.coche(0,-14,0,{bus:true,line:3})
  otro.tick(1.5)
  assert.equal(otro.car.speed,0)
  assert.ok(!b.golpe)
  const ayuda=autobus(),r=ayuda.persona(.5,-7)
  Object.assign(ayuda.car.work,{assist:true,speedLimit:9,path:{total:300,corner:()=>0,frame:s=>({x:0,z:-s,yaw:0})}})
  ayuda.tick(1,.3)
  assert.ok(!r.golpe)
  const lento=autobus(3,1.6),q=lento.persona(0,-6.6)
  lento.tick(1)
  assert.ok(!q.golpe)
  assert.equal(lento.car.speed,0)
})

test('Al estrellarse sobre dos ruedas el jugador cae, se levanta y puede seguir',()=>{
  for(const bici of [true,false])for(const hz of [60,120]){
    const s=escena(),events=[],p={x:0,z:0,y:0,yaw:0,vx:0,vz:0,speed:0}
    const sim={...s.sim,walker:p,car:{x:90,z:90,yaw:0},groundY:flat,distanceCycled:0,distanceScooted:0,event:n=>events.push(n)}
    sim.city.collision=(x,z,r)=>z-r<-4?'wall':null
    sim.city.buildingAt=()=>null
    const v=bici?sim.bike=newBike({id:0,finish:0}):sim.scooter=newScooter()
    const step=(t,forward)=>{for(let i=0;i<t*hz;i++)(bici?bikeStep:scooterStep)(sim,1/hz,{forward,right:0})}
    v.speed=6.5
    step(1,0)
    assert.ok(v.golpe && Math.abs(v.lean)>1.1)
    assert.equal(p.speed,0)
    assert.deepEqual(events,['bump'])
    const cuerpo=jinete({...v,...p,style:0})
    assert.ok(Math.hypot(cuerpo.x-p.x,cuerpo.z-p.z)>.5)
    step(3,0)
    assert.equal(v.golpe,null)
    assert.equal(v.lean,0)
    const z=p.z
    step(1.5,-1)
    assert.ok(p.z>z+.5)
    // Un toque suave no tira a nadie.
    v.speed=0;p.z=-1
    step(2,.25)
    assert.ok(!v.golpe)
  }
})

// Ángulo entre el morro y la trayectoria, positivo hacia la derecha.
const morro=c=>Math.hypot(c.speed,c.chassis.side)<1?0:Math.atan2(-c.chassis.side,c.speed)

test('El acelerador sostiene el derrape en la curva sin acabar en trompo',()=>{
  for(const speed of [10,14,20,28,36])for(const lado of [-1,1]){
    // Freno de mano mantenido: se cruza sin pasar de unos setenta y cinco grados.
    const s=escena({speed})
    for(let i=0;i<150;i++){
      s.tick(1/60,0,{right:lado,run:true})
      assert.ok(Math.abs(morro(s.car))<1.32,speed+' '+morro(s.car))
    }
    // Un toque y gas: el coche sigue de lado mientras se pise a fondo.
    const g=escena({speed})
    g.tick(.35,1,{right:lado,run:true})
    g.tick(.5,1,{right:lado})
    const rumbo=g.car.yaw
    for(let i=0;i<90;i++){
      g.tick(1/60,1,{right:lado})
      const a=morro(g.car)*lado
      assert.ok(a>.65 && a<1.15,speed+' '+a)
    }
    assert.ok((g.car.yaw-rumbo)*lado>.4)
    // Al soltar el volante se cierra poco a poco, no de golpe.
    const antes=morro(g.car)*lado
    let previo=antes
    for(let i=0;i<100;i++){
      g.tick(1/60,1)
      const a=morro(g.car)*lado
      assert.ok(previo-a<.045,speed+' '+(previo-a))
      previo=a
      if(i===17)assert.ok(a>antes*.6,speed+' '+a)
    }
    g.tick(.4,1)
    assert.ok(!g.car.chassis.deriva && Math.abs(morro(g.car))<.03,speed+' '+morro(g.car))
    assert.ok(Math.abs(g.car.chassis.yawRate)<.1)
  }
})

test('Los toques de acelerador gradúan cuánto se cruza el coche',()=>{
  const medir=gas=>{
    const s=escena({speed:18})
    s.tick(.35,1,{right:1,run:true})
    s.tick(.65,1,{right:1})
    let suma=0
    for(let i=0;i<120;i++){
      s.tick(1/60,gas(i),{right:1})
      if(i>=60)suma+=morro(s.car)/60
    }
    return {s,media:suma}
  }
  const fondo=medir(()=>1),toques=medir(i=>i%30<15?1:0),levantado=medir(()=>0)
  assert.ok(fondo.media>.85 && toques.media<fondo.media-.12 && toques.media>.5,fondo.media+' '+toques.media)
  assert.ok(toques.s.car.chassis.deriva)
  // Sin gas las ruedas vuelven a agarrar aunque se mantenga el volante.
  assert.ok(levantado.media<.35 && !levantado.s.car.chassis.deriva,levantado.media)
  // Si se pisa de nuevo antes de que agarre, la zaga se vuelve a abrir.
  const {s}=medir(i=>i<30?0:1)
  assert.ok(morro(s.car)>.8,morro(s.car))
})

test('Otro toque de freno de mano enlaza el derrape hacia el lado contrario',()=>{
  const s=escena({speed:20})
  s.tick(.4,1,{right:1,run:true})
  s.tick(.6,1,{right:1})
  assert.ok(morro(s.car)>.7)
  s.tick(.4,1,{right:-1,run:true})
  s.tick(.6,1,{right:-1})
  assert.ok(morro(s.car)<-.6,morro(s.car))
})

test('Contravolantear corta el derrape sin lanzar el coche hacia el otro lado',()=>{
  for(const speed of [14,25]){
    const s=escena({speed})
    s.tick(.7,0,{right:1,run:true})
    assert.ok(morro(s.car)>.6)
    let otro=0
    for(let i=0;i<84;i++){
      s.tick(1/60,1,{right:-1})
      otro=Math.min(otro,morro(s.car))
    }
    assert.ok(!s.car.chassis.deriva && otro>-.2,otro)
  }
})

test('El freno de mano marcha atrás para recto o da la vuelta según el volante',()=>{
  const recto=escena({speed:-9})
  recto.tick(1.5,0,{run:true})
  cerca(recto.car.yaw,0,1e-6)
  assert.ok(recto.car.speed>-5)
  const vuelta=escena({speed:-9})
  vuelta.tick(.8,0,{run:true,right:1})
  vuelta.tick(1.2,1)
  // Sigue avanzando hacia el sur, ahora con el morro por delante.
  assert.ok(vuelta.car.speed>4 && Math.abs(morro(vuelta.car))<.1)
  assert.ok(vuelta.car.z>4 && Math.cos(vuelta.car.yaw)<-.5,String(vuelta.car.yaw))
})

test('Tras un choque se recupera el control al pedir volante o gas',()=>{
  const golpe=()=>{
    const s=escena({speed:18})
    s.tick(1/120)
    Object.assign(s.car.chassis,{side:-5,yawRate:1.6,derrape:1.1})
    return s
  }
  const quieto=golpe(),activo=golpe()
  quieto.tick(.3);activo.tick(.3,1,{right:-.4})
  assert.ok(activo.car.chassis.derrape>0)
  quieto.tick(.2);activo.tick(.2,1,{right:-.4})
  assert.ok(quieto.car.chassis.derrape>0 && !activo.car.chassis.derrape)
  activo.tick(1,1)
  assert.ok(Math.abs(morro(activo.car))<.05 && activo.car.speed>10)
})

test('El freno de mano cruza el coche, sujeta en parado y no depende de los fotogramas',()=>{
  const run=(run,hz=120,right=1)=>{
    const s=escena({speed:16})
    let max=0,cruce=0
    for(let i=0;i<1.6*hz;i++){
      s.tick(1/hz,0,{right,run:run && i<.8*hz},hz)
      max=Math.max(max,Math.abs(s.car.chassis.side))
      cruce=Math.max(cruce,Math.abs(morro(s.car)))
    }
    return {yaw:s.car.yaw,x:s.car.x,z:s.car.z,max,cruce}
  }
  const con=run(true),sin=run(false),fino=run(true,240)
  assert.ok(con.yaw>1.2 && con.yaw>sin.yaw,con.yaw+' '+sin.yaw)
  assert.ok(con.cruce>.7 && sin.cruce<.25,con.cruce+' '+sin.cruce)
  assert.ok(con.max>4 && sin.max<2)
  for(const k of ['yaw','x','z'])cerca(con[k],fino[k],.12,k)
  const recto=run(true,120,0)
  cerca(recto.yaw,0,1e-6)
  const izquierda=run(true,120,-1)
  cerca(izquierda.yaw,-con.yaw,1e-6)
  // Sujeta el coche aunque se acelere, sin encender las luces de freno.
  const parado=escena({speed:4})
  parado.tick(3,1,{run:true})
  assert.equal(parado.car.speed,0)
  assert.equal(parado.car.brake,false)
  parado.tick(1,1)
  assert.ok(parado.car.speed>3)
  // Arrancar con la tecla de correr ya pulsada no bloquea las ruedas.
  const arranque=escena()
  arranque.tick(1.5,1,{run:true})
  assert.ok(arranque.car.speed>5)
})

test('Las marcas de neumático aparecen al derrapar, se limitan y no dejan huecos',async()=>{
  const {Huellas,HuellasView}=await import('../src/huellas.js')
  const s=escena({speed:17})
  s.sim.huellas=new Huellas()
  s.tick(.5,0,{right:0})
  assert.equal(s.sim.huellas.n,0)
  for(let i=0;i<150;i++)s.tick(1/120,0,{right:1,run:true})
  const h=s.sim.huellas
  assert.ok(h.n>20 && h.n<=320,h.n)
  // El final de un tramo coincide con el principio del siguiente.
  const q=h.datos
  let unidos=0
  for(let i=0;i<h.n;i++)for(let j=0;j<h.n;j++)
    if(i!==j && Math.hypot(q[i*13+9]-q[j*13],q[i*13+11]-q[j*13+2])<1e-6)unidos++
  assert.ok(unidos>h.n*.6,unidos+' de '+h.n)
  for(let i=0;i<h.n*13;i++)assert.ok(Number.isFinite(q[i]))
  const items=[],subidas=[]
  const view=new HuellasView({upload:m=>(subidas.push(m.count),{}),update:(g,m)=>subidas.push(m.count)})
  view.draw(items,h);view.draw(items,h)
  assert.equal(subidas.length,1)
  assert.equal(subidas[0],h.n*6)
  assert.ok(items.every(o=>o.blend))
  // Un viaje rápido no une dos puntos alejados y el anillo no crece.
  for(let i=0;i<2000;i++)h.pisar(0,i*.5,0,0,.2,1)
  assert.equal(h.n,320)
  h.pisar(0,5000,0,0,.2,1)
  const version=h.version
  h.pisar(0,5000.1,0,0,.2,1)
  assert.equal(h.version,version)
})

test('Un coche golpeado que se retira del tráfico deja de deslizar',()=>{
  const s=escena({speed:14}),a=s.coche(0,-9)
  s.tick(.6)
  assert.ok(a.golpe)
  s.traffic.cars.length=0
  const {x,z}=a
  s.tick(.2,0,{brake:true})
  assert.deepEqual([a.x,a.z,a.golpe,s.traffic.golpes.length],[x,z,null,0])
})
