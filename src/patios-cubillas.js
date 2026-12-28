import { forecourt } from './forecourt.js'
import { mata, naranjo } from './levante-jardin.js'
import { M } from './mesh.js'
import { arboles, isla, senda, solado } from './plazas.js'
import { settleGarden } from './suelo.js'

const ladrillo=0xbd754f,caliza=0xebd4b8,rojo=0xcb4f4c,blanco=0xf5edbd
const eje=[1220.925,-19.7,-.14123]

// Los pequeños jardines de cada entrante quedan separados de las bandas
// de uso común. El murete baja por tramos con el suelo de cada portal.
function jardinera({at,m,rng,rect},x,z,w,a,flores=rojo){
  const n=Math.ceil(w/2.822),d=w/n
  for(let i=0;i<n;i++){
    const u=d*(i+.5-n/2)
    at(x+u*Math.cos(a),z+u*Math.sin(a),a,()=>{
      m.box(0,.068,0,d,.767,1.016,ladrillo,M.buffBrick)
      m.box(0,.481,0,d+.013,.114,1.103,caliza,M.marble)
      m.box(0,.544,0,d-.269,.031,.804,0x765540,M.dirt)
      for(let j=0;j<3;j++)
        mata(m,(j-1)*d*.291,.583,0,.393+rng()*.151,j%2?flores:blanco,rng)
    })
  }
  rect(x,z,w,1.043,.875,a)
}

function rincones(site){
  const {m,h,rect,p,city}=site
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const x=s*13.426,z=k*13.447,a=Math.atan2(-s,k)
      jardinera(site,x,z,6.481,a,s===k?rojo:0xcd668c)
      arboles(site,[[x-s*1.522,z-k*1.522]],'naranjo',4.198)
    }
    jardinera(site,-22.058,s*6.002,6.654,Math.PI/2)
    const v=s*2.813,base=h(-21.819,v)
    m.box(-21.819,base+.541,v,.521,1.758,.497,ladrillo,M.buffBrick)
    m.box(-21.819,base+1.414,v,.599,.123,.588,caliza)
    rect(-21.819,v,.527,.511,1.493)
  }
  city.fixture(p(-21.943,.381),city.land.base(...p(-21.943,.381))+2.591,.898)
  arboles(site,[[-25.323,19.513,6.214],[-14.682,13.312,5.361],[-20.812,-13.271,6.941]])
  arboles(site,[[-21.974,17.392,7.181],[-12.76,25.615,8.52],[7.12,26.449,7.262],[15.823,26.766,6.779]])
  isla(site,[[-15.277,24.632],[-13.867,28.867],[17.182,28.863],[18.79,24.622]])
  jardinera(site,-2.163,28.346,4.511,0,0xbe4074)
  const calle=[[-24.413,-28.342],[-25.542,-22.173],[-24.559,17.236],[-18.821,20.313]]
  senda(site,calle,3.349,0xe3c7a6,M.tile,-.012)
}

function andador(site){
  const {m,h,rng,tree,p}=site
  // El paso de norte a sur ocupa el centro y deja espacio al salir
  // del banco. Los troncos existentes de la isleta conservan su lugar.
  for(const [a,b] of [[-17.527,.939],[6.862,14.934]]){
    isla(site,[[a,-25.893],[a,-23.617],[b,-23.617],[b,-25.893]])
    for(let i=a+.435;i<b;i+=1.257)
      mata(m,i,h(i,-24.331)+.148,-24.331,.483,i>1?rojo:0xfbc44d,rng)
  }
  solado(site,[[1.118,-25.937],[1.118,-21.736],[6.681,-21.736],[6.681,-25.937]],caliza,M.tile,.046)
  jardinera(site,4.052,-20.999,5.234,0,0xe47c51)
  arboles(site,[[1.451,-23.834],[6.362,-23.834]],'naranjo',4.53)
  const seat=tree(4.052,-23.225,'bench',.916)
  if(seat)seat.neighbourhood='Nueva Andalucía'
  site.banco={seat,access:p(4.052,-24.367),face:p(14.057,-20.556)}
}

function pasaje(site){
  const {p,tree}=site
  for(const s of [-1,1])jardinera(site,7.196*s,-3.428,6.573,0)
  arboles(site,[[-11.805,-2.799,5.606],[-5.197,2.447,6.23],[4.07,2.357,6.014],[12.409,-2.832,6.386]])
  arboles(site,[[-2.81,-2.859],[2.631,-2.813]],'naranjo',3.981)
  const seat=tree(0,-3.213,'bench',.916,Math.PI)
  if(seat)seat.neighbourhood='Nueva Andalucía'
  site.banco={seat,access:p(0,-2.115),face:p(-7.824,4.832)}
}

export function* patiosCubillas(world){
  const {city}=world,primero=city.streetProps.length
  if(city.survey){
    forecourt(world,eje,rincones,43,207)
    yield
    const {p}=forecourt(world,[1148.502,-8.946,-.14],site=>{
      const {tree}=site
      for(const x of [-9.915,-2.613,5.408,13.153,20.241]){
        naranjo(site,x,5.386,.891)
        jardinera(site,x,5.494,4.687,0)
      }
      tree(16.527,2.635,'lamp',5.417)
      tree(26.472,-8.61,'tree',7.225)
      tree(27.714,5.626,'tree',6.412)
    },32,186)
    city.fixture(p(16.527,2.635),city.land.base(...p(16.527,2.635))+5.218,.873)
    yield
    forecourt(world,[1195.1,-66.64,-.142],site=>{
      const {tree}=site
      for(const s of [-1,1]){
        jardinera(site,-1.34,s*5.484,5.767,Math.PI/2)
        isla(site,[[-9.838,5.451*s],[-4.523,5.451*s],[-4.523,12.363*s],[-9.838,12.363*s]])
        tree(-6.526,s*8.944,'tree',7.165)
        tree(-2.127,s*11.412,'cypress',5.588)
      }
      tree(-4.171,2.961,'lamp',5.221)
      senda(site,[[-3.889,18.792],[-4.593,.351],[-.013,-.092]],2.721,0xe6cfb2,M.tile,.028)
    },24,231)
    yield
  }
  const {banco}=city.survey?forecourt(world,eje,andador,37,177):
    forecourt(world,[1252.653,8.781,.011],pasaje,17,171)
  settleGarden(city,primero)
  return banco
}
