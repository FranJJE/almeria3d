import { forecourt } from './forecourt.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'

// En el plano incluido se conservan las palmeras del patio entre los
// números 1 y 5. El seto va detrás del banco, lejos de la salida de los taxis.
export function jardinDarrical(world){
  const real=!!world.city.survey
  // En el plano aproximado hay una calle oblicua por la parte de atrás.
  // El extremo oeste de la jardinera sigue ese bordillo.
  const origen=real?[1391.78,725.31,-.071]:[1299.7,762.22,-.103]
  const ancho=real?20.75:9.76,fondo=real?3.544:1.88
  const borde=fondo/2,v=borde+.66,u=real?-3.091:-2.474
  const g=forecourt(world,origen,site=>{
    const {m,a,city,tree,p,h,rect,rng}=site
    const paseo=real?2.699:2.372,centro=borde+paseo/2-.1185
    site.patch(0,centro,ancho+1.483,paseo,0xdec9ae,M.paving,.029)
    city.addStep(...p(0,centro),ancho+1.483,paseo,a,site.y+.032)
    m.box(0,.026,0,ancho,.653,fondo,0xd4ad79,M.plaster)
    m.box(0,.37,0,ancho+.064,.115,fondo+.061,0xffe6c1,M.marble)
    m.box(0,.428,0,ancho-.312,.057,fondo-.318,0x7d5236,M.dirt)
    for(const x of real?[-8.421,-.094,5.587]:[-3.224,2.961]){
      const t=tree(x,.138,'tree',6.82)
      if(t)Object.assign(t,{copa:'ficus',poda:true,anchoCopa:3.47})
    }
    rect(0,0,ancho,fondo,.592)
    const n=Math.floor(ancho/.491)
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*(ancho-.518)/n
      const color=tint(0x578044,rng()*.419+.786)
      m.ellipsoid(x,.578,.085,.656,.528+rng()*.234,borde-.251,color,M.grass,7,4)
      if(i%3!==0){
        const z=borde-.347
        m.ellipsoid(x,.652,z,.417,.311,.354,0x346440,M.grass,6,3)
        m.ellipsoid(x,.857,z+.021,.234,.149,.209,i%4?0xdb4652:0xffe8be,M.plain,6,3)
      }
    }
    const asiento=city.prop('bench',...p(u,v),a+Math.PI,.468,.949)
    asiento.neighbourhood='Ciudad Jardín'
    asiento.y=site.y+.034
    asiento.finish={family:'forja',paint:0x27463b}
    rect(u,v,1.937,.583,.94)
    site.asiento=asiento
    for(const x of real?[-8.947,7.44]:[3.56]){
      const z=borde+.47
      const farol=tree(x,z,'lamp',4.831)
      if(farol)farol.finish={family:'forja',paint:0x31403c}
    }
    // Alcorques y pavimento de acceso a las dos escaleras del bloque oeste.
    if(!real)return
    site.patch(-15.247,-11.973,4.728,29.24,0xdcc5a8,M.paving,-.058)
    for(let j=0;j<5;j++){
      const x=-12.211,z=-j*5.594
      const t=tree(x,z,'tree',4.97)
      if(!t)continue
      Object.assign(t,{copa:'naranjo',anchoCopa:1.877})
      m.at(pose(x,h(x,z),z),()=>{
        m.box(0,-.076,0,1.728,.18,1.723,0xe8c698,M.marble)
        m.box(0,.019,0,1.57,.034,1.568,0x735b42,M.dirt)
      })
    }
  },35,215)
  return {key:'PlazaNino',description:'Banco de la plaza del Niño Jesús',hour:17.125,
    aliases:'500 Viviendas Darrícal jardín',seat:g.asiento,access:g.p(u,v+.969),
    face:g.p(u+8.74,v+13),pitch:.237,continueOnFoot:true}
}
