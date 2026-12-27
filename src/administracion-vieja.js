import { M } from './mesh.js'
import { pose } from './math.js'
import { sheet } from './precinct.js'
import { walkLevel } from './suelo.js'

const cal=0xffeed9,piedra=0xe7d2b8,arena=0xceb08f,hierro=0x423e38
// Al bajar por Padre Payán, la Casa Prats conserva su fachada de cinco
// ejes. Una celosía blanca recorta el acceso retranqueado de poniente.
export function administracion({city,y},e,m,d){
  const u=69.762
  city.solid(...e.p(u,-9.991),16.484,16.28,e.a,13.8)
  m.box(u,4.044,-9.991,16.484,16.336,16.28,piedra,M.plaster)
  sheet(m,u,-.032,-1.842,16.482,2.454,piedra,M.marble)
  const suelo=city.land.base(...e.p(u,-18.132))-y
  const base=pose(u,suelo,-18.135,Math.PI)
  m.at(base,()=>d.at(base,()=>{
    const h=12.19-suelo
    for(const a of [h-.508,h-.2,5.878])m.box(0,a,.068,16.56,.183,.32,arena,M.marble)
    for(let i=-2;i<=2;i++){
      const v=i*3.1
      for(const arriba of [true,false]){
        const puerta=!arriba&&!i,b=arriba?6.076:puerta?-.393:1.027
        const a=puerta?5.053:3.665,w=puerta?2.245:1.768
        sheet(m,v,b,.02,w+.42,a+.127,arena)
        sheet(m,v,b,.042,w,a,puerta?0x433225:0x435356,puerta?M.iroko:M.glass)
        m.box(v,b+a+.216,.129,w+.54,.213,.393,cal,M.marble)
        if(!puerta){
          d.box(v,b+a*.5,.123,.064,a,.082,hierro,M.metal)
          d.box(v,b+a*.64,.112,w,.079,.084,hierro,M.metal)
          const z=arriba?.556:.29,alto=arriba?1.041:a
          m.quad([v-w/2,b,z],[v+w/2,b,z],[v+w/2,b+alto,z],[v-w/2,b+alto,z],hierro,M.rail,[0,0,w,1])
          for(const j of [.1,.634,.97])sheet(d,v,b+j*alto,z+.013,w,.049,hierro)
          if(arriba)m.box(v,b,.249,w+.598,.167,.659,piedra,M.marble)
        }
      }
    }
    for(const s of [-1,1])m.post(s*1.181,-.265,.413,5.471,.172,cal,M.marble,8)
  }))
  casaLledo(city,e,m,d,y)
  escalinatas(city,e,m,d,y)
  fuente(city,e,m,d,y)
}

// Las dos caras de la celosía se pliegan hacia la fuente. Las lamas son
// planos ligeramente girados, con el corte en diagonal junto a Casa Prats.
function celosia(m,ancho){
  for(let j=0;j<8;j++){
    const b=3.128+j*1.096
    const w=ancho<6?ancho:Math.min(ancho,4.016+j*1.326)
    const u=(w-ancho)/2
    sheet(m,u,b,0,w,1.096,0x353837)
    m.box(u,b,.137,w,.058,.298,0x6a6158,M.metal)
    const n=Math.ceil(w/.515)
    for(let k=0;k<n;k++)m.at(pose((k+.5)*w/n-ancho/2,b+.529,.139,k%3?.314:-.598),()=>{
      sheet(m,0,-.483,0,w/n-.021,1.022,cal,M.marble)
    })
  }
}

