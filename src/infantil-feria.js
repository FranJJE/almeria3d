import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'
import { bulbs, cinta } from './portada-luces.js'

const lima=0x9ddc37,rojo=0xe52e4b,azul=0x1968ae,mar=0x214387,mango=0xffbc28
const cal=0xfffbdf,uva=0x763589,fucsia=0xf45088,menta=0x4fe8dc,negro=0x232738,gris=0xa7b8c2
const rotulos=['CASTILLO HINCHABLE','CAMAS ELÁSTICAS','MINI COCHES']

function cabecera(m,i,x,y,z,w,c){
  m.box(x,y,z,w,1.173,.242,c,M.metal)
  letters(m,rotulos[i],[x,y,z+.158],[1,0],w-.437,.893,cal,null,M.backlit)
  for(const s of [-1,1])bulbs(m,x,y+s*.514,z+.157,w-.073,.121,i===1?menta:mango,.097)
}

// La atracción queda tras un zócalo de chapa y una barandilla baja.
// La casilla de venta es parte de la misma tarima.
function base(m,i,c){
  m.box(0,-.377,0,14.611,1.393,10.664,c,M.metal)
  m.box(0,.348,0,14.674,.09,10.677,gris,M.metal)
  m.box(0,.406,0,14.546,.067,10.539,i===0?azul:negro,M.rubber)
  for(let j=0;j<13;j++){
    const x=(j-6)*1.114
    bulbs(m,x,.187,5.344,1.053,.191,j%2?cal:i===0?mango:menta,.109)
    m.box(x,.948,5.238,.057,1.14,.064,gris,M.metal)
    for(const y of [.812,1.159])m.box(x,y,5.226,.962,.088,.071,gris,M.metal)
  }
  m.box(0,1.504,5.241,14.585,.082,.093,mango,M.metal)
  m.box(-5.962,1.816,4.264,1.993,2.788,1.812,c,M.metal)
  m.box(-5.962,1.883,5.186,1.664,1.395,.064,cal,M.metal)
  m.box(-5.962,1.883,5.228,1.531,1.28,.043,0x457a88,M.glass)
  m.box(-5.962,1.379,5.293,1.12,.36,.069,negro,M.metal)
  m.box(-5.962,1.206,5.362,1.761,.072,.326,cal,M.metal)
  m.box(-5.962,3.151,4.311,2.168,.168,1.927,cal,M.metal)
  letters(m,'TAQUILLA',[-5.962,2.829,5.189],[1,0],1.853,.375,cal,null,M.backlit)
  for(const s of [-1,1])for(let j=0;j<7;j++){
    const u=j*1.488-4.477
    m.box(7.193*s,.986,u,.068,1.143,.053,gris,M.metal)
    m.box(7.193*s,1.518,u,.063,.071,1.493,mango,M.metal)
    m.box(7.193*s,.824,u,.061,.041,1.493,gris,M.metal)
  }
}

function torre(m,x,z,c,alto){
  m.post(x,.625,z,alto,.82,c,M.porcelain,10,.713)
  for(let k=0;k<4;k++)m.post(x,1.201+k*1.169,z,.253,.856,k%2?mango:cal,M.porcelain,10)
  m.post(x,alto+.389,z,.691,.789,mango,M.porcelain,10,1.081)
  m.post(x,alto+1.073,z,1.833,1.139,rojo,M.porcelain,10,.089)
  m.ellipsoid(x,alto+2.874,z,.19,.211,.19,mango,M.lamp,7,4)
}

