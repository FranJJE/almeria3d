import { nozzle } from './familias.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { paving, ribbon, surface } from './suelo.js'
import { SURFACE } from './terrain.js'
import { vistaBarrio } from './vistas-barrio.js'

const caliza=0xcfba97,marmol=0xf0e3c9,plinto=0xf4eee2,bronce=0x594a40,laton=0xb19b68
const verde=0x246256,patina=0x38766b,espuma=0xd4f2f7

// El borde, las juntas y la colisión salen de la misma planta. La lámina
// de agua permanece horizontal aunque el paseo baje hacia el muelle.
function vaso({city,p,m},planta,nivel,color,ancho){
  const muro=planta(0),boca=planta(ancho)
  const punto=([x,z],y)=>[x,nivel+y,z]
  const cielo=nivel+.176
  for(let i=0;i<muro.length;i++){
    const j=(i+1)%muro.length
    const a=punto(muro[i],.176),b=punto(muro[j],.176)
    const c=punto(boca[j],.176),d=punto(boca[i],.176)
    const l=Math.hypot(a[0]-b[0],a[2]-b[2])
    m.quad(punto(muro[i],-1.11),a,b,punto(muro[j],-1.11),caliza,M.marble,[0,0,l/2,.67])
    m.quad(a,d,c,b,marmol,M.marble,[0,0,l/2,.191],UP)
    m.quad(d,punto(boca[i],-.115),punto(boca[j],-.115),c,caliza,M.marble)
    const n=Math.max(1,Math.round(l/1.524))
    for(let k=0;k<n;k++){
      const junta=(p,q)=>[p[0]+(q[0]-p[0])*k/n,cielo+.001,p[2]+(q[2]-p[2])*k/n]
      m.tube(junta(a,b),junta(d,c),.009,.009,0x927c63,M.granito,4,false)
    }
  }
  m.polygon(boca,nivel,color,M.water,3.8)
  // El agua de fondo llega en celdas de tres metros y algunas muerden
  // el paseo de albero. El contorno de piedra asume la colisión exacta.
  if(city.survey)city.land.paint(planta(-.816).map(q=>p(...q)),SURFACE.plaza)
  city.solidShape(muro.map(q=>p(...q)),.654)
}

function surtidor(m,x,y,z,r,h,n,r0=.056){
  for(let i=0;i<n;i++){
    const a=TAU*i/n
    const pt=t=>{
      const d=r0+(r-r0)*t
      return [x+d*Math.cos(a),y+.113*(1-t)+4*h*t*(1-t),z+d*Math.sin(a)]
    }
    for(let j=0;j<7;j++)m.tube(pt(j/7),pt((j+1)/7),.018,.021,espuma,M.jet,5,false)
    m.ellipsoid(...pt(1),.167,.04,.173,0xbce7eb,M.jet,6,3)
  }
}

// Secciones a lo largo del salto, desde la cola curva hasta el hocico.
// Las cinco figuras salen de las olas a alturas y con giros diferentes.
function delfin(m,x,y,z,s,a,inclinacion,c){
  m.at(pose(x,y,z,a,0,inclinacion),()=>{
    const perfil=[[-.792,.029,.028],[-.65,-.068,.048],[-.498,-.089,.079],[-.331,-.058,.113],
      [-.131,.026,.148],[.063,.078,.165],[.263,.059,.157],[.441,-.014,.146],[.571,-.116,.122],
      [.625,-.172,.075],[.696,-.224,.049],[.826,-.29,.026],[.853,-.311,.003]]
    const punto=([x,y,z=0])=>[x*s,y*s,z*s]
    const capa=(i,k)=>{
      const [x,y,r]=perfil[i]
      const prev=perfil[Math.max(0,i-1)],next=perfil[Math.min(i+1,perfil.length-1)]
      const b=Math.atan2(next[1]-prev[1],next[0]-prev[0]),t=k*TAU/9
      return punto([x-r*Math.sin(b)*Math.cos(t),y+r*Math.cos(b)*Math.cos(t),.824*r*Math.sin(t)])
    }
    for(let i=1;i<perfil.length;i++)for(let k=0;k<9;k++)
      m.quad(capa(i-1,k),capa(i-1,k+1),capa(i,k+1),capa(i,k),c,M.metal)
    const aleta=(a,b,c0,d)=>{
      for(const signo of [-1,1]){
        const v=punto([d[0],d[1],d[2]+signo*.028])
        const borde=[a,b,c0].map(punto)
        for(let i=0;i<3;i++)m.tri(v,borde[i],borde[(i+1)%3],c,M.metal)
      }
    }
    aleta([-.233,.133],[-.274,.388],[.129,.218],[-.102,.213,0])
    for(const sig of [-1,1]){
      aleta([-.75,.036,0],[-.921,.134,sig*.329],[-.665,-.062,0],[-.722,.013,sig*.143])
      aleta([.27,-.031,sig*.081],[.102,-.326,sig*.211],[.428,-.078,sig*.066],[.255,-.12,sig*.137])
      m.ellipsoid(...punto([.535,-.101,.102*sig]),.025*s,.023*s,.014*s,0x0d3935,M.metal,6,3)
    }
  })
}

