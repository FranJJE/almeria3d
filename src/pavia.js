import { forecourt } from './forecourt.js'
import { connectStreet, walkingPath } from './paseos.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { plaza, solado } from './plazas.js'
import { entrance } from './plots.js'
import { vistaBarrio } from './vistas-barrio.js'
import { pabellon, puestoPavia } from './pavia-barracas.js'
import { esquinasPavia } from './pavia-cafe.js'
import { plazaPavia } from './pavia-plan.js'

// La vuelta recorre el interior cubierto, rodea el pabellón y deja
// al jugador al lado de la silla para pedir los churros.
function vueltaPavia(city,p){
  const vistas=city.vistasBarrio.get('La Chanca')
  const origen=vistas?.get('Barracas'),cafe=vistas?.get('DesayunoPavia')
  if(!origen || !cafe)return
  const ruta=walkingPath(origen.access),lateral=14.861
  ruta.leg('Mercado de Pavía',p(0,-20.916))
  ruta.leg('Plaza de Pavía',p(lateral,-20.916),p(lateral,20.916))
  if(city.survey)ruta.leg('Quioscos de Pavía',p(0,20.916),p(0,27.24))
  else ruta.leg('Quioscos de Pavía',p(14.739,8.753))
  ruta.leg('Los churros',cafe.access)
  origen.parkWalk=cafe.parkWalk={points:ruta.points,edges:ruta.edges,activity:'PaseoPavia',
    from:'Barracas de Pavía',to:'Churros en la plaza',hour:10.416,
    hint:'Pasa bajo las velas y rodea los puestos por la derecha hasta la mesa del quiosco',
    aliases:'mercado Pavía placeros puestos comer desayunar café con churros Pescadería La Chanca'}
}

const plan={real:plazaPavia,local:[-896,114,0]}
const metal=0x5b6468

// Velas alternas sujetas a las dos cubiertas. Un pequeño seno en los
// cables de borde y distintas cotas de amarre dejan ver franjas de cielo.
function velas({m,h}){
  const colores=[0xe3c691,0xe5ca9e,0xc99856,0xc56f47,0xcd5d3c,0xa34236,0x842f38]
  for(const [i,c] of colores.entries()){
    const s=i%2?1:-1,z=(i-3)*4.314
    const ancla=(lado,v)=>{
      const x=lado<0?-3.829-v*.041:3.745+v*.028
      const y=h(x,v)+(lado<0?4.128:4.418)+(i%3)*.153
      m.post(x,y-1.159,v,1.281,.049,metal,M.metal,6)
      const u=x-lado*.218
      m.tube([x,y,v],[u,y,v],.024,.028,metal,M.metal,5,false)
      return [u,y,v]
    }
    const puntos=[ancla(s,z-3.891),ancla(-s,z+.342),ancla(s,z+3.891)]
    const medio=puntos[0].map((x,j)=>(x+puntos[1][j]+puntos[2][j])/3)
    medio[1]-=.158
    for(const [j,l] of puntos.entries()){
      const b=puntos[(j+1)%3]
      let p=l
      for(let k=1;k<=5;k++){
        const t=k/5
        const q=l.map((x,a)=>x+(b[a]-x)*t)
        const r=4*t*(1-t)
        q[0]+=(medio[0]-q[0])*r*.111
        q[1]-=.142*r
        q[2]+=(medio[2]-q[2])*r*.079
        m.tri(p,q,medio,c,M.cloth)
        m.tube(p,q,.017,.017,0x755046,M.metal,4,false)
        p=q
      }
    }
  }
}

function farola({m,h,prop,p,y:base,city},u,v){
  const y=h(u,v)
  prop(u,v,.114,4.989)
  m.post(u,y-.016,v,4.996,.092,metal,M.metal,9,.065)
  m.post(u,y-.017,v,.927,.189,metal,M.metal,9,.113)
  city.fixture(p(u,v),base+y+4.758,.735)
  for(const s of [-1,1]){
    const x=u+s*.715
    m.tube([u,y+4.704,v],[x,y+4.831,v],.039,.044,metal,M.metal,5,false)
    m.ellipsoid(x,y+4.842,v,.361,.114,.322,metal,M.metal,10,4)
    m.post(x,y+4.745,v,.057,.241,0xffe6c6,M.lamp,10)
  }
}

