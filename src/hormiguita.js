import { prism } from './facade.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { alta } from './locales-centro.js'
import { bounds, mix, offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { mesaCalle } from './terrazas-centro.js'

const cal=0xfff7de,negro=0x262925,madera=0xb97844,laton=0xbfa475,granito=0xaca598
const planta=(x,z,a)=>[[-x+a,z],[x-a,z],[x,z-a],[x,-z+a],[x-a,-z],[-x+a,-z],[-x,-z+a],[-x,z-a]]
const base=planta(2.048,2.286,.497)
const l=-4.633,r=10.05,norte=-3.408,sur=4.092

function barra(m,w,detalle){
  m.box(0,.439,.052,w,.996,.092,madera,M.iroko)
  m.box(0,.994,.136,w+.036,.132,.426,0x844522,M.iroko)
  m.box(0,1.072,.141,w+.076,.071,.438,granito,M.marble)
  m.box(0,1.716,.029,w,1.328,.043,0x273337,M.glass)
  m.box(0,1.834,.121,w,.054,.181,negro,M.metal)
  m.box(0,2.351,.121,w,.173,.181,negro,M.metal)
  if(!detalle)return
  const n=Math.floor(w/.095)
  for(let i=0;i<n;i++)
    m.box(w*((i+.5)/n-.5),.439,.115,.014,.962,.021,0x71412b,M.iroko)
  const botellas=[0x697434,0x95602c,0x435633,0xb55e29,0x467c79]
  for(let i=0;i<Math.floor(w/.137);i++){
    const u=-w/2+.083+i*.137,b=2.078+(i%3)*.033
    m.post(u,1.861,.104,b-1.861,.057,botellas[(i*3)%5],M.glass,6)
    m.post(u,1.872,.104,.085,.058,i%2?cal:0xd9ae35,M.plain,6)
    m.post(u,b,.104,.086,.029,botellas[(i*3)%5],M.glass,6)
  }
  for(const s of [-1,1])m.box(s*(w/2-.022),1.625,.111,.063,1.714,.146,negro,M.metal)
}

function vitrina(m){
  m.box(.31,1.128,.162,1.629,.061,.237,granito,M.metal)
  m.box(.31,1.412,.142,1.622,.043,.194,cal,M.metal)
  m.box(.31,1.381,.152,1.591,.025,.113,0xf6e6c6,M.lamp)
  for(const s of [-1,1])m.box(.31+s*.803,1.271,.236,.022,.291,.033,granito,M.metal)
  for(let i=0;i<5;i++){
    const u=.31+(i-2)*.311
    m.box(u,1.186,.155,.292,.061,.177,cal,M.metal)
    for(const s of [-1,1]){
      const color=[0xcc7341,0x829541,0xd4c19a,0xd1a553,0xc8482c][i]
      m.ellipsoid(u+s*.061,1.209,.162,.083,.051,.079,color,M.plaster,6,3)
    }
  }
  m.post(-.963,1.103,.183,.457,.061,laton,M.chrome,9)
  m.tube([-1.171,1.557,.186],[-.747,1.557,.186],.072,.072,laton,M.chrome,9)
  for(const u of [-1.132,-.791]){
    m.post(u,1.43,.186,.235,.024,negro,M.metal,6)
    m.post(u,1.653,.186,.118,.038,cal,M.iroko,7)
  }
  for(const x of [-1.307,1.312]){
    m.box(x,1.19,.17,.117,.161,.078,cal)
    m.box(x,1.158,.183,.144,.103,.119,granito,M.metal)
  }
}

function hormiga(m,x,y,z){
  m.tube([x,y,z],[x,y,z+.035],.285,.285,negro,M.metal,18)
  for(const [u,a] of [[-.118,.09],[.023,.053],[.132,.074]])
    m.ellipsoid(x+u,y+.05*u,z+.051,a,a*.729,.017,cal,M.plaster,8,4)
  for(const s of [-1,1]){
    for(const i of [-1,0,1]){
      const u=x+.024+i*.046
      m.tube([u,y,z+.047],[u+i*.088,y+s*.129,z+.047],.012,.011,cal,M.metal,4)
    }
    m.tube([x+.124,y,z+.047],[x+.198,y+s*.094,z+.047],.011,.008,cal,M.metal,4)
  }
}

function puesto(m,detalle){
  prism(m,base,-.891,2.616,negro,M.metal)
  for(const i of [0,1,2,6,7]){
    const [x,z]=base[i],[u,v]=base[(i+1)%base.length]
    m.at(pose((x+u)/2,0,(z+v)/2,Math.atan2(v-z,u-x)),()=>{
      barra(m,Math.hypot(u-x,v-z),detalle)
      if(detalle && i===0)vitrina(m)
    })
  }
  const perfil=planta(2.828,3.085,.754)
  prism(m,perfil,2.412,2.513,negro,M.metal,negro,true)
  prism(m,perfil,2.512,3.323,cal,M.metal,0xd4cdc3)
  for(const i of [0,2,6]){
    const [x,z]=perfil[i],[u,v]=perfil[i+1],w=Math.hypot(u-x,v-z)
    m.at(pose((x+u)/2,0,(z+v)/2,Math.atan2(v-z,u-x)),()=>{
      letters(m,'LA HORMIGUITA',[.276,3.04,.021],[1,0],w-.985,.377,negro)
      letters(m,'KIOSKO',[-.524,2.747,.021],[1,0],1.309,.212,negro)
      if(!detalle)return
      hormiga(m,-w/2+.445,2.925,.013)
      m.box(0,2.388,-.275,w-.176,.053,.128,0xffedb5,M.lamp)
      for(const s of [-1,1])m.box((w/2-.168)*s,2.366,-.396,.053,.097,.689,negro,M.metal)
    })
  }
  m.box(0,1.183,-2.323,1.169,2.298,.122,0x5a5c55,M.shutter)
}

function pretil({m,rect},h,x,z,a,b){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2.557)
  for(let i=0;i<n;i++){
    const u=mix(x,a,i/n),v=mix(z,b,i/n),q=mix(x,a,(i+1)/n),t=mix(z,b,(i+1)/n)
    m.box(u,h(u)+.476,v,.067,1.112,.067,negro,M.metal)
    if(i===n-1)m.box(q,h(q)+.476,t,.067,1.112,.067,negro,M.metal)
    for(const y of [.107,.816,.976])m.tube([u,h(u)+y,v],[q,h(q)+y,t],.035,.035,negro,M.metal,6)
    for(let k=1;k<11;k++){
      const p=mix(u,q,k/11)
      m.box(p,h(p)+.429,mix(v,t,k/11),.034,.774,.035,negro,M.metal)
    }
    if(i===0 || i===n-1){
      m.post(u,h(u)+.924,v,.736,.06,negro,M.metal,7)
      m.ellipsoid(u,h(u)+1.768,v,.128,.151,.128,cal,M.lamp,8,5)
    }
  }
  rect((x+a)/2,(z+b)/2,Math.abs(a-x)+.079,Math.abs(b-z)+.079,1.121)
}

