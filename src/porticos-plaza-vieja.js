import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { sheet } from './precinct.js'
import { consistorio } from './casa-consistorial.js'

const cal=0xfff0e5,crema=0xe6d1bc,piedra=0xcab59c,forja=0x493939
const z=2.18,grosor=.628,pie=4.09

// Frente y envés de la enjuta más el intradós. En las alas laterales
// el arco se rebaja. En la Casa Central es de medio punto.
function arco(m,x,luz,y,h,techo,claro,material,fondo){
  const n=10
  const p=(j,v)=>[x+luz*.5*Math.cos(Math.PI*j/n),y+h*Math.sin(Math.PI*j/n),v]
  const q=(j,v)=>[p(j,v)[0],techo,v]
  for(let i=0;i<n;i++){
    const j=i+1
    m.quad(p(i,z),q(i,z),q(j,z),p(j,z),claro,material)
    m.quad(p(j,z-grosor),q(j,z-grosor),q(i,z-grosor),p(i,z-grosor),fondo,M.plaster)
    m.quad(p(j,z),p(i,z),p(i,z-grosor),p(j,z-grosor),fondo,M.plaster)
  }
}

function balcon(m,d,x,y,arriba,tono){
  const h=arriba?2.176:2.79,w=arriba?1.26:1.381,v=z+.054
  sheet(m,x,y-.09,z+.018,w+.335,h+.214,0xcdbca6)
  sheet(m,x,y,v,w,h,0xf5ebd6)
  sheet(m,x,y+.095,v+.018,w-.179,h-.169,tono,M.glass)
  sheet(d,x,y+.076,v+.036,.055,h-.112,cal)
  for(const t of [.284,.502,.719])sheet(d,x,y+h*t,v+.041,w-.143,.049,cal)
  m.box(x,y-.05,z+.19,1.888,.134,.565,crema,M.marble)
  d.box(x,y-.144,z+.285,1.76,.062,.357,piedra,M.marble)
  if(!arriba){
    m.box(x,y+h+.18,z+.113,w+.556,.136,.328,crema,M.marble)
    d.box(x,y+h+.063,z+.096,w+.391,.102,.21,piedra,M.marble)
    for(const s of [-1,1])d.box(x+s*.636,y-.202,z+.173,.138,.222,.327,piedra,M.marble)
  }
  const frente=z+.438
  m.quad([x-.888,y,frente],[x+.888,y,frente],[x+.888,y+.875,frente],[x-.888,y+.875,frente],
    forja,M.rail,[0,0,1.868,1])
  for(const h of [.081,.736,.87])sheet(m,x,y+h,frente+.007,1.821,.033,forja)
  for(const s of [-1,1]){
    const u=x+s*.89
    d.quad([u,y,z],[u,y,frente],[u,y+.88,frente],[u,y+.88,z],forja,M.rail,[0,0,.427,1])
    d.box(u,y+.883,z+.222,.046,.039,.452,forja,M.metal)
  }
}

