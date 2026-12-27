import { letters } from './lettering.js'
import { parcela } from './levante-arquitectura.js'
import { bounds, offset, pose } from './math.js'
import { M } from './mesh.js'

const blanco=0xf5f2eb,marfil=0xe7e4dc,acero=0x343b40,humo=0x55595d
const vidrio=0x334857,azul=0x365466,plata=0xb3b6b6
export const sede=[-48.4,788.1,2.16]

// Eje paralelo a la fachada del paseo del muelle. Sobre la antigua planta
// de ladrillo se pliega una banda continua de piezas blancas y vidrio.
function vuelo(m,x,u,y,h,z,d,w){
  const cara=(v)=>[[x,y,v],[x+w,y,v],[u+w,y+h,v],[u,y+h,v]]
  const a=cara(z),b=cara(z-d)
  m.quad(...a,blanco,M.plaster)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    m.quad(a[i],b[i],b[j],a[j],i===2?blanco:marfil,M.plaster)
  }
  m.quad(...b.reverse(),marfil,M.plaster)
}

function cortina(m,detalle,x,y,z,w,h,n){
  const l=w/n
  m.box(x,y,z,w,h,.106,vidrio,M.window)
  if(!detalle)return
  for(let i=0;i<=n;i++){
    const u=x-w/2+l*i
    m.box(u,y,z+.077,.069,h+.062,.089,acero,M.metal)
    if(i===n)continue
    if(i%5===1 || i%7===0)m.box(u+.5*l,y,z+.066,l-.075,h-.048,.014,azul,M.window)
    if(i%6===4)m.box(u+.5*l,y+.35*h,z+.085,l-.087,.29*h,.041,0x69757a,M.shutter)
  }
  for(const s of [-1,1])m.box(x,y+s*h*.492,z+.089,w,.079,.084,acero,M.metal)
}

function plantas(m,detalle,x,z,w,n,alturas,portal){
  const h=3.776
  for(let i=0;i<alturas;i++){
    const y=1.87+h*i
    if(!i && portal)cortina(m,detalle,portal.x,y+.107,portal.z,portal.w,3.37,n)
    else cortina(m,detalle,x,y+.107,z,w,i?2.447:3.37,n)
    if(i){
      // Los antepechos de chapa varían su altura entre un vano y el siguiente.
      const borde=j=>y-1.11+.219*Math.cos(4*j/n+i*.873)
      for(let j=0;j<n;j++){
        const u=x+w*(j/n-.5),f=u+w/n
        m.quad([u,y-2.599,z+.118],[f,y-2.599,z+.118],[f,borde(j+1),z+.118],[u,borde(j),z+.118],humo,M.metal)
        if(detalle)m.box(u,(borde(j)+y-2.599)/2,z+.124,.019,borde(j)-y+2.599,.033,acero,M.metal)
      }
    }
  }
}

function bloqueNorte(m,detalle){
  m.box(-18.128,5.403,2.176,14.279,12.611,13.886,humo,M.plaster)
  m.box(-17.484,7.662,2.214,16.827,7.611,14.043,acero,M.metal)
  plantas(m,detalle,-17.438,9.291,16.678,13,3,{x:-18.134,z:9.185,w:14.277})
  m.box(-17.526,11.701,3.126,19.259,1.678,15.827,blanco,M.plaster)
  m.box(-17.131,3.954,10.102,18.389,.608,1.864,blanco,M.plaster)
  vuelo(m,-25.393,-27.167,-.249,7.433,11.024,15.791,1.461)
  m.box(-26.564,9.746,3.132,1.275,5.516,15.814,blanco,M.plaster)
  vuelo(m,-11.164,-9.327,-.254,4.253,11.033,1.986,1.226)
  m.box(-8.995,7.661,10.033,.588,7.438,1.742,blanco,M.plaster)
  // Una sola ventana corta el paño que se ve desde Reina Regente.
  m.at(pose(-27.219,0,3.201,Math.PI/2),()=>{
    cortina(m,detalle,3.054,9.271,.017,3.421,1.351,3)
    letters(m,'PUERTO DE ALMERÍA',[-2.462,9.37,.04],[1,0],7.04,.824,plata)
  })
  m.at(pose(-17.487,0,-4.862,Math.PI),()=>plantas(m,detalle,0,0,16.638,12,3,{x:.633,z:-.038,w:14.242}))
  m.at(pose(-9.014,0,6.912,-Math.PI/2),()=>plantas(m,detalle,0,0,4.526,3,3,{x:-.141,z:-1.902,w:4.229}))
  if(detalle)for(let i=0;i<9;i++){
    const x=-25.981+i*2.114
    m.box(x,11.699,11.044,.018,1.649,.027,0xcac8c2,M.plaster)
    m.box(-27.216,11.699,i*1.72-3.226,.022,1.638,.027,0xcac8c2,M.plaster)
  }
}