function hinchable(m){
  base(m,0,mar)
  // Tubos de aire de la pista, escalera y tobogán a dos alturas.
  for(let j=-7;j<=7;j++){
    const x=j*.734
    m.tube([x,.787,-3.803],[x,.787,3.771],.413,.414,j%2?mango:lima,M.porcelain,8)
  }
  m.box(0,2.353,-3.678,9.688,3.083,1.035,azul,M.porcelain)
  for(let j=-6;j<=6;j++){
    const x=.707*j
    m.post(x,1.126,-3.169,3.211,.419,j%2?mango:rojo,M.porcelain,8)
    m.ellipsoid(x,4.291,-3.169,.419,.371,.416,j%2?mango:rojo,M.porcelain,6,3)
  }
  for(const s of [-1,1]){
    torre(m,5.166*s,-3.533,azul,5.916)
    torre(m,4.598*s,2.656,uva,4.509)
    for(let i=0;i<4;i++)m.tube([4.743*s,1.362+i*.644,2.765],[5.074*s,1.362+i*.644,-3.301],
      .38,.372,i%2?lima:fucsia,M.porcelain,8)
  }
  for(let j=0;j<6;j++){
    m.tube([.339+j*.627,3.712,-2.588],[.339+j*.627,1.139,3.247],.391,.387,
      j===0 || j===5?rojo:azul,M.porcelain,8)
    m.tube([-3.466,1.305+j*.438,2.886-j*.922],[-.412,1.305+j*.438,2.886-j*.922],.344,.34,
      j%2?rojo:mango,M.porcelain,8)
  }
  for(const x of [.239,3.609])m.tube([x,4.164,-2.569],[x,1.573,3.217],.279,.28,mango,M.porcelain,8)
  cabecera(m,0,0,5.061,2.914,8.468,mar)
}

function camas(m){
  base(m,1,uva)
  // Dos camas y sus gomas en reposo. El arco superior cuelga de
  // los mismos cuatro puntales que sujetan las correas al arnés.
  for(const s of [-1,1]){
    const x=s*3.216
    m.post(x,.467,0,.473,2.768,azul,M.rubber,16)
    m.post(x,.944,0,.16,2.736,lima,M.porcelain,16)
    m.post(x,1.091,0,.021,2.287,negro,M.rubber,18)
    for(let j=0;j<10;j++){
      const a=j*TAU/10
      m.post(x+2.596*Math.cos(a),1.109,2.596*Math.sin(a),.038,.106,mango,M.lamp,6)
    }
    for(const t of [-1,1]){
      const alto=[x+2.872*t,8.249,-.299]
      m.tube([x+2.42*t,.191,2.218],alto,.098,.077,gris,M.metal,6)
      m.tube([x+2.42*t,.191,-2.218],alto,.098,.077,gris,M.metal,6)
      m.ellipsoid(...alto,.224,.247,.233,menta,M.lamp,7,4)
      for(const k of [-1,1])m.tube(alto,[x+.242*t,1.913,.12*k],.036,.022,k===1?mango:cal,M.cloth,5,false)
      m.tube([x+2.531*t,2.574,1.466],[x+2.412*t,.418,2.173],.244,.236,fucsia,M.porcelain,7)
      m.tube([x+.243*t,1.933,0],[x,1.621,0],.089,.079,negro,M.cloth,5,false)
    }
    m.box(x,1.842,0,.615,.141,.174,rojo,M.cloth)
    m.post(6.91*s,.418,-3.431,5.847,.129,gris,M.metal,6)
    m.post(6.91*s,.418,3.483,5.847,.127,gris,M.metal,6)
    m.box(6.91*s,6.195,0,.267,.391,7.223,uva,M.metal)
    for(let j=0;j<6;j++)m.box(s*6.912,5.883,-3+j*1.13,.185,.237,.883,j%2?cal:menta,M.lamp)
  }
  m.box(0,6.121,-3.421,14.049,.293,.48,uva,M.metal)
  cabecera(m,1,0,6.171,3.509,14.113,uva)
  for(let j=-6;j<=6;j++){
    const x=j*1.023
    m.tri([x-.496,5.57,3.552],[x+.496,5.57,3.552],[x,4.989,3.556],j%2?lima:rojo,M.cloth)
  }
}

