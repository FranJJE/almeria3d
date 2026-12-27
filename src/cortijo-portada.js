import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { along, distance, pose } from './math.js'
import { M } from './mesh.js'
import { surface } from './suelo.js'

const cal=0xeedbc1,arenisca=0xd1ad7f,granate=0x5d2731,metal=0x908679,forja=0x342c28
const n=8,huella=.39,paso=.18
export const jardinY=-n*paso
export const cubierta=[[-5.24,22.84],[-8.6,27.19],[-14.77,25.71],[-11.72,20.87]]
export const estanqueGrande=[[-27.9,24.87],[-4.53,30.56],[-15.9,45.28],[-27.69,41.94]]

// Losas y petos son independientes de las casas del callejero. Así se
// puede caminar sobre la cubierta del anexo y bajar al jardín interior.
function losa(m,sede,contorno,y,h,color){
  surface({...sede,h:()=>0},contorno,y)
  m.polygon(contorno,y,color,M.tile,3.75)
  let [x,z]=contorno.at(-1)
  for(const [u,v] of contorno){
    m.quad([x,y,z],[u,y,v],[u,y-h,v],[x,y-h,z],0xc79e79,M.ashlar,[0,0,distance([x,z],[u,v])*.32,h*.35])
    x=u;z=v
  }
}

function tramo(m,{p,a,city},inicio,fin,ancho,alto,fn){
  const [x,z]=along(inicio,fin,.5),longitud=distance(inicio,fin)
  const giro=Math.atan2(fin[1]-inicio[1],fin[0]-inicio[0])
  city.solid(...p(x,z),longitud,ancho,a+giro,alto)
  m.at(pose(x,0,z,giro),()=>fn(longitud))
}

function pared(m,sede,inicio,fin,y=0,alto=1.69){
  tramo(m,sede,inicio,fin,.295,alto,l=>{
    m.box(0,y+alto/2-.05,0,l+.012,alto+.11,.303,cal,M.ashlar)
    m.box(0,y+alto,0,l+.064,.083,.391,arenisca,M.marble)
  })
}

function baranda(m,sede,inicio,fin,y=0,h=y){
  tramo(m,sede,inicio,fin,.092,1.13+Math.max(y,h)-jardinY,l=>{
    const num=Math.ceil(l/1.49)
    for(const dy of [.106,.858,1.038])m.tube([-l/2,y+dy,0],[l/2,h+dy,0],.025,.025,metal,M.metal,6,false)
    for(let i=0;i<=num;i++){
      const x=l*(i/num-.5),b=y+(h-y)*i/num
      m.box(x,b+.512,0,.049,1.04,.057,metal,M.metal)
      m.box(x,b+.024,0,.165,.049,.156,0x64594e,M.metal)
    }
  })
}

function escalera(m,sede,x){
  const {p,a,city,y}=sede,l=2.76
  for(let i=0;i<n;i++){
    const v=1.1+(i+.5)*huella,h=-(i+1)*paso
    m.box(x,(h+jardinY)/2-.11,v,l,h-jardinY+.22,huella+.002,0xb0694b,M.tile)
    m.box(x,h-.021,v+huella*.445,l,.044,.067,0xd18e65,M.plaster)
    city.addStep(...p(x,v),l,huella+.003,a,y+h)
  }
  for(const s of [-1,1]){
    const u=x+l*.5*s
    baranda(m,sede,[u,1.1],[u,1.1+n*huella],0,jardinY)
    baranda(m,sede,[u,1.1+n*huella],[u,4.52],jardinY)
  }
}

const anexo=[[-28.43,-17.04],[-28.79,-43.28],[-21.85,-50.44],[-2.87,-28.93],
  [-7.97,-24.44],[-13.37,-30.24],[-18.7,-29.89],[-18.52,-17.17]]
function dependencias(m,sede){
  const {p,city}=sede
  city.solidShape(anexo.map(q=>p(...q)),4.27)
  m.polygon(anexo,3.846,0xbeb7a7,M.tile,5)
  let [x,z]=anexo.at(-1)
  for(const [u,v] of anexo){
    const l=distance([x,z],[u,v])
    m.quad([u,-1.62,v],[x,-1.62,z],[x,4.167,z],[u,4.167,v],0xe8caa3,M.ashlar,[0,0,l*.28,1.7])
    m.tube([x,4.15,z],[u,4.15,v],.147,.147,cal,M.marble,4)
    x=u;z=v
  }
  m.at(pose(-28.45,0,-29.74,Math.PI/2-.014),()=>{
    for(const [i,l] of [...'CASA DEL CINE DE ALMERIA'].entries()){
      if(l!==' ')letters(m,l,[i*.962-11.25,3.28,.181],[1,0],.634,.527,0x5e493a)
    }
  })
  m.post(-21.86,3.84,-36.57,.79,4.72,cal,M.plaster,24)
  m.post(-21.86,4.63,-36.57,.026,4.35,0x58596a,M.window,24)
  for(let k=-2;k<=2;k++)m.box(-21.86+k,4.87,-36.57,.8,.447,3.87,metal,M.metal)
  // Cancela del patio trasero, al final de las ventanas de Camino Romero.
  const ini=[-.75,-26.52],fin=[-2.87,-28.93]
  const alto=city.land.base(...p(...along(ini,fin,.5)))-sede.y
  tramo(m,sede,ini,fin,.106,3.31,l=>{
    m.box(0,alto+1.462,0,l,3.12,.071,0x443637,M.metal)
    for(let i=0;i<18;i++)m.box(0,alto+.127+i*.171,.054,l,.111,.065,0x95816f,M.metal)
    for(const s of [-1,0,1])m.box(s*l*.48,alto+1.469,.076,.094,3.14,.097,forja,M.metal)
  })
}

