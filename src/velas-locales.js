import { places } from './almeria.js'
import { cascadasLocales } from './cascadas-velas.js'
import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { offset } from './math.js'
import { connectStreet } from './paseos.js'
import { obelisco, puntoVelas, sombra } from './plaza-velas.js'
import { pueblosLocales } from './pueblos-velas.js'
import { rotuloVelas } from './rotulo-velas.js'
import { surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

// El andén del plano aproximado quiebra a mitad de plaza. La hilera de
// pérgolas y las dos fuentes siguen esas dos direcciones sin cortar la vía.
const eje=[108,595,.379],agua=[...puntoVelas(-4.674,49.074),.335]
export const saltoLocal=(u,v)=>offset(agua,u,v,agua[2])
export const plazaLocal=(u,v)=>offset(eje,u,v,eje[2])

function plaza(site){
  const {patch,p,city}=site
  patch(.116,1.976,11.488,70.711,0xcac8c2,M.paving,.044,5.691)
  surface(site,[[-5.628,-33.381],[5.86,-33.381],[5.86,37.331],[-5.628,37.331]],.045)
  for(let i=-4;i<=4;i++)patch(.116,i*7.493,11.481,1.162,0xeee8d8,M.marble,.061)
  for(const v of [-27.71,-17.43,-7.15,3.13,13.41,23.69]){
    const t=site.tree(-17.628,v,'palm',9.984+Math.cos(v))
    if(t)patch(-17.628,v,2.283,7.919,0x7b8b51,M.grass,.046)
    if(!city.net.surface(...p(-14.351,v),.693) && !city.collision(...p(-14.351,v),.766))
      sombra(site,-1,-14.351,v)
  }
  for(const s of [-1,1]){
    for(const v of [-26.381,-16.081,-5.781,4.519,14.819,25.119]){
      const u=s*6.163
      if(city.net.surface(...p(u,v),.431) || city.collision(...p(u,v),.634))continue
      sombra(site,s,u,v)
    }
  }
}

export function* velasLocales(world){
  const {city}=world
  const {p}=forecourt(world,eje,obelisco,24,966)
  rotuloVelas(world,[...p(.563,-10.173),eje[2]])
  yield
  forecourt(world,eje,plaza,48,364)
  city.land.platform(agua[0],agua[1],5.063,4.933,agua[2],4.387,2.184)
  yield
  const salto=forecourt(world,agua,cascadasLocales,24,404)
  yield
  forecourt(world,agua,pueblosLocales,39,468)
  const entrada={...places[16],description:places[16].name,face:p(0,0)}
  connectStreet(city,entrada,entrada.access)
  city.entrances.set(16,entrada)
  vistaBarrio(city,'Las Almadrabillas',{key:'CascadaVelas',description:'Cascada de la plaza de las Velas',
    access:salto.p(1.191,16.368),face:p(0,0),pitch:-.054,hour:15.677})
}
