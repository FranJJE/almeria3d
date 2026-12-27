import { LandmarkMesh } from './landmark-mesh.js'
import { along, angle, clamp, distance, heading, mix, offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { letters } from './lettering.js'
import { accesoFaro, nivelPuerta } from './san-telmo-fortin.js'
import { surface, walkLevel } from './suelo.js'

const hierro=0x8e9290,marfil=0xe6e1d6,caliza=0xebd2ae,arcilla=0xcdab83
const nivel=.064

function baranda(city,m,a,b,yaw,altura,densa){
  const n=Math.ceil(distance(a,b)/1.844)
  const punto=(f,h)=>{
    const [x,z]=along(a,b,f)
    return [x,altura(f)+h,z]
  }
  city.solid(...along(a,b,.5),.073,distance(a,b),yaw,1.012)
  for(let i=0;i<=n;i++){
    const f=i/n
    m.tube(punto(f,-.118),punto(f,1),.033,.029,hierro,M.metal,6,false)
    if(!i)continue
    for(const h of densa?[.17,.992]:[.389,.703,.992]){
      const r=h>.9?.041:.022
      m.tube(punto(f-1/n,h),punto(f,h),r,r,h>.9?marfil:hierro,M.metal,6,false)
    }
    if(densa)for(let k=1;k<=8;k++){
      const d=(i-k/9)/n
      const [x,y,z]=punto(d,.562)
      m.box(x,y,z,.022,.814,.022,marfil,M.metal,false)
    }
  }
}

// Solo se protege el flanco del acantilado. En la horquilla se deja
// sitio para quien continúa hacia arriba, en dirección a la reja.
export function barandaRamal(city,m,bordes,y){
  const puntos=bordes.map(([,p])=>p)
  puntos[0]=along(puntos[0],puntos[1],.467)
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i]
    baranda(city,m,a,b,heading(a,b),()=>y,false)
  }
}

// Cada cambio de dirección se corta por su bisectriz. El descansillo entra
// exactamente en el siguiente sin superponer las huellas junto al pasamanos.
function flight(city,m,points,levels,i,half,options={}){
  const a=points[i],b=points[i+1],d=distance(a,b),yaw=heading(a,b)
  const before=i?Math.tan(angle(yaw-heading(points[i-1],a))*.5):0
  const after=i+2<points.length?Math.tan(angle(heading(b,points[i+2])-yaw)*.5):0
  const start=u=>u*before,end=u=>d-u*after
  const lo=.136+half*Math.abs(before),hi=d-.136-half*Math.abs(after)
  const base=levels[i],top=levels[i+1],dh=top-base
  const n=Math.ceil(Math.abs(dh)/.177)
  const tread=(hi-lo)/(n||1),step=dh/(n||1)
  const count=t=>clamp(Math.round((t-lo)/tread),0,n)
  const point=(u,t,y)=>{
    const [x,z]=offset(a,u,-t,yaw)
    return [x,y,z]
  }
  city.addStep(...along(a,b,.5),2*half,d+2*Math.max(lo,d-hi),yaw,base,(u,v)=>{
    const t=d*.5-v
    return t<start(u)-.001 || t>end(u)+.001?null:step*count(t)
  })
  // El muro de contención de la curva exterior salva el tajo lateral.
  // El talud queda dentro del zócalo incluso en el plano aproximado.
  const espesor=options.profundo?13.78:5.76
  for(let j=0;j<=n;j++){
    const y=base+j*step
    const front=u=>j?lo+(j-.5)*tread:start(u)
    const back=u=>j<n?lo+(j+.5)*tread:end(u)
    const l=point(-half,front(-half),y),r=point(half,front(half),y)
    const v=point(-half,back(-half),y),w=point(half,back(half),y)
    const low=([x,h,z])=>[x,h-espesor,z]
    const uv=u=>[front(u)/4,0,back(u)/4,espesor/3.7]
    m.quad(l,r,w,v,caliza,n>3?M.ashlar:M.paving,[0,front(0)/3.21,.864,back(0)/3.21],UP)
    m.quad(l,v,low(v),low(l),arcilla,M.ashlar,uv(-half))
    m.quad(w,r,low(r),low(w),arcilla,M.ashlar,uv(half))
    if(j){
      const f=front(0)
      m.quad(point(-half,f,y-step),point(half,f,y-step),r,l,arcilla,M.ashlar,[0,0,.858,.071],undefined,[.653,.653,1,1])
      if(n>4)m.quad(point(-half,f-.012,y-.037),point(half,f-.012,y-.037),point(half,f+.014,y+.003),
        point(-half,f+.014,y+.003),0xf7e5cd,M.plaster)
    }else if(!i)m.quad(low(l),low(r),r,l,arcilla,M.ashlar)
  }
  if(options.libre)return
  for(const s of [-1,1]){
    const u=s*(half-.084),side=options.paso===s
    const left=start(u)+(!i?.568:0)+(side?options.entrada||0:0)
    const right=end(u)-(side?options.salida||0:0)
    if(right<=left)continue
    const altura=f=>base+dh*clamp((mix(left,right,f)-lo)/(hi-lo),0,1)
    baranda(city,m,offset(a,u,-left,yaw),offset(a,u,-right,yaw),yaw,altura,options.densa)
  }
}

