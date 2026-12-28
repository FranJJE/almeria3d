import assert from 'node:assert/strict'
import { linkedWalk } from '../src/enlaces-pie.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { paso } from './aceras-centro.mjs'
import { follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Nueva Andalucía'
export function checkCubillas(check,city,plan){
  const titulo=plan+' · Cubillas y Santiago · ',real=city.survey
  const vistas=['Cubillas','PortalCubillas','BancoCubillas','Roypa','ChurrosRoypa']
  if(real)vistas.push('Aleixandre','JardinCubillas','Zeus')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoCubillas',metros:real?259:174,
    fin:'ChurrosRoypa',vistas,cruces:real?['Calle Catedrático Ignacio Cubillas','Calle Santiago']:['']})

  check(titulo+'El Conservatorio, las dos churrerías y los portales comparten una ruta a pie',()=>{
    const s=new Simulation(city),lugar=k=>districtEntry(barrio,k)
    const acceso=k=>s.resolve(lugar(k)).access
    for(const [a,b] of [['Conservatorio','Churros'],['Churros','Cubillas'],['ChurrosRoypa','Conservatorio'],['Roypa','Quiosco']]){
      const ruta=linkedWalk(city,acceso(a),acceso(b),true)
      assert.ok(ruta,a+' a '+b)
      for(let i=1;i<ruta.points.length;i++)paso(city,ruta.points[i-1],ruta.points[i])
    }
    assert.ok(s.visit(lugar('Conservatorio'),false))
    s.target(lugar('ChurrosRoypa'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && s.nearbyBench?.seat.cafe?.churro)
    assert.ok(distance(at(s.player),acceso('ChurrosRoypa'))<.164)
    assert.equal(city.buildings.filter(b=>b.cubillas).length,3)
    assert.equal(city.buildings.filter(b=>b.santiago).length,real?10:5)
  })

  check(titulo+'El GPS conserva el paso y rodea la esquina al retomar el paseo cerca de la terraza',()=>{
    const {points,onCrossing}=city.vistasBarrio.get(barrio).get('Cubillas').parkWalk
    const i=points.length-4
    const inicio=along(points[i],points[i+1],real?.3:.6)
    const ruta=linkedWalk(city,inicio,points.at(-1),true)
    assert.ok(ruta && ruta.points.length>2)
    for(let i=1;i<ruta.points.length;i++){
      const a=ruta.points[i-1],b=ruta.points[i],n=Math.ceil(distance(a,b)/.08)
      for(let j=0;j<=n;j++){
        const p=along(a,b,j/n)
        assert.ok(!city.collision(...p,.385))
        assert.ok(onCrossing(...p) || !city.net.surface(...p,.38,true))
      }
    }
  })

  if(real)check(titulo+'Las jardineras respetan las dos sendas peatonales al pie de las torres',()=>{
    paso(city,[1133.81,-3.23],[1136.35,-3.56])
    paso(city,[1136.35,-3.56],[1189.09,-11.1])
    paso(city,[1239.59,-44.5],[1185.41,-37.23])
  })

  if(real)check(titulo+'Los comercios de la esquina conservan sus destinos al buscar o cargar',()=>{
    const zona=city.vistasBarrio.get(barrio)
    for(const [key,name,id,p] of [['Roypa','Roypa',403,[1315.06,35.08]],['Zeus','Pollos Zeus',404,[1310.22,25.18]]]){
      const v=zona.get(key),t=city.frontage[id]
      assert.equal(t.title,name)
      assert.ok(distance(t.wall,p)<.01)
      const destino=savedPremise(city,{name,p})
      assert.ok(destino && destino.premise===t,name)
      assert.ok(distance(v.access,t.arrival.access)<.01)
      const f=addressEntry(city,t.street+' '+t.number,v.access)
      assert.equal(f?.premise?.id,id,name)
      assert.ok(distance(f.access,v.access)<.01)
    }
  })
}
