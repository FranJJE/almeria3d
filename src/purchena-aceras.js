import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { bounds, offset } from './math.js'
import { M } from './mesh.js'
import { paving, ribbon, surface, walkLevel } from './suelo.js'

// El árbol de la acera del 5 aparecía delante del centro de la
// vitrina. Conservar el ejemplar en la banda del bordillo, como los
// de la avenida, dejando paso entre la puerta y la farola.
function alcorque(city,b){
  const f=frente(contorno(b),10),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  const [x,z]=p(-.15,1.06),destino=p(-.279,2.067)
  const arbol=city.features.cell(x,z).find(o=>o.type==='tree' && Math.hypot(o.x-x,o.z-z)<.217)
  if(!arbol || city.net.surface(...destino,.467,true) || city.collision(...destino,.362))return
  const caja=bounds([[arbol.x,arbol.z]])
  city.features.remove(arbol,caja)
  city.obstacles.remove(arbol,caja,arbol.radius+4)
  Object.assign(arbol,{x:destino[0],z:destino[1],y:walkLevel(city,...destino),height:5.49,copa:'redonda',alcorque:true})
  const nueva=bounds([destino])
  city.features.insert(arbol,nueva)
  city.obstacles.insert(arbol,nueva,arbol.radius+4)
}

// En las tres esquinas más abiertas la loseta de la calzada no
// llega hasta las jambas. Las piezas siguen las pendientes de cada
// fachada y se estrechan antes de los giros del carril rodado.
export function acerasPurchena(world,romero,carmen,torre,rull,universal){
  const {city}=world
  const centro=[-47,-192]
  forecourt(world,[...centro,0],site=>{
    const esquina=(b,i=0)=>{
      const q=contorno(b),{yaw}=frente(q,i)
      const p=[q[i][0]-centro[0],q[i][1]-centro[1]]
      return (u,v)=>offset(p,u,v,yaw)
    }
    const losas=(borde,calle,cota=.124)=>{
      const poligono=borde.concat(calle.slice().reverse())
      paving(site,poligono,0xd3c2a8,M.paving,cota,3.722,[],1.117)
      surface(site,poligono,cota)
      ribbon(site,calle,.108,0x92745e,M.marble,cota+.013)
    }
    const regalos=esquina(romero),optica=esquina(carmen),plaza=esquina(torre)
    losas([regalos(.041,-.084),regalos(10.773,-.084),optica(0,-.084),optica(14.03,-.084)],
      [regalos(.041,1.082),regalos(1.917,3.61),optica(4.057,3.61),optica(10.321,3.885),optica(14.03,1.345)])
    losas([plaza(.022,-.042),plaza(7.356,-.042)],
      [plaza(.022,1.462),plaza(2.145,3.993),plaza(3.796,3.754),plaza(7.356,.823)],.075)
    const avenida=esquina(rull,11)
    losas([avenida(.056,-.033),avenida(19.423,-.033)],
      [avenida(.056,2.163),avenida(3.74,3.211),avenida(17.331,3.078),avenida(19.423,2.443)])
    const pasaje=esquina(universal,1)
    losas([pasaje(13.294,-.032),pasaje(39.114,-.032)],
      [pasaje(13.294,2.17),pasaje(39.114,2.17)],.072)
  },51,213)
  alcorque(city,rull)
  // El primer ficus y el árbol joven junto al surtidor son más
  // bajos que la fila del Paseo. No alcanzan el mirador del hotel.
  for(const [x,z,height,anchoCopa] of [[8.24,-135.65,5.723,1.68],[9.63,-157.97,5.615,1.788]]){
    const t=city.features.cell(x,z).find(o=>o.type==='tree' && Math.hypot(o.x-x,o.z-z)<.065)
    if(t)Object.assign(t,{height,anchoCopa})
  }
}