// La terraza se apoya en el paseo alto. Los peldaños del costado
// oriental absorben el desnivel del talud hacia la plaza de la Marina.
function terraza(site,h){
  const {m,a,p,y,city}=site
  const q=(u,v,t=0)=>[u,h(u)+t,v]
  m.quad(q(l,sur),q(r,sur),q(r,norte),q(l,norte),0xd9bfa6,M.tile,[0,0,4.994,2.512],UP)
  city.addStep(...p((l+r)/2,(sur+norte)/2),r-l,sur-norte,a,y,u=>h(u+(l+r)/2))
  for(const [x,z,u,v] of [[l,norte,l,sur],[l,sur,r,sur],[r,sur,r,norte]])
    m.quad(q(x,z,-1.89),q(u,v,-1.89),q(u,v),q(x,z),0xc0a37a,M.ashlar)
  for(const [x,z,u,v] of [[l,-1.825,l,sur],[l,sur,-.19,sur],[2.748,sur,r,sur],
    [r,sur,r,3.39],[r,.405,r,-1.818]])
    pretil(site,h,x,z,u,v)
  const n=5,paso=.368,b=.405,d=3.39
  const nivel=(v,i)=>mix(h(r),site.h(r+n*paso,v)+.055,i/n)
  for(let i=1;i<=n;i++){
    const x=r+(i-1)*paso
    const altura=z=>mix(nivel(b,i),nivel(d,i),(z-b)/(d-b))
    const t=(z,borde,k=0)=>[x+borde,altura(z)+k,z]
    m.quad(t(d,0),t(d,paso),t(b,paso),t(b,0),cal,M.ashlar,undefined,UP)
    m.quad(t(b,0),t(d,0),t(d,0,nivel(d,i-1)-nivel(d,i)),t(b,0,nivel(b,i-1)-nivel(b,i)),granito,M.ashlar)
    city.addStep(...p(x+paso/2,(b+d)/2),paso+.002,d-b,a,y,(_,v)=>altura(v+(b+d)/2))
  }
  const mesa={...site,h}
  let asiento
  for(const u of [5.96,8.678]){
    mesaCalle(mesa,u,-1.988,-Math.PI/2,2,null,0x3e4444,.031)
    asiento=city.cafeSeats.at(-1)
    mesaCalle(mesa,u,2.562,Math.PI/2,2,null,0x3e4444,.031)
  }
  return asiento
}

