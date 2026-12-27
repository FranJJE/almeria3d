import { M, tint } from './mesh.js'
import { clamp, mix } from './math.js'
import { andén, baliza, gavion, tramo, travertino } from './cerro-gaviones.js'
import { pasamanos, sendero } from './cerro-sendas.js'
import { paving, surface } from './suelo.js'

const tierra=0x8c7661,madera=0xbd8b55

// Alcorques cuadrados, tutores de madera atados al tronco y copas aún
// jóvenes. Las matas de aromáticas siguen las líneas oscuras de goteo.
function arbol(s,x,z,y,h){
  const {m,cerca,rng}=s
  m.post(x,y,z,h*.829,.054,0x806444,M.bark,5,.029)
  for(const signo of [-1,1]){
    const u=x+signo*.285
    cerca.post(u,y,z,1.938,.039,madera,M.bark,5)
    cerca.box((x+u)/2,y+1.566,z,.29,.069,.056,0x383531,M.rubber)
  }
  for(let i=0;i<4;i++){
    const a=2.4*i,r=(.512+rng()*.319)*h/3.3
    const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
    m.tube([x,y+h*.494,z],[u,y+h*(.862+.09*rng()),v],.026,.011,0x765741,M.bark,4,false)
    const col=tint(i%2?0xa9a353:0x798550,.858+.323*rng())
    m.ellipsoid(u,y+h*(.827+.04*i),v,r*1.163,r*.913,r,col,M.grass,5,3)
  }
}

function mata(m,x,y,z,h,rng){
  const c=tint(rng()<.44?0x6e7c42:0x818b5d,.751+rng()*.381)
  for(let i=0;i<4;i++){
    const a=i*2.39+2.1*rng(),v=Math.cos(a)*h,u=Math.sin(a)*h
    m.tri([x-.292*v,y,z+.292*u],[x+.61*u,y+h,z+.61*v],[x+.292*v,y,z-.292*u],c,M.grass,[0,1,0])
  }
}

function macizo(s,izq,der,v,w,h,arboles=0,prof=3.62){
  const {m,cerca,rng}=s
  const ancho=der-izq,d=w-v,x=(der+izq)/2,z=(v+w)/2
  m.floor(x,h,z,ancho,d,tierra,M.dirt,[0,0,ancho/6,d/6])
  for(const u of [izq,der])gavion(s,[u,v],[u,w],h+.128,h+.128,
    {alto:prof,d:.491,red:Math.abs(u)<4?Math.sign(u):false})
  gavion(s,[izq,v],[der,v],h+.129,h+.129,{alto:prof,d:.473,solido:false})
  gavion(s,[izq,w],[der,w],h+.131,h+.131,{alto:prof,d:.495})
  const n=Math.max(1,Math.floor((d-1)/.943))
  for(let i=0;i<n;i++){
    const b=v+.45+(i+.5)*(d-.9)/n
    cerca.floor(x,h+.013,b,ancho-.582,.032,0x513931,M.rubber)
    for(let u=izq+.69;u<der-.5;u+=.831+rng()*.36){
      mata(cerca,u,h+.013,b+.154*(rng()-.5),.211+rng()*.208,rng)
    }
  }
  for(let i=0;i<arboles;i++){
    const u=izq+(i+.539)*ancho/arboles
    arbol(s,u,z,h,2.533+rng()*1.154)
  }
  // El interior cerrado tampoco admite una llegada desde una partida
  // anterior a la urbanización. El jugador reaparece en una senda.
  s.city.solid(...s.p(x,z),ancho,d,s.a,.72)
}

function explanada(s){
  const {m,p,a,city}=s
  const alto=49.937
  const h=(x,z)=>alto-.051*(x-3.043)-.065*(z-46.77)
  const perfil={...s,h,on:(x,z,d)=>[x,h(x,z)+d,z]}
  const forma=[[2.983,37.22],[19.85,37.22],[26.647,40.98],[23.897,50.635],[17.31,53.151],[2.983,53.151]]
  city.land.cajaEscalera(...p(13.13,45.087),19.7,15.46,a,z=>h(21,45.087+z)-.37)
  paving(perfil,forma,travertino,M.tile,0,3.713)
  surface(perfil,forma,0)
  for(let i=1;i<forma.length;i++){
    const A=i===3?[25.951,43.424]:forma[i-1],B=i===2?[24.8,39.96]:forma[i]
    gavion(s,A,B,h(...A)+.543,h(...B)+.543,{alto:5.731})
  }
  for(let i=0;i<5;i++){
    const u=6.01+i*3.611,v=45.01
    m.box(u,h(u,v)+.218,v,.305,.441,.315,travertino,M.marble)
    city.solid(...p(u,v),.301,.32,a,.44)
  }
  for(const x of [3.531,23.235])baliza(s,x,39.939,h(x,39.939),Math.PI/7)
  sendero(s,1.206,[[28.93,37.84,49.895,{pasos:4}],[25.776,40.81,h(25.776,40.81)-.011]],{muros:false})
}

