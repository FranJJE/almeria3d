import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { flag } from './brisa.js'
import { sheet } from './precinct.js'

const piedra=0xf1d3b1,arena=0xd4b191,crema=0xf9e4ca,salmon=0xe7a888
const zinc=0x65727c,hierro=0x353639,vidrio=0x364853,roble=0x533023
const ancho=22.62,modulo=ancho/5,apoyo=1.382

function fronton(m,x,y,z,w,h){
  m.tri([x-w/2,y,z],[x+w/2,y,z],[x,y+h,z],piedra,M.marble)
  m.box(x,y,z,w,.077,.195,arena,M.marble)
  for(const s of [-1,1]){
    m.tube([x+(w*.5+.086)*s,y-.042,z],[x,y+h,z],.086,.092,crema,M.marble,5,false)
    m.tube([x+(w*.5-.165)*s,y-.082,z+.094],[x,y+h-.109,z+.094],.036,.036,arena,M.marble,4,false)
  }
}

function medallon(m,x,y,z,r){
  const cara=(v,radio,color,mat)=>m.tube([x,y,v-.05],[x,y,v],radio,radio,color,mat,20)
  cara(z,r+.105,arena,M.marble)
  cara(z+.048,r+.027,crema,M.marble)
  cara(z+.069,r,hierro,M.metal)
  cara(z+.088,r-.071,vidrio,M.glass)
  m.box(x,y,z+.107,r*1.954,.075,.069,hierro,M.metal)
}

// La cruz de San Jorge de la bandera local atraviesa las dos costuras.
// Las UV se miden desde el asta, como en las otras banderas con brisa.
function almeria(m,x,y,z,w,h,pendiente){
  const u=[0,w*.418,w*.582,w],v=[0,h/2-.082*w,h/2+.082*w,h]
  const p=(a,b)=>[x+a,y-b-a*.073,z-b*pendiente+Math.sin(4*a)*a*.07]
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const a=u[i],b=u[i+1],f=v[j],g=v[j+1]
    m.quad(p(a,g),p(b,g),p(b,f),p(a,f),i===1||j===1?0xbc2033:0xfffdfb,M.pennant,[a,f,b,g],[0,0,1])
  }
}

function bandera(d,x,i){
  const colores=[
    null,
    [0xb32224,0xffcb35,0xb32224],
    [0x127346,0xffffff,0x127346],
    [0x1e4292]
  ][i]
  d.tube([x,5.34,2.796],[x,8.527,3.763],.032,.023,hierro,M.metal,6)
  // Los cuatro mástiles se inclinan sobre los balcones laterales.
  if(i===0)almeria(d,x,8.485,3.748,1.191,1.873,.303)
  else flag(d,x,8.485,3.748,1.335,1.764,colores,{slope:.303,stripe:i===1?.25:1/3,stars:i===3})
}

function balcon(m,d,x,i){
  const centro=i===0,w=centro?3.985:3.319
  const p=(u,y,z,a,h,f,c=piedra)=>m.box(x+u,y,z,a,h,f,c,M.marble)
  p(0,5.227,2.491,w+.147,.211,.787)
  p(0,5.381,2.478,w+.086,.102,.744,arena)
  p(0,6.108,2.871,w+.112,.129,.19)
  for(let j=0;j<=12;j++){
    const u=x+w*(j/12-.5)
    if(j%6===0){
      m.box(u,5.745,2.862,.188,.668,.184,crema,M.marble)
      continue
    }
    d.post(u,5.401,2.869,.364,.088,piedra,M.marble,5,.051)
    d.post(u,5.744,2.869,.308,.056,crema,M.marble,5,.104)
  }
  for(const s of [-1,1]){
    p((w/2-.229)*s,4.987,2.498,.231,.341,.619,arena)
    d.box(x+(w/2-.229)*s,4.912,2.674,.291,.263,.408,piedra,M.marble)
    p(s*1.074,7.595,2.29,.286,4.325,.28)
    p(s*1.057,9.359,2.368,.478,.197,.334,crema)
    p(s*1.057,9.568,2.398,.594,.149,.368,arena)
    d.box(x+s*.751,7.157,2.274,.107,3.476,.127,roble,M.iroko)
    d.box(x+s*.892,7.215,2.351,.072,3.663,.076,arena,M.marble)
  }
  p(0,9.121,2.258,2.313,.481,.295)
  p(0,9.785,2.371,2.967,.199,.469)
  p(0,9.941,2.439,3.352,.135,.585,crema)
  p(0,10.885,2.224,3.109,1.754,.131,piedra)
  medallon(m,x,10.85,2.321,.698)
  sheet(m,x,5.365,2.229,1.62,3.624,roble,M.iroko)
  sheet(m,x,5.473,2.248,1.402,3.375,vidrio,M.glass)
  d.box(x,7.167,2.297,.095,3.399,.094,roble,M.iroko)
  d.box(x,8.161,2.303,1.476,.089,.092,roble,M.iroko)
  if(centro){
    d.tube([0,5.792,2.897],[0,5.792,3.014],.435,.48,arena,M.marble,15)
    d.tube([0,5.792,3.014],[0,5.792,3.031],.381,.381,piedra,M.marble,15)
    d.box(0,5.802,3.06,.105,.579,.071,arena,M.marble)
    d.box(0,5.875,3.06,.517,.106,.071,arena,M.marble)
    for(let i=0;i<10;i++){
      const a=i*TAU/10
      d.box(.356*Math.cos(a),5.792+.356*Math.sin(a),3.051,.111,.111,.071,crema,M.marble)
    }
  }else bandera(d,x,i<0?i+2:i+1)
}

