import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { catalogue } from '../src/body-spec.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { castillo } from '../src/molinos-plan.js'
import { restorable, snapshot } from '../src/partida.js'
import { polvorin } from '../src/polvorin.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { funcionTiteres, pasos, peldaño, señalTiteres } from '../src/titeres.js'
import { dibujarTiteres } from '../src/titeres-modelo.js'
import { advance, follow } from './a-pie.mjs'

const rincon=k=>districtEntry('El Diezmo',k)

export function checkPatioDiezmo(check,city,world,plan){
  const titulo=plan+' · Patio del Diezmo · '
  check(titulo+'El hueco entre las jambas deja paso a pie y a los doce modelos de garaje',()=>{
    const [x,z,a]=city.survey?polvorin:castillo
    const centro=offset([x,z],city.survey?20.952:0,city.survey?24.541:19.637,a)
    const p=(u,v)=>offset(centro,u,v,a)
    for(const s of [-1,1]){
      assert.ok(city.collision(...p(s*2.033,0),.12))
      assert.ok(!city.collision(...p(s*1.469,0),.346))
    }
    const y=walkLevel(city,...centro)
    const techo=city.belowCeiling(...centro,y+7,y)
    assert.ok(techo-y>3.1 && techo-y<4.2)
    if(city.survey){
      const via=city.net.surface(...centro,.18,true).e.road
      assert.equal(via.name,'Patio del Diezmo')
      assert.ok(via.width<3.72)
    }
    for(const {name,b} of catalogue)for(const giro of [a,a+Math.PI]){
      for(let j=-27;j<=27;j++)assert.ok(!carCollision(city,...p(0,j/5),giro,null,b),name+' · '+j)
    }
  })

  check(titulo+'Del arco a los títeres con parada, guardado en el patio y vuelta a la calle',()=>{
    const s=new Simulation(city),a=activityEntry(s,'PaseoDiezmo')
    assert.ok(a && beginActivity(s,a))
    assert.equal(a.start.corner,'ArcoDiezmo')
    assert.equal(s.goal?.corner,'Titeres')
    assert.ok(s.route?.guidedWalk)
    const {points,total}=s.route
    assert.equal(Math.round(total),city.survey?54:34)
    const coche=at(s.car)
    follow(s,points.slice(1,4))
    const otra=new Simulation(city)
    otra.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(otra.route?.guidedWalk)
    follow(otra,otra.route.points.slice(1))
    assert.ok(!otra.goal && otra.nearbyPuppets)
    assert.ok(distance(coche,at(otra.car))<.063)
    otra.target(a.start)
    assert.ok(otra.route?.guidedWalk && Math.abs(otra.route.total-total)<.31)
    follow(otra,otra.route.points.slice(1))
    assert.ok(!otra.goal && distance(at(otra.player),points[0])<.17)
  })

  check(titulo+'El GPS conserva la puerta al bajar del coche y no atraviesa el escenario',()=>{
    const s=new Simulation(city)
    const portales=city.survey?['1','2A','9','10','11','12','13','14','15','16','17','18','19','20','21']:['1','2A','20']
    const claves=['ArcoDiezmo','FarolDiezmo','CasaRosa','PatioDiezmo','Titeres']
    for(const k of [...claves,...portales]){
      const v=claves.includes(k)?rincon(k):addressEntry(city,'Patio del Diezmo '+k,[1670,-525])
      if(portales.includes(k))assert.equal(v?.premise?.number,k)
      assert.ok(v && s.visit(v,false),k)
      const destino=at(s.walker)
      assert.ok(!city.collision(...destino,.351),k)
      assert.ok(s.visit(v,true) && s.drive,k)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw),k)
      advance(s,.4)
      assert.ok(s.walkPreview?.total>2 && s.walkPreview.total<63,k)
      s.interact()
      advance(s,1.9)
      assert.ok(s.route && !s.drive,k)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),destino)<.18,k)
    }
  })

  check(titulo+'Cada toque sube un solo peldaño y el sombrero vuelve después del tercero',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(rincon('Titeres'),false) && s.nearbyPuppets)
    assert.equal(señalTiteres(s),'Ver los títeres')
    assert.equal(stopChoices(s).length,0)
    assert.ok(s.interact())
    const obra=s.camera.titeres
    const escena=()=>funcionTiteres(s.time,obra)
    advance(s,2.1)
    assert.equal(escena().sombrero.s,1)
    for(let i=1;i<=3;i++){
      assert.match(señalTiteres(s),new RegExp(i+'/3'))
      assert.ok(s.interact())
      advance(s,.323)
      assert.ok(escena().cabra.y>peldaño*i)
      advance(s,.626)
      const c=escena().cabra
      assert.ok(Math.abs(c.x-pasos[i])<.001 && Math.abs(c.y-i*peldaño)<.001)
      if(i<3){
        advance(s,1.832)
        assert.equal(escena().sombrero.s,1)
        assert.ok(!obra.aplauso)
      }
    }
    advance(s,.846)
    assert.equal(escena().sombrero.s,0)
    assert.ok(obra.aplauso)
    assert.equal(señalTiteres(s),'Volver a la plaza')
    advance(s,3.02)
    assert.ok(!s.camera.titeres && s.nearbyPuppets)
  })

  check(titulo+'Los toques seguidos mantienen el ritmo con 20, 30, 60 y 120 fotogramas por segundo',()=>{
    const dibujar=s=>{
      const list=[]
      dibujarTiteres(world,list,s.viewpoint(0))
      return list.map(m=>Array.from(m.model))
    }
    let referencia
    for(const hz of [20,30,60,120]){
      const avisos=[],s=new Simulation(city,{event:e=>avisos.push(e)})
      assert.ok(beginActivity(s,activityEntry(s,'Titeres')) && s.camera.titeres)
      const pos=at(s.player)
      for(let i=0;i<3;i++)s.interact()
      const cuadros=[]
      for(let i=1;i<=hz*9;i++){
        s.update(1/hz)
        if(i%(hz/10)!==0 || i>hz*7.9)continue
        const a=dibujar(s)
        assert.ok(a.length>=18 && a.every(m=>m.every(Number.isFinite)))
        assert.deepEqual(dibujar(s),a)
        cuadros.push(a)
      }
      if(referencia){
        let max=0
        for(const [i,l] of cuadros.entries())for(const [j,m] of l.entries())
          for(const [k,v] of m.entries())max=Math.max(max,Math.abs(v-referencia[i][j][k]))
        assert.ok(max<.0002,String(max))
      }else referencia=cuadros
      assert.equal(avisos.filter(e=>e==='bell').length,3)
      assert.equal(avisos.filter(e=>e==='pop').length,1)
      assert.ok(!s.camera.titeres && distance(pos,at(s.player))<.013)
    }
  })

  check(titulo+'Se puede interrumpir, volver a empezar y guardar sin arrastrar la función',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'Titeres'),true) && s.drive)
    assert.ok(!s.camera.titeres)
    assert.ok(s.visit(rincon('Titeres'),false))
    for(const salir of [()=>s.look(.094,0),()=>s.changeCamera(),()=>advance(s,.134,{forward:1})]){
      assert.ok(s.interact() && s.camera.titeres)
      salir()
      assert.ok(!s.camera.titeres)
    }
    assert.ok(s.interact())
    const otra=new Simulation(city)
    otra.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(otra.nearbyPuppets && !otra.camera.titeres)
    const estado=otra.viewpoint(0)
    otra.visit(rincon('ArcoDiezmo'),false)
    const lejana={...estado,eye:[0,0,0]},list=[]
    dibujarTiteres(world,list,lejana)
    assert.equal(list.length,0)
    assert.ok(s.visit(rincon('ArcoDiezmo'),false))
    assert.ok(!s.nearbyPuppets && !s.camera.titeres)
  })
}