export function hormiguita(world,origen){
  const {city}=world,[x,z,a]=origen
  const ang=a-Math.PI/2
  const points=base.map(([u,v])=>offset(origen,u,v,ang))
  if(points.some(q=>city.collision(...q,.391) || city.net.surface(...q,.392,true)))return
  const y=city.land.base(...offset(origen,0,norte,a))+.085
  city.addBuilding({points,type:'kiosk',height:3.517,levels:1},bounds(points))
  const b=city.buildings.at(-1)
  b.modelo=(m,b,city,detalle)=>{
    m.at(pose(x,y,z,ang),()=>puesto(m,detalle))
    return true
  }
  const t=alta(city,b,0,.059,3.043,'food','Kiosko La Hormiguita','',undefined,'Paseo de San Luis')
  t.nombres=['La Hormiguita','Quiosco La Hormiguita','Kiosco La Hormiguita']
  let seat
  const s=forecourt(world,origen,site=>{
    seat=terraza(site,u=>y-site.y-.032*u)
    const pos=site.p(1.244,3.749)
    const arbol=city.objectAt(...pos,.281)
    if(arbol?.type==='tree')Object.assign(arbol,{
      copa:'centenario',height:16.819,radius:1.174,y:city.land.base(...pos)+.049
    })
  },17,219)
  const aparcar=city.net.nearest(...s.p(4,-6.7),{drive:true,radius:9})
  const llegada={description:t.title,access:s.p(5.879,.238),face:s.p(2.31,-.819),pitch:-.091}
  if(aparcar)llegada.carAccess=[aparcar.x,aparcar.z]
  connectStreet(city,llegada,s.p(3.802,-6.7),s.p(3.802,.238))
  t.arrival=llegada
  // La búsqueda del quiosco llega al pasillo. El plan de café
  // continúa por él hasta la silla que mira a la barra.
  const access=seat.cafe.stand
  const mesa={key:'Hormiguita',description:'Café en La Hormiguita',seat,access,
    face:llegada.face,carAccess:llegada.carAccess,pitch:-.116,hour:11.045,continueOnFoot:true,
    aliases:'Quiosco de San Luis terraza del ficus'}
  const [u]=offset([0,0],access[0]-x,access[1]-z,-a)
  connectStreet(city,mesa,s.p(3.802,-6.7),s.p(3.802,.238),s.p(u,.238))
  vistaBarrio(city,'Casco histórico',mesa)
}