function panel(city,m,a,b,y){
  const yaw=heading(a,b),[x,z]=offset(along(a,b,.431),-1.786,0,yaw)
  const giro=yaw+.214
  city.solid(x,z,2.184,.134,giro,2.247)
  m.at(pose(x,y+.195,z,giro),()=>{
    for(const s of [-1,1])m.post(s*.812,-.726,0,2.632,.047,marfil,M.metal,7)
    m.box(0,1.521,0,2.184,1.044,.088,0xfcf9f1,M.metal)
    m.box(.134,1.383,.051,1.832,.024,.021,0xe5ae42,M.plaster)
    for(let i=0;i<3;i++)m.at(pose(-.841,1.384-i*.049,.055,0,0,-.294),()=>{
      m.box(0,0,0,.154,.038,.024,0xb3412f,M.plaster)
    })
    letters(m,'FARO DE SAN TELMO',[0,1.68,.062],[1,0],1.931,.276,0x263346)
    letters(m,'AUTORIDAD PORTUARIA DE ALMERÍA',[.073,1.229,.062],[1,0],1.645,.119,0x638497)
  })
}

// Los últimos peldaños terminan delante de la reja. El avance y las
// contrahuellas son los mismos para la colisión, la cámara y el dibujo.
function portada(city,m,centro,base,anterior){
  const p=(u,t)=>accesoFaro(centro,u,t)
  const a=p(0,0),yaw=heading(a,p(0,1)),n=22,t0=.864,t1=7.021,fin=9.132
  const huella=(t1-t0)/n,salto=(nivelPuerta-nivel)/n
  const giro=heading(anterior,a),mitad=city.survey?1.137:1.128
  const encuentro=[offset(a,-mitad,0,giro),offset(a,mitad,0,giro),p(.912,t0),p(-.912,t0)]
  m.polygon(encuentro,base+nivel,caliza,M.paving,3.21)
  surface({city,a:0,p:(x,z)=>[x,z],h:()=>0,y:base},encuentro,nivel)
  const desde=offset(a,-mitad+.084,0,giro),hasta=p(-.795,.142)
  for(const h of [.448,.995])m.tube([desde[0],base+nivel+h,desde[1]],[hasta[0],base+nivel+h,hasta[1]],.033,.033,marfil,M.metal,6)
  city.addStep(...p(0,(fin+t0)/2),1.826,fin-t0,yaw,base+nivel,(u,v)=>salto*clamp(Math.ceil(((fin-t0)/2-v)/huella),0,n))
  city.addStep(...p(-.511,(fin+t1)/2),2.846,fin-t1,yaw,base+nivelPuerta)
  city.solid(...p(0,fin),2.226,.236,yaw,4.87)
  city.solid(...p(1,fin/2),.268,fin,yaw,4.963)
  city.solid(...p(-1.379,t1/2),1.044,t1,yaw,4.726)
  city.solid(...p(-1.697,(t1+fin)/2),.322,fin-t1,yaw,6.51)
  m.at(pose(a[0],base,a[1],yaw),()=>{
    for(let i=1;i<=n;i++){
      const h=nivel+i*salto,lo=t0+(i-1)*huella,hi=i===n?fin:t0+i*huella
      const ancho=i===n?2.846:1.824,x=i===n?-.511:0
      const izq=x-ancho*.5,der=x+ancho*.5
      m.quad([izq,h-salto,-lo],[der,h-salto,-lo],[der,h,-lo],[izq,h,-lo],
        i%3?arcilla:0xd9b991,M.ashlar,[0,0,.842,.07],undefined,[.653,.653,1,1])
      m.quad([izq,h,-lo],[izq,h,-hi],[izq,-.225,-hi],[izq,-.225,-lo],arcilla,M.ashlar,[lo/4,0,hi/4,h/3.2])
      m.floor(x,h,-(hi+lo)/2,ancho,hi-lo,i%3?caliza:0xe4ccab,M.ashlar,[0,lo/2,.712,hi/2])
      m.box(x,h-.024,-lo,ancho,.058,.043,caliza,M.plaster,false)
    }
    // Pretil macizo al lado del cantil. El lado de tierra lleva pasamanos.
    for(const [a,b,h,k] of [[0,t0,nivel,nivel],[t0,t1,nivel,nivelPuerta],[t1,fin,nivelPuerta,nivelPuerta]]){
      const at=(u,dy,last)=>[u,(last?k:h)+dy,last?-b:-a]
      for(const u of [.882,1.181]){
        m.quad([u,-.415,-a],[u,-.415,-b],at(u,.949,true),at(u,.949,false),0xe4c49d,M.plaster,undefined,[u>1?1:-1,0,0])
        m.quad(at(u,.949,false),at(u,.949,true),at(u,1.019,true),at(u,1.019,false),caliza,M.plaster)
      }
      m.quad(at(.882,1.019,false),at(1.181,1.019,false),at(1.181,1.019,true),at(.882,1.019,true),caliza,M.plaster)
    }
    m.box(1.031,.382,-.022,.298,1.392,.057,0xe4c49d,M.plaster)
    m.box(0,1.99,-fin,2.353,5.766,.321,0xe2be95,M.plaster)
    for(let i=0;i<=4;i++){
      const t=mix(t0,t1,i/4),y=mix(nivel,nivelPuerta,i/4)
      m.post(-.795,y-.145,-t,1.132,.033,hierro,M.metal,8)
    }
    m.post(-.795,nivel,-.142,.995,.033,hierro,M.metal,8)
    for(const h of [.448,.995]){
      m.tube([-.795,nivel+h,-t0],[-.795,nivelPuerta+h,-t1],.039,.039,marfil,M.metal,8)
      m.tube([-.795,nivel+h,-.142],[-.795,nivel+h,-t0],.039,.039,marfil,M.metal,8)
    }
  })
}

