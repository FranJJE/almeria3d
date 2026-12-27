import { barra } from './barra-puga.js'
import { letters } from './lettering.js'
import { arco, paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { postal } from './postales.js'
import { districtRooms, registerRoom } from './rooms.js'

const ancho=5.173,fondo=5.586,alto=4.386
const revoco=0xf5dfb3,roble=0x6a371c,oscuro=0x392215,marfil=0xfff4db,laton=0xd4a451
const azul=0x244979,teja=0x975e3e

function zocalo(m,w){
  const n=Math.ceil(w/.289),d=w/n
  paño(m,0,.62,.011,w,1.24,marfil,M.tile,[0,0,w/1.49,.973])
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const x=(i+.5)*d-w/2,y=.239+.273*j
    for(const [a,b,z,c] of [[d*.43,.127,.018,azul],[d*.361,.098,.021,marfil],[d*.208,.066,.024,azul]])
      m.quad([x-a,y,z],[x,y-b,z],[x+a,y,z],[x,y+b,z],c,M.porcelain)
  }
  for(const [j,h] of [[.073,.143],[1.206,.096]])m.box(0,j,.024,w,h,.066,azul,M.porcelain)
  m.box(0,1.276,.046,w,.051,.095,roble,M.iroko)
}

function recuerdo(m,x,y,w,k){
  const h=w*(k%3?.62:1.291)
  m.box(x,y,.049,w,h,.098,k%4?oscuro:laton,M.iroko)
  paño(m,x,y,.103,w-.062,h-.062,marfil,M.plain)
  if(k%3)postal(m,k%8,x,y,.11,w-.109)
  else{
    // Cartas y diplomas alternan con fotografías de la ciudad.
    paño(m,x,y+h*.258,.109,w*.547,.048,roble)
    for(let i=0;i<5;i++)paño(m,x,y+h*(.12-.082*i),.111,w*(i%2?.588:.649),.016,0x76513b)
    m.tube([x+w*.221,y-h*.334,.117],[x+w*.221,y-h*.334,.121],.038,.043,0xa83225,M.plaster,9)
  }
}

function comedor(m,r){
  for(const lado of [-1,1]){
    const x=lado*3.109,z=-3.342
    m.box(x,.779,z,1.432,.071,.887,marfil,M.marble)
    m.box(x,.691,z,1.384,.104,.849,roble,M.iroko)
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=x+a*.617,v=z+b*.325
      m.box(u,.355,v,.081,.71,.082,oscuro,M.iroko)
      const l=x+a*.365,d=z+b*.691
      m.box(l,.463,d,.457,.049,.454,roble,M.iroko)
      for(const s of [-1,1]){
        m.box(l+s*.188,.228,d-b*.189,.044,.456,.044,roble,M.iroko)
        m.box(l+s*.188,.486,d+b*.189,.05,.972,.051,roble,M.iroko)
      }
      for(const y of [.708,.884])m.box(l,y,d+b*.189,.411,.082,.053,roble,M.iroko)
      r.block(l,d,.472,.479,.968)
      m.post(l,.819,z+b*.231,.026,.13,marfil,M.porcelain,11,.163)
    }
    m.box(x,.906,z,.173,.18,.146,roble,M.iroko)
    m.box(x,.999,z,.146,.039,.127,marfil,M.linen)
    r.block(x,z,1.456,.887,.826)
  }
}

function hueco(m,x,z,y,w){
  const r=w*.5,h=y-r
  arco(m,x,h,z,r,.227,teja,28)
  for(const s of [-1,1])m.box(x+s*(r+.112),h/2,z-.068,.226,h,.149,teja,M.brick)
  for(let k=0;k<=27;k++){
    const a=k*Math.PI/27,p=d=>[x+Math.cos(a)*d,h+Math.sin(a)*d,z+.008]
    m.tube(p(r),p(r+.225),.011,.011,revoco,M.marble,4,false)
  }
}

