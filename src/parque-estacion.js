import { slide, swings } from './columpios.js'
import { forecourt } from './forecourt.js'
import { offset, TAU } from './math.js'
import { M, tint, UP } from './mesh.js'
import { largoRayuela, pintarRayuela } from './pintar-rayuela.js'
import { ribbon, settleGarden, walkLevel } from './suelo.js'

const albero=0xf2c840,marfil=0xfbf5e8,caucho=0xb36352
const salida=[525.547,674.92,1.337],salidaLocal=[471.473,685.894,1.235]

// Conservar la pista amarilla de la apertura del parque. La plataforma
// suaviza solo el perímetro. Entre la raya y el cielo los pies pisan a nivel.
function rayuela(world,o){
  const {city}=world,a=o[2],d=largoRayuela/2
  const p=(u,v)=>offset(o,u,v,a)
  const [x,z]=p(0,-d)
  const y=city.land.platform(x,z,2.053,d+1.309,a,1.792)
  forecourt(world,[x,z,a],({m})=>{
    m.box(0,-.093,0,4.11,.204,2*d+2.617,marfil,M.plaster)
    m.floor(0,.015,0,3.892,2*d+2.426,albero,M.plaster)
    pintarRayuela(m,0,d,0x453527,[albero],albero)
  },6,126)
  city.addStep(x,z,4.11,2*d+2.617,a,y+.036)
  const board={access:p(0,0),face:p(0,-2*d),y:y+.036,yaw:a,scale:1}
  city.rayuelas??=[]
  city.rayuelas.push(board)
  return board
}

function juegos(world,origen){
  const {city}=world
  const sitio=forecourt(world,origen,site=>{
    const {m,h,patch,rect,at}=site
    patch(0,.717,15.842,9.184,0xded7c7,M.plaster,.019,3.4)
    function tapiz(u,v,w,d){
      const punto=(j)=>{
        const a=TAU*j/28,x=u+w*Math.cos(a),z=v+d*Math.sin(a)
        return [x,h(x,z)+.041,z]
      }
      for(let j=0;j<28;j++)m.tri([u,h(u,v)+.041,v],punto(j+1),punto(j),caucho,M.plaster,UP)
    }
    tapiz(-3.448,1.141,3.417,2.864)
    tapiz(3.087,3.612,3.83,1.339)
    tapiz(4.275,-1.785,1.948,1.726)
    city.addStep(...site.p(0,.717),15.842,9.184,site.a,0,
      (u,v)=>city.land.base(...site.p(u,v+.717))+.036)
    swings(site,-3.448,1.141)
    slide(site,4.165,3.612,{turn:Math.PI/2,floor:.038,slats:true})
    // Dos balancines de muelle. Las ruedas y el pasamanos recuerdan
    // el material ferroviario que se ve desde los columpios.
    for(const s of [-1,1]){
      const x=4.275+s*.812,z=-1.785
      at(x,z,0,()=>{
        m.post(0,0,0,.361,.132,0x514538,M.metal,10)
        for(let i=0;i<5;i++)m.post(0,.07+i*.059,0,.032,.161,albero,M.metal,10)
        m.box(0,.422,0,.413,.18,.953,s>0?0xc64123:0x208b9f,M.plaster)
        m.box(0,.594,.254,.441,.197,.379,marfil,M.plaster)
        m.box(0,.571,-.279,.393,.211,.395,0x296385,M.metal)
        m.post(0,.667,-.309,.149,.08,0x254556,M.metal,9)
        m.tube([-.309,.719,-.207],[.309,.719,-.207],.039,.039,0x39404a,M.metal,7)
        for(const k of [-1,1])for(const v of [-.324,.324])
          m.tube([k*.196,.355,v],[k*.241,.355,v],.111,.111,0x344049,M.rubber,9)
      })
      rect(x,z,.469,.972,.86)
    }
  },10,156)
  const seat=city.swings.at(-2)
  const access=offset([seat.x,seat.z],0,-1.152,seat.yaw)
  return {seat,access,face:sitio.p(-.175,3.272)}
}

