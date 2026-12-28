import { replantear } from './fincas.js'
import { forecourt } from './forecourt.js'
import { numero, porton } from './huecos-tiendas.js'
import { arco, contorno, maceta, parcela as edificio, reja, volumen } from './levante-arquitectura.js'
import { buganvilla, mata } from './levante-jardin.js'
import { alta, fincasCentro } from './locales-centro.js'
import { distance, offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { patioAmigos } from './patio-luxor.js'
import { balaustrada } from './paseo-historico.js'
import { connectStreet } from './paseos.js'
import { ventana } from './ventanas.js'

const cal=0xfffaee,miel=0xf5c990,barro=0xae5538,arena=0xe6bf9e,hierro=0x323837
const milton='Calle Milton',luxor='Avenida de Luxor'

function casa(m,b,city,detalle){
  const {color,calle,principal}=b.patioMilton
  return volumen(m,b,city,color,({i,x,z,w,yaw,base,wall})=>{
    wall()
    if(w<1.63 || city.buildingAt(...offset([x,z],0,.44,yaw)))return
    const principalAqui=i===principal,doble=b.height>5,teja=color!==miel && w>3.183
    const n=Math.max(1,Math.floor(w/2.547))
    const ancho=Math.min(1.411,w/n-.658)
    m.box(0,b.height-.041,.014,w+.074,.166,.34,teja?barro:cal,M.marble)
    if(detalle && teja){
      const count=Math.floor(w/.258)
      for(let j=0;j<count;j++){
        const u=w*((j+.5)/count-.5)
        m.tube([u,b.height+.119,-.042],[u,b.height+.027,.224],.098,.114,barro,M.iroko,6)
      }
    }
    if(color===miel && doble)balaustrada(m,0,b.height,w-.257,.096,cal,detalle)
    for(let k=0;k<n;k++){
      const u=w*((k+.5)/n-.5)
      if(principalAqui && k===(n>>1)){
        porton(m,u,base+.029,1.087,2.188,detalle,color===cal?0x66442b:cal,true)
        if(color===cal){
          arco(m,u,base+1.904,.216,.574,.201,arena)
          for(const s of [-1,1])m.box(u+s*.674,base+.917,.101,.208,2.056,.211,arena,M.marble)
        }
      }else{
        ventana(m,u,base+1.572,.048,ancho,1.112,cal,0x485762,detalle)
        if(detalle)reja(m,u,base+1.57,.161,ancho+.078,1.144,hierro)
      }
      if(!doble)continue
      const balcon=principalAqui && color===miel
      ventana(m,u,b.height-1.566,.044,balcon?1.69:ancho,balcon?2.301:1.381,cal,0x485862,detalle)
      if(balcon)balaustrada(m,u,b.height-2.694,2.237,.66,cal,detalle)
    }
    if(principalAqui && calle)placaCalle(m,w/2-.667,base+2.768,calle,calle==='DE LUXOR'?'AVENIDA':'CALLE')
  },b.height,color===miel?0xffebc3:0xf2d5be)
}

function murete(s,u,v,w,tono,altura,remate=true){
  if(w<.25)return
  const {rect,at,m}=s
  rect(u,v,w,.228,altura+(remate?.496:0))
  at(u,v,0,()=>{
    m.box(0,(altura-.331)/2,0,w,altura+.331,.223,tono,tono===arena?M.buffBrick:M.plaster)
    m.box(0,altura,0,w+.022,.076,.287,cal,M.marble)
    if(!remate)return
    const n=Math.ceil(w/.291)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      m.post(x,altura,0,.227,.098,cal,M.marble,5,.051)
      m.post(x,altura+.224,0,.217,.052,cal,M.marble,5,.083)
    }
    m.box(0,altura+.47,0,w+.042,.088,.212,cal,M.marble)
  })
}

