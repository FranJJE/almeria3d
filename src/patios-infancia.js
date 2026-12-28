import { forecourt } from './forecourt.js'
import { offset } from './math.js'
import { M, tint } from './mesh.js'
import { settleGarden, walkLevel } from './suelo.js'

const crema=0xf5dfc4,barro=0xc37d69,albero=0xffcf78

// Las franjas cruzan los corredores de bloque a bloque. En el centro
// de la plaza se dejan los paños claros de baldosa de mayor tamaño.
function suelo(world,o,w,d,ancho,c=crema){
  forecourt(world,o,({city,patch,p,a,x,z})=>{
    patch(0,0,w,d,c,M.tile,.033,2.38)
    const n=Math.floor(w/(2*ancho))
    if(n)for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*w/n
      patch(u,0,ancho,d,barro,M.tile,.047,2.38)
    }
    for(const s of [-1,1])patch(0,s*(d/2-.157),w,.221,0xf5e1c4,M.marble,.055)
    city.addStep(x,z,w,d,a,0,(u,v)=>city.land.base(...p(u,v))+.042)
  },Math.hypot(w,d)*.51+1,181)
}

function jardinera(world,o,w,d,plantas=[]){
  forecourt(world,o,({m,tree,h,rect,rng,at})=>{
    for(const [x,z,tipo,alto] of plantas){
      const pie=tree(x,z,tipo,alto)
      if(pie && tipo==='tree')Object.assign(pie,{copa:'ficus',poda:true,anchoCopa:3.102})
    }
    const n=Math.ceil(w/2.34)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*w/n
      at(u,0,0,()=>{
        m.box(0,.027,0,w/n+.004,.577,d,albero,M.plaster)
        m.box(0,.337,0,w/n+.004,.101,d+.08,crema,M.marble)
        m.box(0,.391,0,w/n-(i===0||i===n-1?.123:0),.036,d-.262,0x714225,M.dirt)
      })
    }
    rect(0,0,w,d,.893)
    for(const s of [-1,1]){
      const z=s*(d*.5-.376),k=Math.max(2,Math.round((w-.682)/.562))
      for(let j=0;j<k;j++){
        const x=(j-(k-1)/2)*(w-.868)/(k-1)
        const c=tint(0x50732e,.84+rng()*.368),y=h(x,z)
        m.ellipsoid(x,y+.649,z,.532,.316+rng()*.116,.423,c,M.grass,7,4)
        if((j+3*s)%5===0){
          m.ellipsoid(x,y+.853,z+.113,.107,.166,.133,0xd95146,M.plaster,5,3)
          m.ellipsoid(x-.153,y+.897,z-.141,.098,.153,.104,0xffefd7,M.plaster,5,3)
        }
      }
    }
  },Math.hypot(w,d)/2+1.21,132)
}

export function* patiosInfancia(world){
  const {city}=world,real=!!city.survey
  const primero=city.streetProps.length
  if(real){
    suelo(world,[1451.995,758.065,-.064],40.331,18.632,1.398)
    suelo(world,[1451.317,781.553,-.057],44.496,10.312,25,0xce9382)
    yield
    suelo(world,[1415.458,782.716,-.068],27.512,21.388,15,0xe6d6c6)
    suelo(world,[1412.684,818.39,1.477],48.59,14.322,1.295)
    yield
    suelo(world,[1433.481,815.986,1.475],46.285,8.514,1.295)
    // Las palmeras de Albox y el árbol del primer jardín ya están
    // en la cartografía. Las jardineras abrazan los troncos existentes.
    jardinera(world,[1444.515,761.428,-.07],19.224,4.887,[[-6.82,.204,'palm',9.572],
      [1.71,.542,'palm',11.68],[6.536,-.153,'tree',6.286]])
    jardinera(world,[1407.733,813.18,1.472],9.681,2.716)
    jardinera(world,[1408.939,823.661,1.472],8.418,2.716)
    yield
    jardinera(world,[1418.431,828.762,1.457],11.723,2.762,[[3.779,.12,'tree',6.814],[-2.228,.16,'palm',8.628]])
    jardinera(world,[1422.912,789.718,-.069],7.714,2.694,[[-2.032,0,'tree',6.409],[1.917,.17,'palm',10.38]])
  }else{
    suelo(world,[1313.939,792.645,.021],14.435,13.171,10.2,0xe6d6c6)
    suelo(world,[1314.141,782.76,.021],14.123,6.574,1.193)
    jardinera(world,[1315.351,782.416,.021],9.286,2.718,[[-2.843,0,'palm',8.8],[2.774,.13,'tree',6.014]])
  }
  yield
  const banco=real?[1415.827,829.236,-1.685]:[1316.358,784.732,Math.PI+.021]
  const [x,z,yaw]=banco,seat=city.prop('bench',x,z,yaw,.463,.937)
  seat.neighbourhood='Ciudad Jardín'
  seat.y=walkLevel(city,x,z)
  seat.finish={family:'forja',paint:0x214849}
  settleGarden(city,primero)
  const access=offset(banco,0,-1.137,yaw)
  const face=real?[1410.419,812.331]:[1305.984,793.144]
  return {seat,access,face}
}