function mirador(s){
  const {p,city,a}=s
  const h=56.926
  city.land.cajaEscalera(...p(-9.48,-4.31),12.969,15.826,a,()=>h-.4)
  andén(s,-16.316,-2.962,-12.493,4.264,h)
  const bordes=[[-2.962,-12.493],[-16.316,-12.493],[-16.316,4.264],[-2.962,4.264]]
  for(let i=1;i<bordes.length;i++){
    gavion(s,bordes[i-1],bordes[i],h+.653,h+.653,{rail:.345,alto:5.16})
  }
  for(const u of [-15.871,-3.39])baliza(s,u,3.854,h,Math.PI)
}

export function ejesHistoricos(s){
  const {a,p,city}=s
  mirador(s)
  explanada(s)
  // Jardineras entre las viviendas y el acceso al aparcamiento.
  for(let i=0;i<4;i++){
    const z=-19.73+i*4.952
    macizo(s,27.362,34.433,z,z+4.952,59.278-i*.987,1,4.68)
    if(i<3)macizo(s,27.292,34.364,z+25.314,z+29.961,54.474-i*.579,1,3.737)
  }
  // El eje de Goya y Miralsol conserva sus descansos de extremo a
  // extremo. La barandilla se aparta de la línea que sigue el GPS.
  const r=2.987,z0=4.271,fin=61.694
  const n=11,d=(fin-z0)/n,cota=i=>mix(56.926,47.319,i/n)
  tramo(s,0,-10.65,-1.691,r,58.958,cota(0),11)
  andén(s,-r,r,-1.691,z0,cota(0))
  city.land.cajaEscalera(...p(0,1.31),5.91,6.21,a,()=>cota(0)-.344)
  for(const signo of [-1,1]){
    gavion(s,[signo*r,-10.64],[signo*r,-1.691],59.516,57.556,{rail:.326})
  }
  for(let i=0;i<n;i++){
    const v=z0+i*d,w=v+d,y=cota(i),h=cota(i+1)
    const l=v+.912,g=w-.931
    const medio=(v+w)/2
    city.land.cajaEscalera(...p(0,medio),5.746,d,a,z=>mix(y,h,clamp((medio+z-l)/(g-l),0,1))-.397)
    andén(s,-r,r,v,l,y)
    tramo(s,0,l,g,r,y,h,5,{rebajar:false})
    andén(s,-r,r,g,w,h)
    pasamanos(s,.65,l-.629,g+.644,y,h)
    const borde=[-17.18,-16.86,-16.57,-16.146,-15.733,-15.36,-14.956,-14.628,-14.17,-13.982,-13.45][i]
    macizo(s,borde,-r,v,w,y+.207,i%3===0?2:0,5.492)
    if(i<=5)macizo(s,r,22.663,v,w,y-.135,i%3===0?2:1,4.51)
    else if(i>=10)macizo(s,r,17.814,v,w,y-.221,2,6.741)
    else gavion(s,[r,i===8?v+1.741:v],[r,w],y+.57,h+.57,{alto:3.393})
    for(const signo of [-1,1])baliza(s,signo*2.631,g+.288,h,signo*Math.PI/2)
  }
  andén(s,-r,r,fin,64.86,cota(n))
  tramo(s,0,64.86,68.31,2.964,cota(n),46.644,4)
  gavion(s,[-r,fin],[-r,66.94],47.948,47.431,{rail:.382})
  sendero(s,1.255,[[-2.839,68.31,46.633,{pasos:5}],[-8.462,68.251,45.799]],{luz:true})
}

export function jardinLocal(s,plaza){
  const {city,p,y,a}=s
  const v=plaza.frontal,w=39.841,r=1.733
  const h0=plaza.cota,h1=city.land.base(...p(0,w))+.067-y
  const tramoLocal=(x,v,w,r,top,bottom,n)=>{
    tramo(s,x,v,w,r,top,bottom,n,{rebajar:false})
    const t=(v+w)/2
    city.land.cajaEscalera(...p(0,t),r*2,w-v,a,z=>y+mix(top,bottom,clamp((z+t-v)/(w-v),0,1))-
      .277*clamp((w-t-z)/.821,.15,1))
  }
  andén(s,-r,r,v,v+2.71,h0)
  for(const signo of [-1,1])gavion(s,[signo*plaza.corte,v-.168],[signo*r,v+2.71],h0+.641,h0+.64)
  for(let i=0;i<4;i++){
    const t=v+2.71,l=mix(t,w,i/4),z=mix(t,w,(i+1)/4)
    const top=mix(h0,h1,i/4),bottom=mix(h0,h1,(i+1)/4)
    tramoLocal(0,l,z,r,top,bottom,6)
    if(i===2){
      // El acceso antiguo a la cima queda libre entre los dos últimos
      // parterres. Su rasante se funde con la de la huella central.
      macizo(s,r,10.452,l,33.404,top+.138,1)
      const h=city.stepAt(...p(0,34.71))-y
      andén(s,r,10.452,33.404,36.093,h)
      city.land.cajaEscalera(...p(6.11,34.744),8.646,2.677,a,()=>h+y-.321)
    }else macizo(s,r,10.452,i===3?36.093:l,z,top+.138,i%2?0:1)
    if(i)macizo(s,-8.51,-r,l,z,top+.15,i===3?1:0)
    else gavion(s,[-r,l],[-r,z],top+.535,bottom+.535)
    baliza(s,r-.348,z-.31,bottom,Math.PI/2)
  }
}
