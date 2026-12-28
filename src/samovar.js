import { letters } from './lettering.js'
import { mul, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'

const dorado=0xe6b35a,cobre=0xc97435,oliva=0x50894b,negro=0x302427,te=0xb85009
const base=1.106,vaso=-2.934,grifo=.294,fondo=.009,alto=.155,min=.696,max=.829

// Las dos bandas del vaso corresponden al intervalo que se mide al cerrar
// el grifo. El frente queda abierto para ver la altura en los dos motores.
function cristal(m){
  for(const [h,r,c] of [[.004,.062,0x71a1ae],[.011,.059,dorado],[.166,.061,dorado]]){
    m.post(0,h,0,.005,r,c,M.metal,28)
  }
  for(const y of [fondo+min*alto,fondo+max*alto]){
    const p=a=>[.061*Math.cos(a),y,.061*Math.sin(a)]
    for(let i=0;i<24;i++)m.tube(p(i*TAU/24),p((i+1)*TAU/24),.003,.003,dorado,M.metal,5)
  }
  for(let i=0;i<16;i++){
    const a=TAU*(i+.5)/16
    m.at(pose(0,0,0,-a),()=>{
      if(Math.cos(a)<-.03)m.box(0,.086,.061,.024,.153,.002,0xb1dae2,M.glass)
      if(i%2===1)m.box(0,.084,.061,.0016,.151,.0014,0xb5e1e9,M.chrome)
      m.at(pose(0,fondo+(min+max)*alto/2,.061,0,0,.785),()=>m.box(0,0,0,.009,.009,.003,0x12837c,M.metal))
    })
  }
}

function urna(m){
  for(const [y,h,r,b,c] of [[0,.026,.188,.181,dorado],[.024,.084,.164,.099,cobre],
    [.104,.089,.092,.207,dorado],[.191,.096,.206,.244,cobre],[.284,.152,.244,.234,cobre],
    [.436,.082,.234,.169,cobre],[.517,.102,.164,.147,dorado],[.614,.039,.159,.217,dorado],
    [.652,.033,.218,.221,cobre],[.681,.061,.219,.096,dorado],[.742,.028,.096,.077,cobre]]){
    m.post(0,y,0,h,r,c,M.metal,24,b)
  }
  m.ellipsoid(0,.788,0,.034,.036,.034,negro,M.iroko,10,5)
  for(const [y,r] of [[.227,.227],[.259,.238],[.486,.199],[.499,.191],[.631,.208]]){
    m.post(0,y,0,.012,r,dorado,M.metal,24)
  }
  for(const s of [-1,1]){
    for(const y of [.274,.449])m.tube([s*.208,y,0],[s*.322,y,0],.014,.016,dorado,M.metal)
    m.post(s*.321,.259,0,.206,.022,negro,M.iroko)
  }
  m.tube([0,.34,.173],[0,.34,.426],.021,.02,dorado,M.metal,12)
  m.post(0,grifo,.409,.084,.024,dorado,M.metal,12)
  m.post(0,grifo,.409,.016,.027,negro,M.metal,12)
  m.post(0,.348,.409,.044,.008,negro,M.metal)
}

export function samovar(m,r){
  m.at(pose(0,base,vaso-.409),()=>urna(m))
  m.at(pose(0,base,vaso),()=>cristal(m))
  for(const x of [-.35,.35]){
    m.post(x,base,vaso-.039,.021,.131,dorado,M.metal,18)
    if(x>0)for(let i=-1;i<=1;i++)m.at(pose(x,.043+base,vaso-.039+i*.057,i*.06),()=>{
      m.box(0,0,0,.141,.04,.05,0xc17b2d,M.plain)
      for(let j=0;j<6;j++)m.box((j-2.5)*.021,.021,0,.013,.009,.046,j%2?0xaaba64:0xffdd9d)
    })
    else{
      m.post(x,base+.022,vaso-.043,.101,.059,0x296971,M.porcelain,12,.081)
      for(let j=0;j<13;j++)m.at(pose(x,base+.104,vaso-.043,j*2.406),()=>{
        const h=.085+(j%4)*.021
        m.tube([0,0,0],[.079,h,0],.003,.002,oliva)
        m.ellipsoid(.072,h,0,.046,.017,.025,j%3?0x90b741:oliva,M.plain,6,3)
      })
    }
  }
  letters(m,'HASTA LA CENEFA',[0,.923,vaso+.264],[1,0],1.368,.107,dorado)
  const situar=pose(r.x,r.y,r.z,r.yaw),palanca=new Mesh(),agua=new Mesh(),hilo=new Mesh()
  palanca.box(0,0,0,.146,.018,.026,negro,M.iroko)
  for(const s of [-1,1])palanca.box(s*.063,.011,0,.022,.031,.034,dorado,M.metal)
  agua.post(0,0,0,1,.057,te,M.plain,24)
  hilo.post(0,0,0,1,.006,0xe29b38,M.plain,7)
  const tubo=(y,h)=>{
    const p=pose(0,base+y,vaso)
    p[5]=h
    return mul(situar,p)
  }
  r.mobiles=[
    {mesh:palanca,motion:(t,e)=>mul(situar,pose(0,base+.391,vaso,e?.abierto?Math.PI/2:0))},
    {mesh:agua,motion:(t,e)=>e?.nivel>0 && tubo(fondo,alto*e.nivel)},
    {mesh:hilo,motion:(t,e)=>e?.abierto && tubo(fondo+alto*e.nivel,grifo-fondo-alto*e.nivel)}
  ]
}

const acertado=n=>n>=min && n<=max
function cortar(e){
  e.abierto=false
  e.detalle=1.833
  if(e.nivel>1-1e-8)e.nivel=1
  if(acertado(e.nivel))return '¡En la cenefa! Té con hierbabuena y pastelitos'
  return e.nivel<min?'Falta un poco · Prueba con otro vaso':'Por encima de la cenefa · Prueba con otro vaso'
}

export const servirTe={
  start:()=>({abierto:false,nivel:0,detalle:0}),
  action:(e,x,z)=>Math.hypot(x,z+2.661)<1.483?
    e.abierto?'Cerrar el grifo':e.nivel?'Cambiar de vaso':'Servir té':null,
  operate(e){
    if(e.abierto)return cortar(e)
    if(e.nivel){
      e.nivel=0
      e.detalle=.546
      return 'Vaso nuevo'
    }
    e.abierto=true
    e.detalle=1
    return 'Cierra el grifo entre las dos líneas doradas'
  },
  advanceMotion(e,dt,sim){
    if(!e.abierto){
      e.detalle=Math.max(0,e.detalle-dt)
      return
    }
    e.nivel=Math.min(1,e.nivel+dt/4.2)
    if(e.nivel>=1-1e-8 || !sim.roomAction)sim.announce(cortar(e))
  },
  detailView(hour,aspect){
    const c=(x,y,z)=>{
      const [a,b]=this.point(x,z)
      return [a,this.y+y,b]
    }
    return {eye:c(.135,1.33,-2.116),target:c(0,1.291,vaso),hour,inside:true,hideActor:true,
      yaw:this.yaw-.164,fov:Math.min(1.05,.566/Math.min(1,aspect))}
  }
}
