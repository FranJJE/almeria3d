import test from 'node:test'
import assert from 'node:assert/strict'
import { atraccion } from '../src/pista-feria.js'
import { autos } from '../src/autos-choque.js'
import { barca } from '../src/barca-feria.js'
import { carcel } from '../src/carcel-feria.js'
import { gigant } from '../src/gigant-feria.js'
import { latigo } from '../src/latigo.js'
import { jet, raton } from '../src/montana-feria.js'
import { circuito } from '../src/via-feria.js'
import { M, STRIDE } from '../src/mesh.js'
import { distance, point } from '../src/math.js'

const origen=[3024,615.54],cota=22.3
function preparar(modelo,a=Math.PI/2){
  const bases=[],grupos=[],partes=[]
  const world={
    city:{land:{platform:()=>cota},fixture(){}},
    attachLandmark(x,z,m,r,d,l){bases.push(m.finish(l).build())},
    movingPart(m,x,z,d,...copias){
      grupos.push(m)
      partes.push(...copias.map(mov=>({m,mov})))
    }
  }
  const montaje=atraccion(world,()=>true,modelo,...origen,a)
  assert.ok([...montaje].length>=3)
  return {bases,grupos,partes}
}

test('Atracciones de la Feria · luz, mallas compartidas y posturas repetibles entre cámaras',()=>{
  for(const [modelo,n] of [[carcel,2],[gigant,3],[latigo,12],[barca,1],[autos,12],[raton(),4],[jet(),3]]){
    const {bases,grupos,partes}=preparar(modelo)
    assert.equal(bases.length,2)
    assert.equal(partes.length,n)
    const tipos=new Set()
    for(const m of [...bases,...grupos]){
      assert.ok(m.count>0 && m.count%3===0 && m.indices.subarray(0,m.count).every(k=>k<m.n))
      for(let i=0;i<m.n;i++){
        tipos.add(m.bytes[i*STRIDE+15])
        for(const k of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[i*STRIDE/4+k]))
      }
    }
    for(const t of [M.bulbs,M.backlit,M.lamp,M.metal])assert.ok(tipos.has(t))
    const dibujar=t=>partes.map(p=>p.mov(t))
    const antes=dibujar(13.716)
    dibujar(21.458)
    assert.deepEqual(dibujar(13.716),antes)
    assert.notDeepEqual(dibujar(13.781),antes)
    assert.equal(grupos.length,modelo===latigo || modelo===autos?6:modelo===gigant?2:n)
  }
})

test('Atracciones de la Feria · La Cárcel queda horizontal y los dos extremos del Gigant giran opuestos',()=>{
  const [brazo,cabina]=preparar(carcel).partes
  const [booster,a,b]=preparar(gigant).partes
  const cerca=(actual,ideal)=>actual.every((v,k)=>Math.abs(v-ideal[k])<.001)
  for(let i=0;i<=720;i++){
    const t=i/36,jaula=cabina.mov(t),p=a.mov(t),q=b.mov(t)
    assert.ok(cerca(point(jaula,[0,0,-1.152]),point(brazo.mov(t),[0,-9.52,.952])))
    assert.equal(jaula[5],1)
    assert.ok(jaula[13]-cota>1.82)
    for(const [modelo,s] of [[p,-1],[q,1]]){
      assert.ok(cerca(point(modelo,[0,0,-1.54]),point(booster.mov(t),[0,s*23.14,1.511])))
      assert.ok(modelo[13]-cota>2.66 && modelo[13]-cota<gigant.alto-1)
      // Cuando el brazo rebasa la vertical de la tarima hay espacio
      // sobre la cubierta del Látigo y los vehículos del otro lado.
      if(Math.abs(modelo[14]-origen[1])>20.3)assert.ok(modelo[13]-cota>latigo.alto+2.4)
    }
  }
})

test('Atracciones de la Feria · doce coches del Látigo articulados sobre la misma guía',()=>{
  const {partes}=preparar(latigo,0),pos=t=>partes.map(p=>p.mov(t))
  const primer=pos(0)
  let anterior=primer
  for(let i=1;i<=684;i++){
    const actual=pos(11.38*i/684)
    for(const [j,m] of actual.entries()){
      const n=actual[(j+1)%actual.length]
      assert.ok(distance([m[12],m[14]],[n[12],n[14]])>2.32)
      assert.ok(Math.abs(m[12]-origen[0])<latigo.ancho/2-1.11)
      assert.ok(Math.abs(m[14]-origen[1])<latigo.fondo/2-1.11)
      const [x,,z]=point(m,[0,0,1.016])
      assert.ok(Math.abs(Math.hypot(Math.max(0,Math.abs(x-origen[0])-6.528),z-origen[1])-4.889)<.001)
      assert.ok(distance([m[12],m[14]],[anterior[j][12],anterior[j][14]])<.19)
    }
    anterior=actual
  }
  assert.deepEqual(anterior,primer)
})

test('Atracciones de la Feria · el casco de la barca libra la tarima y los coches mantienen el contacto',()=>{
  const {partes:[barco]}=preparar(barca,0),{partes}=preparar(autos,0)
  for(let i=0;i<1200;i++){
    const t=i/40,m=barco.mov(t)
    for(let j=0;j<barco.m.n;j++){
      const b=j*STRIDE/4,f=barco.m.floats
      const x=m[0]*f[b]+m[4]*f[b+1]+m[8]*f[b+2],y=m[1]*f[b]+m[5]*f[b+1]+m[9]*f[b+2]+m[13]-cota
      assert.ok(Math.abs(x)<barca.ancho/2)
      assert.ok(y>.58 && y<barca.alto)
    }
    const p=partes.map(c=>c.mov(t))
    for(const [j,modelo] of p.entries()){
      const [x,y,z]=point(modelo,[-1.031,4.291-.778,0])
      assert.ok(Math.abs(y-cota-4.291)<.001)
      assert.ok(Math.abs(x-origen[0])<autos.ancho/2-.62 && Math.abs(z-origen[1])<autos.fondo/2-.62)
      for(const q of p.slice(j+1))assert.ok(Math.hypot(modelo[12]-q[12],modelo[14]-q[14])>2.34)
    }
  }
})

test('Atracciones de la Feria · del arrastre al freno sin saltos ni alcances en las horquillas',()=>{
  for(const modelo of [jet(),raton()]){
    const {partes}=preparar(modelo,0)
    const {tiempo,muestras,carro}=circuito(modelo.ancho,modelo.alto-1.79)
    for(const q of muestras){
      const p=carro(q.tiempo)
      assert.ok(Math.hypot(q.x-p[0],q.y-p[1],q.z-p[2])<.001)
    }
    const a=partes[0].mov(0)
    let anterior=a
    for(let i=1;i<=3600;i++){
      const t=tiempo*i/3600
      const lista=partes.map(p=>p.mov(t))
      const m=lista[0]
      assert.ok(m[13]-cota>1.33 && m[13]-cota<modelo.alto-1.7)
      assert.ok(Math.abs(m[12]-origen[0])<modelo.ancho/2-1.17)
      assert.ok(Math.abs(m[14]-origen[1])<modelo.fondo/2-1.17)
      assert.ok(Math.hypot(m[12]-anterior[12],m[13]-anterior[13],m[14]-anterior[14])<.2)
      for(const q of lista.slice(1))assert.ok(Math.hypot(q[12]-m[12],q[13]-m[13],q[14]-m[14])>2.74)
      anterior=m
    }
    assert.ok(a.every((v,k)=>Math.abs(v-anterior[k])<.001))
  }
})