function casaLledo(city,e,m,d,y){
  const frente=-11.744
  const planta=[[83.302,frente],[93.114,frente],[97.662,4.74],[93.91,8.882],
    [89.578,6.414],[77.499,1.01],[77.414,.351],[83.302,-2.476]]
  city.solidShape(planta.map(p=>e.p(...p)),10.941)
  m.polygon(planta,7.662,piedra,M.marble)
  for(let i=0;i<planta.length;i++){
    const [a,v]=planta[i],[b,z]=planta[(i+1)%planta.length]
    m.quad([b,-4,z],[a,-4,v],[a,7.662,v],[b,7.662,z],0xebd2b7,M.plaster)
  }
  m.at(pose(90.193,0,frente-.013,Math.PI),()=>{
    m.box(0,7.625,.063,5.984,.184,.284,cal,M.marble)
    m.box(0,7.362,.037,5.846,.129,.19,arena,M.marble)
    for(const s of [-1,1]){
      const x=s*1.284
      sheet(m,x,3.591,.018,2.487,1.526,0x3e322e)
      const p=i=>[x+1.241*Math.cos(i*Math.PI/12),5.113+1.241*Math.sin(i*Math.PI/12),.046]
      for(let i=0;i<12;i++){
        m.tri([x,5.109,.046],p(i),p(i+1),0x433832)
        m.tube(p(i),p(i+1),.093,.092,cal,M.marble,5,false)
      }
      m.quad([x-1.226,3.606,.172],[x+1.226,3.606,.172],[x+1.226,4.247,.172],[x-1.226,4.247,.172],
        hierro,M.rail,[0,0,2.518,1])
      m.box(x,3.573,.085,2.651,.131,.28,piedra,M.marble)
      for(const h of [-1.122,1.103])sheet(m,x,h,.047,.689,1.181,hierro,M.window)
    }
    for(const x of [-2.552,0,2.552])m.post(x,3.611,.068,1.562,.099,cal,M.marble,6)
  })
  m.at(pose(83.29,0,-7.884,Math.PI/2),()=>{
    for(const x of [-2.51,.15,2.318])sheet(m,x,1.128,.01,.923,1.49,hierro,M.window)
  })
  m.box(82.841,7.697,-8.468,9.691,9.801,16.606,0xf2e5d7,M.marble)
  m.at(pose(82.841,0,-16.805,Math.PI),()=>celosia(m,9.468))
  m.at(pose(87.703,0,-14.284,-Math.PI/2),()=>celosia(m,4.826))
  m.box(86.981,.172,-16.115,1.311,5.496,1.314,piedra,M.marble)
  city.solid(...e.p(86.981,-16.115),1.311,1.314,e.a,5.432)
  for(let i=0;i<5;i++){
    const v=-3.036-2.612*i
    d.box(80.534,2.735,v,1.134,.064,.218,0xffe6bc,M.lamp)
    city.fixture(e.p(80.534,v),y+2.611,.327)
  }
  // El corredor gira al final hacia el soportal. La luz lateral muestra
  // dónde tomar el giro al subir por las escalinatas desde la fuente.
  d.at(pose(78.026,0,-8.136,-Math.PI/2),()=>{
    for(const x of [-4.213,-.62,2.369]){
      sheet(d,x,.459,.067,.902,1.303,hierro,M.window)
      d.box(x,.423,.12,1.05,.112,.277,piedra,M.marble)
    }
    for(const h of [.26,2.189])sheet(d,0,h,.024,12.24,.03,arena)
  })
  d.box(78.713,2.735,-.773,.96,.063,.149,0xffe6bc,M.lamp)
  city.fixture(e.p(78.713,-.773),y+2.095,.551)
}

