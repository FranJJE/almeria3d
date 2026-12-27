import { along, distance, inside, pose, random, TAU } from './math.js'
import { M, tint } from './mesh.js'
import { drawProp } from './props.js'
import { ascensor, estanqueGrande, jardinY } from './cortijo-portada.js'

const piedra=0xf1d3a6,tierra=0xa77852,verde=0x516e30,granate=0x792f35
// Plantaciones entre el paseo de las pérgolas y las dos glorietas.
// Las esquinas curvas dejan paso junto a la taza y el alcorque circular.
const arriates=[
  [[-19.8,7.15],[-14.28,3.98],[-12.02,6.56],[-12.84,8.52],[-19.36,9.96]],
  [[-19.72,11.38],[-13.86,9.96],[-13.71,13.67],[-15.17,13.89],[-19.68,12.76]],
  [[-12.18,3.64],[-6.9,3.64],[-6.05,4.81],[-8.26,4.31],[-10.74,4.45]],
  [[-9.16,9.82],[-6.72,8.74],[-5.58,6.48],[-4.82,6.48],[-4.81,10.96],[-7.09,12.05]],
  [[-7.64,13.83],[-4.89,12.42],[-4.9,14.4],[-7.16,15.71]],
  [[-2.37,6.37],[.97,6.53],[1.84,9.1],[-1.28,13.19],[-2.37,13.49]],
  [[1.63,6.39],[5.74,6.53],[1.88,11.58],[2.74,8.87]],
  [[-20.34,2],[-15.67,1.97],[-19.78,4.72]],
  [[-1.81,1.81],[3.42,1.84],[2.74,3.71],[-2.58,3.45]]
]
function redondear(base){
  const curvo=[]
  for(const [i,p] of base.entries()){
    const entrar=b=>along(p,b,Math.min(.36,.67/distance(p,b)))
    const a=entrar(base.at(i-1)),b=entrar(base[(i+1)%base.length])
    curvo.push(a,along(p,along(a,b,.5),.5),b)
  }
  return curvo
}
function franja(m,borde,y,w,h){
  let a=borde.at(-1)
  for(const b of borde){
    const c=along(a,b,.5),l=distance(a,b)
    m.at(pose(c[0],y,c[1],Math.atan2(b[1]-a[1],b[0]-a[0])),()=>{
      m.box(0,h/2,0,l+.051,h,w,piedra,M.ashlar,false)
    })
    a=b
  }
}

function flores(m,r,x,z,h,color){
  for(let i=0;i<6;i++){
    const a=TAU*i/6,ex=x+.26*Math.cos(a),ez=z+.28*Math.sin(a)
    const b=[ex,h+.07+r()*.13,ez]
    m.tri([x-.056,h-.27,z],[x+.065,h-.196,z],b,tint(verde,1+r()*.6),M.cloth)
    if(i%2)continue
    m.tube(b,[ex+.066*Math.cos(a),b[1]+.071,ez+.063*Math.sin(a)],.023,.074,tint(color,.89+r()*.23),M.plaster,4)
  }
}

function jardinera(m,sede,detalle,borde,id){
  const r=random(1827+id),flor=random(7821+id),color=[0xcf5776,0xffcf96,0xf2a9c5,0xb4417f][id%4]
  if(!detalle){
    m.polygon(borde,.143,tierra,M.dirt,2.1)
    franja(m,borde,0,.224,.205)
    sede.city.solidShape(borde.map(q=>sede.p(...q)),.58)
  }
  const bajos=borde.map(p=>p[1]),altos=borde.map(p=>p[0])
  for(let z=Math.min(...bajos)+.12;z<Math.max(...bajos);z+=.666)
    for(let x=Math.min(...altos)+.19;x<Math.max(...altos);x+=.656){
      const u=x+r()*.264,v=z+r()*.292
      if(!inside(u,v,borde))continue
      const h=.271+r()*.264,tono=r()
      if(!detalle)m.ellipsoid(u,.213+h/3,v,.468,h*.85,.439,tint(verde,.72+.47*tono),M.cloth,5,4)
      else if(tono>.36)flores(m,flor,u,v,h+.117,color)
    }
}

