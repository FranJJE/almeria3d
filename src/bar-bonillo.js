import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { mul, offset, pose, smooth, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'

const ancho=2.411,fondo=4.624,alto=3.539
const crema=0xffefcf,blanco=0xfffaf3,teja=0xad482e,roble=0x87512c,negro=0x262525
const verde=0x245345,oro=0xc99747,acero=0xbdb9ad,patata=0xf4bc53,tomate=0xda431c

// Dos fuentes independientes. El tiempo de simulación mueve cada plato
// desde el lado de la cocina hasta el borde de la barra y permite retirarlo.
function racion(picante){
  const m=new Mesh()
  m.post(0,0,0,.043,.142,blanco,M.porcelain,20,.213)
  m.post(0,.043,0,.01,.216,crema,M.porcelain,20)
  for(let i=0;i<18;i++){
    const a=TAU*.382*i,d=.038*Math.sqrt(i)
    const x=Math.sin(a)*d,z=Math.cos(a)*d,y=.147-d*.389
    m.at(pose(x,y,z,a,i%2?.131:-.227,.168),()=>{
      m.box(0,0,0,.064,.053,.101,tint(patata,.864+.041*(i%5)),M.plaster)
      if(i<11 || i%3===0)m.ellipsoid(.011,.026,.004,.046,.017,.041,picante?0xbd1f10:tomate,M.plaster,8,4)
    })
  }
  if(picante)for(let i=-1;i<=1;i++)m.tube([.04*i,.184,-.077],[.04*i+.021,.178,.057],.014,.003,0xad150a,M.plaster,6)
  for(const s of [-1,1])m.tube([.087*s,.118,.023],[.12*s,.224,.057],.004,.003,crema,M.iroko,5)
  return m
}

function servir(r){
  const mesa=pose(r.x,r.y,r.z,r.yaw)
  r.mobiles=[0,1].map(i=>({mesh:racion(i),motion(t,e){
    const fase=e?.platos?.[i]
    if(!fase)return
    const u=smooth(0,1,fase)
    return mul(mesa,pose(.356+.523*i,1.119,-1.207+u*.536,.149*(1-u)))
  }}))
}

function taburete(m,r,x,z){
  m.post(x,.692,z,.089,.215,roble,M.iroko,14)
  for(const s of [-1,1]){
    for(const k of [-1,1])m.tube([x+s*.141,0,z+k*.141],[x+s*.104,.72,z+k*.104],.027,.023,roble,M.iroko,6)
    m.box(x,.26,z+s*.129,.279,.039,.037,roble,M.iroko)
    m.box(x+s*.129,.314,z,.037,.039,.268,roble,M.iroko)
  }
  r.block(x,z,.431,.431,.792)
}

function azulejos(m,x,z,a,w){
  m.at(pose(x,0,z,a),()=>{
    for(let i=0;i<20;i++){
      const u=i%2/2
      paño(m,0,alto*(i+.5)/20,.006,w,alto/20,blanco,M.porcelain,[u,0,u+w/.348,1])
    }
  })
}

function carta(m,x,z,a){
  m.at(pose(x,0,z,a),()=>{
    m.box(0,2.053,.066,1.788,1.301,.132,roble,M.iroko)
    paño(m,0,2.053,.144,1.691,1.206,0x252c29)
    for(const [i,t] of ['BRAVAS','TURBO','PINCHOS','LOMO'].entries()){
      const y=2.458-.272*i
      letters(m,t,[-.054,y,.164],[1,0],t.length*.154,.173,i===1?0xffbd76:blanco)
      m.tube([.588,y,.175],[.598,y,.194],.042,.042,i===1?teja:crema,M.plain,6)
    }
  })
}

function grifos(m,r){
  for(const x of [-1.528,-1.21]){
    const anillos=[[0,.102],[.038,.092],[.107,.046],[.429,.054],[.528,.093],[.595,.094],[.632,.063],[.703,.088]]
    m.loft(anillos.map(([h,a])=>[1.117+h,a,a,x,-.92]),oro,M.chrome,12)
    m.tube([x,1.68,-.92],[x,1.68,-.723],.036,.036,acero,M.chrome,8)
    m.post(x,1.568,-.727,.141,.029,acero,M.chrome,8)
    m.post(x,1.705,-.751,.161,.027,negro,M.iroko,7,.044)
    m.post(x,1.814,-.92,.025,.095,oro,M.chrome,10)
  }
  m.box(-1.369,1.127,-.732,.723,.022,.266,acero,M.chrome)
  for(let i=0;i<17;i++)paño(m,-1.671+.038*i,1.127,-.594,.019,.016,negro)
  // Servilletero, palillos y dos botes junto a la pizarra.
  m.box(1.979,1.265,-.783,.344,.298,.189,acero,M.chrome)
  m.box(1.979,1.332,-.681,.278,.091,.031,blanco,M.plain)
  m.post(1.597,1.117,-.775,.085,.048,roble,M.iroko,8)
  for(let i=-3;i<=3;i++)
    m.tube([1.597,1.162,-.775],[1.597+i*.018,1.278,-.783],.004,.003,crema,M.iroko,5)
  for(const s of [-1,1]){
    m.post(1.775+s*.094,1.117,-1.076,.226,.069,s===1?tomate:oro,M.plain,8)
    m.post(1.775+s*.094,1.338,-1.076,.104,.062,crema,M.plain,8,.014)
  }
  r.block(1.898,-.855,.817,.684,1.477)
}

function cocina(m,r){
  m.box(0,.446,-4.169,4.658,.892,.72,acero,M.metal)
  m.box(0,.92,-4.162,4.666,.072,.77,negro,M.metal)
  for(let i=0;i<2;i++){
    const x=.838+i*.818
    m.post(x,.947,-4.145,.211,.231,negro,M.metal,16,.339)
    m.post(x,1.159,-4.145,.006,.312,0xc99033,M.glass,16)
    for(let j=0;j<21;j++){
      const a=j*2.39,d=.054*Math.sqrt(j)
      m.at(pose(x+Math.sin(a)*d,1.161,-4.145+Math.cos(a)*d,a),()=>{
        m.box(0,0,0,.056,.037,.113,patata,M.plaster)
      })
    }
    m.tube([x,1.128,-3.824],[x-.094,1.19,-3.515],.038,.033,negro,M.metal,7)
  }
  m.box(1.321,2.369,-4.166,2.081,.341,.889,acero,M.metal)
  m.box(1.321,2.948,-4.298,.749,.986,.537,acero,M.metal)
  m.box(-1.584,1.846,-4.289,1.26,1.79,.571,blanco,M.metal)
  for(let k=0;k<4;k++){
    const y=1.204+k*.345
    m.box(-1.584,y,-3.988,1.133,.054,.361,acero,M.chrome)
    for(let j=-3;j<=3;j++)m.post(-1.584+j*.139,y+.03,-3.929,.232,.054,
      [teja,verde,oro,teja][(k+j+4)%4],M.metal,7)
  }
  letters(m,'BAR BONILLO',[-1.137,2.982,-4.562],[1,0],2.171,.283,verde)
  // Una cala de la costa sobre el azulejo blanco junto a la zona de servicio.
  m.at(pose(-ancho,0,-2.671,-Math.PI/2),()=>{
    paño(m,0,2.079,.054,2.684,1.416,0x78bff1)
    paño(m,0,1.686,.057,2.684,.631,0x106999)
    m.tri([-1.34,1.369,.063],[1.339,1.369,.063],[.372,1.72,.063],0xf3cb90)
    m.tri([-1.34,2.651,.066],[-1.34,1.369,.066],[.232,1.936,.066],0xad5729)
    m.tri([-1.34,2.712,.071],[-.743,1.913,.071],[.476,2.43,.071],0xd18541)
    paño(m,.669,1.889,.073,.81,.019,blanco)
  })
  r.person(-.317,-2.312,2.886,4)
}

function sala(m,r,techo){
  m.floor(0,0,0,2*ancho,2*fondo,0xcca980,M.paving,[0,0,3.8,7.3])
  techo.box(0,alto+.082,0,2*ancho+.36,.164,2*fondo+.36,crema)
  for(const s of [-1,1]){
    azulejos(techo,0,s*fondo,s<0?0:Math.PI,2*ancho)
    azulejos(techo,s*ancho,0,s*Math.PI/2,2*fondo)
    m.box(s*(ancho-.044),.578,1.974,.088,1.156,5.291,teja,M.porcelain)
    m.box(s*(ancho-.079),1.173,1.974,.158,.087,5.291,roble,M.iroko)
    for(let j=0;j<3;j++){
      const z=3.334-3.121*j
      m.box(s*.937,alto-.052,z,.416,.105,1.27,acero,M.metal)
      m.box(s*.937,alto-.117,z,.337,.026,1.199,0xffeed9,M.lamp)
    }
  }
  m.at(pose(0,0,fondo,Math.PI),()=>{
    for(const x of [-.982,1.016]){
      m.box(x,1.404,.075,1.76,2.808,.139,verde,M.metal)
      paño(m,x,1.442,.159,1.532,2.44,0xd1e4eb,M.window)
      m.box(x,1.166,.184,1.663,.067,.095,acero,M.chrome)
    }
    paño(m,-.982,2.573,.178,1.027,.326,verde)
    letters(m,'SALIDA',[-.982,2.573,.196],[1,0],.84,.213,blanco)
  })
  r.block(0,fondo-.12,ancho*2,.24)
  cocina(m,r)
  m.box(0,.51,-.915,4.813,1.02,.728,teja,M.porcelain)
  paño(m,0,.512,-.546,4.801,.986,teja,M.porcelain,[0,0,22,6])
  m.box(0,1.069,-.915,4.818,.096,.936,crema,M.marble)
  m.box(0,.858,-.542,4.812,.061,.089,roble,M.iroko)
  m.box(0,.202,-.433,4.618,.057,.063,acero,M.chrome)
  r.block(0,-2.539,2*ancho,4.263)
  for(const x of [-1.631,-.637,1.765])taburete(m,r,x,.103)
  grifos(m,r)
  carta(m,ancho,-.753,Math.PI/2)
  carta(m,-ancho,.874,-Math.PI/2)
  servir(r)
}

export function barBonillo(city,fachada,yaw,carAccess){
  const origen=offset(fachada,0,-fondo,yaw)
  registerRoom(city,districtRooms.bonillo,[...origen,1,yaw],city.land.base(...fachada)+.11,{
    name:'Bar Bonillo',label:'Bar Bonillo',title:'Bar Bonillo · Calle Granada',
    carAccess,aliases:'Café Bar Bonillo Granada 12 patatas bravas tapas turbo',
    doors:[[.982,fondo+(city.survey?.715:1.182),2.408]],w:ancho,d:fondo,h:alto,
    entry:[.948,fondo-.882,-.167,.036],exit:[.982,fondo-.263],exitDistance:1.074,
    exitAt:(x,z)=>Math.abs(x-.982)<1.041 && z>fondo-1.42?0:null,
    exitLabels:['Salir a Granada'],draw:sala,
    arrivals:{Bravas:[.611,.878,-.138,.29]},startAt:'Bravas',
    start:()=>({pedido:0,platos:[0,0]}),
    action:(e,x,z)=>x>-.269 && x<1.416 && z<1.665?
      ['Pedir bravas','Pedir las turbo','Retirar los platos'][e.pedido]:null,
    operate(e){
      e.pedido=(e.pedido+1)%3
      return ['Se recogen los platos','¡Una de bravas!','Las turbo, con más picante'][e.pedido]
    },
    advanceMotion(e,dt){
      e.platos=e.platos.map((u,i)=>i<e.pedido?Math.min(u+dt*1.548,1):Math.max(u-dt*1.719,0))
    }
  })
}
