import { M, Mesh } from './mesh.js'
import { along, distance, heading, pose } from './math.js'
import { letters } from './lettering.js'
import { paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { balconForjado } from './casa-puche.js'
import { forecourt } from './forecourt.js'
import { edificio } from './fincas.js'
import { districtRooms, registerRoom } from './rooms.js'
import { galeriaRefugios } from './refugios-galeria.js'
import { cristalPabellon, pabellon, plantaPabellon } from './pabellon-refugios.js'
import { redGrabada } from './refugios-grabados.js'
import { plazaRefugios, vistaTamayo } from './refugios-plaza.js'

const caliza=0xe6d9bb,corten=0x84472e,antracita=0x383432,acero=0xbeb9a8
const rotulo=0xffefcd,cristal=0x587076

// La manzana del plano local comparte la planta baja con la segunda
// puerta. El hueco y el letrero que lo corona quedan entre dos ventanas.
function fincaTamayo(m,b,city,detalle){
  return volumen(m,b,city,0xf2e5cf,({w,wall,yaw,base})=>{
    wall()
    if(Math.cos(yaw)<.9)return
    for(const h of [3.27,6.712,10.088])m.box(0,h,.11,w,.164,.284,caliza,M.marble)
    if(!detalle)return
    for(const [x,ancho] of [[-3.78,1.52],[2.718,3.54]]){
      ventana(m,x,base+1.625,.063,ancho,1.737,antracita,cristal,true,Math.ceil(ancho/.785))
      reja(m,x,base+1.619,.247,ancho+.118,1.813,antracita)
    }
    for(const y of [3.592,6.875])for(const x of [-3.61,-.891,2.733]){
      ventana(m,x,y+1.139,.053,1.466,2.276,0x854e35,cristal,true,2,true)
      balconForjado(m,x,y,1.841,x===-.891?.616:.287,caliza,true,antracita)
    }
  })
}

// El ascensor ya forma parte de Pablo Cazard. Entre él y el portón
// se rebaja la cubierta de la escalera hasta rozar el suelo inclinado.
function lucernario({world,m,rect,x,y,z,a}){
  const d=8.755,r=1.36,pendiente=.253,vidrio=new Mesh(64)
  const alto=v=>2.848+v*pendiente,pie=v=>.119-v*.052
  rect(0,-d/2,2*r,d,2.973)
  const cristal=0x9cb9be,perfil=0x657876
  vidrio.at(pose(x,y,z,a),()=>{
    for(const s of [-1,1]){
      const u=s*r
      m.quad([u,-.24,0],[u,-.24,-d],[u,pie(-d),-d],[u,pie(0),0],perfil,M.metal)
      m.tube([u,pie(0),0],[u,pie(-d),-d],.069,.069,perfil,M.metal,6)
      m.tube([u,alto(0),0],[u,alto(-d),-d],.054,.054,perfil,M.chrome,6)
      m.tube([u*.817,1.197,0],[u*.817,.433,-4.338],.036,.036,acero,M.chrome,6)
      for(let i=0;i<6;i++){
        const v=-i*d/6,t=v-d/6
        vidrio.quad([u,pie(v),v],[u,pie(t),t],[u,alto(t),t],[u,alto(v),v],cristal,M.autoGlass)
        m.box(u,(alto(v)+pie(v))/2,v,.042,alto(v)-pie(v),.047,perfil,M.chrome)
        if(i<4)m.at(pose(u,(alto(v)+pie(t))/2,(v+t)/2,-s*Math.PI/2),()=>{
          redGrabada(m,0,0,.026,1.103-i*.143,.34+i,0xaab7a8,.013)
        })
      }
    }
    const l=-r-.028,w=r+.028
    vidrio.quad([l,alto(0),0],[w,alto(0),0],[w,alto(-d),-d],[l,alto(-d),-d],cristal,M.autoGlass)
    for(let i=0;i<=6;i++){
      const v=-i*d/6
      m.box(0,alto(v)-.018,v,2*w,.044,.058,perfil,M.chrome)
      if(i<6){
        const t=v-d/12
        m.at(pose(0,alto(t)+.027,t,0,-Math.atan2(1,pendiente)),()=>{
          redGrabada(m,Math.sin(i)*.428,0,0,1.273,i*.761,0xa9b8ae,.016)
        })
      }
    }
  })
  // El terreno continúa bajo el lucernario. El plano oscuro oculta
  // el enlosado de la plaza, que en este tramo gana casi medio metro.
  m.quad([-r,pie(0),0],[r,pie(0),0],[r,pie(-d),-d],[-r,pie(-d),-d],0x383936,M.metal)
  m.box(0,.248,-d,2*r,.751,.079,perfil,M.metal)
  world.attachLandmark(x,z,vidrio,11,245,0,true,true)
}

function porton(m,real){
  const marco=real?0x657876:corten
  m.box(0,1.223,.022,2.738,3.151,.214,marco,M.metal)
  m.box(0,2.777,.171,2.835,.138,.392,real?acero:caliza,M.metal)
  m.box(0,2.704,.349,2.176,.026,.057,0xffdb9c,M.lamp)
  m.box(0,1.072,.124,1.918,2.493,.071,antracita,M.metal)
  for(const s of [-1,1]){
    paño(m,s*.461,1.137,.163,.896,2.256,cristal,M.glass)
    m.box(s*.114,1.058,.226,.032,.682,.049,acero,M.chrome)
    m.box(s*.461,1.09,.187,.905,.032,.053,acero,M.metal)
    for(const x of [.943,1.319])m.box(x*s,1.401,.144,.051,2.788,.078,acero,M.chrome)
    paño(m,1.134*s,1.137,.162,.331,2.256,0x537572,M.glass)
    redGrabada(m,s*.461,1.636,.174,.824,s*.34,0xb0baad,.012)
  }
  paño(m,0,2.477,.145,2.599,.441,antracita,M.metal)
  letters(m,'REFUGIOS',[0,2.474,.167],[1,0],2.171,.346,rotulo)
}

// El plano aproximado deja el hueco en los bajos de la manzana. En el
// incluido, la salida ocupa la franja libre entre la casa y el Paseo.
function salidaTamayo(world){
  const real=world.city.survey
  const origen=real?[-6.292,342.22,-.148]:[-3.566,347.641,.026]
  if(!real){
    const b=parcela(world.city,-2.55,343.47,'')
    if(b)b.modelo=fincaTamayo
  }
  const {p,a}=forecourt(world,origen,site=>{
    if(real)lucernario(site)
    porton(site.m,real)
    site.city.fixture(site.p(0,.393),site.y+2.585,.783)
  },11,319)
  vistaTamayo(world.city,p)
  return [p(0,1.158),a]
}

export function* refugios(world){
  const {city}=world,real=city.survey
  const b=edificio(city,{barrio:'Centro',key:'Refugios',nombre:'Refugios subterráneos de Almería',
    descripcion:'Refugios de la Guerra Civil · Plaza Manuel Pérez García',
    aliases:['Refugios subterráneos de Almería','Guillermo Langle','Refugios antiaéreos'],
    real:[-58.91,-173.21,0,[2.23,11.54,-.076,5.437]],
    local:[-61.33,-170.19,3,[-3.41,2.42,-.084,3.38]],
    alto:4.618,dibuja:pabellon,portalPropio:true,hora:12})
  const vista=city.vistasBarrio?.get('Centro')?.get('Refugios')
  if(!b || !vista)return
  const f=b.plantaRefugios=plantaPabellon(city,b)
  const {access:puerta,streetWalk,carAccess,continueOnFoot}=plazaRefugios(world,b,vista)
  const entrada=real?f.yaw+Math.PI/2:f.yaw
  cristalPabellon(world,f)
  yield
  const [salida,angulo]=salidaTamayo(world)
  const mitad=along(puerta,salida,.5),giro=heading(puerta,salida),d=distance(puerta,salida)/2
  vista.roomId=districtRooms.refugio
  registerRoom(city,vista.roomId,[...mitad,1,giro],f.y-9,{
    ...galeriaRefugios,front:entrada-giro,access:vista.access,streetWalk,carAccess,continueOnFoot,
    aliases:'Puerta de Pechina refugios antiaéreos plaza Manuel Pérez García',
    doors:[[0,d,2.4,entrada-giro],[0,-d,2.4,angulo-giro,[0,-255,Math.PI,.043,9]]]
  })
  return salida
}
