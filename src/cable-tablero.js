import { M, UP } from './mesh.js'
import { mix, pose } from './math.js'

const almagre=0x9c4336,borde=0x793329,barra=0xa44939,negro=0x312f2d
const via=.834

// Cada empalme llega a la bisectriz de los dos tramos. La malla de
// alambre y la cara interior del peto sólo se ven al acercarse.
function pasamanos(city,m,cerca,{p,len,w,theta},s){
  const u=w*s,n=Math.ceil(len/1.82)
  const canto=(y,h,d,c,mat=M.metal)=>{
    const v=u-s*d
    m.quad(p(0,v,y),p(len,v,y),p(len,v,y+h),p(0,v,y+h),c,mat,[0,0,len,h])
    m.quad(p(0,u,y+h),p(len,u,y+h),p(len,v,y+h),p(0,v,y+h),c,mat,[0,0,len,d],UP)
  }
  canto(-.436,.536,.209,borde)
  canto(.097,.058,.081,barra)
  canto(.427,.047,.061,barra)
  canto(.778,.048,.061,barra)
  canto(1.082,.071,.128,barra)
  const t=u-s*.038
  cerca.quad(p(0,t,.149),p(len,t,.149),p(len,t,1.083),p(0,t,1.083),borde,M.rail,[0,0,len*2.176,1])
  for(let i=1;i<13;i++){
    const y=.141+i*.072
    cerca.quad(p(0,t,y),p(len,t,y),p(len,t,y+.007),p(0,t,y+.007),borde,M.metal)
  }
  for(let j=0;j<=n;j++){
    const d=j*len/n
    m.at(pose(...p(d,u-s*.065,.56),theta),()=>{
      m.box(0,0,0,.076,1.12,.111,almagre,M.metal,false)
    })
    if(j===0)continue
    if(j%8===(s<0?2:6)){
      const [x,y,z]=p(d,u-s*.257,.652)
      city.fixture([x,z],y,.186)
    }
    cerca.at(pose(...p(d,u-s*.129,0),theta),()=>{
      cerca.box(0,.026,0,.157,.052,.23,borde,M.metal)
      if(j%2)return
      cerca.box(0,.584,-s*.014,.082,.86,.066,negro,M.metal)
      cerca.box(0,.587,-s*.051,.06,.794,.035,0xffe6bc,M.lamp,false)
    })
  }
}

// Dos perfiles a ras del entablado, de ancho ibérico. Las agujas
// del cargadero se abren primero en dos ramas y luego en cuatro.
function carril(m,p,a,b,u,v){
  const tira=(e,y,c)=>{
    m.quad(p(a,u+e,y),p(b,v+e,y),p(b,v-e,y),p(a,u-e,y),c,M.metal,[0,0,b-a,.16],UP)
  }
  tira(.089,.013,0x563e33)
  tira(.036,.024,0x857162)
}

function desvio(m,p,a,b,u,v){
  const n=8
  const x=i=>mix(u,v,.5-.5*Math.cos(i*Math.PI/n))
  for(let j=0;j<n;j++)
    carril(m,p,mix(a,b,j/n),mix(a,b,(j+1)/n),x(j),x(j+1))
}

function topes(m,{p,len,theta}){
  for(const u of [-5.27,-1.861,1.861,5.27]){
    m.at(pose(...p(len-.147,u),theta),()=>{
      for(const s of [-1,1]){
        m.box(0,.379,s*via,.214,.702,.191,negro,M.metal)
        m.box(0,.137,s*via,.285,.237,.297,negro,M.metal)
        m.tube([0,.647,s*.723],[0,.128,s*.315],.063,.063,negro,M.metal,4,false)
        m.tube([-.095,.826,s*.853],[-.194,.826,s*.853],.149,.139,0x564f42,M.metal,9)
      }
      m.box(0,.814,0,.188,.264,2.426,negro,M.metal)
      m.box(0,.966,0,.228,.045,2.471,0x554539,M.metal)
    })
  }
}

