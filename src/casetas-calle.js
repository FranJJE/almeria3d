import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { forecourt } from './forecourt.js'
import { surface } from './suelo.js'
import { table, cafePair } from './merenderos.js'
import { promenade } from './paseantes.js'

// La banda exterior enlaza con las losas de la portada. Las dos mitades
// se encuentran en la mediatriz de las parcelas contiguas.
export const cotaCalle=-.055
const mitad=13.236,largo=19.68,granate=0x613231,laton=0xd6ac60,hueso=0xfff7de

// Banda plegada de luces verdes y azules suspendida sobre la calle.
// La franja brillante sigue el zigzag exterior y cada doblez interior.
function luces(m){
  const perfil=(a,b,c,d)=>{
    const l=Math.hypot(c-a,d-b),u=.035*(b-d)/l,v=.035*(c-a)/l
    for(const z of [-.017,.017])
      m.quad([a-u,b-v,z],[c-u,d-v,z],[c+u,d+v,z],[a+u,b+v,z],hueso,M.lamp)
  }
  for(let k=-8;k<8;k++){
    const x=k*.542,r=x+.542,y=k%2?7.773:8.412,h=k%2?8.412:7.773
    m.quad([x,y-1.742,0],[r,h-1.742,0],[r,h,0],[x,y,0],k%2?0x37c28e:k%3?0x91e7cf:0x539eee,
      M.bulbs,[0,0,6,17])
    perfil(x,y,r,h)
    perfil(x,y-1.742,r,h-1.742)
    if(k%2)perfil(x,y,r,h-1.742)
    else perfil(r,h,x,y-1.742)
  }
  perfil(-4.336,6.67,-4.336,8.412)
  perfil(4.336,6.67,4.336,8.412)
}

export function arcoFerial({m,p,h,prop,city},u,v){
  m.at(pose(u,0,v,Math.PI/2),()=>{
    for(const s of [-1,1]){
      const x=6.817*s,y=h(u,v+x)
      m.post(x,y-.273,0,9.241-y,.087,granate,M.metal,6)
      m.post(x,y-.153,0,.382,.181,granate,M.metal,7)
      prop(u,v+x,.119,8.974)
      m.tube([x,8.911,0],[4.32*s,8.39,0],.021,.021,granate,M.metal,4,false)
      m.tube([x,5.02,0],[4.365*s,5.97,0],.018,.018,granate,M.metal,4,false)
      m.tube([x,1.598,0],[5.387*s,2.619,0],.047,.047,granate,M.metal,5,false)
      const brazo=k=>[s*(5.689-2.505*(1-Math.cos(k*.213))),y-.174+6.721*Math.sin(k*.213),0]
      for(let k=0;k<7;k++)m.tube(brazo(k),brazo(k+1),.072,.071,granate,M.metal,5,false)
      prop(u,v+5.689*s,.087,4.213)
      const [a,b]=brazo(7)
      m.box(a,b,0,.652,.136,.253,granate,M.metal)
      m.box(a,b-.092,0,.573,.078,.199,0xffd393,M.lamp)
      city.fixture(p(u,v+a),city.land.base(...p(u,v+a))+6.395,.734)
    }
    luces(m)
  })
}

// En La Pita los cordones se quedan junto a las alas del porche, sin
// cruzar las salidas. En la Municipal las dos mesas dan a la terraza.
function terraza({m,p,h,rect,city,y,a},pita){
  for(const s of [-1,1]){
    if(pita){
      const x=s*3.728
      for(const v of [14.681,17.218]){
        const b=h(x,v)+cotaCalle
        m.post(x,b,v,.074,.177,0x35312d,M.metal,7)
        m.post(x,b,v,.993,.038,0x35312d,M.metal,6)
        m.post(x,b+.944,v,.085,.067,laton,M.metal,7)
      }
      const cabo=k=>[x,h(x,14.681+2.537*k)+.844-.116*Math.sin(k*Math.PI),14.681+2.537*k]
      for(let k=0;k<5;k++)m.tube(cabo(k/5),cabo((k+1)/5),.03,.03,granate,M.cloth,5,false)
      rect(x,15.95,.229,2.737,.981)
    }else{
      const u=s*5.927,v=16.722,b=h(u,v)+cotaCalle
      m.at(pose(u,b,v),()=>table(m,laton,0,1,laton))
      rect(u,v,.986,2.054,1.533)
      cafePair(city,p(u,v),y+b,a,s>0?6:2,s+2.521)
    }
  }
}

export function calleCasetas(world,origen,fondo,pita){
  const {city}=world
  const dibujar=()=>forecourt(world,origen,site=>{
    const {patch,p,a}=site
    const centro=fondo+largo/2
    patch(0,centro,2*mitad,largo,0xc3b5a1,M.paving,cotaCalle,4.254)
    surface(site,[[-mitad,fondo],[mitad,fondo],[mitad,fondo+largo],[-mitad,fondo+largo]],cotaCalle)
    for(const v of [18.649,29.904]){
      patch(0,v,2*mitad,.494,0x8e7564,M.tile,-.047)
      patch(0,v,2*mitad,.181,0xe6d4af,M.tile,-.042)
    }
    // Alcorques a ras de las losas alrededor del arbolado ya existente.
    const [x,z]=p(0,centro)
    for(const pie of city.features.scan(x-17,z-17,x+17,z+17)){
      if(pie.type!=='tree' && pie.type!=='palm')continue
      const [u,v]=offset([0,0],pie.x-x,pie.z-z,-a)
      if(Math.abs(u)>mitad-.572 || Math.abs(v)>largo/2-.572)continue
      patch(u,v+centro,1.09,1.09,0x92745f,M.tile,-.036)
      patch(u,v+centro,.857,.857,0x55422e,M.dirt,-.028)
    }
    arcoFerial(site,-11.528,centro)
    terraza(site,pita)
    promenade(city,x,(u,v)=>city.land.base(u,v)+cotaCalle,z,a,17.716,1.421,
      pita?[[1.27,5,1.13],[8.65,7,1.12],[23.87,2,1.21],[33.5,6,1.04]]:
        [[4.13,8,1.32],[15.27,3,1.14],[28.15,9,1.11],[37.634,1,1.26]])
  },41,246)
  if(world.aplazados)world.aplazados.push(dibujar)
  else dibujar()
}
