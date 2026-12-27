import { M } from './mesh.js'
import { TAU, pose } from './math.js'
import { bulbs } from './portada-luces.js'
import { azul, blanco, cartel, cielo, noche, oro, plata, rojo, rosa, taquilla, tarima, verde } from './pista-feria.js'

const granate=0xa82662,violeta=0x613394
const techo=4.291,piso=.778

function estructura(m,w,d){
  tarima(m,w,d,granate,rosa)
  m.box(0,.676,0,w-.828,.191,d-.811,noche,M.rubber)
  m.floor(0,piso,0,w-1.09,d-1.084,0x927c97,M.metal,[0,0,w*.486,d*.478])
  m.floor(0,techo,0,w-.477,d-.489,0xa39cae,M.rejilla,[0,0,414,169])
  for(const s of [-1,1]){
    const v=s*(d-.48)*.5
    for(let i=0;i<7;i++){
      const u=(i-3)*(w-.616)/6
      m.post(u,.513,v,4.032,.129,violeta,M.metal,6)
      m.box(u,2.411,v,.324,3.713,.359,azul,M.metal)
      bulbs(m,u,2.384,v+.188*s,.28,3.54,rosa,.131)
      if(!i)continue
      const l=u-(w-.616)/6
      m.quad([l,4.841,v],[u,4.841,v],[u,6.186,0],[l,6.186,0],i%2?granate:violeta,M.cloth)
      m.box((l+u)*.5,4.466,v,u-l,1.072,.314,violeta,M.metal)
      bulbs(m,(l+u)*.5,4.356,v+.173*s,u-l,.377,i%2?cielo:rosa,.169)
    }
    m.box(0,4.925,v,w-.381,.108,.41,oro,M.lamp)
    m.box(0,3.958,v,w-.391,.107,.391,rosa,M.lamp)
    m.box(0,.89,v,w-.435,.238,.579,noche,M.rubber)
    const b=s*(w/2-.304)
    m.box(b,.89,0,.597,.239,d-.412,noche,M.rubber)
    m.box(b,4.421,0,.311,.916,d-.461,violeta,M.metal)
    m.tri([b,4.826,-v],[b,4.826,v],[b,6.182,0],granate,M.cloth)
    m.at(pose(b,0,0,-s*Math.PI/2),()=>cartel(m,'AUTOS',0,4.927,.198,6.557,1.134,granate))
    cartel(m,'COCHES DE CHOQUE',0,4.943,s*(d/2-.02),15.34,1.667,granate)
  }
}

function detalle(m,w,d){
  taquilla(m,16.399,6.427,-.03,granate,cielo)
  for(const s of [-1,1]){
    m.box(0,.793,s*6.704,33.987,.024,.083,plata,M.metal)
    for(let i=0;i<12;i++){
      const u=(i-5.5)*2.814,v=s*7.674
      m.box(u,1.014,v,2.763,.209,.099,plata,M.chrome)
      m.box(u,1.132,v,2.763,.04,.113,blanco,M.lamp)
      for(let j=0;j<3;j++){
        m.box(u,4.233,s*(1.272+2.42*j),2.186,.099,.441,(j+i)%2?cielo:rosa,M.lamp)
      }
    }
  }
  for(let i=-6;i<=6;i++){
    const u=i*2.311
    m.box(u,piso+.006,0,.036,.009,14.465,0x534659,M.metal)
    m.box(u,4.232,0,.118,.074,d-.773,plata,M.metal)
  }
}

// La pértiga sale por detrás del respaldo. Su contacto desliza por la
// malla bajo la lona, a la misma altura en toda la pista.
function coche(m,c){
  m.loft([[.037,.914,.719],[.083,1.173,.804],[.294,1.163,.805],[.354,.966,.697]],0x26202e,M.rubber,14)
  m.loft([[.321,1.038,.713],[.524,1.114,.694],[.648,.974,.58],[.651,0,0]],c,M.body,14)
  m.box(-.313,.718,0,.822,.27,1.048,noche,M.cloth)
  m.box(-.748,.89,0,.143,.728,1.086,noche,M.cloth)
  m.box(-.832,.944,0,.064,.628,1.072,c,M.metal)
  m.box(.511,.718,0,.491,.222,1.022,c,M.metal)
  for(const s of [-1,1]){
    m.box(-.129,.698,s*.573,1.102,.242,.128,c,M.metal)
    m.box(-.128,.766,s*.646,1.042,.059,.044,cielo,M.lamp)
    m.box(.793,.602,s*.363,.152,.117,.211,blanco,M.lamp)
    m.box(-.869,.847,s*.354,.036,.148,.175,rosa,M.lamp)
  }
  m.tube([.407,.731,.231],[.188,.97,.231],.06,.091,plata,M.metal,5)
  m.tube([.24,.919,.231],[.198,.96,.231],.156,.156,noche,M.rubber,9)
  m.tube([-.89,.473,0],[-1.031,techo-piso,0],.025,.021,noche,M.metal,4,false)
  m.box(-1.023,techo-piso-.033,0,.16,.052,.109,oro,M.lamp)
  m.tri([-1.01,2.679,0],[-1.013,3.041,0],[-1.499,2.885,0],c,M.cloth)
}

function* moviles(matriz,parte){
  const sobre=(i,exterior)=>t=>{
    const a=exterior?12.916:9.236,b=exterior?5.125:2.484
    const fase=TAU*(i/6+(exterior?t/14.13:-t/12.913))
    const u=Math.cos(fase),v=Math.sin(fase)
    const yaw=Math.atan2(b*u,-a*v)+(exterior?0:Math.PI)
    return matriz(a*u,piso,b*v,yaw)
  }
  for(const [i,c] of [oro,rojo,cielo,verde,azul,rosa].entries()){
    parte(m=>coche(m,c),128,sobre(i,true),sobre((i+3)%6,false))
    yield
  }
}

export const autos={ancho:36,fondo:16,alto:6.19,alcance:375,estructura,detalle,moviles}
