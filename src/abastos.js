import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, random, TAU } from './math.js'
import { letters } from './lettering.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh, masonry, arcadeTop } from './architecture.js'
import { mercadoCentral } from './mercado-central.js'
export { pavia } from './pavia.js'

const block=0xeed4a9,pale=0xf6e6c6,iron=0x304846,zinc=0x788b86,red=0xc0754d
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

function fan(m,x,y,z,r,large){
  const n=large?30:14
  const p=(a,d,b=0)=>[x+Math.cos(a)*d,y+Math.sin(a)*d,z+b]
  const rod=(a,b,w)=>m.tube(a,b,w,w,iron,M.metal,5,false)
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n
    m.tri(p(0,0),p(a,r),p(b,r),i%2?0x597274:0x68828b,M.glass)
    rod(p(a,r,.095),p(b,r,.095),large?.088:.058)
    if(i%2===0)rod(p(a,r*.16,.081),p(a,r,.081),large?.055:.031)
    if(large){
      for(const f of [.18,.51,.81,.94])rod(p(a,r*f,.095),p(b,r*f,.095),.045)
      rod(p(a,r*.51,.094),p(b,.81*r,.094),.036)
      rod(p(b,r*.51,.094),p(a,.81*r,.094),.036)
    }
  }
  m.box(x,y,z+.092,2*r,.139,.18,iron,M.metal)
}

function front(m,main){
  // A semicircular iron fanlight below the stepped stone pediment.
  const r=4.32,top=9.18
  arcadeTop(m,0,4.14,0,r,top,1.6,.48,red,pale,30)
  fan(m,0,4.14,.026,r,true)
  for(const s of [-1,1]){
    masonry(m,s*6.37,-1,0,4.1,10.18,1.68,0xb46a48,M.brick,5)
    for(const j of [4.78,7.88]){
      m.box(s*j,4.25,.875,.71,9.97,.433,block,M.ashlar)
      for(const h of [.88,4.06,4.37,8.73,9.12])m.box(s*j,h,.879,1.05,.212,.742,pale,M.plaster)
    }
    m.box(s*6.31,4.73,.914,1.84,5.24,.088,iron,M.glass)
    for(const j of [-.61,0,.61])m.box(s*6.31+j,4.69,.991,.113,5.47,.119,zinc,M.metal)
    for(const j of [2.4,4.38,6.42,7.31])m.box(s*6.31,j,.996,1.94,.118,.121,iron,M.metal)
    for(const h of [1.32,1.44,2.13,7.91,8.63])m.box(s*6.31,h,1.066,2.35,.143,.126,pale,M.plaster)
    for(let i=0;i<3;i++){
      const u=s*(12.05+(i-1)*2.83)
      m.box(u,2.07,-1.62,2.87,5.89,.44,block,M.ashlar)
      m.box(u,4.62,-1.32,2.35,3.54,.18,0x44616b,M.glass)
      m.box(u,2.91,-1.16,2.63,.215,.27,iron,M.metal)
      m.box(u,4.66,-1.201,.104,3.56,.156,zinc,M.metal)
      m.box(u+s*1.35,3.07,-1.34,.187,6.84,.456,iron,M.metal)
      m.box(u,6.43,-1.272,2.96,.29,.88,zinc,M.metal)
      m.box(u,4.6,-1.18,2.54,.136,.23,iron,M.metal)
    }
    for(const j of [8.14,15.92]){
      const tall=j===8.14
      m.box(s*j,tall?4.4:2.86,tall?.38:-1.55,.91,tall?10.74:7.96,.98,pale,M.ashlar)
      const h=tall?9.8:6.71
      m.box(s*j,h,tall?.41:-1.55,1.36,.33,1.36,block,M.plaster)
      m.at(pose(s*j,h+.15,tall?.41:-1.55),()=>{
        m.post(0,0,0,.47,.312,block,M.plaster,10,.193)
        m.ellipsoid(0,.704,0,.382,.461,.382,pale,M.plaster)
        m.post(0,.94,0,.251,.217,block,M.plaster,10,.436)
      })
    }
    m.tri([s*7.52,9.08,.82],[0,9.08,.82],[0,12.328,.82],red,M.brick)
    for(let i=0;i<6;i++)m.box(s*(6.66-i*1.16),9.38+i*.472,.17,1.186,.88,1.89,block,M.plaster)
    for(const q of [-1,1])m.tube([s*7.89,9.24,q*.873],[0,12.68,q*.873],.214,.214,pale,M.plaster,7)
  }
  m.box(0,9.07,0,16.9,.316,2.08,block,M.plaster)
  m.box(0,12.36,0,1.89,.611,2.28,pale,M.plaster)
  m.ellipsoid(0,10.407,1.061,.898,1.06,.144,pale,M.ashlar)
  m.ellipsoid(0,10.407,1.202,.63,.733,.059,0xb97156,M.plaster)
  m.box(0,10.416,1.25,1.053,.145,.081,stoneColor,M.plaster)
  m.box(0,10.416,1.25,.146,1.21,.081,stoneColor,M.plaster)
  m.box(0,3.867,.221,8.93,1.107,.354,iron,M.metal)
  letters(m,main?'MERCADO CENTRAL':'ALMERÍA',[0,3.91,.427],[1,0],8.3,1.16,0xffedb5)
  m.box(0,3.39,.31,8.91,.075,.92,zinc,M.metal)
  for(const s of [-1,1]) {
    m.box(s*3.638,1.63,.05,1.312,3.39,.114,0x3e555a,M.glass)
    for(const u of [3.001,3.691,4.274])m.box(u*s,1.63,.15,.113,3.4,.15,iron,M.metal)
    m.box(s*3.64,1.07,.158,1.34,.128,.089,pale,M.metal)
  }
  if(main)m.at(pose(0,12.59,.48),()=>abundance(m))
}
const stoneColor=0xeac292

