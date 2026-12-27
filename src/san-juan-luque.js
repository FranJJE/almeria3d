import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { rotuloPasaje } from './vistas-barrio.js'

const gris=0x9b918a,hierro=0x39383a,piedra=0xc4b49f

function jardinera({at,m,prop},x){
  at(x,.553,0,()=>{
    m.post(0,.021,0,.409,.394,hierro,M.metal,14,.552)
    m.post(0,.383,0,.104,.592,0x3f433f,M.metal,14,.639)
    m.post(0,.477,0,.031,.573,0x554432,M.dirt,14)
    for(let i=0;i<14;i++){
      const a=i*2.39
      m.at(pose(0,.496,0,a),()=>{
        const h=.126+.149*(i%3)
        m.tube([0,0,.104],[0,h,.441],.061,.012,i%2?0x5c7738:0x647844,M.grass,5)
      })
    }
  })
  prop(x,.553,.547,.511)
}

function pasoLuque(site){
  const {p,city}=site
  // La acera se ensancha después de la esquina de San Juan. El eje
  // peatonal y las dos líneas de arbolado mantienen su pendiente.
  const planta=[[-20.146,-.079],[-15.898,-.079],[9.95,-.079],[12.991,.186],
    [25.493,2.526],[26.181,10.177],[-20.818,9.636],[-21.286,1.796]]
  solado(site,planta,0xaaa19b,M.tile,.021,3.874)
  ribbon(site,[[-21.137,2.122],[-19.567,1.254],[11.731,1.254],[25.479,3.432]],
    .146,piedra,M.marble,.026)
  for(const z of [4.996,8.589])
    ribbon(site,[[-20.821,z],[26.007,z+.339]],.112,gris,M.granito,.025)
  for(const s of [-1,1])ribbon(site,[[s*3.073,.04],[s*3.073,5.057]],.139,piedra,M.marble,.028)
  rotuloPasaje(city,'Casco histórico','Calle General Luque',p(-19.373,6.214),p(27.063,7.187),5.488)
}

// La fila de bolardos de San Juan queda al oeste de la calzada. Se
// interrumpe en la entrada a la peatonal y al salir de la churrería.
function sanJuan(site){
  const {m,at,prop,city}=site
  for(const [x,z] of [[-657.147,149.168],[-656.622,151.303],[-656.066,153.472],
    [-655.536,155.669],[-654.983,157.836]]){
    at(x+656,z-151,0,()=>{
      m.post(0,.021,0,.888,.059,hierro,M.metal,8,.052)
      m.post(0,.84,0,.053,.058,0xb6b8ad,M.metal,8)
    })
    prop(x+656,z-151,.066,.904)
  }
  city.net.assignCrossings([[-649.664,148.433],[-657.896,140.276]])
}

export function* generalLuque(world,templo){
  const {p,yaw}=templo,real=!!world.city.survey
  forecourt(world,[...p(0,0),yaw],site=>{
    if(real)pasoLuque(site)
    else solado(site,[[-4.868,0],[4.868,0],[4.868,2.018],[-4.868,2.018]],gris,M.tile,.021,3.277)
    for(const s of [-1,1]){
      jardinera(site,s*3.625)
      const q=p(s*(real?6.534:3.789),.351)
      site.city.fixture(q,templo.base+9.637,.925)
      site.m.box(s*(real?6.534:3.789),9.638,.177,.432,.121,.381,hierro,M.metal)
      site.m.box(s*(real?6.534:3.789),9.576,.249,.328,.04,.206,0xffddb5,M.lamp)
    }
  },real?38:14,192)
  yield
  if(real)forecourt(world,[-656,151,0],sanJuan,12,168)
}
