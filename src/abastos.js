import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, TAU } from './math.js'
import { portadaMercado } from './portada-mercado.js'
import { islasMercado } from './puestos-mercado.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh, masonry } from './architecture.js'
import { mercadoCentral } from './mercado-central.js'
export { pavia } from './pavia.js'

const block=0xeed4a9,iron=0x304846,zinc=0x788b86
function abundance(m){
  // Robed figure at the ridge carrying a basket. Dimensions in local metres.
  const col=0xb5b4a1,shade=0x878e80
  m.post(0,0,0,.33,.684,block,M.plaster,8,.596)
  m.post(0,.33,0,1.12,.581,col,M.plaster,10,.342)
  for(let i=0;i<12;i++){
    const c=Math.cos(TAU*i/12),s=Math.sin(TAU*i/12)
    m.tube([.56*c,.36,.56*s],[.25*c,1.71,.25*s],.076,.042,shade,M.plaster,5,false)
  }
  m.ellipsoid(-.04,1.57,0,.353,.557,.32,col,M.plaster)
  m.ellipsoid(-.07,1.98,.082,.406,.324,.282,col,M.plaster)
  m.post(-.067,2.13,.044,.268,.163,col,M.plaster)
  m.ellipsoid(-.114,2.562,.1,.243,.342,.254,col,M.plaster)
  m.ellipsoid(-.129,2.675,0,.27,.273,.245,shade,M.plaster)
  m.ellipsoid(-.077,2.536,.335,.064,.078,.073,col,M.plaster)
  for(const s of [-1,1]){
    m.tube([s*.31,2,.07],[s*.55,1.47,.239],.151,.113,col,M.plaster,7)
    m.tube([s*.55,1.47,.239],[s*.262,1.476,.641],.121,.094,col,M.plaster,7)
  }
  m.post(0,1.31,.53,.392,.237,shade,M.plaster,9,.454)
  m.post(0,1.69,.53,.087,.468,col,M.plaster)
  for(let i=0;i<7;i++)m.ellipsoid(Math.cos(i)*.27,1.783,.53+Math.sin(i)*.267,.128,.142,.118,col,M.plaster,6,4)
}

function front(m,main){
  portadaMercado(m)
  if(main)m.at(pose(0,13.079,.41),()=>abundance(m))
}

function hall(m){
  m.floor(0,.01,0,31.72,47.02,0x999999,M.marble,[-5,-8,5,8])
  for(const s of [-1,1]){
    m.at(pose(0,0,s*23.32,s===1?0:Math.PI),()=>front(m,s===1))
    masonry(m,s*15.61,-1,0,.68,4.35,44.22,block,M.ashlar)
    for(let i=0;i<12;i++){
      const v=44.12*((i+.5)/12-.5)
      m.box(s*15.59,4.73,v,.27,3.55,3.66,0x405e69,M.glass)
      m.box(s*15.67,4.34,v,.24,7.77,.172,iron,M.metal)
      m.box(s*15.78,4.86,v,.163,.132,3.87,zinc,M.metal)
      m.box(s*15.73,3.12,v,.171,.29,3.89,zinc,M.metal)
      m.box(s*8,8.34,v,.26,2.51,3.702,0x88a1a1,M.glass)
      m.box(s*8,8.34,v,.52,3.11,.171,iron,M.metal)
    }
    m.box(s*15.77,6.42,0,.82,.391,44.387,iron,M.metal)
    m.box(s*8,9.37,0,.54,.27,46.94,iron,M.metal)
    for(const [a,b,y0,y1] of [[16.46,7.68,6.46,7.33],[8.65,0,9.34,11.91]]){
      const xy=(u,h,v)=>[u*s,h,v]
      for(const [h,c] of [[.012,0x84584a],[-.172,0xa3794d]]){
        m.quad(xy(a,y0+h,22.64),xy(a,y0+h,-22.64),xy(b,y1+h,-22.64),xy(b,y1+h,22.64),c,h>0?M.metal:M.iroko,[0,0,12,2.4])
      }
      for(let j=0;j<=16;j++){
        const v=22.69-45.38*j/16
        m.tube(xy(a,y0-.22,v),xy(b,y1-.22,v),.113,.113,iron,M.metal,6,false)
        m.tube(xy(a,y0+.093,v),xy(b,y1+.093,v),.077,.077,0xa1644d,M.plaster,4,false)
      }
    }
  }
  for(let i=-4;i<=4;i++){
    const v=i*5.35
    for(const s of [-1,1]){
      const x=s*7.9
      m.post(x,0,v,9.3,.171,iron,M.metal,9)
      m.post(x,0,v,1.3,.271,zinc,M.metal,8,.219)
      for(const y of [5.59,5.93,6.71,8.72])m.post(x,y,v,.206,.304,zinc,M.metal,8)
      m.tube([x,6.78,v],[s*4.548,9.82,v],.126,.126,iron,M.metal,5)
      m.tube([x,4.65,v],[s*11.662,6.839,v],.126,.126,iron,M.metal,5)
      m.tube([s*7.9,8.91,v],[0,11.29,v],.147,.147,iron,M.metal,5)
      for(let j=0;j<4;j++)m.tube([s*j*1.912,8.82,v],[s*(j+1)*1.912,10.96-j*.576,v],.083,.083,iron,M.metal,4,false)
    }
    m.box(0,8.76,v,16.96,.233,.22,iron,M.metal)
    m.post(0,6.36,v,2.43,.04,iron,M.metal)
    m.post(0,6.25,v,.462,.621,zinc,M.metal,12,.253)
    m.post(0,6.174,v,.136,.517,0xffeed9,M.lamp,12)
  }
}

