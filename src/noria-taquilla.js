import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose } from './math.js'
import { sheet } from './precinct.js'
import { letters } from './lettering.js'
import { bulbs } from './portada.js'
import { hub } from './noria-panoramica.js'

const blanco=0xf5f4ed,plata=0xbcc5cc,azul=0x116bb3,marino=0x0c2d4d,agua=0x72eafd
const tarima=.532,frente=5.51,rellano=6.19,pie=9.86,labio=-.022
const acero=M.metal

// Elementos de sección rectangular entre dos nudos de la estructura.
function viga(m,[x,y,z],[u,h,v],w,d,c=blanco){
  const a=Math.atan2(v-z,u-x),l=Math.hypot(u-x,v-z)
  const r=-Math.atan2(l,h-y)
  m.at(pose((x+u)/2,(y+h)/2,(z+v)/2,a,0,r),()=>{
    m.box(0,0,0,w,Math.hypot(h-y,l),d,c,acero)
  })
}

function apoyos(m){
  m.tube([0,hub,-2.61],[0,hub,2.61],.721,.721,plata,acero,12)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const base=[6.81*s,.82,4.04*t],nudo=[.12*s,hub,1.83*t]
      viga(m,base,nudo,.594,.419)
      viga(m,[2.039*s,.34,5.641*t],[.063*s,hub,2.302*t],.282,.26)
      viga(m,[5.134*s,.59,3.717*t],[4.808*s,5.652,3.36*t],.201,.247,plata)
      m.box(base[0],.826,base[2],.994,.782,.942,blanco,acero)
      m.box(2.039*s,.24,5.628*t,.438,.8,.405,blanco,acero)
    }
    // Chasis, faldón azul y bastidor en cruz de cada extremo.
    m.box(s*7.234,.241,0,3.628,2.307,10.98,azul,M.cloth)
    m.box(s*7.234,1.463,0,3.688,.193,10.99,blanco,acero)
    const x=s*8.944
    for(const t of [-1,1]){
      viga(m,[x,1.426,t*5.31],[x,2.725,t*2.345],.285,.262)
      viga(m,[x,1.449,t*2.298],[x,2.714,-t*2.298],.235,.219)
      for(const z of [2.41,5.185])m.box(x,z>3?1.735:2.048,t*z,.244,z>3?.597:1.482,.245,blanco,acero)
      sheet(m,s*7.24,1.531,5.403*t,3.57,.428,plata)
    }
    m.box(x,2.77,0,.276,.205,5.01,blanco,acero)
  }
}

// Pantalla de esquinas curvas, solidaria al eje fijo y siempre horizontal.
function pantalla(m){
  const izq=[[-1.45,-1.16],[-1.752,-1.08],[-1.963,-.74],[-2.054,-.288],
    [-2.054,.288],[-1.963,.74],[-1.752,1.08],[-1.45,1.16]]
  const borde=[...izq,...izq.map(([x,y])=>[-x,y]).reverse()]
  for(const s of [-1,1])m.at(pose(0,hub,s*2.559,s===1?0:Math.PI),()=>{
    for(const [i,[x,y]] of borde.entries()){
      const [u,v]=borde[(i+1)%borde.length]
      m.quad([x,y,-.217],[u,v,-.217],[u,v,.185],[x,y,.185],blanco,acero)
      m.quad([u,v,.185],[x,y,.185],[x*.93,y*.903,.192],[u*.93,v*.903,.192],agua,M.lamp)
      m.tri([0,0,-.213],[x,y,-.213],[u,v,-.213],plata,acero)
      m.tri([0,0,.192],[u*.93,v*.903,.192],[x*.93,y*.903,.192],marino,acero)
    }
    // El renderizador por software también muestrea el color cambiante
    // por módulos, en vez de resolver toda la pantalla con dos triángulos.
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const x=(i-3)*.505,y=(j-1.5)*.615
      m.quad([x,y,.215],[x+.505,y,.215],[x+.505,y+.615,.215],[x,y+.615,.215],
        blanco,M.mediaPanel,[5*i,6*(2-j),5*(i+1),6*(3-j)])
    }
    letters(m,'ALMERÍA',[0,0,.247],[1,0],2.726,.764,blanco,null,M.signLED)
  })
}

