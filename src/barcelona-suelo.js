import { forecourt } from './forecourt.js'
import { paving, ribbon, surface } from './suelo.js'
import { M } from './mesh.js'
import { letters } from './lettering.js'
import { papelera } from './mobiliario.js'
import { estacionLangle } from './barcelona-plan.js'

const terra=0xd39479,albero=0xd7b495,oscuro=0x886858,metal=0x3e4543

function solado(site,borde,tono,altura){
  paving(site,borde,tono,M.tile,altura,3.319,[],1.742)
  surface(site,borde,altura)
}

function estacion(site){
  const real=site.city.survey
  const borde=real?[[9.644,3.301],[6.727,2.526],[3.3,2.135],[0,2.033],[-3.4,2.341],[-6.58,2.936],[-9.68,4.125]]:
    [[9.644,8.986],[4.476,8.019],[0,7.416],[-4.45,7.601],[-9.68,8.755]]
  solado(site,[[-9.68,0],[-8.567,-4.239],[8.567,-4.239],[9.644,0],...borde],terra,.123)
  ribbon(site,borde,.196,0xbfb5a4,M.marble,.032,false,.102)
  const losa=[[-3.045,-4.019],[3.045,-4.019],[3.045,-.537],[-3.045,-.537]]
  paving(site,losa,0xd4b499,M.marble,.139,2.932)
  ribbon(site,losa,.126,oscuro,M.marble,.154,true)
  paving(site,[[-2.664,-3.93],[2.665,-3.93],[2.665,-2.36],[-2.664,-2.36]],0x62584f,M.paving,.161,1.936)
  if(real){
    // Junto a la avenida la vía ciclista pasa a medio metro de la pared.
    solado(site,[[-22.36,-13.11],[-9.68,0],[-9.68,4.125],[-12.614,2.443],
      [-13.212,.192],[-12.625,-1.839],[-13.562,-3.064],[-22.906,-12.116]],albero,.107)
    solado(site,[[9.644,0],[45.79,-38.75],[47.725,-36.867],[12.974,.987],
      [11.687,2.017],[9.644,3.301]],terra,.121)
  }else{
    solado(site,[[-22.36,-13.11],[-9.68,0],[-9.68,8.755],[-14.673,9.981],[-18.839,12.911],
      [-23.773,15.294],[-25.824,10.39],[-26.679,-5.074]],albero,.102)
    solado(site,[[9.644,0],[29.973,-21.767],[33.321,-18.484],[16.071,2.974],
      [12.452,6.327],[9.644,8.986]],terra,.104)
  }
}

function buzon(m){
  const amarillo=0xf5bd26
  m.post(0,.067,0,1.398,.336,amarillo,M.metal,16)
  m.post(0,1.43,0,.113,.38,amarillo,M.metal,16)
  m.post(0,1.54,0,.126,.352,amarillo,M.metal,16,.21)
  m.post(0,1.664,0,.063,.221,amarillo,M.metal,16,.046)
  m.box(0,1.241,.323,.413,.085,.064,metal)
  m.box(0,1.322,.337,.446,.091,.108,amarillo)
  m.box(0,.795,.332,.352,.143,.029,amarillo)
  letters(m,'CORREOS',[0,.861,.353],[1,0],.334,.076,0x184d79)
  for(const h of [.171,.248,1.034])m.post(0,h,0,.033,.345,0xc58b21,M.metal,16)
}

function esquina(site){
  const {x,z,at,prop,m}=site
  const camino=points=>points.map(([u,v])=>[u-x,v-z])
  const curva=camino([[700.858,367.483],[698.364,372.962],[698.687,374.194],[701.166,377.547],
    [703.003,380.826],[706.568,378.401],[723.721,374.527],[739.477,370.261]])
  const borde=camino([[712.217,345.637],[717.54,345.33],[709.38,362.94],[714.47,365.25],
    [713.35,368.68],[713.35,370.02],[714.4,370.87],[715.41,371.53],[716.69,371.49],
    [723.7,369.63],[725.44,370.27],[727.09,366.86],[738.45,364.27]])
  solado(site,[...borde,...curva.toReversed()],terra,.126)
  ribbon(site,curva,.179,0xc3b7a5,M.marble,.148)
  ribbon(site,borde,.382,oscuro,M.marble,.151)
  const portal=camino([[709.374,362.931],[714.475,365.247],[713.051,368.283],[707.918,365.974]])
  paving(site,portal,0xbdb0a1,M.marble,.162,2.849)
  // Buzón y cartel vertical delante del antiguo banco, fuera del eje del
  // paso de Ronda y del acceso a la delegación.
  at(-.254,4.607,.848,()=>buzon(m))
  prop(-.254,4.607,.357,1.701)
  at(-6.413,4.049,-1.999,()=>{
    m.box(0,1.398,0,1.356,2.583,.269,metal,M.metal)
    for(const s of [-1,1]){
      m.box(0,1.593,s*.14,1.207,1.983,.048,0xe4ccab,M.plaster)
      m.box(0,2.387,s*.173,1.184,.33,.014,0x753b36)
      m.box(0,1.462,s*.173,1.017,1.071,.023,0x739ab3,M.plaster)
      for(let j=-1;j<2;j++)m.box(.284*j,1.432,s*.195,.246,.561,.017,0xeee9da)
      for(let j=0;j<2;j++)m.box(0,.866-j*.115,s*.174,.794,.059,.015,0x70444b)
    }
    letters(m,'ALMERÍA',[0,2.388,.199],[1,0],.971,.193,0xfffcf4)
  })
  site.rect(-6.413,4.049,1.386,.298,2.694,-1.999)
  at(11.497,2.024,.182,()=>{
    m.post(0,.03,0,.641,.468,0x736556,M.marble,10,.643)
    m.ellipsoid(0,1.313,0,.653,.891,.688,0x446343,M.grass,9,6)
  })
  prop(11.497,2.024,.53,2.154)
}

export function acerasBarcelona(world){
  forecourt(world,estacionLangle(world.city.survey),estacion,63,321)
  if(world.city.survey){
    forecourt(world,[707,370,0],esquina,37,278)
    forecourt(world,[660,384,0],site=>{
      solado(site,[[-.567,-5.296],[1.663,-4.256],[1.84,-2.097],[.837,.618]],terra,.119)
      site.at(1.16,-1.706,-.147,()=>papelera(site.m,metal))
      site.prop(1.16,-1.706,.253,1.047)
    },6,144)
  }
}
