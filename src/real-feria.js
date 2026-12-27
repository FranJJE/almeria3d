import { pasosFeria } from './calle-puestos.js'
import { cotaCalle } from './casetas-calle.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { promenade } from './paseantes.js'
import { bulbs } from './portada.js'
import { surface, walkLevel } from './suelo.js'
import { SURFACE } from './terrain.js'

// La gran mancha verde de la cartografía engloba las parcelas de feria.
// Conservar los jardines exteriores, el carril bici y la mota del río.
const recinto=[[2871,131],[2975,119],[3003,158],[3025,244],[3066,363],[3100,470],
  [3138,609],[3155,706],[3159,744],[3000,749],[2996,649],[2931,649],[2841,633],
  [2867,511],[2885,408],[2868,283],[2866,240]]
const arena=0xc3b5a1,blanco=0xeee0ca,azul=0x176c83,ocre=0x897c70

// Los marcos del pavimento son paralelos a los de la portada. Las
// interrupciones coinciden con la cara exterior de cada bordillo.
function losas(site,x0,x1,z0,z1){
  const {x,z,patch}=site
  const p=x0-x,q=x1-x,a=z0-z,b=z1-z
  patch((p+q)/2,(a+b)/2,q-p,b-a,arena,M.paving,cotaCalle,4.254)
  surface(site,[[p,a],[q,a],[q,b],[p,b]],cotaCalle)
}

function paseo(site,desde,hasta,i){
  const {city,x,z,patch}=site
  losas(site,2929.536,2946.72,desde,hasta)
  const d=hasta-desde
  for(const s of [-1,1]){
    patch(5.673*s,0,.473,d,ocre,M.tile,-.036)
    patch(5.673*s,0,.134,d,blanco,M.tile,-.028)
  }
  if(d<20)return
  const gente=[[3,4,1.15],[9,1,1.093],[24,3,1.174],[26,5,1.114],
    [52,6,1.22],[65,8,1.13],[87,7,1.045],[99,2,1.131]]
  promenade(city,x,(u,v)=>walkLevel(city,u,v),z,Math.PI/2,d-15,1.212,
    gente.map(([p,k,v])=>[p,1+(k+2*i)%8,v]))
}

// Desde la noria se ve esta entrada de canto. El rótulo perpendicular
// anuncia el giro antes de llegar al hueco de la valla.
function lateral({m,prop,soffit,p,city,y}){
  const acero=0x223b4b
  for(const s of [-1,1]){
    const x=s*3.67
    m.box(x,2,0,.312,4.67,.393,acero,M.metal)
    prop(x,0,.243,4.51)
    for(const a of [-1,1]){
      m.box(x,2.1,a*.2,.153,3.717,.035,0x68ffff,M.lamp)
    }
  }
  m.box(0,4.103,0,7.88,1.092,.497,azul,M.metal)
  soffit(0,0,7.88,.5,3.556)
  for(const s of [-1,1]){
    const v=s*.264
    for(const h of [3.659,4.551])bulbs(m,0,h,v,7.773,.102,0xffd883)
    letters(m,s>0?'CONCIERTOS':'ATRACCIONES',[0,4.113,v],[s,0],7.18,1.138,0xfff9ec,null,M.backlit)
    m.box(3.842*s,4.131,0,.087,1.116,.542,0xffd783,M.lamp)
  }
  m.box(3.67,3.073,.448,.169,.555,2.947,acero,M.metal)
  letters(m,'CONCIERTOS',[3.767,3.078,.448],[0,-1],2.639,.472,0xffeed9,null,M.backlit)
  city.fixture(p(0,0),y+3.475,.787)
}

function zapillo(site){
  losas(site,2843,2917,626.1,632.11)
  losas(site,2904.4,2918.85,621.14,626.1)
  losas(site,2946.72,2987.67,619.69,633.04)
  losas(site,2975.2,2987.67,605,619.69)
  const {patch,x,z}=site
  for(const s of [-1,1]){
    const v=625.9-z+4.411*s
    patch(2967.195-x,v,40.95,.32,ocre,M.tile,-.036)
    patch(2967.195-x,v,40.95,.101,blanco,M.tile,-.028)
  }
  pasosFeria(site,[[2923.02,625.9,.004],[2991.78,615.54,.006],[2986,637.59,1.583]])
}

function costado(site){
  const {x,z,patch}=site
  losas(site,2984.77,2987.12,641.76,723.25)
  for(const s of [-1,1]){
    patch(2985.945-x+s*.992,682.505-z,.119,81.49,azul,M.tile,-.036)
    for(let i=0;i<11;i++)patch(2985.945-x+s*.992,644.9-z+i*7.38,.14,.471,0xffe6ad,M.lamp,-.028)
  }
}

export function* callesFeria(world){
  const {city}=world
  city.land.paint(recinto,SURFACE.plaza)
  forecourt(world,[2932,173,0],site=>losas(site,2929.81,2934.365,123.62,222),51,394)
  yield
  const ejes=[[250,252.74],[260.91,359.43],[367.67,458.19],[466.15,538.99],[547.02,633.04]]
  const cruces=[[2942,256.76,1.578],[2938,363.42,1.581],[2938,462.19,1.576],[2938,542.94,1.574]]
  for(const [i,[a,b]] of ejes.entries()){
    forecourt(world,[2938,(a+b)/2,0],site=>{
      paseo(site,a,b,i)
      if(cruces[i])pasosFeria(site,[cruces[i]])
    },(b-a)/2+11,416)
    yield
  }
  forecourt(world,[3003.66,462.556,0],site=>pasosFeria(site,[[3003.66,462.556,1.58]]),4.6,232)
  forecourt(world,[2921,620,0],zapillo,86,387)
  yield
  if(city.solarFerial && city.pistaFerial){
    forecourt(world,[2986,682,0],costado,45,282)
    forecourt(world,[2983.94,city.pistaFerial[1],-Math.PI/2],lateral,8,198)
    yield
  }
}
