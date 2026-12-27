import { places } from './almeria.js'
import { edificio } from './fincas.js'
import { cuarterones, maceta, volumen } from './levante-arquitectura.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { coolingShade, panel, windowFrame } from './viviendas.js'

const cal=0xfff9ea,azul=0x255e74,metal=0x39362f
const cales=[0x5798ad,cal,0xdd735e,0xeab54f,0x78a994,0xedc099]
const puertas=[0x2d6369,0x3e5b74,0x863e30,0x936138]

// La calle de las Conchas del plano aproximado conserva sus pendientes
// y solares. Las casas se escalonan con la rasante de cada puerta.
function casitas(semilla){
  return (m,b,city,detalle,frente)=>{
    const y=city.land.base(b.cx,b.cz),pisos=b.height>5?2:1
    return volumen(m,b,city,cal,({x,z,w,low,i,yaw,wall})=>{
      const cota=u=>city.land.base(...offset([x,z],u,0,yaw))-y
      const n=Math.max(1,Math.floor(w/4.133)),d=w/n
      for(let j=0;j<n;j++){
        const k=semilla+7*j+3*i,u=(j+.5-n*.5)*d,c=cales[k%6],carpinteria=puertas[k%4]
        const base=cota(u),techo=Math.max(b.height,base+pisos*3.294)+.237*(k%3)
        wall(u-d/2,u+d/2,low,techo,c)
        panel(m,u,low,.018,d,base+.729-low,k%3?azul:0x9d694a,M.plaster)
        m.box(u,techo-.071,0,d,.137,.349,cal,M.plaster)
        if(techo>b.height)m.box(u,(b.height+techo)/2,-.102,d,techo-b.height,.184,c,M.plaster)
        if(i!==frente && city.buildingAt(...offset([x,z],u,.493,yaw),.08))continue
        for(let l=0;l<pisos;l++)for(const s of [-1,1]){
          const a=u+d*.236*s,t=l?techo-3.437:cota(a)
          if(!l && s<0 && (i===frente || j===0)){
            panel(m,a,t-.244,.021,1.279,2.663,cal,M.plaster)
            cuarterones(m,a,t-.112,.036,1.094,2.363,carpinteria,detalle)
            m.box(a,t+2.432,.141,1.548,.156,.386,cal,M.plaster)
            continue
          }
          panel(m,a,t+.759,.03,1.406,1.769,cal,M.plaster)
          if(!detalle){
            panel(m,a,t+.888,.046,1.16,1.512,0x375261,M.window)
            continue
          }
          windowFrame(m,a,t+.868,.048,1.145,1.511,k+l)
          if(l && k%2===0)coolingShade(m,a,t+2.55,.059,1.499,carpinteria,1.02)
          else{
            panel(m,a,t+.826,.221,1.245,1.517,metal,M.rail,[0,0,1.275,1])
            m.box(a,t+.773,.139,1.406,.137,.321,cal,M.marble)
            if(k%2===0)maceta(m,a+.093,t+.833,.247,.131)
          }
        }
      }
    })
  }
}

export function conchas(city){
  const casas=[[-1145.85,99.03,2],[-1149.32,81.11,2],[-1129.4,113.99,2],
    [-1173.79,109.33,0],[-1172.82,93.27,0],[-1164.38,138.31,0]]
  for(const [j,local] of casas.entries())edificio(city,{local,dibuja:casitas(3*j+2)})
  const p=(u,v)=>offset(places[20].access,u,v,-.502)
  const llegada={...places[20],access:p(-2.191,-4.629),face:p(22.5,.638),pitch:-.132,
    carAccess:places[20].access,description:'Calle de las Conchas'}
  connectStreet(city,llegada)
  city.entrances.set(20,llegada)
}