function banco(world,x,z,yaw){
  const {city}=world
  if(city.survey){
    // Completar el borde de la senda bajo las patas traseras.
    forecourt(world,[x,z,yaw],({m,y})=>{
      m.box(0,-.153,-.411,2.447,.322,1.746,0xd7bda0,M.plaster)
      city.addStep(...offset([x,z],0,-.411,yaw),2.447,1.746,yaw,y+.008)
    },2,140)
  }
  const seat=city.prop('bench',x,z,yaw,.463,.937)
  seat.neighbourhood='Las Almadrabillas'
  seat.y=walkLevel(city,x,z)
  seat.finish={family:'forja',paint:0x33423e}
  return {seat,access:offset([x,z],0,-1.14,yaw)}
}

function parterre(world,o,largo,ancho){
  forecourt(world,o,({m,h,patch,rng})=>{
    patch(0,0,largo,ancho,0x8a6c45,M.dirt,.033)
    const n=Math.floor(largo/1.056)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*largo/n,v=(rng()-.5)*ancho*.5
      const y=h(u,v)
      const r=.186+rng()*.319
      m.ellipsoid(u,y+r*.681,v,.65,r,.427,tint(0x607239,.8+rng()*.4),M.grass,6,4)
      if(i%3===0)for(let j=0;j<4;j++){
        m.ellipsoid(u+rng()*.52-.26,y+r*1.617,v+rng()*.256-.116,.052,.109,.058,
          i%2?0xdea449:0xb9a0d4,M.plaster,5,3)
      }
    }
  },largo/2+ancho,97)
}

function paseo(world,origen,puntos,w){
  const [x,z]=origen
  const traza=puntos.map(([u,v])=>[u-x,v-z])
  forecourt(world,[x,z,0],site=>{
    ribbon(site,traza,w+.403,0xe5d6b3,M.plaster,-.058)
    ribbon(site,traza,w,0xd6ac8d,M.dirt,-.047)
  },Math.max(...traza.map(q=>Math.hypot(...q)))+w,190)
}

export function* parqueEstacion(world,vagon){
  const {city}=world,real=!!city.survey
  const primero=city.streetProps.length
  const pista=rayuela(world,real?salida:salidaLocal)
  yield
  const columpio=juegos(world,real?[575,665,-.219]:[490.708,681.308,-.337])
  yield
  const junto=(u,v)=>[...offset(vagon,u,v,vagon[2]),vagon[2]]
  parterre(world,junto(0,-2.059),13.731,1.11)
  parterre(world,junto(-3.655,2.224),5.87,1.143)
  parterre(world,junto(3.655,2.224),5.87,1.143)
  yield
  if(real){
    // Las dos sendas se juntan frente a la rampa. La franja roja del
    // carril bici ya está en el mapa y se mantiene a la vista en los cruces.
    paseo(world,[555,675],[[603.1,673.38],[590.5,675.39],[563.56,679.687],[542,683.04],[521.38,686.747],[502.31,690.833]],4.726)
    paseo(world,[463,701],[[500.832,692.726],[466.475,701.103],[446.376,706.53],[423.379,712.71]],4.33)
    parterre(world,[480.463,695.33,-.213],26.221,2.03)
    parterre(world,[454.286,702.722,-.291],19.78,1.84)
    yield
    parterre(world,[545.556,678.625,-.162],15.474,1.55)
    parterre(world,[594.9,666.757,-.238],10.557,2.026)
  }else{
    paseo(world,[498,683],[[545.73,670.382],[519,679.484],[500.977,685.347],[486.865,690.284],[456.116,700.92]],3.461)
    parterre(world,[470.756,699.283,-.337],13.41,1.662)
  }
  yield
  const descanso=real?banco(world,471.23,704.411,-.269):banco(world,435.07,705.22,-.213)
  settleGarden(city,primero)
  return {pista,columpio,descanso}
}