// Cubierta del núcleo de acceso al salón de actos bajo la explanada.
// La acequia pasa por delante y deja libre el andén junto al estanque.
export function ascensor(m){
  let a=cubierta.at(-1)
  for(const b of cubierta){
    const [x,z]=along(a,b,.5),l=distance(a,b)
    m.at(pose(x,0,z,Math.atan2(b[1]-a[1],b[0]-a[0])),()=>{
      m.box(0,1.42,0,l,2.85,.108,0xb09d80,M.ashlar)
      m.box(0,2.904,0,l+.182,.23,.222,0xded1b6,M.marble)
      const n=Math.ceil(l/1.26)
      for(let j=0;j<n;j++)m.box((j/n-.5)*l,1.403,0,.052,2.842,.141,metal,M.metal)
      if(b===cubierta[1]){
        m.box(-.65,1.081,-.103,1.307,2.162,.094,0x574c48,M.metal)
        for(const s of [-1,1])m.box(-.65+s*.288,1.024,-.169,.562,2.05,.048,metal,M.metal)
      }
    })
    a=b
  }
  m.polygon(cubierta,2.951,0xe4ddca,M.ashlar,4)
}

export function umbral(m,sede){
  const {city,p,a,y,real,puerta:q}=sede,x=real?7.25:3.2
  // Rebaje dentro de la finca. En el plano local el paseo del mapa pasa
  // justo por debajo de los últimos peldaños y sigue hasta la cancela.
  city.land.cajaEscalera(...p(-9.24,5.51),29.22,18.55,a,()=>y+jardinY-.266)
  city.land.cajaEscalera(...p(5.52,4.16),7.52,9.95,a,()=>y+jardinY-.266)
  if(!real)city.land.cajaEscalera(...p(-3.74,16.3),35.78,26.16,a,()=>y+jardinY-.216)
  const terrazas=[[-22.05,-6.09],[11.95,-12.13]]
  if(real){
    terrazas.push(q(-4.24,0),[10.76,10.7],estanqueGrande[1],estanqueGrande[0],
      [-28,15.93],[-5.24,22.84],[9.12,4.19],[9.12,1.1])
  }else terrazas.push([12.14,1.1])
  terrazas.push([-22.05,1.1])
  losa(m,sede,terrazas,0,real?3.9:1.75,0xc58b71)
  const jardin=real?[[-25.05,-6.12],[-22.05,-6.12],[-22.05,1.04],[9.12,1.04],[9.12,4.19],[-5.24,22.84],[-25.05,16.81]]:
    [[-22.05,1.04],[14.5,1.04],[14.5,31],[-21.75,31]]
  losa(m,sede,jardin,jardinY,2.1,0xc98963)
  escalera(m,sede,x)
  baranda(m,sede,[-22.05,1.1],[x-1.38,1.1])
  baranda(m,sede,[x+1.38,1.1],[real?9.12:12.14,1.1])
  if(real){
    dependencias(m,sede)
    ascensor(m)
    city.solidShape(cubierta.map(t=>p(...t)),3.16)
    const peto=[[9.12,1.1],[9.12,4.19],cubierta[0]]
    for(let i=1;i<peto.length;i++)baranda(m,sede,peto[i-1],peto[i])
    baranda(m,sede,cubierta[3],[-25.05,16.81])
    pared(m,sede,q(-4.24,0),[10.76,10.7],0,1.18)
    pared(m,sede,[10.76,10.7],estanqueGrande[1],0,1.18)
    pared(m,sede,estanqueGrande[0],[-28,15.93],0,1.18)
    pared(m,sede,[-28,15.93],[-25.05,16.81],0,1.18)
    pared(m,sede,[-25.05,16.81],[-25.05,-6.12],jardinY,2.84)
    pared(m,sede,[-25.05,-6.12],[-22.05,-6.12],jardinY,2.84)
    pared(m,sede,[-22.05,1.1],[-22.05,-5.95],0,1.15)
    // El portal de recepción, de lamas granates, queda entre la tapia y
    // el palomar. La hoja abierta no se superpone al paso por el porche.
    city.solid(...p(13.13,-6.88),2.36,5.194,a,3.27)
    m.box(13.13,1.524,-6.88,2.36,3.12,5.194,granate,M.metal)
    m.box(13.13,3.13,-6.88,2.528,.192,5.28,metal,M.metal)
    paño(m,13.065,1.361,-4.272,1.56,2.72,0x373a35,M.window)
    letters(m,'RECEPCION',[13.065,2.921,-4.246],[1,0],1.18,.158,0xffe6cc)
    m.box(13.065,1.368,-4.229,.043,2.736,.092,0x9d5a39,M.iroko)
    m.box(13.065,2.158,-4.228,1.46,.059,.093,0x9d5a39,M.iroko)
    for(const s of [-1,1])m.box(13.065+s*.093,1.057,-4.188,.033,.441,.067,metal,M.metal)
    for(const s of [-1,1])m.box(13.065+s*.739,1.38,-4.228,.091,2.76,.112,0xad6a3e,M.iroko)
    for(let i=0;i<32;i++)m.box(14.364,1.47,-9.41+i*.161,.123,3.08,.044,0x813c4e,M.metal)
  }else{
    pared(m,sede,[-21.75,31],[-22.05,1.1],jardinY)
    pared(m,sede,[14.5,31],[14.5,1.1],jardinY)
    pared(m,sede,[14.5,1.1],[12.14,1.1],jardinY)
    pared(m,sede,[12.14,1.1],[12.14,-4.02],0,1.06)
  }
  for(const u of [-2.06,3.186])city.fixture(p(u,1.12),y+3.99,.74)
}