function plazaMercado(site){
  const {m,city,h,tree}=site
  const borde=city.survey?[[-22.95,-36.245],[-24.615,-22.432],[-24.972,.392],[-27.31,39.513],
    [-20.01,39.832],[20.838,35.059],[20.497,-35.853]]:
    [[-21.652,-22.991],[20.819,-22.991],[21.21,26.562],[-21.652,28.024]]
  solado(site,borde,0xb9b7b3,M.paving,.019,3.535)
  for(const s of [-1,1]){
    for(const v of [-10.636,-1.48,7.729]){
      const pie=tree((city.survey?18.236:16.518)*s,!city.survey && s>0 && v>0?5.227:v,'tree',7.641)
      if(pie)pie.copa='redonda'
    }
    if(city.survey){
      for(const v of [-32.44,32.96])tree(s*16.757,v,'tree',8.944)
      for(const v of [-33.531,34.179]){
        const pie=tree(s*4.183,v,'tree',8.277)
        if(pie)pie.copa='redonda'
      }
    }
    farola(site,s*3.436,s*(city.survey?22.071:19.958))
    for(const t of [-1,1]){
      const x=3.494*s,z=t*19.355
      m.floor(x,h(x,z)+.043,z,.465,.456,metal,M.rejilla)
    }
  }
}

// La alineación de ficus de la ortofoto está en la plaza. Un árbol de
// la calle generado por el motor caía en el escaparate de la farmacia.
function ficus(city,destino){
  const x=-874.828,z=86.383
  const pie=city.features.cell(x,z).find(t=>t.type==='tree' && Math.hypot(t.x-x,t.z-z)<.035)
  if(!pie || city.collision(...destino,.521) || city.net.surface(...destino,.716))return
  const caja=()=>({x0:pie.x,z0:pie.z,x1:pie.x,z1:pie.z})
  city.features.remove(pie,caja())
  city.obstacles.remove(pie,caja(),pie.radius+4)
  Object.assign(pie,{x:destino[0],z:destino[1],copa:'redonda'})
  city.features.insert(pie,caja())
  city.obstacles.insert(pie,caja(),pie.radius+4)
}

export function* pavia(world){
  const {city}=world,{survey}=city
  if(!survey && city.map.source!=='local')return
  const lugar=survey?plan.real:plan.local,[x,z,a]=lugar
  const p=(u,v)=>offset(lugar,u,v,a),coche=survey?[-862.9,95.58]:[-896,146]
  if(survey){
    ficus(city,p(18.236,20.44))
    entrance(city,28,plan.local,[x,z,1,a])
    Object.assign(city.entrances.get(28),{p:[x,z],access:p(0,29),face:p(0,-6),carAccess:coche,roadside:[x,z,-.022]})
  }
  city.halls.push({name:'Mercado de Pavía',x,y:city.land.base(x,z),z,
    cos:Math.cos(a),sin:Math.sin(a),w:8.7,d:18,h:4.85})
  plaza(world,plan,plazaMercado,54,261)
  yield
  const puestos=[]
  for(const norte of [false,true]){
    forecourt(world,lugar,site=>pabellon(site,puestos,norte),29,342)
    yield
  }
  forecourt(world,lugar,velas,19,284)
  yield
  forecourt(world,lugar,site=>{
    for(const q of puestos)puestoPavia(site,q)
  },28,104)
  yield
  forecourt(world,lugar,site=>esquinasPavia(site,coche),43,192)
  const pasillo={key:'Barracas',continueOnFoot:true,description:'Pasillo del mercado de Pavía',
    aliases:'mercadillo puestos velas toldos pescadería ropa',access:p(-.317,9.183),face:p(.632,-7.351),
    pitch:-.111,hour:11.578,carAccess:coche}
  connectStreet(city,pasillo)
  vistaBarrio(city,'La Chanca',pasillo)
  vueltaPavia(city,p)
  yield
}