function grupo(m,h){
  m.at(pose(0,h,0),()=>{
    m.box(0,.255,0,3.287,.547,1.475,plinto,M.marble)
    for(let i=-3;i<=3;i++)m.box(i*.471,.257,0,.007,.543,1.48,caliza,M.marble)
    m.box(0,.553,0,3.063,.085,1.187,verde,M.metal)
    for(let i=0;i<3;i++){
      const x=-1.24+i*.935
      m.ellipsoid(x+.297,.612,.001,.577,.157,.429,patina,M.metal,12,4)
      m.tube([x,.604,.044],[x+.164,1.01,.035],.213,.153,verde,M.metal,9)
      m.tube([x+.124,.916,.035],[x+.526,1.247,.019],.179,.093,verde,M.metal,8)
      m.tube([x+.48,1.209,.013],[x+.633,1.17,.06],.113,.006,patina,M.metal,7)
    }
    delfin(m,.112,1.74,-.08,.975,-.142,.74,verde)
    delfin(m,-.615,1.502,.297,.965,.048,-.092,patina)
    delfin(m,.751,1.551,.123,.941,.11,-.272,verde)
    delfin(m,.689,1.213,-.376,.823,Math.PI-.104,.051,patina)
    delfin(m,-.588,1.228,-.391,.895,Math.PI+.161,-.011,verde)
  })
}

function remero(m,h){
  // El remero de Amaya se dobla sobre las dos palas. El hueco entre
  // los brazos y el regazo deja ver el agua al otro lado de la figura.
  m.at(pose(0,h,0),()=>{
    m.box(0,.068,0,3.407,.166,2.496,caliza,M.marble)
    m.box(0,.573,0,2.097,.846,1.103,plinto,M.marble)
    for(const s of [-1,1]){
      for(let j=-4;j<=4;j++)m.post(j*.377,.14,s*1.126,.196,.035,laton,M.metal,6,.019)
      for(let j=-2;j<=2;j++)m.post(s*1.513,.14,j*.364,.196,.035,laton,M.metal,6,.019)
    }
    const p=(x,y,z=0)=>[x,y+.995,z]
    const curva=[[-.418,.147,.179],[-.568,.237,.153],[-.623,.375,.145],[-.548,.591,.156],
      [-.435,.707,.16],[-.249,.778,.153],[-.037,.793,.152],[.136,.737,.153],[.238,.647,.14]]
    for(let i=1;i<curva.length;i++){
      const [x,y,r]=curva[i-1],[u,v,t]=curva[i]
      m.tube(p(x,y),p(u,v),r,t,bronce,M.metal,10,false)
      m.ellipsoid(...p(u,v),t,t,t,bronce,M.metal,10,5)
    }
    m.ellipsoid(...p(.293,.561),.128,.162,.116,bronce,M.metal,12,6)
    for(const s of [-1,1]){
      const z=s*.111
      m.tube(p(-.45,.154,z),p(.161,.112,z),.149,.104,bronce,M.metal,10)
      m.tube(p(.155,.114,z),p(.811,.075,z),.103,.057,bronce,M.metal,10)
      m.ellipsoid(...p(.809,.117,z),.069,.127,.063,bronce,M.metal,9,5)
      const brazo=[p(.119,.731,z),p(.312,.549,z*1.868),p(.525,.349,z*2.351),p(.76,.195,z*2.775)]
      for(let j=1;j<brazo.length;j++)m.tube(brazo[j-1],brazo[j],.103-j*.014,.094-j*.013,bronce,M.metal,9)
      m.ellipsoid(...brazo.at(-1),.101,.066,.059,bronce,M.metal,8,4)
      m.tube(p(.682,.207,z*1.962),[.673,.094,s*2.117],.023,.031,laton,M.metal,8)
      m.tube([.691,.27,s*1.864],[.673,.024,s*2.288],.072,.053,bronce,M.metal,6)
    }
  })
}

function placa(site,x,y,nombre,autor){
  const {m}=site
  m.at(pose(x,y,0,-Math.PI/2),()=>{
    m.box(0,.014,0,1.363,.062,.987,caliza,M.marble)
    m.box(0,.044,0,1.006,.019,.604,plinto,M.marble)
    const p=z=>(u,v)=>[u,.056,z-v]
    letters(m,nombre,null,null,.909,.139,0x354352,p(.028))
    letters(m,autor,null,null,.916,.088,0x354352,p(.169))
    m.box(0,.053,-.165,.09,.014,.097,0xb93828,M.metal)
    m.box(0,.054,-.218,.108,.014,.024,0xefb956,M.metal)
  })
}

