import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente } from './levante-arquitectura.js'
import { mata } from './levante-jardin.js'
import { along, angle, distance, heading, intersection, mix, offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { paving, ribbon, settleGarden, surface } from './suelo.js'

const blanco=0xfffaeb,crema=0xeedbc9,tierra=0xca8360,teja=0xbb6543,roble=0x8c4a34
const medio=1.106,alto=2.436,suelo=-.018

// Medir los dos ejes desde los huecos de la calle y del patio. Las
// paredes comparten la bisectriz, igual que las losas de las dos alas.
export function abrirColegio(city,b){
  const perimetro=contorno(b)
  const calle=frente(perimetro,1),patio=frente(perimetro,9)
  const boca=(f,x)=>offset([f.x,f.z],x,0,f.yaw)
  const entrada=boca(calle,8.451),salida=boca(patio,2.553)
  const interior=offset(entrada,0,-12,calle.yaw)
  const corte=intersection(entrada,interior,salida,offset(salida,0,-12,patio.yaw))
  if(!corte)return
  const giro=along(entrada,interior,corte[0])
  const ruta=[entrada,giro,salida]
  const origen=[calle.x,calle.z,calle.yaw],p=(x,z)=>offset(origen,x,z,calle.yaw)
  b.passages=[{a:entrada,b:giro,width:medio},{a:giro,b:salida,width:medio}]
  b.clearance=alto
  // El patio queda dos metros por debajo de la calle. El falso techo
  // baja en el giro y el suelo pisable sigue la pendiente del pavimento.
  const techos=b.passages.map(({a,b:fin})=>{
    const centro=along(a,fin,.5),d=distance(a,fin),yaw=heading(a,fin)
    const techo=Math.max(city.land.base(...a),city.land.base(...fin))+alto
    city.addCeiling(...centro,medio*2,d,yaw,techo)
    city.addStep(...centro,medio*2,d,yaw,0,(x,z)=>city.land.base(...offset(centro,x,z,yaw))+suelo)
    return techo
  })
  city.socorro=b.socorro={origen,techos,ruta,p}
}

// Conservar los dos fijos exteriores de la carpintería. El dintel no
// baja con el terreno y la puerta trasera aparece entre dos jambas rojas.
export function vanoSocorro(m,f,b,y){
  const {w,i,wall,low,base}=f
  const x=i===1?8.451:2.553
  const dintel=b.socorro.techos[i===1?0:1]-y
  wall(-w/2,x-medio)
  wall(x+medio,w/2)
  wall(x-medio,x+medio,dintel)
  for(const s of [-1,1]){
    const d=w/2-s*x-medio
    m.box(x+s*(medio+d/2),(low+base+.717)/2,.006,d,base+.717-low,.016,0xcec4b8,M.plaster)
    m.box(x+s*medio,(low+dintel)/2,.052,.086,dintel-low,.171,i===1?roble:teja,M.metal)
  }
  m.box(x,dintel+.032,.045,2*medio+.094,.102,.164,teja,M.metal)
  if(i===9)letters(m,'SALIDA',[x,dintel+.352,.043],[1,0],1.143,.241,roble)
}

export function pasilloSocorro(m,city,{techos,ruta},detalle){
  const giro=heading(ruta[0],ruta[1]),salida=heading(ruta[1],ruta[2])
  const sesgo=Math.tan(angle(salida-giro)/2)
  for(const i of [0,1]){
    const techo=techos[i],a=ruta[i],b=ruta[i+1],d=distance(a,b),yaw=i?salida:giro
    const plano=(x,t)=>offset(a,x,-mix(i?x*sesgo:0,d-(i?0:x*sesgo),t),yaw)
    const punto=(x,t,h)=>{
      const [u,v]=plano(x,t)
      return [u,h==null?techo:city.land.base(u,v)+h,v]
    }
    if(i===1){
      const borde=(x,y)=>{const [u,v]=plano(x,0);return [u,y,v]}
      m.quad(borde(-medio,techo),borde(medio,techo),borde(medio,techos[0]),borde(-medio,techos[0]),blanco,M.plaster)
    }
    const n=Math.ceil(d/1.317)
    for(let k=0;k<n;k++){
      const l=k/n,r=(k+1)/n
      const tira=(y,c,mat,normal)=>m.quad(punto(-medio,l,y),punto(medio,l,y),punto(medio,r,y),punto(-medio,r,y),c,mat,[0,0,1.79,1.073],normal)
      tira(suelo,crema,M.tile,UP)
      tira(null,blanco,M.plaster,[0,-1,0])
      for(const s of [-1,1]){
        const u=s*medio
        const normal=[-s*Math.cos(yaw),0,-s*Math.sin(yaw)]
        for(const [abajo,arriba,c,mat] of [[-.31,.892,crema,M.marble],[.892,null,blanco,M.plaster]]){
          const p=(t,y)=>punto(u,t,y)
          m.quad(p(l,abajo),p(r,abajo),p(r,arriba),p(l,arriba),c,mat,[0,0,1,1.6],normal)
        }
      }
    }
    for(let j=0;j<3;j++){
      const [x,z]=plano(0,.243+.242*j)
      m.at(pose(x,techo-.061,z,yaw+.249*(j%2?1:-1)),()=>{
        m.box(0,0,0,1.419,.094,.106,roble,M.iroko)
        m.box(0,-.061,0,1.345,.036,.088,0xfff0cf,M.lamp)
      })
    }
    if(!detalle)continue
    for(const s of [-1,1])for(const t of [.261,.687]){
      const [x,z]=offset(along(a,b,t),s*(medio-.021),0,yaw)
      const y=city.land.base(x,z)
      m.at(pose(x,y,z,yaw+s*Math.PI/2),()=>{
        m.box(0,.977,0,1.139,2.202,.061,roble,M.iroko)
        m.box(0,.983,.036,.945,2.025,.032,0x854531,M.iroko)
        m.box(-.38,1.039,.109,.13,.033,.116,0xd7ae72,M.metal)
        m.box(.684,1.641,.019,.192,.163,.062,teja,M.metal)
      })
    }
  }
}

function jardin(site){
  const {m,h,p,tree,rng,at,rect}=site
  // Desde el ala de aulas se abren cinco caminos claros. Al oeste el
  // patio se estrecha al encuentro de las traseras de la avenida del Mar.
  const planta=[[.902,-8.576],[-9.724,-8.713],[-9.873,-9.538],[-15.825,-9.245],
    [-12.405,-26.416],[-3.29,-21.948],[-.91,-20.777],[.062,-22.401],[2.641,-20.949],
    [1.73,-19.212],[5.75,-17.29]]
  paving(site,planta,tierra,M.brick,.004,2.04)
  surface(site,planta,.022)
  const banda=(x,z,w,d,c,mat,y)=>{
    const l=x-w/2,r=x+w/2
    paving(site,[[l,z],[r,z],[r,z-d],[l,z-d]],c,mat,y,2.772)
  }
  for(const [j,x] of [-.431,-3.104,-5.763,-8.434,-12.819].entries()){
    const z=j===4?-9.693:-8.813
    const d=9.312+j*.776
    banda(x,z,1.134,d,crema,M.tile,.033)
    if(j===1 || j===3)ribbon(site,[[x+.627,z],[x+.627,z-d]],.098,0x757b73,M.metal,.054)
    if(j===4)continue
    for(let i=0;i<3;i++)banda(x-1.339,z-.733-i*3.013-(j%2)*1.391,1.397,.588,0x85a035,M.grass,.043)
  }
  for(const [x,z] of [[1.781,-18.231],[-3.798,-20.817],[-7.833,-22.274],[-11.595,-23.567],[-13.139,-20.292]]){
    for(let i=0;i<5;i++){
      const u=x+rng()*.883-.41,v=z+rng()*.74
      mata(m,u,h(u,v)+.117,v,.246+rng()*.222,i%2?blanco:teja,rng)
    }
  }
  // Jardineras contra la medianera. La celosía deja pasar la luz y
  // no tapa las puertas del aula ni el extremo de las bandas de ladrillo.
  for(let i=0;i<4;i++){
    const x=-14.385+i*.608,z=-14.451-i*2.664,a=-1.349
    rect(x,z,2.573,.671,.614,a)
    at(x,z,a,()=>{
      m.box(0,.067,0,2.574,.888,.662,crema,M.plaster)
      m.box(0,.506,0,2.63,.092,.717,blanco,M.marble)
      m.box(0,.552,0,2.481,.023,.569,roble,M.dirt)
      for(let j=-4;j<=4;j++)m.box(j*.277,1.572,-.184,.032,2.063,.041,roble,M.iroko)
      for(let j=0;j<7;j++)m.box(0,.712+j*.306,-.202,2.276,.03,.048,roble,M.iroko)
      for(let j=0;j<7;j++){
        const u=(j-3)*.338,v=.69+rng()*(j%3===0?1.641:.835)
        m.tube([u*.882,.528,0],[u,v,-.089],.026,.018,0x69723a,M.iroko,5)
        m.ellipsoid(u,(v+.552)/2,-.073,.28,(v-.338)/2,.198,0x557c3a,M.plaster,6,4)
        mata(m,u,v,-.059,.236,j%2?0xd33c67:blanco,rng)
      }
    })
  }
  const seat=tree(-8.434,-20.614,'bench',.93,Math.PI)
  if(seat){
    seat.neighbourhood='La Chanca'
    seat.finish={family:'prefabricado',paint:0xe9dbbc,respaldo:false}
  }
  site.banco={seat,access:p(-8.434,-19.428),face:p(-5.431,-8.64)}
}

export function patioSocorro(world){
  const {city}=world,{origen}=city.socorro
  const primero=city.streetProps.length
  const site=forecourt(world,origen,jardin,33,213)
  settleGarden(city,primero)
  return site.banco
}
