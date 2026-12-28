// Preparación de la escena, sin simulación, DOM ni dibujo. Se reutilizan
// recorridos de autobús para pasar por las mismas curvas en cada versión.
import { readFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { parseArgs } from 'node:util'
import { readData } from '../src/data.js'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { presets } from '../src/render.js'
import { groupBounds } from '../src/frustum.js'
import { busPath,nextDeparture } from '../src/bus-trip.js'
import { percentile,times } from './tiempos.js'

const {values}=parseArgs({options:{
  calidad:{type:'string',default:'0'},'sin-reflejos':{type:'boolean'},
  'dos-vueltas':{type:'boolean'},json:{type:'boolean'}
}})
if(!/^[0-3]$/.test(values.calidad))throw Error('Indica una calidad de 0 a 3')
const quality=Number(values.calidad),mirrors=!values['sin-reflejos']

// Intercalar pausas también al arrancar en equipos con pocos recursos.
async function prepare(stages){
  let last=performance.now()
  for(const _ of stages){
    if(performance.now()-last<50)continue
    await pause(20)
    last=performance.now()
  }
}

if(!values.json)console.log('Preparando la ciudad con el mapa incluido…')
const map=await readData(await readFile(new URL('../assets/almeria.json.gz',import.meta.url)))
const city=new City(),world=new World()
await prepare(city.prepare(map))
const lines=city.transit.flatMap(s=>s.departures||[])
let meshBytes=0
await prepare(world.prepare(city,{
  gl:true,supportProbe:true,quality,profile:presets[quality],width:1357,height:627,
  // Mismo empaquetado y descarte por grupos que en WebGL, sin enviar
  // datos a la gráfica ni retener los vértices en JavaScript.
  upload(m,dynamic=false){
    const {vertices,indices}=m.data()
    const packed=!dynamic && m.n<=65535?new Uint16Array(indices):indices
    const bytes=vertices.byteLength+packed.byteLength
    meshBytes+=bytes
    return {count:m.count,bytes,groups:dynamic?null:groupBounds(m)}
  },
  free(mesh){meshBytes-=mesh?.bytes||0}
}))

function route(line,ref){
  let dep=lines.find(d=>d.line===line && d.start.ref===ref)
  const points=[]
  for(let i=0;i<3;i++){
    const path=dep && busPath(city,dep)
    if(!path || !Number.isFinite(path.total) || path.total<=0)throw Error('Tramo incompleto en L'+line+' desde '+ref)
    // Medio metro por muestra equivale a 54 km/h a 30 fps.
    for(let s=0;s<path.total;s+=.5)points.push(path.frame(s))
    dep=nextDeparture(dep)
  }
  return points
}

function view({x,z,yaw},i){
  const y=city.land.base(x,z),dx=Math.sin(yaw),dz=-Math.cos(yaw)
  return {eye:[x-dx*5,y+2.55,z-dz*5],target:[x+dx*4,y+1,z+dz*4],fov:1,hour:17,time:i/30}
}

async function run(points){
  const first=view(points[0],0),rows=[]
  // Excluir el salto inicial y los fotogramas de llegada con tiempo extra.
  world.visible(first,Infinity)
  if(mirrors)world.reflected(points[0].x,points[0].z)
  for(let i=0;i<14;i++)world.visible(first,3)
  let last=performance.now()
  for(const [i,p] of points.entries()){
    const camera=view(p,i)
    const cpu=process.threadCpuUsage()
    const start=performance.now()
    world.visible(camera,3)
    const split=performance.now()
    if(mirrors)world.reflected(p.x,p.z)
    const end=performance.now()
    const {user,system}=process.threadCpuUsage(cpu)
    rows.push({total:end-start,city:split-start,mirror:end-split,cpu:(user+system)/1000,
      pending:world.pending,meshBytes})
    // Descansar entre tandas, fuera del cronómetro.
    if(end-last>50){await pause(20);last=performance.now()}
  }
  const p=points.at(-1),end=view(p,points.length)
  for(let i=0;world.pending;i++){
    if(i===2000)throw Error('Queda trabajo pendiente con la cámara parada')
    world.visible(end,3)
    if(mirrors)world.reflected(p.x,p.z)
  }
  return rows
}

function summary(tramo,rows){
  const sorted=key=>rows.map(r=>r[key]).sort((a,b)=>a-b)
  return {tramo,...times(rows.map(r=>r.total)),ciudad99:percentile(sorted('city'),.99),
    reflejos99:percentile(sorted('mirror'),.99),cpu99:percentile(sorted('cpu'),.99),
    pendientes99:percentile(sorted('pending'),.99),
    mallasMiB:+(Math.max(...rows.map(r=>r.meshBytes))/1048576).toFixed(1)}
}

const table=[],all=[]
const routes=[['Alcazaba',1,408],['Centro',1,273],['Zapillo',11,134],['Montserrat',19,460]]
const laps=values['dos-vueltas']?2:1
for(let lap=1;lap<=laps;lap++){
  for(const [name,line,ref] of routes){
    if(!values.json)console.log('Vuelta',lap,'·',name)
    const rows=await run(route(line,ref))
    table.push(summary(laps===1?name:name+' '+lap,rows))
    all.push(...rows)
  }
}
table.push(summary('Total',all))
const profile=presets[quality].name
if(values.json)console.log(JSON.stringify({profile,mirrors,table}))
else{
  console.log(profile,mirrors?'con reflejos':'sin reflejos','· Preparación en ms, sin dibujo')
  console.table(table)
}