function taquilla(m){
  // El mostrador queda detrás del rellano central. Las puertas laterales
  // se alcanzan por rampas independientes desde el paseo.
  m.box(0,1.038,4.562,3.24,1.049,2.248,blanco,acero)
  m.box(0,1.575,5.569,3.385,.097,.625,plata,M.chrome)
  m.box(0,3.407,4.652,3.436,1.199,2.473,marino,acero)
  sheet(m,0,.7,5.696,2.397,.681,marino)
  letters(m,'TAQUILLA',[0,1.052,5.718],[1,0],2.17,.476,blanco,null,M.backlit)
  for(const s of [-1,1]){
    m.box(1.583*s,2.213,5.622,.114,1.327,.105,blanco,acero)
    m.box(1.581*s,2.242,3.515,.121,1.319,.113,blanco,acero)
    m.box(0,3.407+s*.61,4.654,3.535,.07,2.511,blanco,acero)
    bulbs(m,0,3.407+s*.556,5.916,3.445,.074,agua,.065)
    m.at(pose(s*1.739,3.407,4.652,-s*Math.PI/2),()=>{
      sheet(m,0,-.483,0,2.361,.965,azul)
      for(const h of [-.47,.47])bulbs(m,0,h,.011,2.361,.073,agua,.065)
      letters(m,'NORIA',[0,0,.017],[1,0],2.08,.706,blanco,null,M.signLED)
    })
  }
  letters(m,'NORIA',[0,3.546,5.936],[1,0],2.358,.824,blanco,null,M.signLED)
  letters(m,'PANORÁMICA',[0,3.079,5.937],[1,0],2.251,.328,agua,null,M.backlit)
  letters(m,'ALMERÍA',[0,3.408,3.392],[-1,0],2.744,.717,blanco,null,M.backlit)
}

function detalleTaquilla(m){
  m.box(0,2.212,3.543,.062,1.271,.112,plata,acero)
  m.box(0,1.584,3.492,3.267,.076,.156,plata,acero)
  m.box(0,2.732,3.532,3.244,.045,.095,blanco,M.lamp)
  m.box(0,1.737,4.349,2.773,.073,.546,0x8496ac,acero)
  m.box(0,2.164,5.648,.066,1.281,.119,plata,acero)
  m.box(0,2.737,5.697,3.312,.041,.087,0xfff2d5,M.lamp)
  for(const s of [-1,1]){
    m.box(s*1.584,2.182,4.57,.087,1.307,.073,plata,acero)
    m.box(s*.903,1.845,4.311,.088,.155,.16,marino,acero)
    m.box(s*.903,2.02,4.311,.55,.336,.081,marino,acero)
    sheet(m,s*.903,1.897,4.359,.494,.243,0x568b9b,M.lamp)
    m.box(s*.723,1.163,3.427,1.163,.42,.047,plata,acero)
    m.quad([s*.214,.997,3.397],[s*1.231,.997,3.397],[s*1.231,1.341,3.397],[s*.214,1.341,3.397],
      blanco,M.rejilla,[0,0,34,11])
    m.box(0,3.406+s*.493,3.394,3.334,.041,.031,agua,M.lamp)
    // Marcos de la ventanilla, pasamonedas y pequeña pantalla de cobro.
    m.box(.822*s,1.758,5.678,.932,.259,.07,0x112237,acero)
    m.box(.821*s,1.638,5.747,.713,.029,.26,plata,M.chrome)
    m.box(1.303*s,1.766,5.754,.165,.247,.101,marino,M.rubber)
    sheet(m,1.303*s,1.78,5.811,.127,.083,agua,M.lamp)
    for(const h of [1.971,2.628])m.box(.798*s,h,5.656,1.517,.032,.053,plata,acero)
    m.box(s*.811,2.669,5.663,1.527,.043,.078,blanco,M.lamp)
    m.box(1.454*s,.978,5.698,.091,.868,.04,azul,acero)
    for(let i=0;i<5;i++){
      const x=s*(1.116+i*.118)
      const h=.193+.533*Math.sin(i*.62)
      bulbs(m,x,3.443,5.931,.077,h,i%2?agua:0x848eff,.048)
    }
    for(const x of [1.2,1.564])m.box(s*x,4.056,5.622,.045,.137,.064,plata,acero)
    m.box(s*1.382,4.185,5.66,.431,.2,.187,marino,acero)
    bulbs(m,s*1.382,4.179,5.765,.359,.135,blanco,.064)
  }
}

function faldones(m){
  // Lona tensada alrededor de los dos contrapesos. Los paños se sujetan
  // por arriba a la estructura y dejan visibles las uniones entre módulos.
  for(const s of [-1,1])for(const t of [-1,1]){
    m.at(pose(s*7.234,0,t*5.497,t>0?0:Math.PI),()=>{
      for(const x of [-1.766,0,1.766])m.box(x,.657,0,.036,1.46,.047,0x105596,acero)
      m.box(0,1.273,0,3.555,.041,.039,0x528cc0,acero)
      m.box(0,.719,.023,1.157,.531,.062,0x245784,acero)
      for(let j=0;j<5;j++)m.box(0,.551+j*.086,.065,1.082,.041,.047,0x5e99c2,acero)
      for(const x of [-1.516,1.516])m.box(x,1.425,.017,.101,.251,.061,plata,acero)
    })
    m.box(s*9.059,.589,t*4.03,.072,1.484,.053,0x105591,acero)
    m.box(s*9.059,.589,t*1.367,.072,1.484,.053,0x105591,acero)
    m.box(s*9.067,1.265,t*2.743,.059,.038,5.486,0x4384b8,acero)
  }
}

