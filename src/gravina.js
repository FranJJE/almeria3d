import { arcoBraulio } from './arco-braulio.js'
import { bilbaina } from './bilbaina.js'
import { forecourt } from './forecourt.js'
import { portalesGravina } from './gravina-portales.js'
import { offset, pose } from './math.js'
import { papelera } from './mobiliario.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { portalesReal } from './real-gravina.js'
import { paving, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const gris=0x424044

function pivote({m,at,prop},x,z){
  prop(x,z,.087,.766)
  at(x,z,0,()=>{
    m.post(0,.086,0,.746,.079,gris,M.metal,7,.058)
    m.post(0,.761,0,.046,.078,0xcac1b2,M.metal,7)
    m.post(0,.822,0,.076,.073,gris,M.metal,7,.061)
  })
}

function arboles(site){
  const {city,p,h,y,a}=site
  for(const s of [-1,1]){
    const x=s*2.293
    const fila=s<0?[3.971,11.967,17.402,27.086,36.57]:[5.896,12.85,19.41,26.584,33.595]
    for(const d of fila){
      const punto=p(x,-d)
      if(city.collision(...punto,.581) || city.net.surface(...punto,.529,true))continue
      const t=city.prop('tree',...punto,a,.097,3.396+site.rng()*.211)
      t.copa='naranjo'
      t.anchoCopa=1.167
      t.y=y+h(x,-d)+.092
      t.alcorque=true
    }
    for(const d of s<0?[7.817,20.33,30.593,33.551,38.431]:[3.143,9.643,16.573,22.657,29.476,36.97,38.711]){
      if(!city.collision(...p(x,-d),.432))pivote(site,x,-d)
    }
  }
  for(const [x,z] of [[-2.329,-31.97],[2.312,-15.27]]){
    site.prop(x,z,.236,1.079)
    site.m.at(pose(x,h(x,z)+.092,z),()=>papelera(site.m,0x535654,gris))
  }
  for(const [u,v] of [[-4.424,-29.22],[-4.334,-39.927],[4.327,-19.413]])
    city.fixture(p(u,v),y+h(u,v)+3.114,.484)
}

// Las fotos antiguas de los números 75 y 79 preceden a la excavación.
// El solar ocupa dos parcelas y se entra en él desde la calle Real.
function solar(site){
  const {city}=site
  const patio=[[-157.003,272.856],[-148.994,274.354],[-148.911,273.71],[-127.221,278.623],
    [-128.622,288.563],[-138.806,286.703],[-140.169,294.86],[-147.104,293.093],[-160.829,287.558]].map(([x,z])=>[x-site.x,z-site.z])
  paving(site,patio,0xb7a695,M.dirt,-.028,4.087)
  surface(site,patio,-.028)
  for(const [x,z,a,variante] of [[-151.773,276.377,.212,3],[-140.644,278.839,.275,5],
    [-131.717,280.425,-2.904,4],[-154.457,287.061,-2.756,0],[-151.317,288.021,.319,1]]){
    const cabe=[-1.42,0,1.42].every(d=>{
      const q=offset([x,z],0,d,a)
      return !city.collision(...q,1.042) && !city.net.surface(...q,1.138,true)
    })
    if(cabe)city.prop('parked',x,z,a,1.26,1.53,variante).padHeight=-.028
  }
}

export function* calleGravina(world,finca){
  const city=world.city
  const esquina=bilbaina(city,finca)
  portalesReal(city,finca)
  arcoBraulio(city,finca)
  portalesGravina(city,finca)
  yield
  const calle=city.net.names.get('Calle Gravina')?.edges.find(e=>e.len>40 && e.len<42 &&
    Math.hypot(e.a[0]+125.42,e.a[1]-314.61)<.035)
  if(!calle || !esquina)return
  const {p}=forecourt(world,[...calle.a,calle.yaw],arboles,47,194)
  const vista={key:'Bilbaina',description:'Gravina y Real · La Bilbaína',aliases:['La Bilbaína','Gravina'],
    face:[-167.76,305.571],access:p(3.43,-43.274),carAccess:p(0,-31.194),pitch:-.243,hour:15.763,
    continueOnFoot:true}
  connectStreet(city,vista,vista.carAccess,p(3.377,-31.194),p(3.37,-40.336))
  vistaBarrio(city,'Centro',vista)
  yield
  forecourt(world,[-144,283,0],solar,24,189)
}