export function delfines(site){
  const {m,y,city}=site
  const contorno=d=>{
    const a=5.977-d,r=4.872-d
    const puntos=[[-22.417+d,-a]]
    // El remate hacia Arapiles forma dos cuartos de círculo
    // con un breve tramo recto entre ambos.
    for(const s of [-1,1])for(let i=0;i<=12;i++){
      const t=(s<0?i-12:i)*TAU/48
      puntos.push([17.431+r*Math.cos(t),s*1.105+r*Math.sin(t)])
    }
    puntos.push([-22.417+d,a])
    return puntos
  }
  const h=(city.survey?4.189:1.617)-y
  vaso(site,contorno,h,0x487f84,.376)
  grupo(m,h)
  for(const s of [-1,1]){
    const x=s*13.114
    m.post(x,h-.011,0,.108,2.205,marmol,M.marble,34)
    for(const a of [0,Math.PI/2])m.at(pose(x,h,0,a),()=>{
      m.box(0,.103,0,4.333,.025,.303,caliza,M.marble)
      m.box(0,.168,0,4.317,.107,.079,0x9ca8a3,M.metal)
    })
    m.post(x,h+.102,0,.159,.334,caliza,M.marble,16)
    nozzle(m,x,h+.236,0,3.916,s+2,y)
    surtidor(m,x,h+.011,0,2.797,2.694,10,.261)
    for(let j=-2;j<=2;j++){
      const z=s*1.506
      m.post(j*.874,h-.027,z,.142,.051,laton,M.metal,7)
      const p=t=>[j*.874,h+.105*(1-t)+2.701*t*(1-t),z+s*t*1.653]
      for(let i=0;i<6;i++)m.tube(p(i/6),p((i+1)/6),.016,.019,espuma,M.jet,5,false)
    }
    site.city.fixture(site.p(x,s*1.838),y+h+.142,.344)
  }
  placa(site,23.561,site.h(23.561,0)+.051,'LOS DELFINES','J. SEGURA SANTISTEBAN · 1970')
}

export function remador(site){
  const {m,y,city}=site
  const contorno=d=>{
    const x=15.287-d,z=5.529-d
    return [[-x,-z],[x,-z],[x,z],[-x,z]]
  }
  const h=(city.survey?4.221:1.636)-y
  vaso(site,contorno,h,0x567d86,.343)
  remero(m,h)
  for(const s of [-1,1]){
    const x=s*10.227
    nozzle(m,x,h+.038,0,3.337,4+s,y)
    surtidor(m,x,h,0,1.978,.662,7,.241)
    for(let j=-3;j<=3;j++)nozzle(m,s*3.481,h+.028,j*.617,.984,j+4,y)
    site.city.fixture(site.p(x,0),y+h+.189,.351)
  }
  placa(site,16.372,site.h(16.372,0)+.048,'EL REMADOR','MARINO AMAYA · 1971')
}

// Vaso bajo al pie de Chafarinas. Se conserva el resguardo de la
// marquesina y el paso por el lado sur hasta la Puerta del Socorro.
export function fuenteChafarinas(world){
  const {city}=world,origen=city.survey?[-823.517,251.98,.016]:[-824.807,252.962,.016]
  const site=forecourt(world,origen,site=>{
    const {m,y}=site
    if(!city.survey){
      const patio=[[-6.838,-3.489],[3.634,-3.489],[3.634,6.194],[-6.838,6.194]]
      paving(site,patio,0xe4ccaa,M.paving,.032)
      surface(site,patio,.032)
      ribbon(site,patio,.129,0x986a52,M.marble,.051,true)
      site.tree(-4.729,-2.16,'palm',9.687)
      site.tree(-4.772,3.994,'lamp',4.631)
      site.tree(5.064,-.674,'cypress',7.243)
    }
    const plano=d=>[[-2.494+d,-2.433+d],[1.14-d,-2.433+d],[2.375-d,2.351-d],[-2.494+d,2.351-d]]
    vaso(site,plano,.087,0x254872,.294)
    m.post(-.165,.063,.149,.268,.096,laton,M.metal,8,.067)
    surtidor(m,-.165,.094,.149,1.581,.634,9)
    nozzle(m,-.165,.308,.149,.713,6,y)
  },8,193)
  vistaBarrio(city,'La Chanca',{key:'Chafarinas',description:'Estanque de Chafarinas · Parque Viejo',
    aliases:['Fuente de Chafarinas','Cuarta fuente del Parque Nicolás Salmerón'],
    access:site.p(2.662,5.705),face:site.p(-.847,2.677),pitch:.203,hour:15.524})
}