function paredes(m){
  for(const s of [-1,1])m.at(pose(s*ancho,0,0,s*Math.PI/2),()=>{
    zocalo(m,2*fondo)
    for(let i=-6;i<=6;i++){
      recuerdo(m,i*.788,1.784,.685,Math.abs(i+7*s))
      recuerdo(m,i*.788,2.733,.652,10+i)
    }
    hueco(m,-1.944,.233,3.546,3.64)
    hueco(m,2.003,.233,3.546,3.64)
  })
  m.at(pose(0,0,-fondo),()=>{
    zocalo(m,ancho*2)
    for(let i=-6;i<=6;i++){
      recuerdo(m,i*.747,1.798,.667,i+10)
      recuerdo(m,i*.747,2.578,.54,i+12)
    }
    for(const x of [-3.23,0,3.23])hueco(m,x,.249,3.524,2.778)
    m.box(0,3.204,.165,1.425,.308,.181,0xe6bf7d,M.iroko)
    letters(m,'COMEDOR',[0,3.212,.267],[1,0],1.266,.251,oscuro)
  })
  m.at(pose(0,0,fondo,Math.PI),()=>{
    zocalo(m,ancho*2)
    for(const x of [-3.328,0,3.328]){
      m.box(x,1.59,.094,1.948,3.184,.207,oscuro,M.iroko)
      m.box(x,1.073,.207,1.734,1.997,.059,roble,M.iroko)
      paño(m,x,2.566,.231,1.745,.886,0xd4e4e6,M.glass)
      m.box(x,2.575,.247,.086,.974,.041,oscuro,M.iroko)
      for(const s of [-1,1])for(const y of [.61,1.54])
        paño(m,x+s*.416,y,.245,.672,.758,oscuro,M.iroko)
      m.box(x,1.082,.262,.064,1.943,.042,oscuro,M.iroko)
      if(x<0){
        m.box(x,2.134,.284,.847,.247,.067,0x386043,M.metal)
        letters(m,'SALIDA',[x,2.134,.33],[1,0],.738,.188,marfil)
      }
    }
  })
}

function sala(m,r,techo){
  m.floor(0,0,0,ancho*2,fondo*2,0xd4b088,M.paving,[0,0,6,6])
  // Las hojas entornadas y los arcos de ladrillo sobresalen del muro.
  r.block(0,fondo-.143,ancho*2,.286)
  r.block(0,-fondo+.125,ancho*2,.251)
  for(const s of [-1,1]){
    techo.box(0,alto/2,s*(fondo+.097),ancho*2+.45,alto,.194,revoco,M.plaster)
    r.block(s*(ancho-.117),0,.237,fondo*2)
    techo.box(s*(ancho+.097),alto/2,0,.194,alto,fondo*2,revoco,M.plaster)
  }
  techo.box(0,alto+.082,0,2*ancho+.37,.164,2*fondo+.37,0xffedc9,M.plaster)
  for(const z of [-3.672,-1.126,1.271,3.624])
    techo.box(0,alto-.064,z,ancho*2,.128,.213,roble,M.iroko)
  for(const x of [-3.526,2.712])for(const z of [-2.79,2.622]){
    m.post(x,3.055,z,alto-3.055,.019,oscuro,M.metal,6)
    m.post(x,2.982,z,.234,.263,laton,M.metal,9,.085)
    m.ellipsoid(x,2.965,z,.137,.129,.137,0xffcb71,M.lamp,8,5)
  }
  paredes(m)
  // Los montantes delimitan el paso hacia el comedor a la izquierda
  // de la plancha. La puerta de la derecha vuelve a dar a Jovellanos.
  for(const x of [-4.907,-2.324,3.17]){
    m.box(x,1.367,-.904,.29,2.734,.38,teja,M.brick)
    r.block(x,-.904,.304,.401)
  }
  hueco(m,-3.615,-.692,2.923,2.198)
  m.box(.409,3.526,-.915,5.725,1.722,.273,revoco,M.plaster)
  m.box(.409,2.631,-.909,5.781,.137,.307,oscuro,M.iroko)
  m.box(-3.635,3.296,-.825,2.394,.258,.147,0xffebbe,M.marble)
  letters(m,'PIDA MESA AL CAMARERO',[-3.635,3.296,-.742],[1,0],2.228,.189,oscuro)
  comedor(m,r)
  barra(m,r)
}

export function tabernaPuga(city,fachada,yaw,carAccess){
  const origen=offset(fachada,0,-fondo,yaw)
  registerRoom(city,districtRooms.puga,[...origen,1,yaw],city.land.base(...fachada)+.193,{
    name:'Casa Puga',label:'Casa Puga',title:'Casa Puga · Taberna de Jovellanos',
    carAccess,aliases:'Jovellanos 7 Lope de Vega bar barra comedor taberna 1870',
    doors:[[3.328,fondo+1.142,2.637]],w:ancho,d:fondo,h:alto,
    entry:[3.294,fondo-.793,-.703,-.064],exit:[3.328,fondo-.302],exitDistance:1.127,
    exitAt:(x,z)=>Math.abs(x-3.328)<.986 && z>fondo-1.385?0:null,
    exitLabels:['Salir a Jovellanos'],draw:sala
  })
}
