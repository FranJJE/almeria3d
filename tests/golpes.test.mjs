import test from 'node:test'
import assert from 'node:assert/strict'
import { avanzarGolpes,caidaPose,impulso,inercia,puntoContacto } from '../src/golpes.js'
import { chassis,contact,standing } from '../src/contactos.js'
import { bodySpec,coupe,trafficSpec } from '../src/body-spec.js'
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
  assert.ok(Math.abs(a.lean)>1.2)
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
