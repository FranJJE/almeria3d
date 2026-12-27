import { adarve, avanceJardin, cotaJardin } from './fortress-plan.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { along, distance, mix, offset, pose, random } from './math.js'
import { agave } from './nature.js'
import { M, tint } from './mesh.js'

const tonos=[0xeed4b4,0xc0a284,0xa88b72,0xd7b28b,0xb19a84,0x927c6a,0xc7ac91,0x98846f,0x927862]
const rumbo=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])

// El borde expuesto de dos lienzos comparte la bisectriz de la esquina.
// Desde allí se construyen las repisas de piedra, siempre por fuera
// del muro, sin tocar el camino de ronda ni la oficina del Saliente.
function alero(i){
  const a=rumbo(adarve[i-1],adarve[i]),b=rumbo(adarve[i],adarve[i+1]),d=1+Math.cos(b-a)
  return [(Math.sin(a)+Math.sin(b))/d,-(Math.cos(a)+Math.cos(b))/d]
}

function risco(city,m,rng,p,normal){
  const desplazar=t=>[p[0]+t*normal[0],p[1]+t*normal[1]]
  const arranque=cotaJardin(avanceJardin(...p)),pie=desplazar(3.627)
  const bajo=city.land.base(...pie)-.731
  const tope=Math.max(bajo+1.463,arranque-8.8+1.126*Math.sin(p[0]*.317)+rng()*.876)
  const fondo=2.502+.641*rng(),talla=.492*rng()
  const perfil=[[.593,1.015],[1.281,1],[1.545,.932],[1.854,.71],[1.769,.672],
    [2.41,.63],[fondo,.481],[fondo-.213,.433],[fondo+.198,.22],[3.598,0]]
  return perfil.map(([u,t],k)=>{
    const d=k && k<9?u+talla+rng()*.273:u
    const [x,z]=desplazar(d)
    const y=mix(bajo,tope,t)+(k && k<9?(rng()-.5)*.291:0)
    return [x,y,z]
  })
}

export function peñasco(m,rng,p,ancho,alto){
  // La cara de arriba es corta y ladeada. Los anillos de la base
  // se intercalan con los del bloque contiguo para romper la arista.
  const [x,y,z]=p,c=tint(rng()<.5?0xaa8e76:0xba9c79,.716+.416*rng())
  const n=6,a=rng()*.831
  const anillo=(w,h)=>Array.from({length:n},(_,j)=>{
    const t=j*2*Math.PI/n+a+rng()*.217,d=ancho*w*(.83+.41*rng())
    return [x+Math.cos(t)*d,y+alto*(h+.263*rng()),z+Math.sin(t)*d]
  })
  const pie=anillo(1,-.77),punta=anillo(.586,.767),remate=[x+ancho*.114,y+alto*1.037,z]
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    m.tri(pie[i],punta[i],punta[j],c,M.rock)
    m.tri(pie[i],punta[j],pie[j],tint(c,.871),M.rock)
    m.tri(punta[j],punta[i],remate,tint(c,1.103),M.rock)
  }
}

function repisas(m,rng,columna){
  if(rng()<.642){
    const t=2+Math.floor(rng()*6)
    peñasco(m,rng,columna[t],.37+rng()*.583,.277+rng()*.991)
  }
  if(rng()<.734){
    const [x,y,z]=columna[8]
    const u=.447+rng()*.672
    peñasco(m,rng,[x,y-.768,z],u,u*1.451)
    if(rng()<.431)m.ellipsoid(x,y+u*.884,z,.471,.384,.531,0x737942,M.grass,5,3)
  }
}

function pared(city,m,i,rng,anterior){
  const a=adarve[i],b=adarve[i+1],n=Math.ceil(distance(a,b)/1.273)
  const na=alero(i),nb=alero(i+1)
  const p=(u,v)=>{
    const q=along(a,b,u),d=along(na,nb,u)
    return [q[0]+d[0]*v,q[1]+d[1]*v]
  }
  city.solidShape([p(0,.587),p(1,.587),p(1,3.456),p(0,3.456)],17.169)
  let izq=anterior||risco(city,m,rng,a,na)
  for(let j=1;j<=n;j++){
    const u=j===n?1:(j-.233+rng()*.466)/n
    const der=risco(city,m,rng,along(a,b,u),along(na,nb,u))
    const veta=.738+.313*rng()
    for(let k=1;k<der.length;k++){
      const c=tonos[k-1]
      m.tri(izq[k-1],der[k-1],der[k],tint(c,veta),M.rock)
      m.tri(izq[k-1],der[k],izq[k],tint(c,veta*(.85+.22*rng())),M.rock)
    }
    repisas(m,rng,der)
    const [x,y,z]=der[1]
    if(rng()<.371){
      m.ellipsoid(x,y-.092,z,.261+rng()*.336,.197,.442,0x6a7736,M.grass,6,3)
      m.ellipsoid(x-.141,y+.077,z+.051,.214,.137,.327,0x7e813a,M.grass,5,3)
    }
    izq=der
  }
  return izq
}