// Celosías de acero rojo. Un lado se prolonga formando la pérgola
// cubierta de trepadoras, el otro conserva los pórticos descubiertos.
function pergola(m,sede,detalle,x,z,a,techo=0){
  const r=random(7429),ancho=1.19
  m.at(pose(x,0,z,a),()=>{
    for(const s of [-1,1]){
      const u=s*ancho
      if(!detalle){
        // Un poste deja sitio para centrar la cámara entre las flores.
        // Si se trata como parte del edificio, el hombro queda dentro.
        sede.city.prop('wall',...sede.p(x+u*Math.cos(a),z+u*Math.sin(a)),sede.a+a,.211,2.9)
        for(const v of [-.118,.118])m.box(u,1.447,v,.072,2.9,.069,granate,M.metal)
        m.box(u,.114,0,.213,.228,.296,granate,M.metal)
        if(techo)m.box(u,2.933,-techo/2,.143,.17,techo+.26,granate,M.metal)
      }else{
        for(let i=0;i<11;i++)m.tube([u,i*.255,(i%2?.103:-.103)],[u,(i+1)*.255,(i%2?-.103:.103)],.029,.029,granate,M.metal,4,false)
        for(let i=1;i<=5;i++)flores(m,r,u,.025,.351*i,0xc34063)
      }
    }
    if(!detalle){
      for(const v of [-.118,.118])m.box(0,2.871,v,2.49,.114,.066,granate,M.metal)
      for(let j=0;j<techo;j+=.398){
        m.box(0,2.999,-j,2.759,.119,.099,granate,M.metal)
        m.ellipsoid((r()-.5)*1.6,3.11,-j,1.23,.401+r()*.294,.631,tint(verde,.72+r()*.45),M.cloth,7,4)
      }
    }else{
      for(let i=-5;i<5;i++)m.tube([i*.239,2.82,-.112],[i*.239+.214,2.82,.112],.026,.026,granate,M.metal,4,false)
    }
  })
}

function fuente(m,{city,p}){
  const x=-9.06,z=6.89
  city.solidShape(Array.from({length:18},(_,i)=>p(x+1.414*Math.cos(i*TAU/18),z+1.414*Math.sin(i*TAU/18))),.56)
  m.post(x,0,z,.325,1.396,0xbe9470,M.ashlar,24)
  m.post(x,.323,z,.097,1.461,piedra,M.marble,24)
  m.post(x,.422,z,.014,1.287,0x469c96,M.water,24)
  m.post(x,.445,z,.102,.41,piedra,M.marble,12,.267)
  m.post(x,.54,z,.266,.124,0x927c59,M.metal,9,.065)
  for(let k=0;k<7;k++){
    const a=TAU*k/7,f=t=>[x+t*.719*Math.cos(a),.795+t*(1.12-1.5*t),z+t*.719*Math.sin(a)]
    for(let i=0;i<7;i++)m.tube(f(i/7),f((i+1)/7),.015,.016,0xb2e9f2,M.jet,4,false)
  }
}

function estanque(m,{city,p,real}){
  const borde=real?estanqueGrande:
    [[-20.16,19.59],[-5.4,22.58],[-9.64,29.28],[-20.16,29.28]]
  const interior=borde.map(q=>along(q,real?[-19.68,35.56]:[-14.2,25.72],.143))
  const y=real?0:jardinY+.328
  city.solidShape(borde.map(t=>p(...t)),.684)
  m.polygon(borde,y-.162,0xe4c89d,M.ashlar,3.4)
  m.polygon(interior,y-.127,0x78a6a4,M.water,4)
  franja(m,interior,y-.166,.223,.181)
  let [x,z]=borde.at(-1)
  for(const [u,v] of borde){
    const l=distance([x,z],[u,v])
    m.quad([x,y-.128,z],[u,y-.128,v],[u,y-5.22,v],[x,y-5.22,z],0xe8cda7,M.ashlar,[0,0,l*.22,1.31])
    x=u;z=v
  }
  franja(m,borde,y-.223,.35,real?.876:.573)
  if(real){
    const [a,b]=borde,[u,v]=along(a,b,.5)
    m.at(pose(u,0,v,Math.atan2(b[1]-a[1],b[0]-a[0])),()=>{
      m.box(0,.328,.295,23.236,.649,.289,0x9eb7af,M.water)
      m.box(0,.212,.475,23.238,.948,.099,piedra,M.ashlar)
    })
  }
}
export function jardin(m,sede,detalle=false){
  const {p,city,real,y}=sede
  if(!detalle){
    estanque(m,sede)
    if(real)for(let i=0;i<9;i++){
      const x=20.344-i*1.16,z=-.462+i*1.584,h=6.62+Math.sin(i*3.86)
      const t=p(x,z)
      city.prop('cypress',...t,0,.19,h).y=city.land.base(...t)
    }
  }
  m.at(pose(0,jardinY,0),()=>{
    arriates.forEach((b,i)=>{
      if(!real && (i===6 || i===8))return
      jardinera(m,sede,detalle,redondear(i===5 && !real?b.map(([x,z])=>[x*.72-.5,z]):b),i)
    })
    if(!real)for(const [i,x] of [-.321,9.61].entries()){
      jardinera(m,sede,detalle,redondear([[x-1.22,15],[x+1.18,13.98],[x+1.81,28.5],[x-1.42,28]]),i+13)
    }
    for(const [x,z,a,l] of [[-2.38,4.74,Math.PI/2,0],[-13.48,2.583,1.197,0],[-20.84,13.54,.034,6.82],[-20.58,6.742,.034,0]])pergola(m,sede,detalle,x,z,a,l)
    if(detalle)return
    fuente(m,sede)
    const palmera=(x,z,h)=>{
      const arbol=city.prop('palm',...p(x,z),0,.23,h)
      arbol.y=y+jardinY+.145
      m.post(x,0,z,.173,1.32,piedra,M.marble,22)
      m.post(x,.171,z,.018,1.116,tierra,M.dirt,22)
      city.solid(...p(x,z),1.89,1.89,sede.a,.21)
    }
    palmera(-11.56,13.86,10.51)
    for(const [x,z,h,copa,anchoCopa] of [[-15.86,6.59,6.48,'redonda',2.76],
      [-18.31,11.8,5.1,'redonda',2.61],[-6.32,10.23,4.29,'naranjo',1.939],[real?1.72:.426,7.72,2.92,'bola',1.794]]){
      Object.assign(city.prop('tree',...p(x,z),0,.174,h),{copa,anchoCopa,y:y+jardinY+.145})
    }
    if(!real)palmera(9.94,17.72,9.37)
    for(const [x,z] of [[-17.24,2.6],[-4.94,7.65],[-.15,12.05],[-9,16.58]]){
      m.post(x,.025,z,.376,.088,0x463d38,M.metal,8)
      m.post(x,.399,z,.102,.092,0xffe6c1,M.lamp,8)
      m.post(x,.5,z,.052,.119,0x614d44,M.metal,8)
      city.fixture(p(x,z),y+jardinY+.578,.437)
    }
  })
}

