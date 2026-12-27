import { M, UP } from './mesh.js'
import { pose, TAU } from './math.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xefe9dc,gris=0xa7a6a2,piedra=0xc6bda8,acero=0x383d3f

function rosa(m,r){
  for(const [radio,alto,color,material] of [[1,-.027,cal,M.marble],[.926,-.021,gris,M.paving],
    [.784,-.014,cal,M.marble],[.701,-.008,acero,M.marble],[.693,0,piedra,M.marble]])
    m.post(0,radio===1?-2.13:-.041,0,(radio===1?2.13:.041)+alto,radio*r,color,material,64)
  for(let i=0;i<16;i++)m.at(pose(0,.01,0,TAU*i/16),()=>{
    const d=i%2?.498:.688
    for(const s of [-1,1]){
      const a=[0,.004,0],b=[s*.049*r,.004,.237*r],c=[0,.004,d*r]
      m.tri(a,b,c,s>0?0x645e5b:0x958477,M.marble,UP)
    }
    m.box(0,-.013,.862*r,.026,.008,.123*r,0x776d67,M.marble)
  })
  m.post(0,.016,0,.011,.081*r,0x776d67,M.marble,24)
  m.post(0,.023,0,.009,.054*r,0xc3a574,M.marble,20)
}

function farola(m){
  m.post(0,-.135,0,.987,.238,acero,M.metal,10,.182)
  m.post(0,.714,0,4.917,.139,acero,M.metal,10,.076)
  for(const h of [.9,5.156,5.498])m.post(0,h,0,.109,.184,acero,M.metal,10,.145)
  m.ellipsoid(0,5.769,0,.346,.361,.346,0xffebc6,M.lamp,10,6)
  m.post(0,6.037,0,.172,.31,acero,M.metal,10,.066)
  m.post(0,6.202,0,.298,.044,acero,M.metal,7,.011)
}

// La rosa es el remate pisable del paseo. La fábrica semicircular sigue
// el borde de la plataforma, con el agua por debajo y las farolas a los lados.
export function miradorVelas({m,city,p,y,a,prop},v,r,nivel){
  m.at(pose(0,nivel,v),()=>rosa(m,r))
  city.addStep(...p(0,v),2*r,2*r,a,y+nivel,(u,t)=>u*u+t*t<=r*r?0:null)
  for(const s of [-1,1]){
    const x=(r-.684)*s
    m.at(pose(x,nivel,v),()=>farola(m))
    prop(x,v,.232,6.284)
    city.fixture(p(x,v),y+nivel+5.781,.486)
  }
  const punto=i=>[r*Math.sin(i*Math.PI/36),v+r*Math.cos(i*Math.PI/36)]
  for(let i=-18;i<18;i++){
    const [x,z]=punto(i),[u,t]=punto(i+1)
    m.at(pose((x+u)/2,nivel,(z+t)/2,Math.atan2(t-z,u-x)),()=>{
      const w=Math.hypot(u-x,t-z)
      m.box(0,-.229,0,w+.043,1.121,.312,gris,M.marble)
      m.box(0,.362,0,w+.042,.09,.378,cal,M.marble)
    })
  }
  vistaBarrio(city,'Las Almadrabillas',{key:'MiradorVelas',description:'Rosa de los vientos · Mirador de las Velas',
    aliases:['Rosa de los vientos de las Velas','Mirador de la Rambla de Belén','Mirador sobre la cascada'],
    access:p(1.09,v+r-.969),face:p(-.509,v+26.331),pitch:.165,hour:11.86})
  return Array.from({length:37},(_,i)=>p(...punto(i-18)))
}