// Hiladas de tapial y mechinales en el paño que se ve desde Hércules.
function saliente(m,i){
  const a=adarve[i],b=adarve[i+1],w=distance(a,b),giro=rumbo(a,b)
  const [x,z]=offset(along(a,b,.5),0,-.698,giro)
  const cima=cotaJardin(avanceJardin(x,z))+1.037
  m.at(pose(x,cima,z,giro+Math.PI),()=>{
    const n=Math.floor(w/1.716)
    for(let j=1;j<=6;j++){
      const y=-j*1.014-.267
      m.box(0,y,.014,w-.136,.035,.041,0xc39f78,M.ashlar)
      for(let k=0;k<n;k++){
        if((k+j)%5===0)continue
        const u=(k+.5)*w/n-w/2
        m.box(u,y-.163,.035,.159,.178,.043,0x86664d,M.plaster)
        m.box(u,y-.18,.057,.127,.119,.021,0x614d3a,M.plaster)
      }
    }
    if(i===7){
      for(const s of [-1,1]){
        m.box(s*w*.232,-3.341,.047,.269,1.082,.071,0x9c7658,M.ashlar)
        m.box(s*w*.232,-3.331,.087,.134,.922,.027,0x402c23,M.plaster)
      }
    }
  })
}

export function rocaSaliente(world){
  const {city}=world
  if(!city.solarHercules || !city.land.ascent)return
  const m=new LandmarkMesh(),rng=random(984721)
  let anterior
  for(let i=4;i<=9;i++){
    anterior=pared(city,m,i,rng,anterior)
    if(i>=5 && i<=8)saliente(m,i)
  }
  world.attachLandmark(-492,-55,m,51,582,.292)
}

// Las repisas más bajas se ven entre la muralla y las dos sendas.
// Cada mancha deja libre el firme y su margen, incluso en los codos
// del Patio del Rey Moro. Las rocas altas también frenan al peatón.
const manchas=[
  [-498,-32,7.63,3.8],[-489,-29,6.51,3.12],[-481,-28,4.876,3.61],
  [-475,-31,5.63,4.016],[-468,-37,4.871,4.28],[-469,-44,3.921,3.421],
  [-464,-46,3.631,3.415],[-464,-54,4.849,4.67],[-488,-21,5.67,1.687],
  [-475,-24,5.12,2.127],[-457,-25,4.251,3.99],[-457,-16,3.586,3.491],
  [-453,-36,3.954,4.579],[-459,-11,2.639,2.182]
]

function afloramiento(city,m,rng,[x,z,w,d],nivel){
  for(let i=0;i<24;i++){
    const a=2.4*i+rng()*.521,r=Math.sqrt(i/24)
    const u=x+w*r*Math.cos(a),v=z+d*r*Math.sin(a)
    const radio=.244+(1-r)*1.172+rng()*.475
    if(city.net.surface(u,v,radio*1.491+.837) || city.collision(u,v,radio*.693))continue
    const base=city.land.base(u,v)
    if(base>46.84)continue
    const alto=radio*(.826+rng()*.796)
    if(i%3===0){
      const h=radio*.713
      m.ellipsoid(u,base+.113,v,radio*1.141,h,radio*.921,nivel%2?0x65683e:0x5a623a,M.grass,6,4)
      if(i%2)agave(m,u+.272,base+h*.584,v-.17,.253+.617*radio,rng,false)
    }else{
      peñasco(m,rng,[u,base-.17,v],radio,alto)
      for(let j=0;j<2;j++){
        const a=rng()*Math.PI*2,u1=u+Math.cos(a)*radio,v1=v+Math.sin(a)*radio
        const s=(.218+rng()*.467)*radio
        peñasco(m,rng,[u1,city.land.base(u1,v1)-.087,v1],s,s*(1.027+rng()*.623))
      }
      if(alto>.714)city.prop('wall',u,v,0,radio*.895,alto)
    }
  }
}

export function* laderaSaliente(world){
  const {city}=world
  if(!city.solarHercules || !city.land.ascent)return
  const rng=random(827451)
  for(let i=0;i<manchas.length;i+=7){
    const m=new LandmarkMesh()
    for(let j=i;j<i+7;j++)afloramiento(city,m,rng,manchas[j],j)
    world.attachLandmark(-477,-31,m,42,318,.153)
    yield
  }
}