// La piedra reviste los pilares y la pared del fondo. Bajo el techo
// de vigas se alternan portales, paños ciegos y huecos comerciales.
function galeria(sitio,e,m,d,b,j){
  const {x,w,tipo}=b
  const convento=tipo==='claras',alto=convento?4.296:3.58
  const canto=convento?.664:.889
  const fachada=convento?0xc99c78:cal
  const y=convento?2.298:2.046
  arco(m,x,w-canto,y,convento?1.527:1.039,alto,fachada,convento?M.ashlar:M.plaster,0xb39b85)
  for(const s of [-1,1]){
    if(s<0 && j || s>0 && e.bandas[j+1]?.tipo==='central')continue
    const u=x+w*.5*s
    m.box(u,y*.5-.083,z-grosor*.5,canto,y+.166,grosor+.002,convento?0xc39772:0xf1dfce,M.marble)
    m.box(u,(y+alto)/2,z-grosor*.5,canto,alto-y,grosor,fachada,convento?M.ashlar:M.plaster)
    for(const h of [.608,1.259,1.99])sheet(d,u,h,z+.008,canto,.014,convento?0x926b4a:piedra)
    d.box(u,.122,z-grosor/2,canto+.043,.246,grosor+.057,convento?0xad855e:0xd9c6af,M.marble)
    sitio.city.solid(...e.p(u,z-grosor/2),canto,grosor,e.a,alto)
  }
  if(convento){
    // Galería baja de Santa Clara. Reja continua en las ventanas del patio.
    if(j>=6)return
    sheet(m,x,.467,-1.839,w-.671,2.09,0x44332a,M.window)
    d.quad([x-w*.5+.384,.48,-1.787],[x+w*.5-.384,.48,-1.787],[x+w*.5-.384,2.58,-1.787],
      [x-w*.5+.384,2.58,-1.787],0x281f1d,M.rail,[0,0,w,1])
    d.box(x,.446,-1.795,w-.564,.229,.278,piedra,M.marble)
    return
  }
  const tono=j%3===0?0x39464d:j%3===1?0x505c5b:0x49585d
  balcon(m,d,x,pie+.158,false,tono)
  balcon(m,d,x,8.454,true,tono)
  m.box(x,12.284,z-.025,w,.217,.43,crema,M.marble)
  d.box(x,12.12,z+.054,w,.113,.202,piedra,M.marble)
  const frente=z-.066
  m.box(x-w*.5,12.867,frente,.321,1.032,.334,crema,M.marble)
  m.quad([x-w/2,12.336,frente],[x+w/2,12.336,frente],[x+w/2,13.314,frente],
    [x-w/2,13.314,frente],forja,M.rail,[0,0,w,1])
  d.box(x-w*.5,13.386,frente,.452,.116,.44,piedra,M.marble)
  sheet(m,x,13.311,frente+.02,w,.068,forja)
  const n=Math.ceil(w/.444)
  for(let i=0;i<n;i++)d.box(x+(i+.5-n/2)*w/n,3.407,-.17,.113,.172,3.546,0x754127,M.iroko)
  if(j%2===0){
    d.box(x,3.292,-.16,.614,.084,.269,forja,M.metal)
    d.box(x,3.24,-.16,.553,.025,.226,0xffefd7,M.lamp)
    sitio.city.fixture(e.p(x,-.16),sitio.y+3.173,.31)
  }
  if(tipo!=='vivienda')return
  const local=e.i===2 && sitio.real
  const mariana=local && x>26 && x<43,hotel=local && x>6 && x<17
  const cip=sitio.real && e.i===0 && x>38
  const puerta=mariana||hotel||cip
  if(puerta){
    const ancho=mariana?2.76:2.23
    sheet(m,x,.047,-1.831,ancho,2.801,0x242326)
    sheet(m,x,.143,-1.822,ancho-.228,2.118,0x344346,M.glass)
    d.box(x,1.214,-1.795,.071,2.317,.077,forja,M.metal)
    for(const s of [-1,1])d.box(x+s*.134,1.13,-1.745,.022,.423,.059,0xbb9558,M.chrome)
    if(cip || hotel && x>10 && x<13 || mariana && x>32 && x<37){
      letters(d,hotel?'AIRE':cip?'CIP':'MARIANA14',[x,2.552,-1.803],[1,0],1.979,.445,
        0xfff7e5,null,M.backlit)
    }
    return
  }
  if(j%3===1){
    sheet(m,x,.063,-1.831,1.97,2.418,0xbca88e)
    sheet(m,x,.068,-1.823,1.755,2.273,j%2?0x5e4435:0xe4cdb7,M.iroko)
    d.box(x,1.23,-1.798,.027,2.32,.031,0x6a4833,M.metal)
  }else if(j%3===0 && e.i===0){
    d.quad([x-.55,1.841,-1.804],[x+.55,1.841,-1.804],[x+.55,2.353,-1.804],[x-.55,2.353,-1.804],
      forja,M.rejilla,[0,0,18,8])
  }
}

export function soportales(sitio,e,m,d){
  const {city,y}=sitio
  const l=e.bandas[0].x-e.bandas[0].w/2,r=e.bandas.at(-1).x+e.bandas.at(-1).w/2
  const convento=e.i===1
  const volado=(a,b,h)=>{
    const x=(a+b)/2,w=b-a
    m.box(x,h+.045,-.181,w,.094,3.875,convento?0xd4b992:0x8c5333,convento?M.plaster:M.iroko)
    m.box(x,(h+(convento?5.83:12.27))/2,z-.232,w,(convento?5.83:12.27)-h,.464,
      convento?0xe2c7a6:cal,M.plaster)
    if(convento)m.box(x,5.866,z-.138,w,.22,.511,piedra,M.marble)
    else for(const s of [4.091,8.398])m.box(x,s,z-.017,w,.12,.171,crema,M.marble)
    city.addCeiling(...e.p(x,0),w,4.496,e.a,y+h-.472,true)
  }
  for(const [j,b] of e.bandas.entries())if(b.tipo!=='central')galeria(sitio,e,m,d,b,j)
  if(e.i===3){
    volado(l,e.centro-11.31,3.58)
    volado(e.centro+11.31,r,3.58)
    const matriz=pose(e.centro,0,0)
    m.at(matriz,()=>d.at(matriz,()=>consistorio(sitio,e,m,d,arco)))
  }else volado(l,r,convento?4.296:3.58)
}