function portada(sitio,e,m,d){
  const {city,y}=sitio
  const altura=y+.034
  sheet(m,0,0,-1.844,2.811,3.742,piedra,M.ashlar)
  sheet(m,0,.184,-1.828,2.196,3.412,roble,M.iroko)
  for(const s of [-1,1]){
    d.box(1.115*s,1.934,-1.739,.212,3.73,.251,piedra,M.marble)
    d.box(s*.061,1.832,-1.771,.061,3.564,.087,0x39211b,M.iroko)
    d.box(s*.137,1.337,-1.695,.038,.414,.079,0xbf9958,M.metal)
    for(const h of [.914,1.913,2.988]){
      d.box(s*.555,h,-1.792,.797,.835,.068,0x69402c,M.iroko)
      sheet(d,s*.555,h-.356,-1.743,.638,.717,roble,M.iroko)
    }
  }
  m.box(0,3.79,-1.718,2.89,.187,.33,arena,M.marble)
  d.box(0,4.07,-1.746,.86,.454,.202,piedra,M.marble)
  for(let j=0;j<3;j++){
    const v=-.455-j*.54,h=(j+1)*.142
    m.box(0,h/2+.034,v,2.916,h,.54,crema,M.marble)
    city.addStep(...e.p(e.centro,v),2.916,.541,e.a,altura+h)
  }
  for(const s of [-1,1])for(const x of [1.737,4.109,6.14,8.463]){
    if(s>0 && x>6)continue
    sheet(m,s*x,.842,-1.841,1.126,2.5,0x423930,M.window)
    d.quad([s*x-.521,.881,-1.779],[s*x+.521,.881,-1.779],[s*x+.521,3.334,-1.779],
      [s*x-.521,3.334,-1.779],hierro,M.rail,[0,0,1.27,1])
    d.box(s*x,.819,-1.742,1.367,.159,.29,arena,M.marble)
    for(const h of [1.273,2.645])d.box(s*x,h,-1.764,1.147,.044,.045,hierro,M.metal)
  }
}

function mansarda(m,d){
  m.quad([-ancho/2,12.737,1.98],[ancho/2,12.737,1.98],[ancho/2,14.379,.747],
    [-ancho/2,14.379,.747],zinc,M.metal)
  m.box(0,13.553,-1.842,ancho,1.655,5.186,0x827d70,M.metal)
  for(let i=-16;i<=16;i++){
    const x=i*.682
    d.tube([x,12.74,2.017],[x,14.394,.76],.023,.022,0x454947,M.metal,4,false)
  }
  for(const i of [-2,-1,1,2]){
    const x=i*modulo
    m.box(x,13.873,.896,1.684,2.173,2.345,arena,M.marble)
    sheet(m,x,12.85,2.091,.787,1.441,vidrio,M.glass)
    d.tube([x,14.286,2.075],[x,14.286,2.12],.394,.394,vidrio,M.glass,12)
    d.box(x,13.709,2.165,.07,1.728,.094,hierro,M.metal)
    for(const h of [13.373,13.836,14.251])d.box(x,h,2.17,.816,.046,.078,hierro,M.metal)
    for(const s of [-1,1])m.box(x+s*.714,13.887,2.115,.265,2.051,.275,piedra,M.marble)
    m.box(x,14.88,2.147,1.875,.115,.28,piedra,M.marble)
    fronton(m,x,14.945,2.218,1.972,.44)
  }
}

