import { letters } from './lettering.js'
import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { bulbs, cinta } from './portada-luces.js'

const blanco=0xfff8e7,limon=0xffde37,rojo=0xe7462b,negro=0x202129
const acero=0xc6ceca,menta=0x53efc9,fresa=0xf96591,nube=0x8ac7f4,azul=0x133779
const juegos=[
  ['PESCA DE PATOS',0x116584,0x109c94,limon],
  ['GLOBOS',0x861758,0x3a276f,menta],
  ['TÓMBOLA',0xad261d,0x19526d,0xffd277]
]
const colores=[limon,fresa,menta,nube,rojo]

function estrella(m,x,y,z,r,c){
  const pt=(i,d)=>[x+d*r*Math.cos(i*.1*TAU),y+d*r*Math.sin(i*.1*TAU),z]
  for(let j=0;j<10;j++)m.tri([x,y,z],pt(j,j%2?1:.433),pt(j+1,j%2?.433:1),c,M.lamp)
}

export function pato(m,x,y,z,r,a){
  m.at(pose(x,y,z,a),()=>{
    m.ellipsoid(0,.334*r,-.073*r,.472*r,.375*r,.669*r,limon,M.porcelain,7,4)
    m.ellipsoid(0,.771*r,.253*r,.377*r,.363*r,.371*r,limon,M.porcelain,7,4)
    m.ellipsoid(0,.718*r,.594*r,.283*r,.075*r,.291*r,0xf06a21,M.porcelain,6,3)
    for(const s of [-1,1])m.box(.182*s*r,.841*r,.566*r,.081*r,.103*r,.08*r,negro,M.metal)
  })
}

function ruleta(m){
  const p=(j,r)=>[r*Math.sin(j/16*TAU),2.097+r*Math.cos(j/16*TAU),-.934]
  for(let i=0;i<16;i++){
    const c=[rojo,limon,azul,fresa][i%4]
    const a=p(i,1.311),b=p(i+1,1.311)
    m.tri(p(0,0),b,a,c,M.metal)
    cinta(m,a[0],a[1],-.919,b[0],b[1],.106,blanco,M.bulbs)
    const [u,v]=p(i+.5,.937)
    letters(m,String(i+1),[u,v,-.908],[1,0],.28,.302,i%4===1?negro:blanco,null,M.backlit)
  }
  m.tube([0,2.097,-1.052],[0,2.097,-.854],.299,.299,azul,M.metal,10)
  estrella(m,0,2.097,-.841,.241,limon)
  m.tri([-.16,3.519,-.776],[.16,3.519,-.776],[0,3.076,-.776],blanco,M.metal)
}

function fronton(m,i){
  const [nombre,color,base,luz]=juegos[i]
  m.box(0,4.217,2.558,9.341,1.34,.213,color,M.metal)
  m.box(0,4.213,2.667,8.874,.983,.075,base,M.metal)
  letters(m,nombre,[0,4.214,2.721],[1,0],7.115,1.038,blanco,null,M.backlit)
  for(const s of [-1,1]){
    bulbs(m,0,4.217+s*.585,2.715,9.313,.147,luz,.123)
    estrella(m,s*3.989,4.211,2.735,.378,luz)
    m.box(s*4.516,4.115,.091,.149,1.146,5.156,color,M.metal)
    letters(m,nombre,[s*4.599,4.146,.23],[0,-s],4.823,.737,blanco,null,M.backlit)
    if(i===0)pato(m,s*3.473,4.853,2.101,.954,-s*.64)
    else for(let j=0;j<3;j++){
      const x=s*(2.359+.831*j),y=5.341-j*.108
      m.post(x,4.822,2.253,.411,.037,acero,M.metal,4)
      m.ellipsoid(x,y,2.253,.353,.44,.227,colores[(j+i)%5],M.porcelain,6,4)
      estrella(m,x,y,2.488,.235,blanco)
    }
  }
  for(const s of [-1,1]){
    const a=1.739*s
    m.tri([0,6.135,2.351],[a,4.846,2.351],[0,4.846,2.351],base,M.metal)
    cinta(m,0,6.135,2.393,a,4.846,.116,luz,M.bulbs)
  }
  estrella(m,0,5.38,2.437,.512,limon)
}

