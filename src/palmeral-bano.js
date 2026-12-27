import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { promenadeV } from './carmen-plan.js'

const blanco=0xfff9ec,celeste=0x5eb3d8,azul=0x227eae,acero=0xb3c3c4
const nogal=0x85563d,amarillo=0xffc91b

// Material de baño asistido aparcado en la sombra. El bastidor de tres
// ruedas y los flotadores laterales quedan a un lado del paso al mar.
function anfibia(m,tono){
  const rueda=(x,z,r)=>{
    m.tube([x-.087,r,z],[x+.087,r,z],r,r,amarillo,M.plaster,12)
    m.tube([x-.104,r,z],[x+.104,r,z],r*.417,r*.417,azul,M.rubber,9)
  }
  rueda(0,-.678,.14)
  m.box(0,.472,.034,.624,.086,.706,tono,M.cloth)
  m.quad([-.301,.47,.302],[.301,.47,.302],[.301,1.235,.545],[-.301,1.235,.545],tono,M.cloth)
  m.quad([-.301,.462,-.311],[.301,.462,-.311],[.263,.27,-.708],[-.263,.27,-.708],tono,M.cloth)
  m.box(0,.247,-.789,.534,.043,.203,celeste,M.plaster)
  for(const s of [-1,1]){
    rueda(.431*s,.325,.215)
    m.tube([s*.331,.221,.325],[s*.337,1.318,.54],.035,.035,acero,M.chrome,6)
    m.tube([s*.341,.249,.325],[s*.044,.155,-.67],.044,.044,azul,M.metal,6)
    m.tube([s*.393,.679,.385],[s*.393,.679,-.344],.094,.088,amarillo,M.plaster,9)
    m.tube([s*.367,.346,-.035],[s*.367,.665,-.035],.027,.027,acero,M.chrome,6)
  }
  m.box(0,1.317,.543,.737,.054,.072,acero,M.metal)
}

export function sombraAdaptada(zone,u){
  const {m,p,city,ground,prop,rect}=zone
  const v=promenadeV(u)+22.3
  const y=ground(u,v)+.13
  const tarima=(x,z,w,d)=>{
    for(let i=0;i<16;i++){
      const a=z+d*(i/16-.5),b=a+d/16-.013
      const pt=(s,t)=>[x+s*w*.5,ground(x+s*w*.5,t)+.13,t]
      m.quad(pt(-1,b),pt(1,b),pt(1,a),pt(-1,a),i%3?0xc1aa90:0xb29b84,M.iroko,[0,0,w/3,.273])
    }
    city.addStep(...p(x,z),w,d,zone.turn,.13,(l,r)=>ground(x+l,z+r))
  }
  // Enlazar ambas puertas de aseo con la tarima. La pasarela longitudinal
  // sigue visible entre las dos bandas y conserva su propio perfil.
  for(const s of [-1,1]){
    tarima(u+s*1.466,15.77,1.066,6.248)
    tarima(u+s*3.455,v,5.044,7.85)
  }
  for(const d of [-1,1]){
    const z=v+d*3.734
    m.box(u,y+2.688,z,12.05,.155,.171,nogal,M.metal)
    for(const i of [-5.857,-2.047,2.047,5.857]){
      m.box(u+i,y+.96,z,.128,3.456,.128,nogal,M.metal)
      prop(u+i,z,.093,2.734)
    }
    m.box(u,y+2.529,z+d*.095,12.117,.531,.063,azul,M.plaster)
    letters(m,d<0?'PUNTO DE PLAYA ACCESIBLE':'PLAYA DE EL ZAPILLO',
      [u,y+2.529,z+d*.139],[d,0],10.25,.447,blanco)
    for(const i of [-5.1,5.1])m.ellipsoid(u+i,y+2.528,z+d*.137,.168,.168,.021,amarillo,M.plaster,8,4)
    m.quad([u-6.02,y+2.733,z],[u+6.02,y+2.733,z],[u+6.02,y+3.15,v],[u-6.02,y+3.15,v],blanco,M.cloth)
    for(let j=-3;j<=3;j++)m.tube([u+1.972*j,y+2.677,z],[u+1.972*j,y+3.094,v],.048,.048,nogal,M.metal,4)
    for(let j=0;j<2;j++){
      const x=u+d*(2.714+j*1.459)
      m.at(pose(x,ground(x,v)+.133,v,.08*d),()=>anfibia(m,j?celeste:azul))
      rect(x,v,1.022,1.515,1.279)
    }
  }
  city.addCeiling(...p(u,v),12.07,7.5,zone.turn,y+2.404)
}