function barandillaFinal(m,{p,len},d,l,r){
  for(const h of [.121,.427,.778,1.119]){
    m.quad(p(d,l,h-.035),p(d,r,h-.035),p(d,r,h+.035),p(d,l,h+.035),barra,M.metal)
    m.quad(p(d-.061,l,h+.035),p(d-.061,r,h+.035),p(d+.061,r,h+.035),p(d+.061,l,h+.035),barra,M.metal)
  }
  const n=Math.ceil((r-l)/1.82)
  for(let k=0;k<=n;k++){
    const x=mix(l,r,k/n)
    m.quad(p(d,x-.044,0),p(d,x+.044,0),p(d,x+.044,1.142),p(d,x-.044,1.142),barra,M.metal)
  }
  const a=d===len?-.017:.017
  m.quad(p(d+a,l,.141),p(d+a,r,.141),p(d+a,r,1.09),p(d+a,l,1.09),borde,M.rail,[0,0,(r-l)*2.09,1])
}

function vias(m,t){
  const {p,len,w}=t
  // La parte central de las tolvas queda bajo paños de chapa perforada.
  // Las vías separan esos paños de la madera de las dos aceras.
  for(let i=0;i<32;i++){
    const a=53.623+i*2.844,b=a+2.831,u=2.596
    m.quad(p(a,u,.008),p(b,u,.008),p(b,-u,.008),p(a,-u,.008),i%3?0xb74f3a:0xb54b39,
      M.rejilla,[0,0,(b-a)*25,u*50],UP)
  }
  for(const s of [-1,1])for(const v of [-via,via]){
    desvio(m,p,0,24,v,s*1.861+v)
    carril(m,p,24,len-.163,s*1.861+v,s*1.861+v)
    desvio(m,p,29,53,s*1.861+v,s*5.27+v)
    carril(m,p,53,len-.163,s*5.27+v,s*5.27+v)
  }
  barandillaFinal(m,t,0,-w,-2.3665)
  barandillaFinal(m,t,0,2.3665,w)
  barandillaFinal(m,t,len,-w,w)
  topes(m,t)
}

export function tablero(city,m,cerca,t,origen){
  const {p,len,w,fin}=t
  // El tablón atraviesa el camino. El color varía entre las tablas
  // aclaradas por el sol y las sustituciones de tono más cálido.
  const n=Math.ceil(len/3.824)
  for(let i=0;i<n;i++){
    const a=len*i/n,b=len*(i+1)/n,h=origen+a
    m.quad(p(a,w),p(b,w),p(b,-w),p(a,-w),i%7===5?0xd4b395:0xd9bf9f,M.iroko,[h,10-w,origen+b,10+w],UP)
    const v=.179*(1+Math.ceil(h/.179))-origen
    if(i%4===2)cerca.quad(p(v,w-.2,.004),p(v+.179,w-.2,.004),p(v+.179,-w+.2,.004),p(v,-w+.2,.004),
      i%8===2?0xc57953:0xd9ae85,M.iroko,[0,10-w,.179,10+w],UP)
  }
  // Algunas juntas son geometría, para que se lean de cerca también
  // al recorrer la pasarela con la alternativa por software.
  for(let k=Math.ceil(origen/.537);k*.537<origen+len-.01;k++){
    const a=k*.537-origen,b=a+.01,v=w-.173
    cerca.quad(p(a,v,.005),p(b,v,.005),p(b,-v,.005),p(a,-v,.005),0xb09378,M.plaster,undefined,UP)
  }
  m.quad(p(0,-w,-.432),p(len,-w,-.432),p(len,w,-.432),p(0,w,-.432),borde,M.metal)
  for(const s of [-1,1]){
    pasamanos(city,m,cerca,t,s)
    if(!fin)carril(m,p,0,len,s*via,s*via)
  }
  if(fin)vias(m,t)
}
