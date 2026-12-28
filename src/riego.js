import { letters } from './lettering.js'
import { heading, offset, pose, smooth, TAU } from './math.js'
import { M, Mesh, UP } from './mesh.js'
import { vistaBarrio } from './vistas-barrio.js'

const verde=0x235849,laton=0xd5a657,azul=0x168aac,tubo=0x303c38,cal=0xfff3d9
const cultivos=['tomates','lechugas','calabazas','girasoles']
const altura=.931,boquilla=.836,duracion=10

export function caudal(riego,t){
  return smooth(0,.376,t-riego.inicio)*(1-smooth(0,.341,t-riego.fin))
}

export function llaveCercana(sim){
  const {x,z}=sim.walker
  for(const toma of sim.city.riegos){
    const u=x-toma.x,v=z-toma.z
    if(u*u+v*v<1.894**2 && u*Math.cos(toma.giro)+v*Math.sin(toma.giro)<.28)return toma
  }
}

export function accionarRiego(sim,toma){
  if(!toma)return false
  const {time,riego}=sim
  if(riego?.toma===toma && time<riego.fin){
    riego.fin=time
    sim.camera.riego=false
    sim.announce('Riego cerrado')
  }else{
    sim.riego={toma,inicio:time,fin:time+duracion}
    sim.camera.riego=!sim.calm
    sim.announce('Riego de '+toma.cultivo+' · Se cierra en '+duracion+' s')
  }
  sim.event('click',.78)
  return true
}

export function vistaRiego({x,y,z,giro,lado},hour,aspect){
  const desde=offset([x,z],-1.228,lado*1.451,giro)
  const hacia=offset([x,z],1.18,0,giro)
  return {hour,eye:[desde[0],y+1.642,desde[1]],target:[hacia[0],y+.629,hacia[1]],
    yaw:heading(desde,hacia),hideActor:true,fov:2*Math.atan(Math.max(.497,.555/aspect))}
}

function volante(){
  const m=new Mesh()
  for(let j=0;j<16;j++){
    const p=k=>[.151*Math.sin(TAU*k/16),0,.151*Math.cos(TAU*k/16)]
    m.tube(p(j),p(j+1),.023,.023,azul,M.metal,6,false)
    if(j%4===0)m.tube([0,0,0],p(j),.018,.017,azul,M.metal,6)
  }
  m.post(0,-.041,0,.079,.052,laton,M.metal,8)
  m.post(0,.016,.151,.078,.024,cal,M.metal,7)
  return m
}

// Una salida en abanico. Las gotas siguen parábolas hasta la tierra,
// a la misma altura respecto al terreno que las bocas de riego.
function aspersor(){
  const m=new Mesh(),g=9.81
  for(let i=0;i<9;i++){
    const a=TAU*i/9,vy=1.473+.307*Math.sin(i*2.35)
    const total=(vy+Math.sqrt(vy*vy+2*g*(boquilla-.133)))/g
    const punto=f=>{
      const t=total*f,d=(.491+.113*Math.cos(i*1.734))*f
      return [d*Math.cos(a),t*(vy-g*t*.5),d*Math.sin(a)]
    }
    for(let j=0;j<6;j++)m.tube(punto(j/18),punto((j+1)/18),.007,.006,0x83dcf1,M.metal,4,false)
    for(let j=6;j<18;j++){
      const f=(j+.241*Math.sin(i*1.642+j))/18
      m.tube(punto(f),punto(f+.024),.007,.004,j%3?0x8bcdea:0xe1fafb,M.light,4,false)
    }
  }
  return m
}

function tierra(){
  const m=new Mesh(),p=(j,d)=>[d*Math.sin(TAU*j/18),0,d*Math.cos(TAU*j/18)]
  for(let j=0;j<18;j++){
    m.tri([0,0,0],p(j,.68),p(j+1,.68),0x6a4833,M.dirt,UP)
    m.quad(p(j,.68),p(j,.987),p(j+1,.987),p(j+1,.68),0x896043,M.dirt,undefined,UP)
  }
  return m
}

