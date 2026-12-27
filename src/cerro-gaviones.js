import { M, UP, STRIDE, tint } from './mesh.js'
import { clamp, distance, mix, pose, random, seedAt } from './math.js'

export const travertino=0xdce5f4, hierro=0x773f31, ambar=0xffbd63
const piedra=0xc89989

export function andén(s,l,r,v,w,h){
  s.m.floor((l+r)/2,h,(w+v)/2,r-l,w-v,travertino,M.tile,[l/3,v/3,r/3,w/3])
  s.city.addStep(...s.p((l+r)/2,(w+v)/2),r-l+.006,w-v+.006,s.a,s.y+h)
}

// Armadura de los cestos. Los alambres finos sólo existen en el modelo
// de proximidad. La junta de las jaulas y la albardilla dan la escala
// desde el otro extremo de los jardines.
function malla(m,w,d,y,h,s){
  const z=s*d,n=Math.round(w/.134),o=[0,0,s],acero=0x544d46
  for(let i=1;i<n;i++){
    const x=w*i/n,k=y*x/w
    m.quad([x-.004,k-h,z],[x+.004,k-h,z],[x+.004,k,z],[x-.004,k,z],acero,M.metal,undefined,o)
  }
  for(let k=.123;k<h;k+=.123){
    m.quad([0,-k-.004,z],[w,y-k-.004,z],[w,y-k+.004,z],[0,-k+.004,z],acero,M.metal,undefined,o)
  }
}

// El remate alto es mampostería vista. Piezas irregulares en el primer
// plano rompen las hiladas del fondo sin duplicar la cara enterrada.
function mampuestos(m,w,d,s,rng){
  const c=[0xb3987f,0x9d8c76,0xb79d89,0xb6a18b]
  for(let j=0;j<8;j++){
    const h=-.092-.231*j
    for(let x=.009;x<w-.123;){
      const b=Math.min(.173+rng()*.263,w-x)
      const p=(u,y)=>[x+u*b,y+.023*Math.sin((x+u*b)*8)+rng()*.024,(d/2+.011)*s]
      m.quad(p(.023,h-.225),p(.944,h-.22),p(.991-rng()*.123,h),p(rng()*.142,h),
        tint(c[Math.floor(4*rng())],.921+rng()*.183),M.plaster,undefined,[0,0,s])
      x+=b
    }
  }
}

export function gavion(site,A,B,y,t=y,{d=.513,alto=2.175,rail=0,red=false,solido=true,color=piedra,rocalla=false}={}){
  const {m,p,a,city,cerca}=site
  const w=distance(A,B),giro=Math.atan2(B[1]-A[1],B[0]-A[0])
  const mat=pose(A[0],y,A[1],giro),h=t-y
  if(solido){
    const q=p((A[0]+B[0])/2,(A[1]+B[1])/2)
    city.solid(...q,w,d,a+giro,Math.max(.471,site.y+(y+t)/2+rail-city.land.base(...q)))
  }
  if((red || rocalla) && cerca)cerca.at(mat,()=>{
    for(const s of [-1,1]){
      if(red===true || red===s)malla(cerca,w,d/2+.011,h,Math.min(alto,1.31),s)
      if(rocalla===s)mampuestos(cerca,w,d,s,random(seedAt(...A)))
    }
  })
  m.at(mat,()=>{
    function cinta(k,r,b,c,material){
      const x=-b,u=w+b
      for(const s of [-1,1]){
        const v=s*(d/2+b)
        m.quad([x,k-r,v],[u,h+k-r,v],[u,h+k,v],[x,k,v],c,material,[0,0,w/1.157,r/1.672],
          [0,0,s],[.83,.83,1,1])
        const l=s<0?x:u,borde=k+(s<0?0:h)
        m.quad([l,borde-r,v],[l,borde-r,-v],[l,borde,-v],[l,borde,v],
          c,material,[0,0,d/1.94,r/1.819],[s,0,0])
      }
    }
    cinta(-.075,alto,0,color,M.ashlar)
    cinta(0,.082,.038,travertino,M.marble)
    const b=d/2+.038
    m.quad([-.038,0,b],[w+.038,h,b],[w+.038,h,-b],[-.038,0,-b],travertino,M.tile,[0,0,w/2.95,b*.628],UP)
    if(rail){
      const n=Math.max(1,Math.ceil(w/2.24))
      for(let j=0;j<=n;j++){
        const f=(j+.142)/(n+.284)
        m.box(f*w,h*f+rail/2,0,.033,rail,.044,hierro,M.metal,false)
      }
      m.tube([-.021,rail,0],[w+.021,h+rail,0],.035,.035,hierro,M.metal,6,false)
    }
  })
}

