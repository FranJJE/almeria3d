import { M } from './mesh.js'
import { localBeach } from './carmen-plan.js'
import { forecourt } from './forecourt.js'
import { ribbon, surface } from './suelo.js'

// El eje de adoquín rojizo de Isla Cristina va desde Costa del Sol
// hasta el paseo. Dejar los bordes para los alcorques y el mobiliario.
export function islaCristina(world){
  if(!world.city.survey)return
  forecourt(world,[...localBeach(-177.621,-22.184),.632],site=>{
    const {m,p,h,city,patch,prop}=site
    const losas=[[-4.2,-15.693],[4.2,-15.693],[4.2,14.116],[-4.2,14.116]]
    patch(0,-.789,8.4,29.806,0xcfcbc2,M.paving,-.026,2.27)
    surface(site,losas,-.026)
    ribbon(site,[[0,-15.572],[0,11.947],[0,14.106]],2.763,0xc17f62,M.paving,-.013)
    for(const z of [-14.951,13.376])patch(0,z,2.871,.63,0xe5bc63,M.tactile,-.002,1.66)
    for(const [x,z,r,maceta] of [[-2.832,-12.56,.783],[-2.81,-9.873,.53,true],
      [2.786,-12.421,.59,true],[2.863,-10.141,.713],[-3.242,10.104,.811],
      [2.921,12.436,.521,true],[-2.893,12.493,.592,true]]){
      if(city.collision(...p(x,z),r+.278))continue
      const base=h(x,z)-.024
      if(maceta){
        const color=z>0?0xece9d5:0x293d42
        m.post(x,base-.097,z,.948,r*.85,color,M.plaster,13,r)
        m.post(x,base+.837,z,.069,r*1.04,color,M.plaster,13)
        m.post(x,base+.899,z,.018,r*.921,0x44332a,M.dirt,12)
        for(let i=0;i<8;i++){
          const a=i*2.381
          m.ellipsoid(x+.289*Math.cos(a),base+.983+.113*i,z+.289*Math.sin(a),.438,.448,.437,
            i%2?0x688841:0x54713c,M.grass,7,4)
        }
      }else{
        m.post(x,base-.117,z,.582,r,0xf5f2e7,M.marble,20)
        m.post(x,base+.455,z,.038,r,0xfffcf4,M.marble,20,r-.043)
      }
      prop(x,z,r,maceta?1.38:.493)
    }
  },22,243)
}