// Al entrar se deja de dibujar la calle. Desde el salón alto sí quedan
// a la vista las copas del jardín y la silueta de las casas del barrio.
// Se calcula una sola vez, al visitar la sala, con el plano activo.
export function vistasJardin(m,city,r,arboles){
  m.floor(0,jardinY,16.75,58,33.5,0xca8b62,M.tile,[0,0,17,10])
  for(const borde of arriates)m.polygon(borde,jardinY+.31,verde,M.grass,2)
  const h=city.survey?-10:-3
  m.quad([-208,-1.74,2],[208,-1.74,2],[208,h,202],[-208,h,202],0xb3a47e,M.grass)
  const zona=[r.x-155,r.z+25,r.x+208,r.z+174]
  for(const {a,b,dx,dz,road,len} of city.net.grid.scan(...zona)){
    if(road.foot)continue
    const borde=(p,s)=>{
      const d=road.width*s/2,[x,z]=r.local(p[0]-dz*d,p[1]+dx*d)
      return [x,-1.667+(h+1.74)*(z-2)/200,z]
    }
    if(r.local(...a)[1]<5 || r.local(...b)[1]<5)continue
    m.quad(borde(a,-1),borde(a,1),borde(b,1),borde(b,-1),0x6e6c6d,M.road,[0,0,1,len/9])
  }
  if(city.survey){
    const borde=[[9.12,4.19],[10.76,10.7],estanqueGrande[1],estanqueGrande[0],[-28,15.93],[-5.24,22.84]]
    m.polygon(borde,0,0xc58b71,M.tile,3.75)
    franja(m,borde,-1.47,.182,1.53)
    m.polygon(estanqueGrande,-.127,0x78a6a4,M.water,4)
    franja(m,estanqueGrande,-.223,.35,.876)
    for(const [a,b] of [[borde[5],borde[0]],[borde[4],borde[5]]]){
      for(const y of [.12,.87,1.04])m.tube([a[0],y,a[1]],[b[0],y,b[1]],.036,.036,0x918576,M.metal,4,false)
      const n=Math.ceil(distance(a,b)/1.49)
      for(let j=0;j<=n;j++){
        const [x,z]=along(a,b,j/n)
        m.box(x,.512,z,.056,1.04,.057,0x918576,M.metal)
      }
    }
    ascensor(m)
  }else m.box(-3.75,-.345,31,36.45,2.173,.392,piedra,M.ashlar)
  const [u,v]=r.local(0,0)
  m.at(pose(u,-r.y,v,-r.yaw),()=>{
    for(const arbol of arboles)drawProp(m,m,city,arbol,false)
    for(const b of city.blocks.scan(...zona)){
      if(b.monument || b.height<3.6)continue
      const [x,z]=r.local(b.cx,b.cz)
      if(z<28 || z>175 || Math.abs(x)>z*1.17)continue
      const y=city.land.base(b.cx,b.cz),arriba=y+b.height
      const i=Math.abs(b.seed)%3,color=[0xe9d5bd,0xf9eedc,0xf4cab1][i],estilo=[M.levante,M.zapillo,M.barrio][i]
      let a=b.points.at(-1)
      for(const c of b.points){
        const punto=(p,h)=>[p[0],h,p[1]]
        m.quad(punto(a,y-4),punto(c,y-4),punto(c,arriba),punto(a,arriba),
          color,estilo,[0,0,distance(a,c)/14,(b.height+4)/13])
        a=c
      }
      m.polygon(b.points,arriba,b.roofPaint??0xb18466,M.plaster)
    }
  })
}