function planoLocal(city,path){
  const punto=(i,d)=>along(path[i],path[i+1],d/distance(path[i],path[i+1]))
  // La pendiente sintética es muy distinta a la del MDT. Escalonarla
  // desde el final de la acera, con descansillos en los cuatro cambios.
  const salida=punto(0,11.12)
  const points=[salida,punto(0,26.5),punto(0,39.12),path[1],punto(1,16),path[2],
    punto(2,13),punto(2,29),path[3],punto(3,10.6),path[4]]
  const levels=points.map((p,i)=>walkLevel(city,...p)+[.127,0,0,1.476,1.245,1.117,.781,.756,.746,.376,.129][i])
  levels[1]=25.028
  levels[2]=35.161
  // Encajar la escalera en la roca. Sin este desmonte, el primer tramo
  // tiene que ganar casi veinte metros en quince de avance horizontal.
  const inicio=16.35,fin=46.8,mitad=(inicio+fin)/2
  const tramos=[11.12,26.5,39.12,distance(path[0],path[1])]
  city.land.cajaEscalera(...punto(0,mitad),6.36,fin-inicio,heading(path[0],path[1]),v=>{
    const t=mitad-v,i=t<26.5?0:t<39.12?1:2
    return mix(levels[i],levels[i+1],(t-tramos[i])/(tramos[i+1]-tramos[i]))-.378
  })
  return {points,levels,salida}
}

function planoReal(city,path,base){
  const points=path.slice(1,28)
  // El borde exterior de los escalones debe quedar sobre el corte del
  // monte incluso en las curvas donde el terreno sube de lado.
  const realce=[.153,2.619,1.303,.879,.785,.723,.591,.456,.113,.265,.255,.239,.278,.612]
  const levels=realce.map((rise,i)=>walkLevel(city,...points[i])+rise)
  // La rasante de la curva del despeñadero la fijan sus extremos, no
  // los puntos del MDT que caen por debajo del muro de contención.
  const a=walkLevel(city,...path[15]),b=walkLevel(city,...path[20])
  levels.push(a+.213,a+.369,a+.642,a+.836,b-.036,b+.112)
  while(levels.length<points.length)levels.push(base+nivel)
  return {points,levels,salida:along(path[0],path[1],.945)}
}

export function* ascent(world,centro,base){
  const {city}=world,real=city.survey
  const road=real?city.net.grid.cell(-2579.05,1220.6).find(e=>e.road.climb)?.road:
    city.map.roads.find(r=>r.name==='Acceso al faro de San Telmo')
  if(!road)return
  const path=road.points
  const {points,levels,salida}=real?planoReal(city,path,base):planoLocal(city,path)
  let m=new LandmarkMesh()
  const ultimo=points.length-1
  const lotes=real?{7:3,18:14,[ultimo-1]:22}:{3:1,[ultimo-1]:6}
  for(let i=0;i<ultimo;i++){
    const options=real?{profundo:i>=14 && i<=18,densa:i>=20,paso:i===24?1:-1,
      salida:i===20?3.572:i===24?1.932:0,entrada:i===21?3.352:0}:
      {profundo:i===0,paso:-1,salida:i===ultimo-1?2.36:0}
    flight(city,m,points,levels,i,real?1.137:1.296,options)
    if(lotes[i]!=null){
      world.attachLandmark(...points[lotes[i]],m,real?64:77,764,.227)
      m=new LandmarkMesh()
    }
    if(i%3===2)yield
  }
  const inicio=accesoFaro(centro,0,0),fin=accesoFaro(centro,0,7.435)
  const hasta=real?path.slice(0,28):[...path,[-2498.699,1270.79],inicio]
  if(!real){
    const tramo=hasta.slice(4),cotas=tramo.map(()=>base+nivel)
    for(let i=0;i<tramo.length-1;i++)
      flight(city,m,tramo,cotas,i,1.128,{libre:i<4,densa:true})
  }
  panel(city,m,hasta.at(-2),inicio,base)
  portada(city,m,centro,base,hasta.at(-2))
  world.attachLandmark(...inicio,m,24,671,.264)
  yield
  return {hasta,fin,salida,escalera:points[1],ramal:real?22:6}
}