function pilar(m,x,h){
  m.box(x,h*.5,0,.474,h,.462,0xe6cc9f,M.ashlar)
  for(const [t,w] of [[.11,.601],[.98,.557],[h-.3,.556],[h-.197,.617]])m.box(x,t,0,w,.091,w,arenisca,M.marble)
  m.post(x,h-.15,0,.222,.453,0xe1be89,M.marble,4,.232)
  paño(m,x,(h+.72)/2,.238,.359,h-1.379,0xc9a476)
  paño(m,x,(h+.72)/2,.242,.303,h-1.427,0xddc095)
}
function reja(m,x,l,y,h){
  const n=Math.round(l/.145)
  for(let i=0;i<=n;i++){
    const u=x+l*(i/n-.5)
    m.box(u,y+h/2,0,.029,h,.032,forja,M.metal)
    m.post(u,y+h,0,.125,.054,forja,M.metal,4,.003)
  }
  for(const v of [.175,h-.135])m.box(x,y+v,0,l+.114,.042,.044,forja,M.metal)
}

export function porton(m,sede){
  const {real,city,p,a,y,puerta:q}=sede,angulo=real?.868+Math.PI:0,nivel=real?0:jardinY
  const pilarX=real?2.206:2.99,fin=real?9.11:11.3,ini=real?-4.24:-24.95
  const [x,v]=q(0,0)
  m.at(pose(x,nivel,v,angulo),()=>{
    for(const s of [-1,1]){
      const u=s*pilarX,b=s<0?ini:fin
      city.solid(...p(...q((u+b)/2,0)),Math.abs(b-u)+.36,.497,a+angulo,2.27)
      pilar(m,u,2.81)
      const l=pilarX-.31
      m.at(pose(s*(pilarX-.238),0,-l/2,Math.PI/2),()=>reja(m,0,l,.039,2.36))
      city.solid(...p(...q(s*(pilarX-.238),-l/2)),.081,l,a+angulo,2.46)
      if(s>0){
        const w=(b-u)/3
        m.box((u+b)/2,.366,0,b-u,1.11,.369,0xceb797,M.ashlar)
        m.box((u+b)/2,.931,0,b-u,.103,.457,arenisca,M.marble)
        for(let i=1;i<=3;i++){
          pilar(m,u+w*i,2.212)
          reja(m,u+w*(i-.5),w-.474,1.01,1.031)
        }
      }else{
        m.box((u+b)/2,.856,0,u-b,2.15,.356,cal,M.ashlar)
        m.box((u+b)/2,1.957,0,u-b,.082,.406,arenisca,M.marble)
        const placa=u-1.135
        m.box(placa,1.369,.196,1.505,.82,.071,0xf5ebd6,M.plaster)
        for(const [texto,t,w] of [['CASA DEL',1.567,.736],['CINE',1.355,.739],['DE ALMERIA',1.16,.736]])
          letters(m,texto,[placa+.281,t,.237],[1,0],w,texto==='CINE'?.233:.129,0x4c2635)
        m.tube([placa-.411,1.384,.237],[placa-.411,1.384,.259],.241,.241,granate,M.metal,16)
        for(let i=0;i<5;i++){
          const a=i*Math.PI*.4,t=placa-.411+.143*Math.cos(a),r=1.384+.143*Math.sin(a)
          m.tube([t,r,.26],[t,r,.268],.054,.054,0xf9e4c4,M.plaster,8)
        }
      }
    }
  })
  city.fixture(p(...q(0,-1.49)),y+nivel+2.76,.735)
}
