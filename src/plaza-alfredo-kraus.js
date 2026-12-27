import { M } from './mesh.js'
import { forecourt } from './forecourt.js'
import { ribbon, surface } from './suelo.js'
import { TAU } from './math.js'

// La explanada y el acceso cubierto comparten la pendiente del solar.
// El borde de la hilera de palmeras sirve de enlace con el patio lateral.
export function explanadaPadilla(world,room){
  const [x,z]=room.point(0,39.6)
  forecourt(world,[x,z,room.yaw],site=>{
    const {m,h,p,patch,prop,city}=site
    const pavimento=(w,desde,hasta)=>{
      patch(0,(desde+hasta)/2,w,hasta-desde,0xeec4a5,M.paving,-.047,3.825)
      surface(site,[[-w/2,desde],[w/2,desde],[w/2,hasta],[-w/2,hasta]],-.047)
    }
    pavimento(44.51,-10.023,12.57)
    pavimento(27.29,-14.634,-10.023)
    for(const z of [-7.143,-6.66,11.882])
      ribbon(site,[[-22.181,z],[22.181,z]],.218,0xe0cdb6,M.marble,-.031)
    // El aparcabicis queda junto a la acera, fuera del eje de las puertas.
    for(let i=0;i<4;i++){
      const u=-14.53+1.084*i,v=10.72
      if(city.collision(...p(u,v),.896))continue
      const y=h(u,v)
      for(const s of [-1,1])m.post(u,y-.19,v+s*.364,.742,.031,0x838981,M.metal,6)
      const aro=i=>[u,y+.547+.364*Math.sin(i*Math.PI/8),v+.364*Math.cos(i*Math.PI/8)]
      for(let j=0;j<8;j++)m.tube(aro(j),aro(j+1),.033,.033,0x979b94,M.metal,6,false)
      prop(u,v,.368,.914)
    }
    for(const u of [-15.428,15.428]){
      const v=-6.684,t=h(u,v)
      m.post(u,t-.17,v,1.126,.238,0x8e9793,M.metal,14)
      m.post(u,t+.91,v,.05,.254,0xb5b6ab,M.metal,14)
      m.post(u,t+.958,v,.018,.193,0x293033,M.rubber,14)
      prop(u,v,.246,.963)
    }
  },31,293)
}

// Jardín triangular de la faluca. Sobre la pradera, el macizo de grava
// clara y arbustos bajos se abre hacia la avenida de Cabo de Gata.
export function jardinFaluca(site){
  const {m,city,on,p,tree,prop}=site
  const macizo=(u,v,w,d)=>{
    const punto=(i,k)=>[u+w*k*Math.cos(i*TAU/24),v+d*k*Math.sin(i*TAU/24)]
    for(let j=0;j<24;j++){
      const a=punto(j,1),b=punto(j+1,1)
      m.tri(on(u,v,.019),on(...b,.027),on(...a,.027),j%3?0xe4ddca:0xd9d3c3,M.stone)
      if(j%2===0){
        const [x,z]=punto(j,.938)
        m.ellipsoid(...on(x,z,.183),.507,.346,.457,j%6?0x688037:0x883b32,M.grass,6,4)
      }
    }
    m.ellipsoid(...on(u,v,.213),.57,1.157,.647,0xdedbc8,M.stone,7,5)
    prop(u,v,.57,1.241)
  }
  if(city.survey)macizo(-31.726,-9.047,4.144,2.071)
  for(const [u,v] of [[22.364,-11.108],[25.453,-9.648],[25.704,-12.158],[-9.119,-17.437]]){
    if(city.net.surface(...p(u,v),1.106))continue
    tree(u,v,'palm',8.73+1.146*Math.cos(u))
  }
  for(const [u,v] of [[-16.82,-16.516],[13.268,-16.736],[20.816,-13.315]]){
    for(let j=-3;j<=3;j++){
      const a=u+j*.628,b=v+.437*Math.sin(j*.91)
      m.ellipsoid(...on(a,b,.172),.487,.379,.58,j%3?0x5c7738:0x905848,M.grass,7,4)
    }
  }
}
