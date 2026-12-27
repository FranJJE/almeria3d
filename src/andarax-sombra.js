import { accesoLocal, camino, orillaLocal, parqueLocal, parrasLocal, rotonda, templeteLocal, templeteReal } from './andarax-plan.js'
import { forecourt } from './forecourt.js'
import { plant } from './landscape.js'
import { along, distance, heading, offset, pose, random, TAU } from './math.js'
import { M } from './mesh.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'

const metal=0x849294,caliza=0xebddc3,arena=0xead6ac,borde=0xb99f79

// Medir a lo largo del camino completo. Así los troncos y farolas guardan
// el paso incluso en las curvas muestreadas con vértices muy próximos.
function linea(puntos,n,poner){
  const paso=puntos.reduce((s,p,i)=>i?s+distance(p,puntos[i-1]):0,0)/n
  let d=paso*.5,j=0
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i],l=distance(a,b)
    for(;d<l;d+=paso)poner(along(a,b,d/l),heading(b,a),j++)
    d-=l
  }
}

// Módulo inclinado hacia el sur. La luminaria se orienta hacia el
// sendero independientemente del lado en que se plante el poste.
function farola({m,at,prop,p,city},u,v,a){
  prop(u,v,.155,6.42)
  at(u,v,a,()=>{
    m.post(0,-.214,0,.643,.167,metal,M.metal,7,.124)
    m.post(0,.411,0,5.447,.086,metal,M.metal,7,.056)
    m.tube([0,4.582,0],[.871,4.918,0],.061,.047,metal,M.metal,6)
    m.box(.953,4.927,0,.631,.122,.292,0x596068,M.metal)
    m.box(1.014,4.851,0,.454,.047,.259,0xffedcc,M.lamp)
    m.box(0,5.379,.143,.383,.471,.255,metal,M.metal)
    m.at(pose(0,5.949,0,-a,.586),()=>{
      m.box(0,0,0,1.103,.083,1.632,0x697577,M.metal)
      m.box(0,.05,0,1.028,.018,1.551,0x25445c,M.photovoltaic)
    })
  })
  const punto=offset(p(u,v),1,0,a)
  city.fixture(punto,city.land.base(...punto)+4.78,.876)
}

function* solares(world,puntos,n,libre){
  const luces=[]
  linea(puntos,n,(q,giro)=>{
    for(const delta of [0,2.7,-2.7,6,-6])for(const s of [-1,1]){
      const pos=offset(q,s*4.282,delta,giro)
      if(!libre(pos,1.44))continue
      luces.push([...pos,giro+(s>0?Math.PI:0)])
      return
    }
  })
  for(let i=0;i<luces.length;i+=4){
    const tramo=luces.slice(i,i+4),[x,z]=along(tramo[0],tramo.at(-1),.5)
    const r=Math.max(...tramo.map(q=>distance(q,[x,z])))+10
    forecourt(world,[x,z,0],site=>{
      for(const [u,v,a] of tramo)farola(site,u-x,v-z,a)
    },r,270)
    yield
  }
}

// Plaza de grava apisonada entre el camino del Sauce y el de la Borraja.
function plazoleta(site){
  const circulo=Array.from({length:42},(_,i)=>[15.81*Math.cos(TAU*i/42),15.81*Math.sin(TAU*i/42)])
  paving(site,circulo,0xe8ddc4,M.sand,.039)
  surface(site,circulo,.039)
  ribbon(site,circulo,.233,0xbcaa93,M.paving,.045,true)
}

function senda(world,pts,ancho,nivel,tono=arena){
  const [x,z]=along(pts[0],pts.at(-1),.5)
  const r=Math.max(...pts.map(q=>distance(q,[x,z])))+ancho
  forecourt(world,[x,z,0],site=>{
    const lados=walkway(site,pts.map(([u,v])=>[u-x,v-z]),ancho,tono,M.sand,nivel)
    for(const b of [0,1])ribbon(site,lados.map(p=>p[b]),.172,borde,M.paving,nivel+.013)
  },r,306)
}

