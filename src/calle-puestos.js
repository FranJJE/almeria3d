import { arcoFerial, cotaCalle } from './casetas-calle.js'
import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { promenade } from './paseantes.js'
import { paving, surface, walkLevel } from './suelo.js'

const arena=0xc3b5a1

// Dos líneas de luz sobre el paseo de los puestos. Dejar libres los
// cruces norte-sur, los toldos y los alcorques de las calles de servicio.
function arco(world,x){
  const {city}=world
  for(const z of [-6.817,-5.689,5.689,6.817]){
    if(city.collision(x,236+z,.321) || city.net.surface(x,236+z,.421))return
  }
  forecourt(world,[x,236,0],site=>arcoFerial(site,0,0),12.8,334)
}

// Un mismo dibujo de losas en los dos planos. En el aproximado ya existe
// una banda adoquinada de seis metros que cruza todo el recinto.
function puestos(site,anchos){
  const {city,x,patch}=site
  for(const [iz,de] of anchos){
    const l=iz-x,r=de-x,u=(l+r)/2,w=r-l
    for(const [a,b] of city.survey?[[-14,14]]:[[-14,-3.09],[3.09,14]]){
      const poli=[[l,a],[r,a],[r,b],[l,b]]
      if(de>3000){
        city.land.solado(x+u,236+(a+b)/2,w,b-a,0)
        paving(site,poli,arena,M.paving,cotaCalle,4.254,[],.973)
      }else patch(u,(a+b)/2,w,b-a,arena,M.paving,cotaCalle,4.254)
      surface(site,poli,cotaCalle)
    }
    for(const s of [-1,1]){
      patch(u,5.673*s,w,.473,0x897c70,M.tile,-.036)
      patch(u,5.673*s,w,.134,0xeee0ca,M.tile,-.028)
    }
  }
  // Cada grupo da la vuelta dentro de su manzana, antes del bordillo.
  const y=(u,v)=>walkLevel(city,u,v)
  promenade(city,2950.2,y,236,0,28.17,2.088,[[3,4,1.193],[13,7,1.239],[37,3,1.185],[41,6,1.008],[53,8,1.213]])
  promenade(city,2996.9,y,236,0,31.516,1.861,[[5.47,1,1.194],[24,4,1.093],[26,5,1.077],[43,2,1.351],[64,7,1.175]])
}

// El terreno cae hacia el Andarax. Recortar las losas contra el trazado
// oblicuo de la calle y el carril bici, sin cubrir sus marcas viales.
function esquina(site){
  const {x,z,city}=site
  for(const borde of [
    [[3017.5,222],[3018.27,222],[3027.6,253.68],[3017.5,253.68]],
    [[3009.5,261.19],[3029.96,261.19],[3040.88,292.93],[3028.75,292.93],
      [3024.5,280.65],[3021.4,275.11],[3016.44,271.01],[3009.5,268.53]]
  ]){
    const poli=borde.map(([u,v])=>[u-x,v-z])
    paving(site,poli,arena,M.paving,cotaCalle,4.254,[],.793)
    surface(site,poli,cotaCalle)
  }
  city.land.solado(3020.3,243.86,5.17,19.37,0)
  city.land.solado(3021.1,266.21,12.453,9.37,0)
  city.land.solado(3028.9,280.47,8.678,25.32,-.364)
}

export function pasosFeria(site,cruces){
  // Los bordillos de la calle van a la cota de su propia malla. La
  // pintura termina en el asfalto y queda por debajo de las aceras.
  const {x,z,patch}=site
  for(const [u,v,a] of cruces){
    for(let i=-2;i<=2;i++){
      const dx=-.749*i*Math.sin(a),dz=.749*i*Math.cos(a)
      patch(u-x+dx,v-z+dz,3.719,.393,0xfff9e9,M.stripe,.042,4,a)
    }
  }
}

export function* callePuestos(world){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  function* dibujos(){
    for(const x of [2907,2919,2942,2954,2966,2980,2992,3004,3016]){
      yield ()=>arco(world,x)
    }
    const tramos=city.survey?[[2929.536,2967.63],[2975.568,3017.5]]:
      [[2922.708,2935.37],[2940.63,3033.73]]
    yield ()=>forecourt(world,[2978,236,0],site=>puestos(site,tramos),61.3,441)
    if(city.survey){
      yield ()=>forecourt(world,[3024,258,0],esquina,43,345)
      const cruces=[[2925.9,236,-.012],[2971.58,236,-.016],[3020.176,257.31,1.587]]
      yield ()=>forecourt(world,[2975,247,0],site=>pasosFeria(site,cruces),56,243)
    }
  }
  for(const dibujar of dibujos()){
    if(world.aplazados)world.aplazados.push(dibujar)
    else{
      dibujar()
      yield
    }
  }
}
