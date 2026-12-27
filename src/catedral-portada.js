import { masonry } from './architecture.js'
import { paño } from './levante-arquitectura.js'
import { TAU } from './math.js'
import { M } from './mesh.js'
import { arena, bronce, caliza, clara } from './catedral-piedra.js'

const sillar=0xfff7eb,pardo=0x9b7758,roble=0x44291d

function jambas(m,x,y,z,w,h,b,c=caliza){
  for(const s of [-1,1])m.box(x+s*(w+b)/2,y+h/2,z,b,h,.157,c,M.marble)
  m.box(x,y+h+b/2,z,w+2*b,b,.162,c,M.marble)
}

// La puerta mayor es adintelada. Los clavos forman hileras en las
// dos hojas y continúan alrededor de los dos postigos inferiores.
function porton(m){
  for(const s of [-1,1]){
    const x=s*.743
    paño(m,x,2.38,.134,1.482,5.096,roble,M.iroko,[0,0,.72,1.94])
    for(let i=0;i<6;i++)paño(m,x+(i-2.5)*.243,2.39,.141,.209,4.994,i%2?0x4e2f20:0x502f1e,M.iroko)
    jambas(m,x,.014,.19,.975,2.173,.063,bronce)
    for(let j=0;j<12;j++){
      const y=.229+j*.411
      paño(m,x,y,.177,1.481,.091,0x563825,M.iroko)
      for(let i=0;i<7;i++){
        const u=x+(i-3)*.204
        // Frente facetado, con menos triángulos que una esfera de
        // latón por clavo. El remache echa sombra rasante en la hoja.
        const p=t=>[u+.052*Math.cos(t*TAU/5),y+.052*Math.sin(t*TAU/5),.193]
        for(let t=0;t<5;t++)m.tri(p(t),p(t+1),[u,y,.222],t<2?0xe0b676:0xad8041,M.metal)
      }
    }
    const u=s*.354
    m.tube([u,1.377,.188],[u,1.377,.271],.131,.106,0xc79955,M.metal,10)
    const p=k=>[u+.12*Math.cos(k*TAU/12),1.282+.119*Math.sin(k*TAU/12),.307]
    for(let k=0;k<12;k++)m.tube(p(k),p(k+1),.019,.02,0xc3924b,M.metal,5,false)
  }
  jambas(m,0,-.153,.266,2.984,5.106,.189,arena)
  jambas(m,0,-.179,.197,3.376,5.304,.141,clara)
  jambas(m,0,-.183,.296,3.672,5.513,.121)
  m.box(0,.044,.482,3.114,.112,1.031,arena,M.marble)
  m.box(0,5.521,.358,4.517,.161,.543,clara,M.marble)
}

// Además de las estrías, el perfil del fuste recoge el estrechamiento
// bajo el capitel. El resalto del par se aprecia al acercarse de lado.
function columna(m,x){
  const p=(j,y,r)=>{
    const a=TAU*j/28,d=r*(j%2?.907:1)
    return [x+d*Math.cos(a),y,1.121+d*Math.sin(a)]
  }
  for(let i=0;i<28;i++)m.quad(p(i+1,2.16,.362),p(i,2.16,.362),
    p(i,8.059,.305),p(i+1,8.059,.305),caliza,M.marble)
  for(const [y,h,r,t] of [[1.836,.131,.472,.472],[1.966,.085,.413,.382],
    [2.043,.121,.411,.365],[8.014,.133,.336,.336],[8.142,.311,.329,.472],[8.449,.102,.473,.469]])
    m.post(x,y,1.121,h,r,clara,M.marble,12,t)
  m.box(x,8.583,1.121,.953,.111,.962,arena,M.marble)
  for(const s of [-1,1])m.tube([x+s*.284,8.383,1.408],[x+s*.33,8.437,1.592],.118,.132,clara,M.marble,8)
}

function floron(m,x,y,z){
  m.post(x,y,z,.117,.591,arena,M.marble,8,.515)
  m.post(x,y+.113,z,.573,.44,caliza,M.marble,8,.284)
  m.post(x,y+.68,z,.093,.317,clara,M.marble,8)
  m.post(x,y+.764,z,.481,.278,caliza,M.marble,8,.049)
  m.ellipsoid(x,y+1.215,z,.122,.152,.122,clara,M.marble,7,4)
}

function medallon(m,x,y,z,r,s){
  // Recortar en círculo las efigies de los dos tondos del atlas.
  const u=s<0?.207:.793,v=.302
  for(let i=0;i<24;i++){
    const vertice=(j,k)=>{
      const a=TAU*j/24,t=k*Math.cos(a),q=k*Math.sin(a)
      return m.vertex([x+r*t,y+r*q,z+.026*(1-k)],[.174*t,.174*q,1],0xfff9ea,M.portada,u+t*.074,v-q*.049)
    }
    m.index(vertice(0,0),vertice(i,1),vertice(i+1,1))
  }
}