// En los chalés que tienen patio el número y la llegada corresponden
// a la cancela del lindero. La puerta de la casa queda tras el jardín.
function parcela(world,desde,hasta,cancel,calle,n,tono,fondo,opciones={}){
  const {city}=world,w=distance(desde,hasta),a=Math.atan2(hasta[1]-desde[1],hasta[0]-desde[0])
  const {ancho=1.382,alto=1.084,garaje=false,remate=true,patio}=opciones
  const l=cancel-ancho/2,r=cancel+ancho/2
  const p=(u,v)=>offset(desde,u,v,a)
  if(!patio)forecourt(world,[...desde,a],s=>{
    const {at,m,rect,tree,rng}=s
    if(fondo>0){
      s.patch(w/2,-fondo/2,w,fondo,tono===miel?0xeed4b9:0x9dab5d,tono===miel?M.tile:M.grass,-.017)
      s.patch(cancel,-fondo/2,ancho+.191,fondo,0xecccb1,M.paving,.018,2.87)
    }
    murete(s,l/2,0,l,tono,alto,remate)
    murete(s,(r+w)/2,0,w-r,tono,alto,remate)
    for(const x of [l,r]){
      at(x,0,0,()=>{
        m.box(0,.808,0,.334,2.116,.342,tono,M.plaster)
        m.box(0,1.876,0,.418,.095,.412,cal,M.marble)
        if(x===l)m.ellipsoid(0,2.063,0,.148,.154,.148,0xffe6af,M.lamp,8,4)
        else m.at(pose(0,0,.098),()=>numero(m,0,1.456,n,0x17496c))
      })
    }
    at(cancel,0,0,()=>{
      if(garaje)m.box(0,.877,0,ancho,1.693,.079,cal,M.shutter)
      else{
        reja(m,0,.995,0,ancho,1.721,hierro)
        m.box(0,.372,0,ancho,.624,.086,hierro,M.metal)
        m.box(ancho/2-.29,1.14,.074,.113,.113,.113,0xc7994f,M.metal)
      }
    })
    rect(cancel,0,ancho,.144,1.838)
    if(fondo>2.771){
      const x=l>w-r?l/2:(r+w)/2
      const [u,v]=s.p(x,-1.79)
      if(!city.collision(u,v,1.425))tree(x,-1.79,alto<1?'palm':'tree',alto<1?8.922:5.446)
      at(l-.863,-.591,0,()=>buganvilla(m,0,.072,0,-1,rng))
      for(let i=0;i<5;i++)mata(m,...s.on(x-1.616+i*.8,-.664),.409,i%2?0xd2305b:0xf68b3c,rng)
    }else at(l-.976,-.443,0,()=>maceta(m,0,.031,0,.265))
  },w+6,194)
  const t=alta(city,{outer:[desde,hasta]},0,l,r,patio?'cafe':'door',patio?'Café Bar Los Amigos':'',n,null,calle)
  if(!t)return
  const {mirar=2.914,distancia=2.067}=opciones
  const access=p(cancel+mirar,distancia)
  const paso=city.net.nearest(...access,{drive:true,filter:e=>e.road.name===calle,radius:14})
  if(!paso)return
  const coche=paso.t*paso.e.len+(paso.t>.5?-4.192:4.192)
  const face=patio?p(cancel-.913,-1.642):p(cancel-(mirar<0?1.361:2.389),.052)
  t.arrival={access,face,pitch:patio?-.128:-.177,continueOnFoot:true,
    carAccess:[paso.e.a[0]+coche*paso.e.dx,paso.e.a[1]+coche*paso.e.dz]}
  connectStreet(city,t.arrival,[paso.x,paso.z])
  return t
}

function jardines(world,p,giro){
  // Los tramos ensanchados siguen el mismo sentido que las calles.
  // Cerca de la playa las fachadas se apartan más del bordillo.
  forecourt(world,[...p(.316,73.85),giro+Math.PI/2],s=>{
    s.patch(0,-1.614,74.9,3.54,0xe9c9b3,M.paving,-.058)
    s.patch(1.05,-2.628,76.473,.208,0xa96a49,M.tile,-.036)
    for(let i=0;i<15;i++){
      const u=i*5-35
      s.patch(u,-1.607,.192,3.379,0xe5ddd0,M.tile,-.037)
    }
    murete(s,28.929,-.827,17.844,0xb2644d,1.129,false)
    s.patch(28.717,1.66,18.066,5.044,0xd79473,M.tile,-.057)
  },47,196)
  forecourt(world,[...p(-8.768,110.861),giro],s=>{
    murete(s,3.702,0,9.992,0xb2644d,.764,false)
    murete(s,-6.793,0,3.317,0xb2644d,.764,false)
    s.patch(2.046,-2.418,13.815,4.87,0xcb9477,M.tile,-.032)
    s.patch(0,1.671,20.064,3.471,0xd9a691,M.paving,-.048)
    s.patch(0,3.133,20.145,.227,cal,M.paving,-.034)
    s.at(-3.2,0,0,()=>s.m.box(0,.847,0,4.076,1.818,.113,cal,M.shutter))
    s.rect(-3.2,0,4.096,.113,1.773)
    for(const x of [1.525,6.977])s.tree(x,-1.187,'palm',8.974)
    for(const x of [7.892,-.278,-5.918]){
      s.at(x,-.62,0,()=>maceta(s.m,0,0,0,.526,0xeb255c))
      s.prop(x,-.623,.442,1.064)
    }
  },18,232)
  forecourt(world,[...p(71.837,-3.984),giro-Math.PI/2],s=>{
    murete(s,-2.13,0,20.505,miel,.877)
    s.patch(-2.154,.944,20.71,1.968,0xefbf9b,M.paving,-.042)
  },16,172)
  forecourt(world,[...p(22.044,20.416),giro+Math.PI],s=>{
    murete(s,0,0,12.113,cal,.854)
    s.patch(-1.85,-1.598,10.802,3.252,0x93ac5b,M.grass,-.017)
    s.tree(-3.012,-1.524,'palm',7.428)
  },13,186)
}

