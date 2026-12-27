import { porLaPortada } from './accesos-feria.js'
import { pasosFeria } from './calle-puestos.js'
import { arcoFerial, cotaCalle } from './casetas-calle.js'
import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { promenade } from './paseantes.js'
import { connectStreet } from './paseos.js'
import { paving, ribbon, surface, walkLevel } from './suelo.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const barrio='La Goleta',x=2898.26,patos=[2902.58,278],castillo=[x,348.6]
const paso=[[2902.151,236],[2903.51,236],[2903.51,249.63],[2902.58,260.31]]
const haciaSur=[[2902.58,314],[x,337],castillo]
const atajo=[x,415],goleta=[x,518.47]
const servicio=[[2902.915,256.188,1.562],[x,407.754,1.575],[2923.815,415,.005],[2923.423,518.47,.004]]

export function pasoInfantil(u,v,real){
  if(!real)return Math.abs(u-2843.1)<7.59 && Math.abs(v-351.18)<1.59
  return servicio.some(([a,b])=>Math.abs(u-a)<2.33 && Math.abs(v-b)<2.33) ||
    Math.abs(u-2857.99)<7.46 && Math.abs(v-414.95)<1.86 ||
    Math.abs(u-2852.22)<7.51 && Math.abs(v-516.07-(u-2852.22)*.156)<1.75
}

export function porLasBarracas(ruta){
  ruta.leg('Puestos de la Feria',paso[0],paso[1])
  ruta.leg('Patitos, globos y tómbola',...paso.slice(2),patos)
  ruta.leg('Feria infantil',...haciaSur)
}

// La primera taquilla está junto a Ciudad Jardín. La segunda tiene
// también una entrada corta desde Árbol del Paraíso, en el paso de
// peatones a la altura de la calle de servicio de Paseo de Almería.
export function enlacesInfantiles(city){
  const venta={key:'BarracasFeria',description:'Patitos, globos y tómbola',access:patos,
    face:[2911.72,286.24],pitch:-.087,hour:21.53,
    aliases:['barracas','juegos de habilidad','Feria de Almería','premios','pesca de patos']}
  porLaPortada(city,venta,...paso)
  vistaBarrio(city,barrio,venta)
  const infantil={key:'FeriaInfantil',description:'Feria infantil · Castillo hinchable',access:castillo,
    face:[2911.72,363.56],pitch:-.104,hour:21.53,
    aliases:['hinchables','camas elásticas','cacharricos','mini coches','recinto ferial']}
  if(city.survey)
    connectStreet(city,infantil,[2857.99,414.95],[2889,415],atajo,[x,411.32],[x,404.122])
  // En el plano local la cebra queda al norte de Galán de Noche.
  // Al otro lado de la calzada se rodea el árbol por la acera.
  else connectStreet(city,infantil,[2843.1,351.18],[2853.47,351.18],[2853.47,363.64],[2894,370])
  infantil.carAccess=infantil.streetWalk.points[0]
  infantil.continueOnFoot=true
  vistaBarrio(city,barrio,infantil)
  if(!city.survey)return [['Galán de Noche',[2894,370],[2938,408]]]
  return [
    ['Paseo de Almería',atajo,[2938,415],[2938,408]],
    ['Feria infantil',atajo,goleta,[x,610],[x,629.7],[2908,629.7]],
    ['Acceso de la Goleta',[2852.22,516.07],[2865.36,518.12],goleta,[2938,518.47],[2938,535]]
  ]
}

function losas(site,perimetro){
  const puntos=perimetro.map(([a,b])=>[a-site.x,b-site.z])
  paving(site,puntos,0xc3b5a1,M.paving,cotaCalle,4.254,[],1.676)
  surface(site,puntos,cotaCalle)
  for(const s of [-1,1]){
    const i=s<0?0:puntos.length/2
    const linea=puntos.slice(i,i+puntos.length/2).map(([a,b])=>[a-s*.418,b])
    ribbon(site,linea,.39,0x897c70,M.tile,-.036)
    ribbon(site,linea,.103,0xeee0ca,M.tile,-.028)
  }
}

function gente(city,u,v,longitud,i){
  const tramos=[[.07,1,1.12],[.27,5,1.035],[.44,6,1.18],[.79,4,1.135],[1.22,3,1.07],[1.58,7,1.178],[1.86,8,1.114]]
  promenade(city,u,(a,b)=>walkLevel(city,a,b),v,Math.PI/2,longitud,1.48,
    tramos.map(([f,k,h])=>[f*longitud,1+(i+k)%8,h]))
}

function calleNorte(site){
  const {city}=site
  const inicio=city.survey?260.025:250,fin=city.survey?403.883:363.611
  if(city.survey){
    losas(site,[[2900.54,250],[2900.54,252.29],[2906.49,252.29],[2906.49,250]])
    pasosFeria(site,servicio.slice(0,2))
  }
  // El tiovivo estrecha la acera junto a la curva de la primera fila.
  losas(site,[[2899.847,inicio],[2899.847,321.172],[2893.824,335.07],[2893.824,fin],
    [2902.696,fin],[2902.696,335.07],[2906.289,321.172],[2906.289,inicio]])
  gente(city,2902.58,292.73,48.91,1)
  gente(city,x,city.survey?369.1:349.51,city.survey?51.75:19.2,2)
  rotuloPasaje(city,barrio,'Barracas de la Feria',[2902.58,inicio],[2902.58,321.172],5.55)
  rotuloPasaje(city,barrio,'Feria infantil',[x,335.07],[x,fin],6.861)
}

function transversal(site,desde,z,cruce){
  const {x:u,z:v,patch}=site
  for(const [iz,de] of [[desde,2893.824],[2902.696,cruce[0]-3.847],[cruce[0]+3.847,2929.536]]){
    const l=iz-u,r=de-u,b=z-v
    patch((l+r)/2,b,r-l,5.846,0xc3b5a1,M.paving,cotaCalle,4.254)
    surface(site,[[l,b-2.923],[r,b-2.923],[r,b+2.923],[l,b+2.923]],cotaCalle)
  }
  pasosFeria(site,[cruce])
}

// El acceso de Zapillo enlaza con la taquilla de la noria. El dibujo
// termina exactamente al tocar las losas de la calle transversal.
export function* calleInfantil(world){
  const {city}=world
  forecourt(world,[2901,327,0],calleNorte,83,371)
  yield
  const arcos=[[2901.27,271],[2901.27,289],[x,332],[x,351]]
  if(city.survey){
    for(const [i,[a,b]] of [[411.599,462.14],[462.14,543],[543,626.1]].entries()){
      forecourt(world,[x,(a+b)/2,0],site=>{
        losas(site,[[2893.824,a],[2893.824,b],[2902.696,b],[2902.696,a]])
        if(i===0)transversal(site,2872.011,415,servicio[2])
        if(i===1)transversal(site,2867.115,518.47,servicio[3])
        gente(city,x,(a+b)/2,b-a-12,3+i)
      },Math.hypot((b-a)/2,36)+1,387)
      yield
    }
    rotuloPasaje(city,barrio,'Feria infantil',[x,411.599],[x,626.1],6.861)
    for(const z of [371,392,426,447,468,489,509,532,553,574,595,615])arcos.push([x,z])
  }
  for(const [u,v] of arcos){
    if([-6.817,-5.689,5.689,6.817].some(d=>city.collision(u+d,v,.343) || city.net.surface(u+d,v,.407)))continue
    forecourt(world,[u,v,Math.PI/2],site=>arcoFerial(site,0,0),12.8,277)
    yield
  }
}