export function instalarRiego(site,plan,filas){
  const {world,city,m,p,h,a}=site
  // Usar un bancal ya construido. En el plano local algunas filas
  // se acortan junto a las medianeras y otras se omiten.
  const fila=filas.find(({v,lado})=>!city.collision(...p(lado*.123,v+.364),.42))
  if(!fila)return
  const {lado,v,w,cultivo}=fila,u=lado*1.367
  const access=p(lado*.123,v+.364),face=p(u,v)
  const nombre=cultivos[cultivo],key='Riego'+plan.key
  const vista={key,description:'Riego de '+nombre+' · '+plan.description.split(' · ')[0],access,face,pitch:.403,hour:plan.hour,
    activityInfo:{group:'culture',icon:'valve',title:'Regar '+nombre,venue:plan.description,
      hint:'Gira la llave azul para abrir o cerrar los aspersores. El agua se corta sola a los diez segundos.',
      aliases:'huerto bancal aspersores cultivos llave agua riego '+plan.zona}}
  if(!vistaBarrio(city,plan.zona,vista))return
  const [x,z]=face,y=h(u,v),giro=a+(lado<0?Math.PI:0)
  const toma={x,y:site.y+y,z,giro,lado,cultivo:nombre,bocas:[]}
  ;(city.riegos??=[]).push(toma)
  if(!world.mallasRiego)world.mallasRiego=[volante(),aspersor(),tierra()].map(b=>world.renderer.upload(b))
  m.post(u,y-.074,v,altura+.074,.049,verde,M.metal,9)
  for(const t of [.22,.741,.853])m.post(u,y+t,v,.062,.079,laton,M.metal,9)
  // La etiqueta mira al pasillo central.
  m.at(pose(u,y,v,lado*Math.PI*.5),()=>{
    m.box(0,.582,.058,.644,.228,.045,verde,M.iroko)
    letters(m,nombre.toUpperCase(),[0,.585,.086],[1,0],.577,.102,cal)
  })
  let ultimo=[u,y+.194,v]
  const n=Math.max(2,Math.round(w/1.33))
  for(let j=0;j<n;j++){
    const t=u+lado*w*(j+.5)/n,b=h(t,v),pie=[t,b+.194,v]
    m.tube(ultimo,pie,.024,.024,tubo,M.rubber,6)
    ultimo=pie
    m.post(t,b+.113,v,boquilla-.128,.018,tubo,M.rubber,6)
    m.post(t,b+boquilla-.052,v,.052,.044,azul,M.metal,7)
    const [x,z]=p(t,v)
    toma.bocas.push({x,y:site.y+b,z,du:(h(t+.61,v)-h(t-.61,v))/1.22,dv:(h(t,v+.61)-h(t,v-.61))/1.22})
  }
}

export function dibujarRiego(world,list,camera){
  const [rueda,agua,suelo]=world.mallasRiego
  const {riego,time=0,eye}=camera
  for(const toma of world.city.riegos){
    const {x,y,z,giro,lado}=toma
    if((x-eye[0])**2+(z-eye[2])**2>34**2)continue
    const activo=riego?.toma===toma,flujo=activo?caudal(riego,time):0
    list.push({mesh:rueda,model:pose(x,y+altura,z,giro-2.418*flujo),cast:true})
    if(!activo)continue
    const t=time-riego.inicio
    for(const [j,boca] of toma.bocas.entries()){
      const {x,y,z,du,dv}=boca
      if(flujo>.008){
        const m=pose(x,y+boquilla,z,giro+j*1.85+t*1.632)
        // Al abrir y cerrar cae la presión. Conservar la caída vertical.
        for(const i of [0,2,8,10])m[i]*=flujo
        list.push({mesh:agua,model:m,cast:false})
      }
      const humedad=smooth(.49,3.719,Math.min(time,riego.fin)-riego.inicio)*
        (1-smooth(24,41,time-riego.fin))
      if(humedad>.013){
        const m=pose(x,y+.135,z,giro)
        m[1]=du*lado
        m[9]=dv*lado
        for(const i of [0,1,2,8,9,10])m[i]*=.604*humedad
        list.push({mesh:suelo,model:m,cast:false})
      }
    }
  }
}
