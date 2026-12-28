import assert from 'node:assert/strict'
import { catalogue, roadBody } from '../src/body-spec.js'
import { carCollision } from '../src/driving.js'
import { linkedWalk } from '../src/enlaces-pie.js'
import { along, distance, offset } from '../src/math.js'
import { drivingLane } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='El Puche'
export function checkGalerias(check,city,plan){
  const titulo=plan+' · Paseo de las galerías · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const vistas=['Itaca','MuralPuche','Malaguenas','GaleriaPuche','PorticoPuche','PatioTangos','MadreDeDios']
  if(real)vistas.push('Romances','Tangos')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoGalerias',metros:real?441:350,
    fin:'MadreDeDios',vistas,cruces:real?['Calle Mar de Alborán','Calle Malagueñas','Calle Romances',
      'Calle Tangos','Avenida Mare Nostrum']:['Carretera de Níjar','Calle Mariana Pineda']})

  check(titulo+'El rellano conserva la altura al cargar y el GPS baja por los dos tramos',()=>{
    const s=new Simulation(city),alto=zona.get('GaleriaPuche')
    const pt=alto.streetWalk.points
    for(let i=1;i<pt.length;i++)paso(city,pt[i-1],pt[i])
    assert.ok(s.visit(districtEntry(barrio,'GaleriaPuche'),false))
    const y=walkLevel(city,...alto.access)
    assert.ok(y-walkLevel(city,...pt[1])>5.85)
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(Math.abs(t.walker.y-y)<.11 && distance(at(t.player),alto.access)<.21)
    t.target(districtEntry(barrio,'PatioTangos'))
    assert.ok(t.route?.guidedWalk)
    const points=t.route.points
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
    follow(t,points.slice(1))
    assert.ok(!t.goal && t.nearbyBench?.seat && t.nearbyBench.seat===zona.get('PatioTangos').seat)
    const q=linkedWalk(city,zona.get('PistaPuche').access,zona.get('MadreDeDios').access,true)
    assert.ok(q)
    for(let i=1;i<q.points.length;i++)paso(city,q.points[i-1],q.points[i])
  })

  if(real)check(titulo+'Paso de vehículos por los siete pórticos con gálibo para la cámara',()=>{
    for(const nombre of ['Malagueñas','Romances','Tangos','Tonás','Soleares','Seguirillas','Verdiales']){
      const e=city.net.edges.find(e=>e.road.name==='Calle '+nombre && e.len>95)
      assert.ok(e,nombre)
      const carril=drivingLane(e.road)
      const centro=along(e.a,e.b,15/e.len),y=walkLevel(city,...centro)
      const alto=city.belowCeiling(...centro,y+9,y)-y
      assert.ok(alto>4 && alto<6,nombre+' '+alto)
      for(const yaw of [e.yaw,e.yaw+Math.PI])for(let garage=0;garage<catalogue.length;garage++){
        const body=roadBody({garage})
        for(let d=6;d<23;d+=.463){
          const p=offset(along(e.a,e.b,d/e.len),carril,0,yaw)
          assert.ok(!carCollision(city,...p,yaw,null,body),nombre+' · '+catalogue[garage].name+' en '+p)
        }
      }
    }
  })
}