function bordeLocal(world){
  forecourt(world,[3058,1640,0],site=>{
    const puntos=orillaLocal.map(([x,z])=>[x-3058,z-1640])
    const bordes=ribbon(site,puntos,4.73,caliza,M.paving,-.19,true,.213)
    surface(site,bordes.map(q=>q[1]),.023,[bordes.map(q=>q[0])])
    ribbon(site,bordes.map(q=>q[0]),.191,0xb6a48b,M.paving,.041,true)
    // La pasarela del mapa local conserva la anchura, los pretiles y la
    // altura de sus tablas. Dos arcos de madera señalan el vano central.
    const {m}=site
    const h=t=>.92+5.88*(1-(t/11.94)**2)
    for(const s of [-1,1]){
      const v=s*2.174
      for(let j=-10;j<10;j++){
        const a=j*1.194,b=a+1.194
        m.at(pose((a+b)*.5,(h(a)+h(b))*.5,v,0,0,Math.atan2(h(b)-h(a),1.194)),()=>{
          m.box(0,0,0,Math.hypot(b-a,h(b)-h(a))+.075,.528,.334,0x5d3925,M.iroko)
        })
        if(j%2 || j===-10)continue
        for(const k of [-1,1])m.box(a+.131*k,h(a)*.5,v,.088,h(a),.177,0x724529,M.iroko)
        if(j%4===0)m.box(a,h(a),0,.193,.198,4.414,0x5d3925,M.iroko)
      }
    }
  },70,460)
}

export function* alamedas(world){
  const {city}=world,local=!city.survey
  const sauce=local?parqueLocal:camino(city,'Camino del Sauce')
  const borraja=camino(city,'Camino de la Borraja')
  const first=city.streetProps.length,rng=random(53256)
  const kiosco=local?templeteLocal:templeteReal
  const red=city.vega.andarax.senderos
  const libre=(p,d)=>!city.land.water(...p) && !city.collision(...p,d) &&
    !city.net.surface(...p,.938) && !red?.surface(...p,1.062) &&
    distance(p,kiosco)>19.56 && (local || distance(p,rotonda)>16.54)
  const arbol=(p,palma=false)=>{
    if(libre(p,2.813))plant(city,...p,palma?'palm':'tree',6.73+3.777*rng())
  }
  const fila=(pts,n,ancho,palmeras=false)=>linea(pts,n,(q,a,i)=>{
    for(const s of [-1,1])arbol(offset(q,s*(ancho+.391*rng()),0,a),palmeras || i%6===0)
  })
  if(local){
    bordeLocal(world)
    yield
    senda(world,accesoLocal.slice(0,4),4.226,.016)
    senda(world,parqueLocal.slice(3),4.614,.031)
    yield* solares(world,parqueLocal,10,libre)
    fila(parqueLocal.slice(0,3),34,4.823)
    fila(parrasLocal,12,5.56)
    fila(accesoLocal.slice(0,4),9,3.719,true)
    linea([...orillaLocal,orillaLocal[0]],43,(p,a)=>arbol(offset(p,7.171,0,a)))
  }else if(sauce && borraja){
    const norte=sauce.slice(3,30)
    for(let i=0;i<norte.length-1;i+=9){
      senda(world,norte.slice(i,i+10),6.792,.005,caliza)
      yield
    }
    const oeste=borraja.slice(6,27)
    senda(world,oeste.slice(0,11),4.832,.011)
    senda(world,oeste.slice(10),4.832,.011)
    forecourt(world,[...rotonda,0],plazoleta,21,305)
    yield
    senda(world,[[3011.04,1557.31],[3019.47,1578.04]],5.876,.031,caliza)
    senda(world,[[3019.87,1607.19],[3020.71,1620.09],[3019.64,1643.31]],4.86,.008,caliza)
    senda(world,[[2959.67,1495.15],[2976,1493.47],[2989.66,1490.07]],4.273,.014)
    yield* solares(world,sauce.slice(3,-1),30,libre)
    fila(norte,58,4.965,true)
    fila(oeste,40,4.096)
    yield
    fila(sauce.slice(29,-1),112,4.727)
    yield
    fila([[3020.82,1611.22],[3019.89,1640.97]],6,4.521,true)
    fila([[3006.83,1559.16],[3016.22,1578.3]],4,4.153)
    fila([[2962.65,1495.67],[2986.29,1490.34]],5,5)
    fila([[2996.61,1728.31],[2993.38,1849.62]],18,1.484)
    for(let i=0;i<17;i++){
      const t=TAU*i/17
      arbol(offset(rotonda,18.632,0,t),i%4===0)
    }
  }
  for(let i=0;i<24;i++)arbol(offset(kiosco,21.73+3.51*rng(),0,TAU*i/24),i%5===1)
  settleGarden(city,first)
  yield
}