function torre({world,y},e,m,d){
  m.box(0,15.092,.47,3.216,5.756,3.63,salmon,M.plaster)
  for(const s of [-1,1]){
    m.box(1.412*s,15.443,2.261,.361,5.085,.367,piedra,M.marble)
    m.box(1.299*s,13.986,2.336,1.177,2.336,.297,piedra,M.marble)
    d.post(1.31*s,13.244,2.557,1.414,.138,crema,M.marble,8,.102)
    d.post(1.31*s,14.588,2.557,.178,.134,arena,M.marble,8,.21)
    d.ellipsoid(s*1.31,13.172,2.556,.296,.243,.237,arena,M.marble,8,4)
  }
  for(const h of [14.93,16.851,17.625,17.945])m.box(0,h,.461,3.482,.108,3.827,piedra,M.marble)
  // Escudo de la ciudad tallado bajo la esfera.
  sheet(m,0,13.401,2.381,1.182,1.336,0xf5ebd8,M.marble)
  d.ellipsoid(0,13.427,2.357,.588,.246,.074,0xf5ebd8,M.marble,10,5)
  for(const s of [-1,1]){
    d.box(0,13.997+s*.611,2.424,1.057,.045,.045,arena,M.marble)
    d.box(s*.524,13.995,2.424,.049,1.233,.043,arena,M.marble)
  }
  d.box(0,13.993,2.423,.109,1.041,.053,0xc0ad8e,M.marble)
  d.box(0,14.075,2.423,.91,.109,.053,0xc0ad8e,M.marble)
  fronton(m,0,16.846,2.437,2.184,.432)
  const h=15.965
  for(const [r,v,c] of [[.913,2.371,arena],[.827,2.438,piedra],[.735,2.506,hierro],[.694,2.542,0xfffef3]]){
    m.tube([0,h,v-.078],[0,h,v],r,r,c,M.marble,24)
  }
  for(let j=0;j<12;j++){
    const a=TAU*j/12,u=Math.sin(a),v=Math.cos(a)
    d.tube([u*.514,h+v*.514,2.568],[u*.619,h+v*.619,2.568],.029,.026,hierro,M.metal,5)
  }
  const [x,z]=e.p(e.centro,0)
  world.clock(x,y+h,z,2.606,e.a,.677)
  m.tube([0,h,2.555],[0,h,2.688],.071,.072,hierro,M.metal,8)
  m.ellipsoid(0,18.127,.906,1.389,1.374,1.446,zinc,M.metal,18,10)
  for(let i=0;i<14;i++){
    const a=TAU*i/14
    const p=t=>[1.407*Math.cos(t)*Math.cos(a),18.127+1.396*Math.sin(t),.906+1.46*Math.cos(t)*Math.sin(a)]
    for(let j=0;j<6;j++)d.tube(p(j*TAU/24),p((j+1)*TAU/24),.036,.032,0x526369,M.metal,4,false)
  }
  m.post(0,19.494,.906,1.547,.031,hierro,M.metal,6,.019)
  m.post(0,19.41,.906,.173,.181,arena,M.metal,9,.096)
  almeria(m,0,20.996,.906,1.087,.634,0)
}

export function consistorio(sitio,e,m,d,arco){
  const {city,y}=sitio
  city.addCeiling(...e.p(e.centro,.176),ancho,4.83,e.a,y+4.275,true)
  m.box(0,8.878,1.841,ancho,7.633,.679,salmon,M.plaster)
  m.box(0,5.036,.282,ancho,.187,4.437,0xba9e80,M.marble)
  for(let j=0;j<6;j++){
    const u=(j-2.5)*modulo
    city.solid(...e.p(e.centro+u,1.882),apoyo,.933,e.a,5.187)
    m.box(u,2.474,1.884,apoyo,5.326,.899,piedra,M.marble)
    m.box(u,.53,1.874,apoyo+.114,1.03,1.006,arena,M.marble)
    for(const h of [.246,.729,2.963,3.197,4.838])m.box(u,h,1.891,1.576,.113,1.034,crema,M.marble)
    d.box(u,1.867,2.355,.94,1.76,.122,crema,M.marble)
    sheet(d,u,1.156,2.425,.794,1.434,piedra,M.marble)
    d.floor(u,.058,2.79,.187,.187,0xffe6be,M.lamp)
    city.fixture(e.p(e.centro+u,2.878),y+.391,.383)
  }
  for(let i=-2;i<=2;i++){
    const x=i*modulo,r=(modulo-apoyo)*.5
    arco(m,x,2*r,3.121,r,5.01,piedra,M.marble,0xae8b70)
    for(let j=0;j<17;j++){
      const p=(t,w)=>[x+w*Math.cos(t*Math.PI/17),3.12+w*Math.sin(t*Math.PI/17),2.336]
      d.quad(p(j,r),p(j,r+.154),p(j+1,r+.154),p(j+1,r),j%3?crema:piedra,M.marble)
      d.tube(p(j,r+.178),p(j+1,r+.178),.043,.042,arena,M.marble,4,false)
    }
    d.box(x,4.816,2.354,.374,.401,.223,crema,M.marble)
    d.post(x,4.348,.437,.647,.022,hierro,M.metal,5)
    d.post(x,4.135,.437,.281,.115,0xffd48d,M.lamp,6,.173)
    d.post(x,4.401,.437,.091,.216,hierro,M.metal,6,.054)
    balcon(m,d,x,i)
  }
  for(const [h,w] of [[11.744,.151],[12.186,.218],[12.684,.141]]){
    m.box(0,h,2.221,ancho+.256,w,.674,piedra,M.marble)
  }
  for(let j=-17;j<=17;j++)d.box(.638*j,11.947,2.405,.284,.217,.34,crema,M.marble)
  portada(sitio,e,m,d)
  mansarda(m,d)
  torre(sitio,e,m,d)
}