// Una luz apantallada de pie en cada descanso y bañadores empotrados en
// las gradas. En el modelo de lejos se conserva la huella cálida en las
// losas, incluso cuando los focos próximos se reservan para otra calle.
export function baliza(site,x,z,h,giro=0){
  const {m,city,p,y}=site
  m.at(pose(x,h,z,giro),()=>{
    m.box(0,.251,0,.301,.502,.123,0xd4bea8,M.plaster,false)
    m.box(0,.321,.069,.254,.142,.017,0x765034,M.metal)
    m.box(0,.327,.081,.235,.096,.014,ambar,M.lamp,false)
    m.box(0,.401,.078,.297,.039,.096,travertino,M.marble)
  })
  city.fixture(p(x,z),y+h+.507,.413)
}

// El canal de iluminación arquitectónica no altera el color de día.
// Interpolar desde el eje de los peldaños hacia los bordes evita
// multiplicar las luces puntuales en la escalinata monumental.
export function luzDePaso(m,first,fuerza){
  m.edit(first,(v,i,a)=>{
    const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength)
    for(;i<a;i++){
      const j=i*7
      bytes[i*STRIDE+19]=Math.round(255*(1-fuerza(v[j],v[j+1],v[j+2])))
    }
  })
}

export function estacion({m,city,p,y},x,z,h,numero,giro=0){
  m.at(pose(x,h+.014,z,giro),()=>{
    m.floor(0,0,0,.797,.797,0x826b5b,M.plaster)
    m.floor(0,.005,0,.779,.779,travertino,M.marble)
    m.post(-.188,.005,-.178,.019,.082,0x777977,M.metal,8)
    m.post(-.188,.024,-.178,.011,.048,ambar,M.lamp,8)
    for(let i=0;i<numero.length;i++){
      const letra=numero[i],u=.062+.213*(i-(numero.length-1)/2)
      const linea=(l,r)=>m.tube([u+l,.013,.024],[u+r,.013,.282],.009,.009,0x49392f,M.metal,4,false)
      if(letra==='I')linea(0,0)
      else for(const s of [-1,1])linea(.079*s,letra==='X'?-.079*s:0)
    }
  })
  city.fixture(p(x,z),y+h+.219,.453)
}

// Desde el borde superior hasta el inferior. Un único perfil con
// descansillos planos sustituye a una caja de colisión por cada losa.
export function tramo({city,m,p,a,y},x,inicio,fin,r,arriba,abajo,n,{rebajar=true,centro=false}={}){
  const d=(fin-inicio)/n,medio=(fin+inicio)/2,alto=(arriba-abajo)/n
  const desfase=centro?.137:.5
  city.addStep(...p(x,medio),r*2,fin-inicio+.008,a,y+arriba,
    (u,v)=>-alto*clamp(Math.floor((medio+v-inicio)/d+desfase),0,n))
  if(rebajar)city.land.cajaEscalera(...p(x,medio),r*2,fin-inicio,a,
    v=>y+mix(arriba,abajo,clamp((medio+v-inicio)/(fin-inicio),0,1))-.308)
  const partes=centro?[-r,-1.837,-.744,0,.744,1.837,r]:[-r,r]
  for(let i=0;i<=n;i++){
    const v=inicio+Math.max(i-desfase,0)*d,z=inicio+Math.min(i+1-desfase,n)*d,h=arriba-alto*i
    for(let k=1;k<partes.length;k++){
      const u=x+partes[k-1],t=x+partes[k]
      m.floor((u+t)/2,h,(v+z)/2,t-u,z-v,travertino,M.tile,[u*.389,v*.355,t*.389,z*.355])
      if(i){
        m.quad([u,h,v],[t,h,v],[t,h+alto,v],[u,h+alto,v],0xe8c5a6,M.ashlar,
          [u*.377,0,t*.377,.076],[0,0,1],[.701,.701,1,1])
        m.quad([u,h+alto-.04,v+.007],[t,h+alto-.04,v+.007],[t,h+alto,v+.007],[u,h+alto,v+.007],
          0xf3ddc1,M.marble)
      }
    }
  }
}