// Barraca de 9 × 5 m. La caja y el mostrador coinciden en los tres
// montajes. Al pasar por detrás se ven las compuertas del remolque.
export function barraca(m,i){
  const [,color,base,luz]=juegos[i]
  m.box(0,-.415,0,9,1.292,5.051,base,M.metal)
  m.box(0,1.85,-2.433,8.986,3.506,.151,base,M.metal)
  m.box(0,3.584,0,9.371,.17,5.436,blanco,M.metal)
  m.box(0,3.446,1.832,8.449,.102,.382,blanco,M.lamp)
  m.box(0,.563,2.035,9.037,.893,.967,color,M.metal)
  m.box(0,1.009,2.035,9.107,.097,1.103,acero,M.chrome)
  for(let j=-5;j<=5;j++){
    const x=j*.812
    m.tri([x-.396,1.003,2.549],[x+.396,1.003,2.549],[x,.183,2.549],base,M.metal)
    estrella(m,x,.711,2.582,.253,j%2?blanco:luz)
  }
  bulbs(m,0,.175,2.553,8.95,.139,luz)
  for(const s of [-1,1]){
    m.box(s*4.412,1.858,-1.524,.176,3.483,1.937,color,M.metal)
    m.box(s*4.41,2.232,2.393,.152,2.519,.161,color,M.metal)
    bulbs(m,s*4.407,2.239,2.483,.098,2.38,luz)
    m.box(s*4.423,.61,.535,.132,.866,3.81,base,M.metal)
    m.box(s*4.418,1.046,.508,.228,.088,3.951,blanco,M.metal)
    for(const y of [.807,1.659,2.497]){
      m.box(s*3.403,y,-1.798,1.766,.079,1.067,blanco,M.metal)
      bulbs(m,s*3.403,y,-1.246,1.769,.062,luz)
    }
    m.box(2.259*s,1.813,-2.531,4.2,2.743,.087,blanco,M.metal)
    m.box(2.259*s,1.813,-2.588,4.042,2.566,.044,0xb7bdba,M.metal)
    m.box(.697*s,1.861,-2.618,.298,.081,.046,negro,M.metal)
    for(let j=0;j<5;j++)m.box(2.255*s,.667+.11*j,-2.621,3.774,.033,.047,acero,M.metal)
  }
  fronton(m,i)
  if(i===0){
    m.box(0,1.144,1.916,6.912,.281,1.283,azul,M.metal)
    m.box(0,1.291,1.916,6.779,.033,1.16,0x4fc4df,M.porcelain)
    for(const s of [-1,1])m.box(0,1.306,1.916+s*.59,6.912,.131,.079,limon,M.plaster)
    for(let j=0;j<4;j++)m.tube([1.37*j-2.031,1.256,2.548],[1.37*j-2.431,2.583,1.995],
      .024,.019,blanco,M.metal,5,false)
  }else if(i===1){
    m.box(0,2.109,-1.193,4.963,2.494,.234,negro,M.metal)
    for(let j=0;j<4;j++)for(let k=0;k<8;k++){
      const x=(k-3.5)*.597,y=1.235+j*.571
      m.ellipsoid(x,y,-1.006,.235,.259,.175,colores[(j*3+k)%5],M.porcelain,5,4)
    }
  }else ruleta(m)
}

function peluche(m,x,y,z,i){
  const color=i%3===0?0xc2874d:i%3===1?fresa:0xf4ddae
  m.ellipsoid(x,y+.244,z,.196,.221,.142,color,M.cloth,6,4)
  m.ellipsoid(x,y+.491,z+.021,.227,.212,.176,color,M.cloth,6,4)
  m.ellipsoid(x,y+.438,z+.161,.139,.081,.079,blanco,M.cloth,6,3)
  m.box(x,y+.473,z+.239,.064,.043,.041,negro,M.cloth)
  for(const s of [-1,1]){
    m.ellipsoid(x+.174*s,y+.634,z,.093,.092,.063,color,M.cloth,5,3)
    m.box(x+.103*s,y+.521,z+.162,.033,.047,.048,negro,M.cloth)
    m.ellipsoid(x+.206*s,y+.264,z,.084,.144,.089,color,M.cloth,5,3)
    m.ellipsoid(x+.126*s,y+.086,z+.081,.098,.101,.122,color,M.cloth,5,3)
  }
}

// Peluches, sedales y papeletas se repiten con la misma orientación
// que el frente de venta y desaparecen al dejar atrás la barraca.
export function premios(m,i){
  for(const s of [-1,1])for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const x=s*(2.835+.563*k),y=.851+j*.845
    if(j===1){
      m.box(x,y+.212,-1.581,.462,.421,.319,colores[(k+i)%5],M.cloth)
      m.box(x,y+.212,-1.581,.084,.429,.332,blanco,M.cloth)
    }else peluche(m,x,y,-1.566,j+k+i)
  }
  if(i===0){
    for(let j=0;j<15;j++)pato(m,(j-7)*.44,1.291,1.81+(j%2?.32:-.116),.308,j*2.39)
    for(let j=0;j<4;j++)m.tube([1.37*j-2.431,2.583,1.995],[1.37*j-2.476,1.326,1.904],.006,.006,negro,M.metal,4,false)
  }else for(let j=-3;j<=3;j++){
    const x=j*1.099
    if(i===1){
      m.post(x,1.061,2.101,.139,.143,acero,M.chrome,5)
      for(let k=-1;k<=1;k++)m.tube([x+.068*k,1.176,2.101],[x+.122*k,1.394,2.137],.027,.023,colores[k+2],M.metal,5)
    }else{
      m.box(x,1.086,2.118,.441,.047,.178,blanco,M.plaster)
      for(let k=-1;k<=1;k++)m.box(x+.133*k,1.114,2.127,.112,.012,.147,colores[(j+4)%5],M.cloth)
    }
  }
  if(i===2)for(let k=0;k<7;k++){
    m.box((k-3)*.755,3.212,1.652,.019,.508,.019,negro,M.cloth)
    peluche(m,(k-3)*.755,2.336,1.652,k)
  }
}
