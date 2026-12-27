import { places } from './almeria.js'
import { flag } from './brisa.js'
import { boulder } from './coast.js'
import { linkFootpaths } from './enlaces-pie.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { along, heading, nearest, offset, pose, random, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { agave } from './nature.js'
import { districtView } from './parcelas.js'
import { connectStreet, walkingPath } from './paseos.js'
import { telescope } from './prismaticos.js'
import { roquedo } from './san-telmo-rocas.js'
import { ascent, barandaRamal } from './subida.js'
import { walkway } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const brass=0xb88240,blue=0x1e5066,cream=0xf5ebd4,brick=0xb24730,sand=0xdfbd8b
const iron=0x404c50,oak=0x936448
const radius=7.39
const tip=(a,r,y)=>[Math.sin(a)*r,y,-Math.cos(a)*r]

function compass(m){
  const ring=(r1,r2,y,color,n=80)=>{
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n
      m.quad(tip(a,r1,y),tip(b,r1,y),tip(b,r2,y),tip(a,r2,y),color,M.plaster,undefined,UP)
    }
  }
  ring(4.327,4.876,.008,blue)
  ring(4.88,5.041,.008,brass)
  ring(3.183,3.271,.008,brick)
  ring(3.022,3.145,.008,blue)
  for(let i=0;i<16;i++){
    const a=TAU*i/16,major=i%4===0
    const l=tip(a+(i%2?.115:.404),i%2?1.411:1.04,.013)
    const r=tip(a-(i%2?.115:.404),i%2?1.411:1.04,.013)
    const top=tip(a,major?4.186:i%2?2.206:2.923,.013)
    const centre=[0,.013,0]
    m.tri(l,top,centre,i%2?brass:cream,M.plaster,UP)
    m.tri(centre,top,r,i%2?brick:i?blue:brick,M.plaster,UP)
    for(let k=0;k<4;k++){
      const b=a+k*TAU/64
      m.quad(tip(b-.009,4.404,.014),tip(b+.009,4.404,.014),tip(b+.009,k?4.597:4.772,.014),
        tip(b-.009,k?4.597:4.772,.014),cream,M.plaster,undefined,UP)
    }
    if(major)letters(m,'NESO'[i/4],null,null,1,.778,blue,
      (u,v)=>[u+Math.sin(a)*5.651,.014,-v-Math.cos(a)*5.651])
  }
  m.post(0,0,0,.026,.713,brass,M.metal,28)
  m.post(0,.026,0,.012,.625,blue,M.plaster,28)
  m.post(0,.036,0,.011,.429,cream,M.plaster,16)
  m.post(0,.041,0,.021,.172,brick,M.plaster,12)
}

function deck(m,city,x,y,z){
  const pt=(a,r)=>offset([x,z],0,-r,a)
  const count=48
  m.post(0,-.873,0,.851,radius,sand,M.ashlar,count)
  for(let i=0;i<count;i++){
    const a=i*TAU/count,b=(i+1)*TAU/count
    const points=[[0,0,0],tip(a,radius,0),tip(b,radius,0)]
    const start=m.n
    for(const p of points)m.vertex(p,UP,0xf2d5a5,M.paving,p[0]/4.813,p[2]/4.813)
    m.index(start,start+2,start+1)
    if(i>26 || i<(city.survey?8:2))continue
    const w=2*radius*Math.sin(Math.PI/count),angle=(a+b)*.5
    const r=radius-.25
    const [u,v]=pt(angle,r)
    city.solid(u,v,w,.319,angle,1.095)
    m.at(pose(u-x,0,v-z,angle),()=>{
      m.box(0,.183,0,w,.384,.392,0xeecea2,M.ashlar)
      m.box(0,.391,0,w+.022,.072,.428,cream,M.plaster)
      m.box(0,.743,0,.061,.678,.061,iron,M.metal)
      for(const h of [.598,.802,1.073]){
        const cap=h>1
        m.box(0,h,0,w,cap?.081:.025,cap?.136:.034,cap?oak:iron,cap?M.iroko:M.metal)
      }
    })
  }
  city.addStep(x,z,2*radius,2*radius,0,y,(u,v)=>u*u+v*v<radius*radius?0:null)
  compass(m)
}

function roughGround(m,city,x,z){
  const r=random(83723)
  for(let i=0;i<67;i++){
    const a=.136+r()*3.233,d=radius+.51+r()*5.916
    const [u,v]=offset([x,z],0,-d,a)
    if(city.collision(u,v,.372) || city.net.surface(u,v,.358) || city.stepAt(u,v)!=null)continue
    const y=city.land.triangleHeight(u,v)-.189,s=.62+r()*.715
    if(i%4===0)agave(m,u,y+.066,v,s*1.434,r,true)
    else boulder(m,u,y-.116,v,s,s*(.42+.513*r()),s*.847,r,true,0xc79972)
  }
}

function signal(m,city,x,y,z){
  if(city.collision(x,z,.522)||city.net.surface(x,z,.39))return
  city.prop('wall',x,z,0,.236,6.178)
  m.at(pose(x,y,z,.221),()=>{
    m.post(0,-.338,0,.782,.396,sand,M.ashlar,10,.323)
    m.post(0,.418,0,6.321,.065,iron,M.metal,9,.036)
    m.ellipsoid(0,6.762,0,.08,.102,.08,brass,M.metal,7,5)
    for(const k of [3.122,4.612,6.224])m.post(0,k,0,.094,.069,brass,M.metal,7)
    flag(m,0,6.579,0,1.943,1.116,[brick,cream,brick])
    flag(m,0,4.871,0,1.717,.793,[blue],{pointed:true})
  })
}

