import test from 'node:test'
import assert from 'node:assert/strict'
import { coastZ, shore } from '../src/almeria.js'
import { mix } from '../src/math.js'
import { Terrain } from '../src/terrain.js'
import { Network } from '../src/network.js'
import { base64Bytes, bytesFromBase64 } from '../src/pack.js'

test('La copia portátil recupera cada byte, también al cruzar el límite de un bloque',()=>{
  const data=Uint8Array.from({length:49153},(_,i)=>i&255)
  for(const size of [0,1,2,3,24575,24576,24577,data.length]){
    const bytes=data.subarray(0,size)
    assert.deepEqual(bytesFromBase64(base64Bytes(bytes)),bytes)
  }
  assert.throws(()=>bytesFromBase64('a%'))
})

test('El perfil de costa interpola entre vértices y prolonga los tramos de los extremos',()=>{
  for(let i=1;i<shore.length;i++){
    const [x,z]=shore[i-1],[u,v]=shore[i]
    assert.ok(x<u)
    for(const t of [0,.25,.5,.75,1]){
      assert.equal(coastZ(mix(x,u,t)),mix(z,v,t))
    }
  }
  for(const i of [1,shore.length-1]){
    const [x,z]=shore[i-1],[u,v]=shore[i],t=i===1?-1:2
    assert.equal(coastZ(mix(x,u,t)),mix(z,v,t))
  }
})

test('Al norte de z=550 la altura aproximada siempre supera el recorte del modelo de terreno',()=>{
  const land=new Terrain()
  for(const z of [-6400,-3100,-930,-88,0,390,500,550]){
    for(let x=-5400;x<9500;x+=23)assert.ok(land.approximate(x,z)>=1.53)
  }
  assert.ok(land.approximate(0,600)<1.53)
})

const road=(name,points,attrs={})=>({name,points,hw:'residential',lanes:2,width:6,...attrs})

test('La última calle puede cortar la primera tras ceder el hilo al calcular los cruces',()=>{
  const roads=[road('Primera',[[-20,0],[20,0]],{major:true})]
  for(let i=1;i<400;i++)roads.push(road('',[[80,i*5],[90,i*5]]))
  roads.push(road('Última',[[0,-20],[0,20]]))
  const net=new Network(),steps=net.prepare({source:'local',roads})
  assert.ok(!steps.next().done)
  assert.equal(net.edges.length,0)
  for(const _ of steps){}
  const middle=net.nodes.find(n=>n.p[0]===0 && n.p[1]===0)
  assert.equal(middle.edges.length,4)
  assert.equal(middle.axis,net.edges[0])
  assert.ok(middle.junction && middle.signal)
})

test('Las vías peatonales no gobiernan el cruce y una rotonda impide el semáforo automático',()=>{
  const p=[0,0]
  const roads=[
    road('Andén',[p,[20,0]],{foot:true,width:12,major:true}),
    road('Calle',[p,[0,-20]],{width:7}),
    road('Avenida',[p,[-20,0]],{major:true,width:9})
  ]
  const first=()=>new Network({source:'osm',roads}).nodes[0]
  const n=first()
  assert.equal(n.axis.road,roads[2])
  assert.ok(n.junction && n.signal)
  roads[2].roundabout=true
  assert.ok(!first().signal)
  roads.pop()
  const end=first()
  assert.equal(end.axis.road,roads[1])
  assert.ok(!end.junction && !end.roundabout && !end.signal)
})
