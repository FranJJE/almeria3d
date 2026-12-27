import { macizoFlor } from './jardineria-alcazaba.js'
import { M, tint, UP } from './mesh.js'
import { along, distance, TAU } from './math.js'
import { paving, ribbon, surface } from './suelo.js'

const piso=.051,ladrillo=0xc07852,barro=0xaa6041
const caja=(x,w,d)=>[[x-w,-d],[x+w,-d],[x+w,d],[x-w,d]]

// La misma rasante para el empedrado, las cintas de barro y los pies.
// Cada paño del dibujo es corto para que siga la caída hacia Demóstenes.
function empedrado(site){
  const {city,m,on}=site
  const borde=[[-5.34,4.27],[-5.18,-3.96],[10.78,-3.67]]
  if(city.survey)borde.push([10.67,-3.08],[5.06,-3.18],[4.92,3.456])
  else borde.push([11.74,-3.647],[11.19,3.07],[5.4,3.361])
  paving(site,borde,0xe7dacc,M.granito,piso,1.2,[],.49)
  surface(site,borde,piso)
  const cinta=(path,w,c,mat,h=.01)=>{
    const puntos=[]
    for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length],n=Math.ceil(distance(a,b)/.526)
      for(let j=0;j<n;j++)puntos.push(along(a,b,j/n))
    }
    ribbon(site,puntos,w,c,mat,piso+h,true)
  }
  const marco=[[-4.74,3.635],[-4.624,-3.398],[4.518,-3.265],[4.52,2.911]]
  cinta(marco,.254,ladrillo,M.brick)
  cinta(caja(-.24,2.97,1.587),.152,ladrillo,M.brick)
  // Estrellas de ocho puntas entre los encintados de ladrillo.
  for(const [x,z,r] of [[-3.98,.034,.544],[3.6,.03,.623],[-.2,2.38,.483],[-.2,-2.433,.483]]){
    const radio=(i,d)=>[x+Math.cos(i*TAU/16)*d,z+Math.sin(i*TAU/16)*d]
    const centro=on(x,z,piso+.022)
    const anillo=[]
    for(let i=0;i<16;i++){
      const a=radio(i,r*(i%2?.46:1)),b=radio(i+1,r*(i%2?1:.46))
      m.tri(centro,on(...b,piso+.019),on(...a,piso+.019),i%2?0x536465:0x707b7a,M.granito,UP)
      if(i%2)anillo.push(radio(i,r*1.082))
    }
    cinta(anillo,.044,barro,M.granito,.016)
  }
  // Canal de recogida de agua antes de salir al callejón.
  const canal=[[4.791,-1.576],[4.785,1.512]]
  ribbon(site,canal,.15,0x474947,M.metal,piso+.012)
  for(let i=0;i<=28;i++){
    const [x,z]=along(...canal,i/28)
    m.floor(x,site.h(x,z)+piso+.017,z,.148,.019,0x88857a,M.metal)
  }
}

// Los dos cítricos jóvenes aún dejan ver las casas de la acera opuesta.
function citrico({m,rng},h){
  const tallo=0x8e7048
  m.post(0,0,0,h*.888,.04,tallo,M.bark,7,.011)
  for(let i=0;i<10;i++){
    const a=2.4*i,r=(.36-.219*i/10)*h
    const y=h*(.244+i*.067)
    const alto=h*(.167+rng()*.168)
    const rama=t=>[r*t*Math.sin(a),y+t*alto,r*t*Math.cos(a)]
    m.tube(rama(0),rama(1),.015,.006,tallo,M.bark,5,false)
    for(let j=0;j<7;j++){
      const [x,y,z]=rama(.29+.117*j),g=a+(j%2?1:-1)*(.329+rng())
      const d=.12+rng()*.116,t=.061+rng()*.119
      const p=(u,v,k)=>[x+u*d*Math.sin(g)+v*Math.cos(g),y+u*t+k,z+u*d*Math.cos(g)-v*Math.sin(g)]
      const hoja=tint(j%3?0x49722f:0x86a944,.739+rng()*.446)
      const medio=p(.51,0,.052)
      for(const s of [-1,1]){
        const lado=p(.48,.054*s,.035)
        m.tri(p(0,0,0),medio,lado,hoja,M.plaster,UP)
        m.tri(lado,medio,p(1,0,0),hoja,M.plaster,UP)
      }
    }
  }
}

function flores({m,on,rng},x,z,color){
  macizoFlor(m,...on(x,z,piso+.141),.236+rng()*.114,color,rng)
  for(let i=0;i<5;i++){
    const [u,y,v]=on(x+rng()*.271-.136,z+rng()*.202-.101,piso+.319+rng()*.069)
    const fase=rng()*TAU
    const p=(j,r)=>[u+Math.sin(j*TAU/10+fase)*r,y+r*.368,v+Math.cos(j*TAU/10+fase)*r]
    for(let j=0;j<10;j++){
      m.tri([u,y,v],p(j,j%2?.02:.047),p(j+1,j%2?.047:.02),j%2?color:tint(color,1.19),M.plaster,UP)
    }
  }
}

function parterre(site){
  const {m,rng,at,on,rect}=site
  const borde=caja(-.24,2.538,1.245)
  rect(-.24,0,5.076,2.49,.348)
  paving(site,borde,0x805436,M.dirt,piso+.032,1,[],.54)
  ribbon(site,borde,.138,0xd18d65,M.brick,piso,true,.063)
  for(const s of [-1,1]){
    const x=-.24+s*1.529
    const gotero=t=>on(x+.449*Math.cos(t*TAU),.404*Math.sin(t*TAU),piso+.052)
    for(let i=0;i<15;i++)m.tube(gotero(i/15),gotero((i+1)/15),.012,.012,0x2a2922,M.rubber,5,false)
    at(x,0,0,()=>citrico(site,1.41+s*.212))
    for(let i=0;i<12;i++){
      const u=-2.371+i*.39,v=.73*s+(rng()-.5)*.117
      flores(site,u,v,i%4?0x9787ef:0xfff8ff)
    }
    for(let i=0;i<3;i++)flores(site,-.24+s*2.027,(i-1)*.321,i?0x9085ef:0xfffaf4)
  }
  const seto=caja(-.24,2.32,1.041)
  for(let i=0;i<4;i++){
    const n=i%2?9:19
    for(let j=0;j<n;j++){
      const [x,z]=along(seto[i],seto[(i+1)%4],j/n)
      const r=.211+rng()*.036
      m.ellipsoid(...on(x,z,piso+.126),r,r*.771,r,tint(0x5c803d,.81+rng()*.36),M.grass,7,4)
    }
  }
}

export function jardinGaleno(site){
  empedrado(site)
  parterre(site)
}