function escalinatas(city,e,m,d,y){
  city.addCeiling(...e.p(82.841,-8.468),9.691,16.606,e.a,y+2.693,true)
  const inicio=walkLevel(city,...e.p(80.62,-18.554))-y
  const final=.048,paso=(final-inicio)/15
  // La fuente reparte la subida en dos brazos. Ambos confluyen en el
  // descansillo de la segunda escalera, bajo el pasaje hacia la plaza.
  const tramo=(a,b,v,z,h)=>{
    const x=(a+b)/2,t=(v+z)/2,w=b-a,l=z-v
    city.addStep(...e.p(x,t),w+.002,l+.002,e.a,y+h)
    m.box(x,h-1.285,t,w,2.57,l,0xddc5ac,M.marble)
  }
  for(let i=0;i<6;i++){
    const v=-18.547+.406*i,h=inicio+(i+1)*paso
    tramo(78,83.305,v,v+.406,h)
  }
  const cota=inicio+6*paso
  const lateral=walkLevel(city,...e.p(89.757,-14.492))-y
  const n=Math.ceil((cota-lateral)/.146),huella=(89.642-86.486)/n
  for(let i=0;i<n;i++){
    const x=89.642-huella*i
    tramo(x-huella,x,-15.27,-11.739,lateral+(cota-lateral)*(i+1)/n)
  }
  tramo(78,83.305,-16.111,-13.702,cota)
  tramo(83.305,86.486,-15.27,-11.739,cota)
  for(let i=0;i<9;i++){
    const v=-13.702+.414*i
    tramo(78,83.305,v,v+.414,inicio+(i+7)*paso)
  }
  tramo(78,83.305,-9.976,-2.264,final)
  tramo(77.059,83.305,-2.264,.119,final)
  for(const x of [78.216,81.817,83.162]){
    const a=[x,inicio+.965,-18.44],b=[x,cota+.965,-16.111]
    const c=[x,cota+.965,-13.702],f=[x,final+.965,-9.976]
    for(const p of [a,b,c,f])d.post(x,p[1]-1.044,p[2],1.061,.029,hierro,M.metal,6)
    for(const [u,v] of [[a,b],[b,c],[c,f]]){
      if(x===83.162 && u===b)continue
      d.tube(u,v,.035,.035,hierro,M.metal,6)
      city.solid(...e.p(x,(u[2]+v[2])/2),.061,v[2]-u[2]+.051,e.a,1.044)
    }
  }
  for(const z of [-15.147,-12.514]){
    const a=[86.486,cota+.947,z],b=[89.642,lateral+.947,z]
    d.tube(a,b,.032,.032,hierro,M.metal,6)
    for(const p of [a,b])d.post(p[0],p[1]-1.018,z,1.031,.031,hierro,M.metal,6)
    city.solid(...e.p(88.064,z),3.217,.063,e.a,1.041)
  }
}

function fuente(city,e,m,d,y){
  const u=85.934,v=-17.153
  const h=walkLevel(city,...e.p(u,v-1.56))-y
  const base=pose(u,h,v)
  city.solid(...e.p(u,v),5.384,3.013,e.a,1.335)
  m.at(base,()=>d.at(base,()=>{
    const rosa=0xc59977
    m.box(0,.122,0,5.384,.578,3.013,rosa,M.marble)
    m.floor(0,.433,0,5.184,2.746,0x698b90,M.water)
    for(const s of [-1,1]){
      m.box(s*2.589,.445,0,.206,.224,3.013,0xd1a886,M.marble)
      m.box(0,.445,s*1.405,5.084,.224,.197,0xd1a886,M.marble)
    }
    for(const [x,z,r,h] of [[-1.851,-.64,.627,.876],[-1.144,.128,.525,1.167],
      [-.483,-.758,.735,.951],[1.781,-.517,.658,1.212],[1.849,.32,.71,.928]]){
      m.box(x,h*.5,z,r,h,r,0xe2bb96,M.marble)
    }
    m.box(.141,1.043,.132,1.122,1.351,.872,rosa,M.marble)
    m.at(pose(.417,2.165,.151,0,.446),()=>m.box(0,0,0,1.477,1.421,.453,0xe1b890,M.marble))
    for(const x of [-.203,.317]){
      d.box(x,1.874,-.249,.137,.139,.264,hierro,M.metal)
      d.tube([x,1.854,-.363],[x,.44,-.473],.026,.041,0xc0dfdd,M.jet,5)
    }
  }))
}