// El ramal de juego bordea el recinto. En el plano aproximado el corte
// del acantilado obliga a llevar la rosa a la cara oeste del promontorio.
function explanada(world,base,{hasta,ramal}){
  const {city}=world,real=city.survey
  const x=real?-2495.237:-2526.65,z=real?1295.81:1297.758
  const y=base+.043,m=new LandmarkMesh()
  const giro=real?[[-2485.742,1275.511],[-2484.961,1283.645],[-2488.15,1290.179]]:[[x,1270]]
  const entrada=offset([x,z],0,.246-radius,heading([x,z],giro.at(-1)))
  const recorrido=[hasta[ramal],...giro,entrada]
  const suelo={city,m,a:0,p:(x,z)=>[x,z],h:()=>0,y:base,on:(x,z,h)=>[x,base+h,z]}
  const bordes=walkway(suelo,recorrido,2.173,0xe7d0ac,M.paving,.029)
  if(real)barandaRamal(city,m,bordes,base+.029)
  m.at(pose(x,y,z),()=>deck(m,city,x,y,z))
  const ferry=[-561,935]
  const yaw=heading([x,z],ferry)
  const viewer=telescope(city,m,x+Math.sin(yaw)*5.642,y,z-Math.cos(yaw)*5.642,yaw,.027)
  signal(m,city,x-4.431,y,z+4.806)
  roughGround(m,city,x,z)
  world.attachLandmark(x,z,m,46,984,.332)
  const sight=offset([x,z],0,4.727,yaw)
  const bahia={key:'Bahia',description:'Rosa de los vientos',access:sight,face:ferry,pitch:.11}
  const paseo=[...hasta.slice(0,ramal),...recorrido,[x,z]]
  return {paseo,bahia,viewer,mirador:[x-1.11,z+2.568]}
}

// El navegador deja el coche al pie de la subida y distingue la última
// escalinata del paseo exterior. Volver de la reja no atraviesa la batería.
export function* lookout(world){
  const {city}=world,site=city.beacons?.[0]
  if(!site || !city.survey && city.map.source!=='local')return
  const centro=[site[0],site[2]],base=city.land.base(...centro)
  const camino=yield* ascent(world,centro,base)
  if(!camino)return
  const {hasta,salida,escalera,fin}=camino
  const {paseo,bahia,viewer,mirador}=explanada(world,base,camino)
  const rocas=new LandmarkMesh()
  roquedo(city,rocas,centro,camino)
  world.attachLandmark(...centro,rocas,138,773,.147,false)
  yield
  const carAccess=hasta[0]
  const subida={key:'Subida',description:'Escalinata de San Telmo',access:salida,face:escalera,pitch:-.365}
  const reja={key:'Reja',description:'Vista desde la reja del fortín',access:fin,face:hasta.at(-1),pitch:.223}
  const angles=[subida,reja,bahia,viewer].filter(Boolean)
  const access=city.survey?along(hasta[25],hasta[26],.226):hasta.at(-2)
  const entrada={...places[17],p:centro,access,face:centro,pitch:city.survey?-.195:-.261,
    roadside:[...escalera,city.survey?-.17:-.289]}
  city.entrances.set(17,entrada)
  districtView(city,'Barranco Caballar','Mirador de San Telmo',mirador,centro,-.126,
    {aliases:'mirador faro de san telmo fortin brujula bahia prismaticos',angles})
  const vista=city.districtViews?.get('Barranco Caballar')
  const conecta=(v,path)=>{
    v.carAccess=carAccess
    v.continueOnFoot=true
    connectStreet(city,v,...path)
  }
  // El punto de llegada a la curva pertenece también al trayecto de
  // la reja. Así la vuelta hacia el mirador comparte ese mismo cruce.
  const tramo=city.survey?[...hasta.slice(0,26),access,...hasta.slice(26)]:hasta
  conecta(entrada,tramo.slice(0,tramo.indexOf(access)))
  conecta(subida,[carAccess])
  conecta(reja,tramo)
  for(const v of [vista,bahia,viewer])if(v)conecta(v,paseo)
  // El paseo arranca a pie de escalera, ya fuera de la carretera. El
  // último tramo solo lleva al exterior de la reja. El mirador se gana
  // por el otro brazo, desde el rellano que comparten los dos itinerarios.
  const guiado=walkingPath(salida)
  guiado.leg('Subida a San Telmo',...tramo.slice(1,-1))
  guiado.leg('Escalera del fortín',tramo.at(-1),fin)
  const ruta={points:guiado.points,edges:guiado.edges,activity:'PaseoSanTelmo',
    from:'Subida a San Telmo',to:'Reja del fortín',
    hint:'Sube por los descansillos hasta los últimos 22 peldaños. La reja queda cerrada. Vuelve al desvío para ir al mirador',
    aliases:'faro de San Telmo castillo fortín escalera barranco Caballar bahía'}
  subida.parkWalk=reja.parkWalk=ruta
  const enlace=walkingPath(carAccess)
  enlace.leg('Subida a San Telmo',salida,...tramo.slice(1,tramo.indexOf(access)+1))
  entrada.streetWalk.leadIn=enlace
  const rutas=[entrada,vista,...angles].filter(Boolean).map(v=>v.streetWalk)
  const cruce=(x,z)=>nearest(x,z,carAccess,salida).d<2.32
  yield* linkFootpaths(city,[ruta],[],rutas,cruce)
  vistaBarrio(city,'Barranco Caballar',{key:'LuzFaro',description:'El faro de San Telmo al anochecer',
    access,face:centro,pitch:entrada.pitch,hour:20.81,carAccess,streetWalk:entrada.streetWalk,continueOnFoot:true,
    aliases:'fortín faro luz linterna castillo de San Telmo de noche'})
}
