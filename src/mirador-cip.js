import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { heading, pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { observe, viewer } from './prismaticos.js'
import { recepcionCIP } from './recepcion-cip.js'
import { districtRooms, registerRoom } from './rooms.js'

const cal=0xfff5dc,metal=0x5e5853,arena=0xd0bfa5,tinta=0x393e47,ocre=0xc09966
const altura=12.27,ancho=7.231,fondo=8.294,xPuerta=4.9,zPuerta=6.275
const visor=[-5.478,6.192],ascensor=[4.452,-3.124]

// El ascensor y el desembarco se superponen en las dos plantas. La L
// mira hacia el sur sobre la baranda existente de la crujía del Pósito.
function terraza(m,lente){
  m.box(-.219,-.087,6.209,14.014,.174,4.224,arena,M.tile)
  m.box(5.193,-.088,-.147,3.187,.176,8.489,arena,M.tile)
  for(const s of [-1,1])m.box(-.222,.009,6.208+s*1.666,13.787,.016,.105,cal,M.marble)
  m.box(-1.697,.433,4.111,10.96,.908,.184,cal,M.plaster)
  m.box(-1.697,.928,4.111,10.966,.091,.265,arena,M.marble)
  m.box(3.695,.507,-.143,.19,1.103,8.511,cal,M.plaster)
  m.box(6.676,.51,1.191,.214,1.1,14.211,cal,M.plaster)
  m.box(6.676,1.087,1.191,.306,.091,14.211,arena,M.marble)
  m.box(5.16,.517,-4.303,3.011,1.081,.19,cal,M.plaster)
  for(let i=0;i<5;i++){
    const v=4.122+i*1.011
    m.box(-7.036,.566,v,.052,1.129,.052,metal,M.metal)
    if(i===4)break
    for(let j=0;j<7;j++)m.box(-7.036,.515,v+.126*(j+1),.019,.961,.019,metal,M.metal)
  }
  for(const y of [.117,1.063])m.box(-7.036,y,6.144,.071,.058,4.131,metal,M.metal)
  m.box(1.117,1.52,-.193,5.138,3.056,8.174,cal,M.plaster)
  m.box(1.117,3.083,-.193,5.317,.169,8.369,arena,M.marble)
  // Los ventanales del casetón dejan libre la esquina del mirador.
  for(let i=0;i<4;i++){
    const u=-.817+i*1.247
    paño(m,u,1.771,3.902,1.099,1.476,tinta,M.metal)
    paño(m,u,1.773,3.921,1.017,1.386,0x40525d,M.window)
    m.box(u,2.025,3.952,1.084,.062,.047,metal,M.metal)
  }
  m.box(6.052,1.478,-3.162,1.526,3.018,2.312,cal,M.plaster)
  m.box(6.052,3.013,-3.162,1.79,.187,2.538,arena,M.marble)
  m.at(pose(5.287,0,-3.162,Math.PI/2),()=>cabina(m,3))
  m.at(pose(3.802,0,1.245,-Math.PI/2),()=>{
    paño(m,0,1.673,0,2.92,.723,metal,M.metal)
    letters(m,'MIRADOR',[0,1.776,.012],[1,0],2.377,.246,cal)
    letters(m,'PLAZA VIEJA',[0,1.496,.012],[1,0],1.752,.16,arena)
  })
  m.at(pose(visor[0],0,visor[1],lente),()=>viewer(m))
  m.at(pose(-4.121,0,4.296,0),()=>{
    m.box(0,.914,0,1.816,.406,.115,tinta,M.metal)
    letters(m,'ALCAZABA',[0,.918,.063],[1,0],1.51,.162,cal)
  })
}

function cabina(m,n){
  paño(m,0,1.363,.017,1.768,2.731,tinta,M.metal)
  for(const s of [-1,1]){
    paño(m,s*.394,1.117,.035,.772,2.201,0xb1b5b3,M.metal)
    m.box(s*.687,1.13,.061,.031,2.193,.029,arena,M.chrome)
  }
  m.box(0,.021,.051,1.662,.046,.183,metal,M.metal)
  letters(m,n?'3   BAJAR':'0   MIRADOR',[0,2.476,.039],[1,0],1.276,.177,0xffd96b,null,M.backlit)
  m.box(.926,1.113,.081,.136,.305,.055,metal,M.metal)
  m.box(.926,1.113,.118,.074,.079,.024,0xffce81,M.lamp)
}

function plantas(m,r,techo){
  r.storey=0
  recepcionCIP(m,r,techo)
  m.at(pose(5.287,0,-3.162,Math.PI/2),()=>cabina(m,0))
  r.block(6.052,-3.162,1.526,2.312,3.018)
  r.storey=altura
  // Los petos también limitan el paso cuando el jugador salta.
  r.block(-1.638,-2.059,10.864,12.665,3.222)
  r.block(5.201,-6.248,3.218,4.111,1.116)
  r.block(6.922,0,.686,16.623,1.133)
  r.block(6.052,-3.162,1.526,2.312,3.018)
  r.block(-7.081,6.159,.176,4.343,1.103)
  r.block(...visor,.682,.682,1.711)
  r.block(-4.121,4.296,1.816,.12,1.117)
  r.storey=null
}

export function miradorCIP(world,puerta){
  const {city}=world,{lados,y,portal}=city.plazaVieja
  const {p,a}=lados[0],origen=p(portal.x-xPuerta,-zPuerta)
  const q=(x,z)=>p(portal.x-xPuerta+x,z-zPuerta)
  const base=y+.056,pie=q(...visor)
  const yaw=heading(pie,[-594,-60.16])
  const lente={x:pie[0],z:pie[1],y:base+altura,yaw,pitch:city.survey?-.093:-.116}
  const drawExterior=m=>m.at(pose(origen[0],lente.y,origen[1],a),()=>terraza(m,yaw-a))
  const m=new Mesh()
  drawExterior(m)
  world.attachLandmark(...origen,m,13,384,.44)
  const cerca=(u,v,[x,z],d)=>Math.hypot(u-x,v-z)<d
  const lift=(u,v,h)=>cerca(u,v,ascensor,1.625)?[...ascensor,h?0:altura]:null
  registerRoom(city,districtRooms.cip,[...origen,1,a],base,{
    name:'Centro de Interpretación Patrimonial',label:'CIP',actionIcon:'door',title:'La Plaza Vieja desde el CIP',
    aliases:'CIP terraza azotea mirador Alcazaba Plaza Vieja Plaza de la Constitución',
    carAccess:puerta.carAccess,streetWalk:puerta.streetWalk,continueOnFoot:true,
    doors:[[xPuerta,zPuerta,2.4]],exitDistance:.866,w:ancho,d:fondo,h:3.532,
    entry:[xPuerta,3.141,-.122,.023],exit:[xPuerta,4.157],
    exitAt:(u,v,h)=>!h && v>3.204 && Math.abs(u-xPuerta)<1.186?0:null,
    exitLabels:['Salir al soportal'],hint:'Junto a las escaleras, usa el ascensor para subir al mirador.',
    arrivals:{MiradorCIP:[-3.973,6.453,heading(pie,[-552,56])-a,-.064,altura]},
    exterior:h=>h===altura,level:(u,v,h)=>h,ceiling:(u,v,h)=>h?h+7.999:3.532,
    draw:plantas,drawExterior,lift,
    action(e,u,v,h){
      if(h && cerca(u,v,visor,1.962))return 'Mirar por los prismáticos'
      if(lift(u,v,h))return h?'Bajar a la recepción':'Subir al mirador'
      return null
    },
    operate(e,sim){
      const r=sim.room,p=sim.walker
      if(r.deck && cerca(...r.local(p.x,p.z),visor,1.962)){
        observe(sim,lente)
        return 'Alcazaba · Cambia el aumento con la vista'
      }
      const [u,v,h]=lift(...r.local(p.x,p.z),r.deck)
      r.deck=h
      sim.placeWalker(...r.point(u,v),r.yaw+Math.PI)
      sim.resetCamera()
      return r.deck?'Planta 3 · Sigue la terraza hacia la derecha':'Planta baja · Recepción y salida'
    }
  })
}