function hornacina(m){
  const piso=10.247
  paño(m,0,12.063,.128,1.627,3.597,pardo,M.marble)
  jambas(m,0,piso,.243,1.672,3.632,.14,clara)
  m.box(0,piso,.295,2.007,.205,.737,caliza,M.marble)
  // Figura pétrea de la Encarnación bajo el escudo imperial.
  m.post(0,piso+.092,.486,.302,.328,arena,M.marble,8)
  m.loft([[.375,.466,.281,0,.492],[.61,.388,.251,.021,.5],[1.51,.192,.191,-.062,.53],
    [1.71,.292,.204,-.061,.541],[1.959,.156,.135,-.073,.55]].map(([y,...t])=>[y+piso,...t]),clara,M.marble,9)
  m.ellipsoid(-.075,piso+2.033,.558,.181,.235,.166,clara,M.marble,8,5)
  m.tube([-.264,piso+1.695,.53],[.148,piso+1.493,.789],.109,.102,clara,M.marble,7)
  m.ellipsoid(.226,piso+1.646,.702,.183,.348,.144,clara,M.marble,7,4)
  m.ellipsoid(.231,piso+1.916,.691,.117,.122,.121,clara,M.marble,7,4)
  for(const s of [-1,1]){
    for(const a of [1.421,2.343]){
      const x=a*s
      m.post(x,9.742,.339,4.418,.099,caliza,M.marble,8)
      m.box(x,14.072,.365,.317,.342,.364,clara,M.marble)
    }
    m.box(s*1.873,11.917,.177,.661,4.321,.231,caliza,M.ashlar)
    m.box(s*1.873,12.086,.321,.417,3.713,.094,arena,M.marble)
  }
}

// Los fragmentos de talla reutilizan la textura propia. El zócalo,
// los tres cuerpos y las dos pilastras extremas tienen fondo distinto.
export function portadaMayor(m){
  masonry(m,0,-1,-.114,13.153,20.968,.378,sillar,M.ashlar,4.44)
  porton(m)
  hornacina(m)
  const relieve=(x,y,z,w,h,uv)=>paño(m,x,y,z,w,h,0xfffcf6,M.portada,uv)
  for(const s of [-1,1]){
    const p=5.59*s,b=3.393*s
    masonry(m,p,-.631,.925,2.046,20.404,2.337,sillar,M.ashlar,4.426)
    for(const [y,h,d] of [[1.87,.21,.122],[2.758,.132,.209],[10.113,.242,.187],
      [10.426,.136,.284],[14.311,.331,.222],[14.692,.137,.283],[17.736,.214,.123],[18.113,.298,.181],[19.779,.262,.275]])
      m.box(p,y,2.093,2.112+d,h,d*2,clara,M.marble)
    for(const [y,h] of [[5.189,4.411],[8.701,2.238],[12.345,3.347],[16.112,2.383]]){
      jambas(m,p,y-h/2,2.136,1.368,h,.087,caliza)
      paño(m,p,y-h/2,2.21,1.552,.084,caliza,M.marble)
    }
    m.tube([p,7.517,2.106],[p,7.517,2.254],.608,.654,arena,M.marble,20)
    m.tube([p,7.517,2.237],[p,7.517,2.271],.572,.567,clara,M.marble,20)
    medallon(m,p,7.517,2.278,.548,s)
    relieve(p,16.169,2.182,1.133,1.68,[.062,.232,.134,.391])
    m.box(p,19.936,1.153,1.528,.407,1.574,clara,M.marble)
    floron(m,p,20.123,1.152)
    m.box(b,.843,.819,2.137,1.948,1.61,caliza,M.ashlar)
    m.box(b,.264,.931,2.235,.369,1.6,arena,M.marble)
    m.box(b,1.764,.869,2.332,.218,1.747,clara,M.marble)
    relieve(b,1.033,1.638,1.871,1.041,s<0?[.068,.854,.242,.956]:[.753,.854,.937,.956])
    for(const a of [-.526,.526])columna(m,b+a)
    for(const [y,w,h,d] of [[8.718,2.183,.244,1.634],[9.059,2.126,.473,1.426],[9.416,2.321,.224,1.734]])
      m.box(b,y,.813,w,h,d,caliza,M.marble)
    for(const k of [-.371,.371])m.post(b+k,9.582,1.173,.836,.112,clara,M.marble,8,.167)
    m.post(b,9.461,1.136,.343,.285,arena,M.marble,8,.378)
    m.ellipsoid(b,9.967,1.135,.338,.324,.344,clara,M.marble,9,5)
    m.box(b,10.521,1.014,1.811,.214,1.372,caliza,M.marble)
    floron(m,b,10.643,1.021)
    m.tube([b,12.748,.11],[b,12.748,.302],.713,.731,arena,M.marble,18)
    m.tube([b,12.748,.29],[b,12.748,.356],.617,.617,0xf5ebd9,M.marble,20)
    medallon(m,b,12.748,.367,.592,-s)
    m.tube([s*2.35,6.412,.435],[0,7.485,.435],.124,.13,clara,M.marble,6)
    m.tube([s*2.673,14.73,.406],[0,15.836,.406],.115,.11,caliza,M.marble,6)
  }
  for(const [y,w,h,d] of [[5.982,4.412,.883,.317],[6.425,4.781,.116,.681],[8.604,5.432,.263,.45],
    [9.123,5.428,.842,.492],[9.562,5.449,.169,.651],[14.396,8.957,.362,.423],
    [17.962,11.35,.351,.59],[18.25,11.317,.188,.729],[19.681,12.346,.349,.517]])
    m.box(0,y,d/2,w,h,d,clara,M.marble)
  m.box(0,7.413,.311,2.925,1.832,.594,caliza,M.marble)
  m.box(0,16.171,.353,5.495,3.054,.579,caliza,M.marble)
  relieve(0,7.413,.615,2.926,1.828,[.334,.041,.681,.133])
  relieve(0,16.171,.652,5.489,3.053,[.283,.123,.726,.39])
  for(let k=-13;k<=13;k++)m.box(k*.326,17.716,.433,.159,.18,.323,clara,M.marble)
}