export function* abastos(world){
  const city=world.city, rotation=.114+Math.PI
  const sidesFit=s=>[-1,1].every(d=>city.site(...offset([122,-38],9.45*d*s,0,rotation),13.1*s,48.9*s,rotation,0))
  const scale=city.map.source==='local'?1:[1,.92,.82,.72,.64].find(sidesFit)
  let site=fitPlot(city,122,-38,32.4,48.95,rotation,/mercado|abastos/i)
  if(scale && (!site || site[2]<scale-.094))site=[122,-38,scale,rotation]
  if(!site)return
  entrance(city,14,[122,-38,rotation],site)
  // Conservar la transformación del antiguo aparcamiento para recuperar
  // partidas. La nave real gira hacia Aguilar de Campoo en esta parcela.
  if(city.survey && city.net.names.has('Calle Circunvalación Ulpiano Díaz'))
    return yield* mercadoCentral(world,front)
  const [x,z,s,yaw]=site,y=city.land.base(x,z),outer=new LandmarkMesh(),inside=new LandmarkMesh()
  city.halls.push({name:'Mercado Central',x,y,z,cos:Math.cos(yaw),sin:Math.sin(yaw),w:16*s,d:23*s,h:9*s})
  const solid=(u,v,w,d,h)=>{
    const p=offset([x,z],u*s,v*s,yaw)
    city.solid(...p,w*s,d*s,yaw,h*s)
  }
  for(const dir of [-1,1]){
    solid(15.56*dir,0,1.18,44.47,6.9)
    for(const j of [-1,1])solid(9.46*dir,22.86*j,12.95,2.13,10)
    for(let i=0;i<6;i++){
      solid(dir*5.04,(i-2.5)*6.13,3.25,5.61,4)
      if(s<.83)continue
      const [u,v]=offset([x,z],dir*5.55*s,((i-2.5)*6.13+Math.sin(i*2.7)*1.58)*s,yaw)
      city.vendors.push({x:u,z:v,y:city.land.base(u,v)+.014,yaw:yaw-dir*Math.PI/2,
        style:1+(i+(dir===1?3:0))%7,phase:i+dir,gait:0,speed:0})
    }
  }
  for(const [m,fn,r] of [[outer,hall,1260],[inside,islasMercado,100]]){
    m.at(pose(x,y,z,yaw),()=>fn(m))
    yield
    fitMesh(m,x,y,z,s)
    const data=m.floats
    for(let i=0;i<m.n;i++){
      if(i%8192===0)yield
      const k=i*7
      data[k+1]+=city.land.base(data[k],data[k+2])-y
    }
    world.attachLandmark(x,z,m,37,r,.68,m===outer)
    yield
  }
}