// Las cocheras de la acera de levante cortaban el paso delante del
// número 10. Ajustar sólo los vértices exteriores de las tres piezas.
function cocheras(city,finca,p){
  for(const [x,z,i,j,u,v,w] of [[7467.7,246.12,3,4,15.334,42.66,51.1],
    [7471.18,255.17,2,3,15.101,54.96,58.46],[7477.74,267.74,2,3,14.728,68.94,72.91]]){
    const b=finca(x,z)
    if(!b || b.facades)continue
    const puntos=contorno(b).slice()
    puntos[i]=p(u,v)
    puntos[j]=p(u,w)
    b.patioMilton={color:cal,principal:i}
    b.modelo=casa
    replantear(city,b,puntos)
  }
}

export function* casasMilton(world,p,giro){
  const finca=fincasCentro(world.city)
  for(const [x,z,color,principal,calle] of [
    [7491.83,186.84,miel,6,'DE LUXOR'],[7491.51,181.85,miel,5],[7487.03,188.12,miel],
    [7486.56,172.72,miel,3],[7479.78,175.38,miel],[7442.6,238.87,cal,2,'MILTON'],
    [7434.03,253.42,cal,3],[7441.79,268.61,cal,11],[7446.1,273.92,cal,8],
    [7459.96,288.1,0xf5e2c7,6],[7468.13,301.14,0xeed8be,1],
    [7471.76,303.54,0xeed8be],[7471.1,309.97,0xeed8be,9],[7476.62,261.08,cal,4]
  ]){
    const b=edificio(world.city,x,z,'')
    if(!b || b.comercio)continue
    // En Dickens el fondo del porche se conserva. Sólo se retranquea el
    // testero que llegaba hasta el bordillo en el plano de las calles.
    if(x===7491.51 && contorno(b).length===8){
      const pts=contorno(b).slice()
      pts.splice(5,2,p(71.787,.411),p(71.787,-1.709))
      replantear(world.city,b,pts)
    }
    b.patioMilton={color,principal,calle}
    b.modelo=casa
  }
  cocheras(world.city,finca,p)
  yield
  jardines(world,p,giro)
  yield
  const portales=[]
  const registrar=(...args)=>{const t=parcela(world,...args);if(t)portales.push(t)}
  registrar(p(56.185,8.279),p(71.713,8.279),9.47,luxor,'81',miel,.813,{distancia:1.525})
  const silla=patioAmigos(world,p,giro)
  if(silla)registrar(p(37.141,8.279),p(56.185,8.279),11.369,luxor,'79',0xa65540,0,
    {patio:true,distancia:1.821,mirar:1.438,ancho:2.29})
  yield
  registrar(p(15.903,20.36),p(15.903,40.927),8.567,milton,'14',cal,3.994,{alto:.897,distancia:1.665})
  registrar(p(14.913,42.66),p(14.913,54.561),5.72,milton,'10',arena,0,{alto:.717,distancia:1.163,mirar:-2.642})
  registrar(p(1.536,53.113),p(1.536,36.211),6.279,milton,'11',arena,9.038,{alto:1.712,remate:false,distancia:3.164})
  yield
  registrar(p(1.528,73.86),p(1.528,53.117),12.47,milton,'7',cal,7.263,{alto:.767,distancia:2.954})
  registrar(p(14.628,59.93),p(14.628,68.892),6.214,milton,'6',arena,2.447,{alto:.986,ancho:2.764,distancia:1.311,mirar:-2.641,garaje:true})
  registrar(p(.923,93.851),p(.923,73.858),11.46,milton,'3',arena,3.122,{alto:1.509,ancho:3.116,garaje:true,remate:false,distancia:2.947})
  yield
  return {portales,silla}
}