function hall(m){
  m.floor(0,.01,0,31.72,47.02,0xc3b9ab,M.tile,[-5,-8,5,8])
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
        m.quad(xy(a,y0+h,22.64),xy(a,y0+h,-22.64),xy(b,y1+h,-22.64),xy(b,y1+h,22.64),c,M.brick,[0,0,12,2.4])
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

function stalls(m,gap=5.04,fila=[-2.5,-1.5,-.5,.5,1.5,2.5].map(i=>i*6.13)){
  const products=[
    ['Frutas',0x375844,0xfd802f,0xe6b039],['Verduras',0x596d36,0x62833c,0x75af57],
    ['Encurtidos',0x8c4c28,0x655932,0xc6a93c],['Hortalizas',0xab3536,0xc22327,0xd94721],
    ['Uvas',0x725172,0x60546e,0xabb641],['Pan',0xbe7948,0xbd6e35,0xd08b4f]
  ]
  const rng=random(33)
  for(const s of [-1,1])for(let i=0;i<fila.length;i++){
    m.at(pose(s*gap,0,fila[i],s===1?Math.PI/2:-Math.PI/2),()=>{
    const [label,color,c1,c2]=products[(i+(s===1?0:2))%6]
    m.box(0,.39,0,5.56,1.05,3.12,0xdbd6ce,M.plaster)
    m.box(0,.99,0,5.59,.18,3.21,0xc0c4c4,M.metal)
    m.box(0,.44,1.59,5.48,.828,.094,color,M.metal)
    for(const dir of [-1,1]){
      for(const f of [-1,1])m.post(2.611*dir,.31,1.478*f,3.25,.075,zinc,M.metal,6)
      m.box(0,2.92,1.49*dir,5.59,.95,.195,color,M.metal)
      letters(m,label,[0,3.035,1.618*dir],[dir,0],4.19,.877,pale)
      m.box(0,2.426,1.49*dir,4.85,.098,.091,0xffe6bb,M.lamp)
    }
    m.box(0,3.44,0,5.77,.146,3.62,iron,M.metal)
    for(let j=0;j<9;j++){
      const x=(j-4)*.626,t=j%2?pale:color
      m.quad([x-.314,3.47,1.87],[x+.314,3.47,1.87],[x+.314,4.1,-.38],[x-.314,4.1,-.38],t,M.cloth)
      m.box(x,3.352,1.886,.625,.245,.023,t,M.cloth)
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*1.052
      m.box(x,1.14,.784,1.008,.2,1.49,0x76513a,M.plaster)
      for(let j=0;j<5;j++)for(let k=0;k<4;k++){
        const a=x+(j-2)*.185,b=1.301+rng()*.16,v=1.327-k*.276
        m.ellipsoid(a,b,v,.118,.123,.143,tint(i%2?c2:c1,.78+.29*rng()),M.plaster,5,3)
      }
      m.box(x+.124,1.58,1.354,.39,.255,.022,0x384343,M.metal)
      letters(m,(i+1)+',50',[x+.124,1.589,1.371],[1,0],.332,.184)
    }
    })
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
    return yield* mercadoCentral(world,front,(m,_,gap,fila)=>stalls(m,gap,fila))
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
  for(const [m,fn,r] of [[outer,hall,1260],[inside,stalls,100]]){
    m.at(pose(x,y,z,yaw),()=>fn(m))
    yield
    fitMesh(m,x,y,z,s)
    for(let i=0;i<m.n;i++){
      const k=i*7
      m.floats[k+1]+=city.land.base(m.floats[k],m.floats[k+2])-y
    }
    world.attachLandmark(x,z,m,37,r,.68,m===outer)
    yield
  }
}
