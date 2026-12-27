import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { along, offset, pose, random, TAU } from './math.js'
import { table, cafePair } from './merenderos.js'
import { freeTable } from './terraza.js'

const travertino=0xd6bcaa,caliza=0xe1ccba,oscuro=0xaa7665
const hierro=0x292931,oxido=0x7d523c
const cota=.034

// Cortar las piezas sobre las alineaciones reales, sin deformar las
// losas en las esquinas ni llenar los pasajes de fragmentos de mosaico.
function recorte(pieza,limites){
  for(const [x,z,c,s] of limites){
    const d=p=>(p[1]-z)*c-(p[0]-x)*s
    let a=pieza.at(-1),u=d(a)
    const salida=[]
    for(const b of pieza){
      const v=d(b)
      if((u<0)!==(v<0))salida.push(along(a,b,u/(u-v)))
      if(v>=0)salida.push(b)
      a=b;u=v
    }
    if(salida.length<3)return []
    pieza=salida
  }
  return pieza
}

// El Sol de Villalán mira a las Casas Consistoriales. El dibujo nace de
// cambiar la tonalidad de las piedras, con la misma junta en todo el campo.
function sol(x,z){
  const r=Math.hypot(x,z),a=Math.atan2(z,x)
  if(r>10)return r<11.38+5.33*Math.cos(8*a)**2?1:.17
  if(r>8.85 || Math.abs(Math.abs(x)-3.36)<1.17 && Math.abs(z+1.93)<1.06 ||
    Math.abs(x)<4.4 && Math.abs(z-4.68+.093*x*x)<.728)return .97
  return .34
}

export function* pavimento({city,lados,y},m){
  const altura=y+cota
  const contorno=d=>lados.map(e=>e.p(e.izq(d),d))
  const galeria=contorno(-2.234),campo=contorno(3.35)
  const bordes=pts=>lados.map(({a},i)=>[...pts[i],Math.cos(a),Math.sin(a)])
  const exterior=bordes(galeria),limites=bordes(campo)
  // Los tramos de los cuatro soportales coinciden con la solería central.
  city.addStep(-296,-30,99,96,0,altura,(x,z)=>{
    for(const [u,v,c,s] of exterior)if((z-30-v)*c<(x-296-u)*s)return null
    return 0
  })
  const azar=random(10625)
  function piedra(pts,color){
    const k=m.n
    for(const [x,z] of pts)m.vertex([x,altura,z],UP,color,M.marble,x/3,z/3)
    for(let i=2;i<pts.length;i++)m.index(k,k+i,k+i-1)
  }
  for(const e of lados){
    const f=(t,v)=>e.p(e.izq(v)*(1-t)+e.der(v)*t,v)
    const n=Math.round(e.l/1.26)
    for(let i=0;i<n;i++)for(let j=0;j<7;j++){
      const v=-2.234+j*5.584/7,w=v+5.584/7
      piedra([f(i/n,v),f((i+1)/n,v),f((i+1)/n,w),f(i/n,w)],tint(travertino,.913+.104*azar()))
    }
  }
  const frente=lados[3],giro=lados[1].a-Math.PI/2
  const centro=frente.p(frente.centro,20.86)
  const paño=(x,z)=>offset(centro,x*1.795,z*1.795,giro)
  const pieza=(puntos,c)=>{
    const recortada=recorte(puntos,limites)
    if(recortada.length)piedra(recortada,tint(c,.915+azar()*.125))
  }
  for(let i=-24;i<=26;i++)for(let j=-22;j<=22;j++){
    if(j===-22 && i%12===0)yield
    const [x,z]=paño(i,j)
    if(limites.some(([u,v,c,s])=>(z-v)*c-(x-u)*s< -3))continue
    const [u,v]=offset([0,0],x-centro[0],z-centro[1],-frente.a)
    const tono=sol(u,-v)
    const roja=tono>.8?oscuro:tono>.25?0xbe8d7b:0xc9a18f
    const fondo=tono>.8?0xc4a08c:travertino
    const a=paño(i-.49,j-.253),b=paño(i+.253,j-.49)
    const c=paño(i+.49,j+.253),d=paño(i-.253,j+.49)
    const e=paño(i+.51,j-.253),f=paño(i+.747,j+.49)
    const g=paño(i+.253,j+.51),h=paño(i-.49,j+.747)
    pieza([a,b,c,d],roja)
    pieza([b,e,c],fondo)
    pieza([c,e,f],caliza)
    pieza([c,f,paño(i+.51,j+.747),g],caliza)
    pieza([d,c,g],caliza)
    pieza([h,d,g],fondo)
  }
}

