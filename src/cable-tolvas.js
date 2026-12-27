import { M, UP } from './mesh.js'
import { pose } from './math.js'

const rojo=0x9e4735,oscuro=0x672c24,luz=0xb35741,fundicion=0x49443e,ocre=0xc58a60

// Sección transversal del muelle de El Alquife. Los cuatro pilotes de cada
// pórtico afloran en el agua. Sobre la celosía inferior se apoyan las
// compuertas y los dos faldones que se encuentran bajo la vía central.
function portico(city,m,cerca,{p,at,theta,w},d,h){
  const u=w-.451
  for(const z of [-u,-u/3,u/3,u]){
    const [x,,v]=at(d,0,z),agua=city.land.water(x,v)
    if(!agua && !city.net.surface(x,v,.819))city.prop('wall',x,v,theta,.676,5.284)
    m.post(x,-1.593,v,2.38,.917,0xa7937b,M.ashlar,8,.764)
    m.post(x,.746,v,.39,.68,oscuro,M.metal,8,.625)
    m.post(x,1.076,v,4.658,.23,oscuro,M.metal,8)
    m.at(pose(x,0,v,theta),()=>{
      m.box(0,1.319,0,.787,.29,.799,fundicion,M.metal)
      m.box(0,5.381,0,.711,.617,.695,rojo,M.metal)
    })
    cerca.at(pose(x,5.036,v,theta),()=>cerca.box(0,0,0,.917,.143,.863,oscuro,M.metal))
    if(z===u)continue
    for(const [a,b] of [[z,z+u*2/3],[z+u*2/3,z]]){
      if(agua)m.tube(at(d,1.386,a),at(d,5.112,b),.082,.082,oscuro,M.metal,4,false)
      m.tube(at(d,5.594,a),at(d,9.257,(a+b)*.5),.106,.106,rojo,M.metal,4,false)
    }
  }
  for(const y of [5.458,9.283])m.tube(at(d,y,-u),at(d,y,u),.194,.194,oscuro,M.metal,4,false)
  for(const s of [-1,1]){
    const a=at(d,5.432,s*u),b=p(d,s*u,-.449)
    m.tube(a,b,.206,.206,rojo,M.metal,4,false)
    m.tube(at(d,9.825,s*u),p(d,0,-1.103),.184,.184,rojo,M.metal,4,false)
    m.tube(at(d,5.437,s*u),at(d,5.437,s*(w+.577)),.118,.118,luz,M.metal,4,false)
    if(!h)continue
    const z=s*(w+.335)
    const [x,,v]=at(d,0,z)
    if(!city.land.water(x,v))continue
    m.tube(at(d,1.512,z),at(d,5.445,z),.102,.102,0x645948,M.metal,4,false)
    cerca.tube(at(d,1.718,z),at(d+h,1.718,z),.041,.041,ocre,M.metal,4,false)
    cerca.tube(at(d,2.238,z),at(d+h,2.238,z),.033,.033,ocre,M.metal,4,false)
  }
  const [x,,z]=at(d,0,0)
  for(const y of [1.32,5.435]){
    if(!h || y<2 && !city.land.water(x,z))continue
    const u=w+.332
    m.quad(at(d,y,u),at(d+h,y,u),at(d+h,y,-u),at(d,y,-u),0x6a483d,M.metal,[0,0,8,15],UP)
  }
}

function tolva(m,cerca,{p,at,w,dz,dx},s,a,b,k){
  const u=s*(w-.482),normal=[-dz*s,0,dx*s]
  const madera=k%2?0xc19474:0xd9a976
  // Las tablas tapan los lados de los depósitos sólo hasta el arranque
  // de las diagonales. Por debajo sigue viéndose el fondo del puerto.
  m.quad(at(a,10.367,u),at(a,16.217,u),at(b,16.217,u),at(b,10.367,u),madera,
    M.iroko,[0,10,5.85,10+b-a],normal)
  m.quad(at(a,9.687,u),at(a,15.872,0),at(b,15.872,0),at(b,9.687,u),0x764638,
    M.iroko,[0,10,8.558,10+b-a],normal)
  for(const h of [5.449,9.773,16.456]){
    const z=h<7?s*(w+.504):u
    m.tube(at(a,h,z),at(b,h,z),.169,.169,h<7?ocre:oscuro,M.metal,4,false)
  }
  const r=s*(w-.281)
  for(let i=0;i<3;i++){
    const d=a+(b-a)*i/3
    m.tube(at(d,5.619,r),p(d,r,-.372),.152,.152,i?rojo:oscuro,M.metal,4,false)
    cerca.tube(at(d+.171,9.849,r),p(d+.171,r,-.551),.047,.047,luz,M.metal,4,false)
    for(const y of [10.456,13.114,15.882])
      cerca.tube(at(d-.204,y,r+s*.114),at(d+.204,y,r+s*.114),.072,.072,oscuro,M.metal,4,false)
  }
}

// Canaletas recogidas, con pestañas y travesaños. La hilera no coincide
// con el paso de los pórticos. Cada dos vanos contienen tres vertederas.
function vertedera(m,cerca,{at,dx,dz,w},d,s){
  const punto=(x,t,v=0)=>at(d+x,5.713+t*6.817,s*(w+.166+t*1.704+v))
  const n=[-dz*s,.246,dx*s]
  m.quad(punto(-.789,0),punto(.789,0),punto(.864,1),punto(-.864,1),rojo,M.metal,undefined,n)
  for(const r of [-1,1]){
    m.quad(punto(.789*r,0),punto(.864*r,1),punto(.864*r,1,-.38),punto(.789*r,0,-.394),oscuro,M.metal)
    cerca.tube(punto(.802*r,.011),punto(.884*r,1),.064,.064,luz,M.metal,4,false)
    m.tube(punto(.774*r,0,-.156),punto(r*1.47,.626,-1.841),.073,.073,oscuro,M.metal,4,false)
  }
  for(const t of [.019,.239,.504,.753,.992])m.tube(punto(-.938,t,.013),punto(.938,t,.013),.061,.061,oscuro,M.metal,4,false)
  cerca.tube(punto(.083,1,-.069),punto(.084,1.576,-2.894),.023,.022,fundicion,M.metal,4,false)
  cerca.tube(punto(-.189,.137,-.098),punto(.189,.137,-.098),.112,.112,fundicion,M.metal,6,false)
}

export function cargadero(city,m,cerca,t,desde,hasta){
  const paso=t.len/20
  for(let i=desde;i<hasta;i++){
    const a=i*paso,b=a+paso
    portico(city,m,cerca,t,a,paso)
    for(const s of [-1,1])tolva(m,cerca,t,s,a,b,i)
  }
  if(hasta===20)portico(city,m,cerca,t,t.len,0)
  for(let i=0;i<30;i++){
    const d=.5+i*2/3
    if(d>=desde && d<hasta)for(const s of [-1,1])vertedera(m,cerca,t,d*paso,s)
  }
}