// Montantes de chapa en los pasamanos. El tubo superior conserva volumen
// al mirar de lado por la rampa o desde la góndola.
function baranda(m,x,y,z,u,h,v){
  const l=Math.hypot(u-x,v-z)
  m.at(pose(x,y,z,Math.atan2(v-z,u-x)),()=>{
    const n=Math.ceil(l/.139)
    for(let i=0;i<=n;i++){
      const w=i===0||i===n?.077:.027
      sheet(m,i*l/n,(h-y)*i/n,0,w,1.021,blanco)
    }
    for(const w of [.128,.928,1.03])
      m.tube([0,w,0],[l,w+h-y,0],.032,.032,w<1?blanco:plata,acero,5,false)
  })
}

function acceso(site,m,detalle){
  const {step,block,city,point,y,a}=site
  m.box(0,.164,0,10.927,.715,2*frente,blanco,acero)
  m.floor(0,tarima,0,10.94,2*frente,plata,M.diamond,[0,0,10.94,11.02])
  block(0,0,18.12,2*frente,1.566)
  block(0,5.681,3.536,.409,4.249)
  const inicio=7.178,huella=.337
  m.box(0,.18,(inicio+frente)/2,3.782,.687,inicio-frente,plata,acero)
  m.floor(0,tarima,(inicio+frente)/2,3.782,inicio-frente,blanco,M.diamond,[0,0,3.78,1.67])
  step(0,(inicio+frente)/2,3.782,inicio-frente+.003,tarima)
  for(let i=0;i<4;i++){
    const z=inicio+huella*(i+.5),h=tarima-(tarima+.10)*i/4
    m.box(0,h/2-.102,z,3.782,h+.186,huella,plata,acero)
    m.floor(0,h,z,3.782,huella,blanco,M.diamond,[0,0,3.78,.337])
    m.box(0,h-.039,z+.174,3.763,.036,.022,0xb6d9fc,M.lamp)
    detalle.floor(0,h+.006,z+.097,3.693,.043,0x536672,M.rubber)
    step(0,z,3.782,huella+.002,h)
  }
  for(const s of [-1,1]){
    const x=s*3.097,l=x-1.026,r=x+1.026,largo=pie-rellano
    m.box(x,.18,(frente+rellano)/2,r-l,.686,rellano-frente,plata,acero)
    m.floor(x,tarima,(frente+rellano)/2,r-l,rellano-frente,plata,M.diamond,[0,0,2,.68])
    step(x,(frente+rellano)/2,r-l,rellano-frente+.005,tarima)
    m.quad([l,labio,pie],[r,labio,pie],[r,tarima,rellano],[l,tarima,rellano],
      blanco,M.diamond,[0,0,2.05,largo])
    m.box(x,labio-.073,pie,r-l,.132,.029,plata,acero)
    city.addStep(...point(x,(rellano+pie)/2),r-l,largo+.002,a,y+labio,(_,v)=>(tarima-labio)*(.5-v/largo))
    for(const t of [l,r]){
      m.quad([t,-.163,pie],[t,labio,pie],[t,tarima,rellano],[t,-.163,rellano],plata,acero)
      baranda(detalle,t,tarima,frente,t,tarima,rellano)
      baranda(detalle,t,tarima,rellano,t,labio,pie)
      block(t,(frente+pie)/2,.106,pie-frente,1.426)
    }
    // Cerramiento de las plataformas de servicio y de la estación.
    baranda(detalle,s*1.836,tarima,frente,s*1.836,tarima,inicio)
    baranda(detalle,s*1.836,tarima,inicio,s*1.836,.009,inicio+huella*4)
    baranda(detalle,s*1.836,tarima,frente,s*5.525,tarima,frente)
    baranda(detalle,s*.001,tarima,-5.397,s*5.56,tarima,-5.397)
    block(s*1.911,6.972,.252,3.193,1.558)
    for(const t of [-1,1])block(s*2.039,t*5.628,.438,.405,1.05)
    block(s*6.79,0,1.11,9.102,12.62)
    m.box(x,1.579,5.569,1.372,.408,.047,s>0?azul:0xb42738,acero)
    letters(m,s>0?'ENTRADA':'SALIDA',[x,1.584,5.606],[1,0],1.211,.305,blanco,null,M.backlit)
  }
}

export function estacionNoria(site){
  const {m,world,y,a,point,tree,city}=site
  const [x,z]=point(0,0)
  apoyos(m)
  pantalla(m)
  taquilla(m)
  const detalle=new LandmarkMesh(),ventanas=new LandmarkMesh(),base=pose(x,y,z,a)
  detalle.at(base,()=>{
    acceso(site,m,detalle)
    faldones(detalle)
    detalleTaquilla(detalle)
  })
  // Desde la góndola se ve la cabina de control por detrás. El cristal
  // se dibuja tras los dos pupitres, independientemente de la cámara.
  ventanas.at(base,()=>ventanas.box(0,2.196,4.568,3.174,1.228,2.116,0x40516b,M.autoGlass))
  world.attachLandmark(x,z,detalle,15,118,.41)
  world.attachLandmark(x,z,ventanas,8,118,0,false,true)
  for(const s of [-1,1]){
    tree(11.17*s,7.51,'lamp',6.44)
    city.fixture(point(s*1.38,5.784),y+4.19,.57)
  }
}
