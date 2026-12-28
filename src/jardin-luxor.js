import { prism } from './facade.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { mata } from './levante-jardin.js'
import { numero } from './huecos-tiendas.js'
import { along, distance, pose, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { paving, ribbon, surface } from './suelo.js'

const cal=0xfff9e8,albero=0xffdfa8,arena=0xefd6a6,azul=0x295771,verde=0x486136,metal=0x4c5556
export const origenLuxor=[7430.7,211.81,-.453939]

function flotador(m,x,y,z){
  const pt=i=>[x+Math.cos(i*TAU/24)*.27,y+Math.sin(i*TAU/24)*.27,z]
  for(let i=0;i<24;i++)m.tube(pt(i),pt(i+1),.072,.072,i%6===0?cal:0xd64b21,M.plain,6,false)
  m.box(x,y+.231,z-.076,.056,.223,.126,metal,M.metal)
}

function escalera(m,x,y,z,a){
  m.at(pose(x,y,z,a),()=>{
    for(const s of [-1,1]){
      const u=s*.314,pt=i=>[u,.387+Math.sin(i*TAU/20)*.322,Math.cos(i*TAU/20)*.322]
      for(let i=0;i<10;i++)m.tube(pt(i),pt(i+1),.034,.034,0xd7e3e1,M.chrome,6,false)
      for(const v of [-.322,.322])m.post(u,-.162,v,.549,.034,0xd7e3e1,M.chrome,6)
    }
  })
}

function cerca(m,a,b,y){
  const w=distance(a,b),n=Math.ceil(w/2.29)
  const pt=(p,h)=>[p[0],y+h,p[1]]
  for(let j=0;j<=n;j++){
    const [x,z]=along(a,b,j/n)
    m.post(x,y,z,1.219,.032,metal,M.metal,6)
  }
  for(const h of [.111,.506,1.168])m.tube(pt(a,h),pt(b,h),.019,.019,metal,M.metal,5,false)
}

// Dos rectas de distinta anchura enlazadas por un cuarto de círculo.
// El borde queda a nivel aunque el terreno baje un metro hacia la avenida.
function piscina({m,h,p,city}){
  const y=h(-18,-31.4)+.259
  const curva=r=>Array.from({length:19},(_,i)=>{
    const a=TAU*i/72
    return [-22.4+r*Math.sin(a),-19.5-r*Math.cos(a)]
  })
  const vaso=d=>[[-30.46-d,-31.22-d],...curva(11.72+d),[-10.68+d,-10.51+d],
    [-19.35-d,-10.51+d],...curva(3.05-d).reverse(),[-30.46-d,-22.55+d]]
  const agua=vaso(0),borde=vaso(.431)
  const recinto=[[-32,-32.738],[-32,-21.479],[-24.273,-21.482],[-23.437,-20.49],
    [-23.42,-8.51],[-8.849,-8.51],[-8.849,-32.738]]
  city.solidShape(recinto.map(t=>p(...t)),1.722)
  prism(m,recinto,y-1.42,y,0xe3c7a2,M.stone,null)
  m.polygon(recinto,y,arena,M.paving,3.54,[borde])
  m.polygon(borde,y+.018,cal,M.marble,1.84,[agua])
  // Las coordenadas de todo el vaso quedan fuera de las marcas de
  // competición del material de piscina.
  m.polygon(agua,y-.081,0x3cb7cd,M.pool,.818)
  for(const [i,[x,z]] of agua.entries()){
    const [u,v]=agua[(i+1)%agua.length]
    m.quad([x,y-.125,z],[u,y-.125,v],[u,y+.018,v],[x,y+.018,z],0x64bfcd,M.porcelain)
  }
  escalera(m,-12.313,y,-10.546,0)
  escalera(m,-23.991,y,-31.19,Math.PI)
  escalera(m,-30.5,y,-24.758,Math.PI*.5)
  for(let i=0;i<recinto.length;i++)cerca(m,recinto[i],recinto[(i+1)%recinto.length],y)
  flotador(m,-17.514,y+.81,-8.439)
  flotador(m,-30.467,y+.807,-21.41)
  return y
}

function mirador(s,alto){
  const {m,a,p,y,h,city,rect}=s
  const ancho=6.176,x=-13.817,fondo=-8.51,inicio=8.652,fin=-3.821
  const base=h(x,inicio)+.097
  const nivel=v=>v<fin?alto:base+(alto-base)*(inicio-v)/(inicio-fin)
  const u=x-ancho*.5,t=x+ancho*.5
  const punto=(x,v)=>[x,nivel(v),v]
  const medio=(inicio+fondo)*.5
  city.addStep(...p(x,medio),ancho,inicio-fondo,a,y,(_,v)=>nivel(v+medio))
  for(const [z,v] of [[inicio,fin],[fin,fondo]]){
    const len=z-v
    m.quad(punto(u,z),punto(t,z),punto(t,v),punto(u,v),0xf9dfbc,M.paving,[0,0,2.1,len/3],UP)
    for(const l of [u,t]){
      const pt=(b,h)=>[l,nivel(b)+h,b]
      m.quad(pt(z,-1.34),pt(v,-1.34),pt(v,.148),pt(z,.148),albero,M.plaster)
      rect(l,(v+z)/2,.136,len,.94)
      for(const h of [.281,.89])m.tube(pt(z,h),pt(v,h),.033,.033,azul,M.metal,6)
      const n=Math.ceil(len/1.82)
      for(let i=0;i<n;i++){
        const w=z-i*len/n
        m.post(l,nivel(w)-.056,w,.947,.036,azul,M.metal,6)
      }
    }
  }
}

function jardin(s){
  const {m,tree,rng,h}=s
  const altura=piscina(s)
  mirador(s,altura)
  const contorno=[[-23.92,7.828],[-23.78,-8.418],[-8.782,-8.512],[-8.689,-32.672],
    [-31.875,-32.741],[-31.822,-37.586],[1.181,-33.132],[.018,-30.06],[-.016,.016],[20.331,.561],[20.463,7.934]]
  paving(s,contorno,0xa0b867,M.grass,-.026,4.52)
  surface(s,contorno,-.026)
  for(const [x,z,altura] of [[-20.12,-6.391,10.628],[-5.31,-5.533,11.316],[-5.64,-23.679,9.45],
    [-21.856,.934,8.562],[14.663,5.567,7.828],[-4.214,4.276,7.206]])tree(x,z,'palm',altura)
  for(const x of [-18.291,-9.434]){
    for(let i=0;i<16;++i){
      const z=6.647-i*.718
      mata(m,x,h(x,z),z,.474,i%2?0xa73154:0xe98e37,rng)
    }
  }
  for(const [u,v] of [[-20.052,-17.17],[-10.466,20.441]]){
    const l=(u+v)*.5,z=7.709
    m.box(l,h(l,z)+.253,z,v-u,.911,.207,cal,M.plaster)
    m.box(l,h(l,z)+.784,z,v-u,.507,.521,verde,M.grass)
    s.rect(l,z,v-u,.55,1.06)
  }
  for(const x of [-17.184,-10.425]){
    s.at(x,7.74,0,()=>pilar(m,azul))
    s.rect(x,7.74,.386,.386,2.315)
  }
}

function pilar(m,color){
  m.box(0,.957,0,.389,2.295,.381,albero,M.buffBrick)
  m.box(0,2.105,0,.477,.134,.49,cal,M.marble)
  m.post(0,2.16,0,.191,.067,color,M.metal,8)
  m.ellipsoid(0,2.498,0,.186,.192,.186,0xffe7ac,M.lamp,10,6)
}

function entrada({m,at,tree,rect,rng,on}){
  // La cancela corre junto a la tapia. Entre la hoja y el pilar
  // de la placa queda libre el paso de peatones.
  const x=72.635,z=-34.512
  for(const d of [-3.764,3.764]){
    at(x,z+d,-Math.PI/2,()=>{
      pilar(m,azul)
      if(d<0){
        m.at(pose(0,1.637,.133,0),()=>numero(m,0,0,'92',azul))
        m.box(-1.594,1.444,0,2.883,.543,.541,azul,M.porcelain)
        letters(m,'CASA LUXOR',[-1.594,1.447,.29],[1,0],2.518,.287,cal)
      }
    })
    rect(x,z+d,.386,.386,2.53)
  }
  at(x,z+.681,-Math.PI/2,()=>{
    m.box(0,.391,0,5.708,.649,.114,azul,M.shutter)
    for(let i=0;i<=36;i++){
      const u=5.647*(i/36-.5)
      m.box(u,1.338,0,.038,1.489,.067,azul,M.metal)
    }
    for(const y of [.156,.712,1.981])m.box(0,y,0,5.712,.071,.091,azul,M.metal)
  })
  rect(x,z+.681,.114,5.708,2.117)
  for(const [u,v] of [[-45.562,-38.276],[-30.759,-16.849]]){
    const w=v-u,b=(u+v)*.5
    at(x,b,0,()=>{
      m.box(0,.518,0,.223,1.951,w,albero,M.buffBrick)
      m.box(0,1.453,0,.267,.099,w,cal,M.marble)
    })
    rect(x,b,.281,w,1.612)
    for(let i=0;i<w;i++){
      const [a,y,z]=on(x-.653,u+i)
      m.ellipsoid(a,y+1.472,z,.817,.527+rng()*.327,.739,verde,M.grass,8,4)
    }
  }
  for(const [u,v] of [[39.797,-23.759],[56.42,-20.215],[70.38,-25.87],[43,-57.161],[30.4,-59.15],[18.88,-58.327]])tree(u,v,'tree',6.9+rng()*2.49)
}

function aparcamiento(s){
  const patio=[[-46.351,-51.074],[-48.715,-65.823],[26.92,-63.315],[52.17,-62.604],
    [64.51,-55.171],[72.79,-45.502],[72.836,-38.078],[74.73,-38.141],
    [74.86,-30.811],[64.478,-30.791],[66.94,-49.903],[17.71,-44.448],[2.127,-44.85]]
  paving(s,patio,0xc0b29f,M.paving,-.021,3.92)
  surface(s,patio,-.021)
  s.bays(43.821,-51.832,-.111,14,2.593,.69)
  s.bays(-21.412,-51.686,.123,14,2.648,.647)
  const prado=[[22.04,-32.691],[68.476,-37.921],[71.232,-31.376],[71.392,-17.142],
    [52.226,-16.947],[40.039,-19.815],[39.7,6.158],[20.734,6.823]]
  paving(s,prado,0x90aa57,M.grass,-.021,3.72)
  surface(s,prado,-.021)
  for(const v of [-60.958,-58.587])ribbon(s,[[-39.59,v],[9.424,v+1.087],[39.536,v+1.16]],.121,cal,M.stripe,.001)
  entrada(s)
}

export function* jardinLuxor(world){
  const {p}=forecourt(world,origenLuxor,jardin,51,417)
  yield
  forecourt(world,origenLuxor,aparcamiento,96,378)
  yield
  return p
}