// Aro de goma contra la plancha, casco bicolor y toma de corriente
// deslizante. La pala trasera y el capó dejan el asiento a la vista.
function coche(m,x,z,a,c){
  m.at(pose(x,.448,z,a),()=>{
    m.loft([[0,.693,1.091],[.089,.797,1.207],[.181,.751,1.181]],negro,M.rubber,12)
    m.loft([[.083,.798,1.207],[.171,.797,1.207],[.218,.71,1.077]],gris,M.chrome,12)
    m.loft([[.186,.694,1.084],[.344,.694,1.067],[.417,.668,1.057],[.418,.01,.01]],c,M.metal,12)
    m.loft([[.371,.583,.885],[.425,.555,.823],[.427,.02,.02]],negro,M.rubber,10)
    m.loft([[.386,.554,.302,0,-.743],[.594,.519,.296,0,-.737],
      [.926,.336,.195,0,-.571],[.937,.01,.01,0,-.562]],cal,M.metal,10)
    m.loft([[.753,.315,.243,0,-.702],[.998,.279,.184,0,-.542],
      [1.052,.009,.009,0,-.531]],c,M.metal,8)
    m.loft([[.386,.541,.338,0,.672],[.792,.52,.321,0,.662],
      [.937,.395,.273,0,.651],[.938,.01,.01,0,.652]],cal,M.metal,10)
    m.box(0,.521,.26,.831,.205,.474,negro,M.rubber)
    m.box(0,.941,.432,.847,.782,.251,negro,M.rubber)
    m.tube([-.445,1.178,.596],[.445,1.178,.596],.151,.151,c,M.metal,8)
    m.tube([0,.777,-.537],[0,.993,-.335],.046,.043,gris,M.chrome,5)
    m.tube([0,.989,-.353],[0,1.024,-.323],.166,.164,negro,M.rubber,9)
    for(const s of [-1,1]){
      m.tri([s*.457,.916,.712],[s*.541,.438,.694],[s*.589,.422,-.103],cal,M.metal)
      m.tri([s*.501,.823,.714],[s*.558,.677,.68],[s*.593,.573,.153],rojo,M.lamp)
      m.ellipsoid(.316*s,.542,-.963,.128,.071,.089,cal,M.lamp,6,3)
      m.box(s*.292,.583,.934,.216,.086,.091,rojo,M.lamp)
    }
    m.post(0,.597,.794,2.553,.021,gris,M.metal,4)
  })
}

function coches(m){
  base(m,2,mar)
  m.box(0,.411,0,13.964,.074,9.454,0x677a89,M.metal)
  m.box(0,3.623,0,14.454,.087,9.792,gris,M.metal)
  for(let j=-2;j<=2;j++){
    m.box(j*2.813,3.535,0,.133,.085,9.573,mar,M.metal)
    for(const s of [-1,1])m.box(j*2.813,3.484,s*2.301,.11,.041,2.811,j%2?cal:menta,M.lamp)
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const z=j*3.133-4.711
      m.post(s*6.953,.263,z,3.797,.092,cal,M.metal,7)
      m.post(s*6.953,.914,z,2.316,.11,menta,M.lamp,7)
    }
    m.box(s*7.127,3.906,0,.319,.856,9.915,mar,M.metal)
    letters(m,'MINI COCHES',[s*7.299,3.93,0],[0,-s],7.336,.791,cal,null,M.backlit)
    for(let j=-7;j<7;j++){
      const x=j*1.042,u=x+1.042
      m.quad([x,4.051,s*4.972],[u,4.051,s*4.972],[u,5.489,0],[x,5.489,0],
        j%2?fucsia:cal,M.cloth)
    }
    m.tri([7.295*s,4.064,-4.971],[7.295*s,4.064,4.971],[7.295*s,5.489,0],mar,M.cloth)
    m.at(pose(0,0,s*4.981,s===1?0:Math.PI),()=>{
      cabecera(m,2,0,3.959,0,14.581,mar)
      for(let j=0;j<6;j++){
        const x=(j-2.5)*2.381
        cinta(m,x-1.071,4.548,.177,x,5.162,.094,menta,M.bulbs)
        cinta(m,x,5.162,.177,x+1.071,4.548,.094,menta,M.bulbs)
      }
    })
  }
  for(const [x,z,a,c] of [[-4.06,-2.136,1.16,lima],[.403,-2.266,.21,rojo],[3.731,-2.241,4.494,mango],
    [-2.477,1.878,-2.759,fucsia],[.911,1.606,2.67,azul],[4.353,1.783,2.174,lima]])coche(m,x,z,a,c)
}

const montaje=[hinchable,camas,coches]
export function infantil(m,i){
  montaje[i](m)
}
