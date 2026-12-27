import test from 'node:test'
import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { City } from '../src/city.js'
import { gate } from '../src/goleta-plan.js'
import { Grid,offset } from '../src/math.js'
import { M,STRIDE } from '../src/mesh.js'
import { portada } from '../src/portada.js'

const p=(u,v)=>offset(gate,u,v,gate[2])

// Solar sin edificios vecinos. Se ejercitan las colisiones, techos y cotas
// del juego sin levantar dos veces la ciudad completa.
function montar(survey){
  const city=Object.assign(Object.create(City.prototype),{
    map:{source:survey?'osm':'local'},survey,entrances:new Map(),
    net:{nearest:()=>null,surface:()=>null},site:()=>true,
    land:{platform:()=>0,base:()=>0,
      water:()=>false,channel:{edge:()=>30}},
    blocks:new Grid(),obstacles:new Grid(),features:new Grid(),streetProps:[],
    ceilings:new Grid(),steps:new Grid(),fixtures:new Grid()
  })
  const capas=new Map(),aplazados=survey?[]:null
  const world={city,aplazados,attachLandmark(x,z,m,radio,alcance,luz){
    assert.deepEqual([x,z],gate.slice(0,2))
    const plan=m.finish(luz)
    assert.ok(plan.bytes<(plan.n*STRIDE+plan.count*4)*.84,'La malla se puede cargar al entrar en su radio')
    capas.set(alcance,plan.build())
  }}
  for(const _ of portada(world)){}
  if(aplazados){
    // World ajusta la pendiente de la calle después de colocar los hitos.
    city.land.base=(x,z)=>(x-gate[0])*.009+(z-gate[1])*.004
    for(const dibujar of aplazados)dibujar()
  }
  return {city,capas}
}

const local=montar(false),real=montar(true)

test('La Goleta · se conservan la visita 63 y los tres pasos bajo la portada de la Feria',()=>{
  const entrada=real.city.entrances.get(63)
  for(const key of ['id','access','carAccess','face','pitch','p'])assert.deepEqual(entrada[key],places[63][key])
  for(const {city} of [local,real]){
    for(const u of [-8.865,-8.13,-7.42,-2.14,0,2.14,7.42,8.13,8.865]){
      for(let v=-7;v<=7;v+=.25)assert.equal(city.collision(...p(u,v),.36),null)
      const techo=city.belowCeiling(...p(u,0),10,0)
      assert.ok(techo>3.5 && techo<3.8)
    }
    for(const u of [-11.57,-4.73,4.73,11.57])assert.equal(city.collision(...p(u,0)),'wall')
  }
})

test('La Goleta · la explanada sigue el terreno y termina antes de pisar la vía ciclista',()=>{
  const {city,capas}=real
  let dibujado=false
  for(const m of capas.values())for(let i=0;i<m.n;i++){
    const j=i*STRIDE,k=j/4,f=m.floats
    if(m.bytes[j+15]!==M.paving)continue
    dibujado=true
    assert.ok(Math.abs(f[k+1]-city.land.base(f[k],f[k+2])+.055)<.001)
  }
  assert.ok(dibujado)
  for(const [u,v] of [[-8.13,-6.9],[8.13,-6.9],[0,0],[0,21.8],[7.32,17],[12,14.4]]){
    const q=p(u,v)
    assert.ok(Math.abs(city.stepAt(...q)-city.land.base(...q)+.055)<.001)
    assert.equal(local.city.stepAt(...q),null)
  }
  for(const q of [[2871.04,237.27],[2875.86,243.88],[2878.22,248.48]])assert.equal(city.stepAt(...q),null)
})

test('La Goleta · dos fachadas de 3 × 9 huecos y cuatro remates bajo el torreón y la bandera',()=>{
  let ancho=0,fondo=0,cupula=0,bandera=0,total=0
  const ejes=[-11.57,-8.13,-4.737,-2.146,0,2.146,4.737,8.13,11.57]
  const ventanas=new Set(),conchas=new Set()
  assert.equal(real.capas.size,3)
  for(const [alcance,m] of real.capas){
    assert.ok(m.indices.subarray(0,m.count).every(k=>k<m.n))
    assert.ok(m.count>0 && m.count%3===0)
    total+=m.count/3
    if(alcance>300)assert.ok(m.count/3<6000)
    for(let i=0;i<m.n;i++){
      const j=i*STRIDE,k=j/4,f=m.floats,mat=m.bytes[j+15]
      const x=f[k+2]-gate[1],y=f[k+1],z=gate[0]-f[k]
      assert.ok([x,y,z,f[k+5],f[k+6]].every(Number.isFinite))
      if(mat===M.paving)continue
      ancho=Math.max(ancho,Math.abs(x)*2)
      fondo=Math.max(fondo,Math.abs(z)*2)
      if(mat===M.pennant)bandera=Math.max(bandera,y)
      else if(Math.hypot(x,z)>.05)cupula=Math.max(cupula,y)
      if(mat===M.lamp && y>4.7 && y<15.6){
        const columna=ejes.findIndex(u=>Math.abs(u-x)<.59)
        assert.ok(columna>=0)
        ventanas.add([Math.sign(z),Math.round((y-6.2)/3.74),columna].join('/'))
      }
      if(mat===M.bulbs && y>18 && Math.abs(x)>3.5){
        const columna=ejes.findIndex(u=>Math.abs(u-x)<.59)
        assert.ok([0,2,6,8].includes(columna))
        conchas.add([Math.sign(z),columna].join('/'))
      }
    }
  }
  assert.ok(total<18000)
  assert.ok(Math.abs(ancho-27)<.001 && Math.abs(fondo-3.6)<.001)
  assert.ok(Math.abs(cupula-22.5)<.001 && bandera>cupula)
  assert.equal(ventanas.size,54)
  assert.equal(conchas.size,8)
})