function acceso(m,detalle){
  m.box(-.842,3.199,.186,20.722,8.473,9.462,acero,M.plaster)
  plantas(m,detalle,-.843,4.966,20.529,15,2)
  m.at(pose(-.841,0,-4.612,Math.PI),()=>plantas(m,detalle,0,0,20.338,14,2))
  m.box(-.092,7.312,.552,21.742,.624,11.046,marfil,M.plaster)
  m.box(-.064,3.874,6.566,21.711,.669,3.543,blanco,M.plaster)
  for(const s of [-1,1]){
    m.box(.91*s,1.684,5.156,1.765,3.359,.167,0x273945,M.glass)
    m.box(1.814*s,1.729,5.173,.132,3.476,.156,plata,M.metal)
    m.box(5.601*s,3.481,7.994,7.687,.064,.117,0xffe6b1,M.lamp)
    if(!detalle)continue
    m.box(s*.166,1.205,5.32,.048,.639,.081,plata,M.metal)
    for(const y of [.819,1.321])m.box(.905*s,y,5.265,1.729,.052,.025,blanco,M.plaster)
  }
  letters(m,'AUTORIDAD PORTUARIA DE ALMERÍA',[0,3.886,8.371],[1,0],14.274,.69,0x264259)
  if(!detalle)return
  m.box(0,1.734,5.241,.065,3.478,.138,plata,M.metal)
  m.box(-2.828,1.643,5.168,1.423,.976,.14,blanco,M.plaster)
  letters(m,'PUERTO',[-2.828,1.802,5.249],[1,0],1.29,.349,azul)
  letters(m,'DE ALMERÍA',[-2.828,1.461,5.25],[1,0],1.287,.231,azul)
}

function torre(m,detalle){
  m.box(17.169,7.416,.236,15.678,16.813,9.278,acero,M.metal)
  m.box(14.791,7.418,-10.541,10.825,16.812,12.408,humo,M.metal)
  plantas(m,detalle,17.146,4.932,15.496,12,4)
  m.at(pose(9.302,0,-5.911,Math.PI/2),()=>{
    plantas(m,detalle,0,0,21.447,16,4)
    m.box(-.921,15.723,1.217,23.811,1.492,4.034,blanco,M.plaster)
    vuelo(m,2.363,8.208,9.283,5.882,3.128,3.014,2.253)
    m.box(-4.408,9.247,1.543,18.128,.596,3.239,marfil,M.plaster)
  })
  m.at(pose(25.076,0,.248,-Math.PI/2),()=>plantas(m,detalle,0,0,8.889,7,4))
  m.at(pose(20.239,0,-10.475,-Math.PI/2),()=>plantas(m,detalle,0,0,12.107,9,4))
  m.at(pose(14.794,0,-16.819,Math.PI),()=>plantas(m,detalle,0,0,10.637,8,4))
  m.box(16.644,15.707,.548,21.197,1.526,12.428,blanco,M.plaster)
  m.box(16.786,9.197,5.723,20.174,.482,2.044,marfil,M.plaster)
  vuelo(m,24.125,26.103,9.118,6.541,6.756,12.394,1.148)
  vuelo(m,23.661,25.084,-.217,6.282,6.308,1.511,1.308)
  m.box(17.229,5.947,5.586,18.031,1.308,1.484,blanco,M.plaster)
  m.box(16.046,17.361,-3.491,3.74,2.161,3.473,marfil,M.plaster)
  if(!detalle)return
  for(let i=0;i<9;i++)m.box(7.389+i*2.202,15.712,6.769,.014,1.509,.036,0xcbc8c0,M.plaster)
}

function edificio(m,b,city,detalle){
  const [x,z,a]=sede
  m.at(pose(x,city.land.base(x,z),z,a),()=>{
    bloqueNorte(m,detalle)
    acceso(m,detalle)
    torre(m,detalle)
    for(const [x,y,z] of [[-16.447,12.639,1.284],[17.449,16.428,3.194]]){
      m.box(x,y+.244,z,6.841,.534,2.162,acero,M.metal)
      if(detalle)for(let i=-1;i<=1;i++)m.post(x+i*2.241,y+.501,z,.073,.791,humo,M.metal,12)
    }
  })
  return true
}

export function autoridadPortuaria(city){
  const [x,z,a]=sede,p=(u,v)=>offset(sede,u,v,a)
  // En el plano esquemático el muelle carece de parcela. Se conserva
  // el mismo perímetro escalonado sin tocar las vías ni las dársenas.
  if(!city.survey){
    const points=[[-25.27,9.121],[-11.026,9.121],[-11.026,4.92],[24.993,4.92],[24.993,-4.373],
      [20.187,-4.373],[20.187,-16.731],[9.389,-16.731],[9.389,-4.601],[-25.27,-4.601]].map(q=>p(...q))
    city.addBuilding({points,type:'public',height:16.47,levels:4},bounds(points))
    city.buildings.at(-1).modelo=edificio
  }else{
    const b=parcela(city,x,z,'')
    if(!b)return
    b.modelo=edificio
  }
  for(const [u,v,w,d] of [[-25.475,3.159,.771,15.831],[-10.233,10.023,1.554,2.103],[24.379,5.611,1.417,1.544]]){
    city.solid(...p(u,v),w,d,a,3.682)
  }
}