// Los focos se sujetan a ambos lados de los siete báculos negros.
// Una sola fuente de luz por grupo basta para iluminar la copa y el suelo.
function baculo(city,m,p,y,a){
  const [x,z]=p
  city.prop('wall',x,z,a,.113,10.045)
  city.fixture(p,y+8.41,.84)
  m.at(pose(x,y,z,a),()=>{
    m.post(0,-.116,0,10.247,.097,hierro,M.metal,6,.053)
    m.post(0,.01,0,.718,.146,hierro,M.metal,6)
    for(let i=0;i<8;i++){
      const h=7.283+i*.374,s=i%2?1:-1
      const u=.29*s,v=i%3?.26:-.261
      m.box(u*.56,h,0,.339,.073,.083,hierro,M.metal)
      m.tube([u,h+.087,-v*.39],[u,h-.152,v],.136,.155,0x434751,M.metal,7)
      m.tube([u,h-.153,v],[u,h-.16,v*1.056],.123,.125,0xfff0d4,M.lamp,7)
    }
  })
}

function banco(city,pos,yaw){
  const b=city.prop('bench',...pos,yaw,.425,.479)
  b.finish={family:'prefabricado',paint:0xe9c5ad}
  city.solid(...pos,1.958,.563,yaw,.469)
}

function ficus({city,y,real},e,m,u,v,k,azar){
  const p=e.p(u,v)
  if(city.collision(...p,1.32) || city.net.surface(...p,1.21,true))return
  const pie=y+cota
  const obj=city.prop('tree',...p,e.a,.236,6.042+azar()*.557)
  Object.assign(obj,{copa:'redonda',anchoCopa:2.211+azar()*.457,y:pie})
  city.addStep(...p,2.104,1.956,e.a,pie+.212)
  const base=pose(p[0],pie,p[1],e.a)
  m.at(base,()=>{
    const s=k%2?-1:1
    m.box(0,.091,0,2.104,.219,1.956,oxido,M.metal)
    m.floor(0,.212,0,2.046,1.9,0x685544,M.dirt)
    m.box(0,.145,.981,2.043,.029,.022,0xffe6bc,M.lamp)
    for(let i=0;i<12;i++){
      const a=i*TAU/12,x=Math.sin(a)*.719,z=Math.cos(a)*.643
      m.ellipsoid(x,.229,z,.326,.168+.139*azar(),.278,i%2?0x87964e:0x66743a,M.grass,4,2)
    }
    const acento=e.p(u+2.146*s,v)
    if((k+e.i)%3===1 || !real && !k || city.collision(...acento,1.21) || city.net.surface(...acento,.46))return
    banco(city,acento,e.a+Math.PI)
  })
}

function terraza({city,y},e,m){
  // Mariana 14 se asoma por la galería del ala sur. Dejar libres el
  // paseo bajo vigas, el paso hacia el hotel y la boca de Padre Payán.
  for(const [i,t] of [30.391,33.371,36.351,39.331].entries()){
    const p=e.p(t,4.573)
    if(city.collision(...p,1.332)||city.net.surface(...p,.58))continue
    city.solid(...p,.889,2.035,e.a,.948)
    m.at(pose(p[0],y+cota,p[1],e.a),()=>table(m,0x815b41,0,2,0x36302b,0x9b754e))
    if(i%2)cafePair(city,p,y+cota,e.a,3+i,1.23*i)
    else freeTable(city,p,y+cota,e.a)
  }
}

export function arbolado(sitio){
  const {world,city,real,lados,y}=sitio,m=new LandmarkMesh()
  const azar=random(4329)
  const filas=real?[
    [11.11,16.23,21.24,26.42,31.43,36.74,41.83],
    [11.77,16.66,21.78,26.91,31.99,37.13],
    [11.93,17.1,22.17,27.28,32.43,37.5,42.71,47.87,52.95,58.01,63.26,68.44]
  ]:[
    [11.84,17.36,23.14,28.76,34.27,39.8,45.21],
    [11.36,16.65,21.13,34.62],
    [9.44,22.29,27.56,32.13,37.25,52.17]
  ]
  const focos=real?[[12.93,25.39,38.39],[24.52],[15.74,42.68,62.12]]:
    [[12.95,26.84,43.72],[22.56],[12.78,32.43,50.43]]
  for(const i of [0,1,2]){
    const e=lados[i],v=i===1?7.54:real?8.153:10.113
    filas[i].forEach((u,k)=>ficus(sitio,e,m,u,v,k,azar))
    for(const t of focos[i])baculo(city,m,e.p(t,v+1.567),y+cota,e.a)
  }
  for(const [x,z,h] of real?[[-291.24,-51.03,9.33],[-282.57,-44.04,7.85],[-287.49,-27.13,21.24]]:
    [[-300.56,-39.62,9.33],[-284.57,-41.19,7.85],[-289.73,-26.19,21.24]]){
    const palma=city.prop('palm',x,z,.56,.241,h)
    palma.y=y+cota
    m.at(pose(x,y+cota,z,.514),()=>m.floor(0,.012,0,1.357,1.255,0x663c33,M.dirt))
  }
  if(real)terraza(sitio,lados[2],m)
  // Se conserva el asiento del paseo de barrio, también en el plano local.
  const [x,z,yaw]=real?[-285.23,-38.71,-1.951]:[-277.15,-19.38,-1.249]
  banco(city,[x,z],yaw)
  world.attachLandmark(-296,-30,m,54,190,.215)
}
