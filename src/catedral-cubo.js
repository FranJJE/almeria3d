import { masonry } from './architecture.js'
import { paño } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'
import { arcoPiedra, arena, bronce, caliza, farolPared, medioPunto } from './catedral-piedra.js'

const sillar=0xfff6e5,ocaso=0x9b6946

function cinta(m,s,puntos){
  const p=(j,d)=>{
    const [x,y,z,r]=puntos[j],[u,v]=puntos[Math.max(0,j-1)],[a,b]=puntos[Math.min(j+1,puntos.length-1)]
    const t=d*r/Math.hypot(a-u,b-v)
    return [s*(x+(b-v)*t),y+(u-a)*t,z]
  }
  for(let i=1;i<puntos.length;i++)m.quad(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1),
    i%2?0xa47656:0xb48461,M.marble,undefined,[0,0,1])
}

// El disco se recorta sobre la piedra del muro. La cara y la aureola
// sobresalen de la corona de rayos, enmarcada por hojas y cintas.
function sol(m){
  const n=48,anillos=[[0,.187],[.122,.166],[.231,.107],[.504,.084],[.953,.038],[1.003,.014]]
  let primero
  for(const [radio,relieve] of anillos){
    let previo
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,x=Math.sin(a),y=Math.cos(a),r=radio+(radio===.504 && i%2?.067:0)
      const k=m.vertex([x*r,y*r,relieve],[x*r*.162,y*r*.162,1],0xffe2c9,M.sol,.5+x*r*.48,.496-y*r*.48)
      if(i && radio){
        m.index(primero+i-1,k,previo)
        if(radio>.122)m.index(primero+i-1,primero+i,k)
      }
      previo=k
    }
    primero=previo-n
  }
  for(let i=0;i<n;i++){
    const p=(j,r,z)=>[Math.sin(j*TAU/n)*r,Math.cos(j*TAU/n)*r,z]
    m.quad(p(i,.948,.097),p(i+1,.948,.097),p(i+1,1.129,.088),p(i,1.129,.088),ocaso,M.marble)
    const a=p(i-.52,1.032,.181)
    for(const s of [-1,1]){
      const l=p(i,.983+s*.081,.092),r=p(i+1,1.036+s*.085,.084)
      const b=p(i+.29,1.018+s*.048,.166)
      const medio=s>0?0xa17050:0x986346
      m.tri(l,r,b,medio,M.marble)
      m.tri(b,r,a,0xae845b,M.marble)
      m.tri(l,b,a,0x7d5535,M.marble)
      m.tri(r,p(i+1,1.028,.116),a,medio,M.marble)
    }
  }
  for(let j=0;j<4;j++)m.at(pose(0,0,0,0,0,j*Math.PI/2),()=>{
    m.ellipsoid(0,1.051,.15,.087,.139,.065,0x97633e,M.marble,7,5)
    for(const s of [-1,1]){
      cinta(m,s,[[.019,1.113,.168,.044],[.139,1.254,.149,.061],[.25,1.299,.133,.052],
        [.328,1.279,.108,.038],[.365,1.198,.115,.033],[.316,1.157,.092,.032],[.218,1.163,.086,.029],[.067,1.104,.092,.018]])
      cinta(m,s,[[.067,1.068,.089,.03],[.249,1.091,.081,.037],[.452,1.141,.089,.053],
        [.594,1.127,.086,.042],[.697,1.031,.127,.039],[.721,.937,.123,.018]])
    }
  })
}

function ventanaAlta(m,y,ancho){
  medioPunto(m,0,y,.045,ancho,1.676,0x64564c,M.window)
  for(const [t,h] of [[.013,.122],[.123,.217],[.24,.264]]){
    arcoPiedra(m,0,y+1.676,.022,ancho+t,.116,h,caliza)
    for(const s of [-1,1])m.box(s*(ancho+t+.058),y+.839,h/2,.116,1.682,h+.038,caliza,M.marble)
  }
  m.box(0,y-.078,.146,ancho*2+.871,.134,.443,arena,M.marble)
}

function conTambor(m,u,v,r,h,n,giro){
  const p=(k,y,radio=r)=>{
    const a=TAU*k/n+giro
    return [u+radio*Math.cos(a),y,v+radio*Math.sin(a)]
  }
  for(let j=0;j<n;j++){
    const d=TAU*r/(4.55*n)
    m.quad(p(j+1,-3),p(j,-3),p(j,h),p(j+1,h),sillar,M.ashlar,[d*j,0,d*(j+1),(h+3)/4.55],null,[.626,.626,1,1])
    m.tri(p(j,h),p(j+1,h),[u,h,v],arena,M.plaster,[0,1,0])
  }
}

// Dos cabeceras semicirculares ataludadas y la capilla ochavada
// del Santo Cristo. El muro del Sol se adelanta respecto al testero.
function baluarte(m,u,v,r,h){
  conTambor(m,u,v,r,h,36,0)
  for(const [y,b,d,color] of [[h-1.727,.224,.182,arena],[h-1.509,.091,.132,caliza]])
    m.post(u,y,v,b,r+d,color,M.marble,36)
  const p=(j,y,d)=>[u+Math.cos(TAU*j/36)*(r+d),y,v+Math.sin(TAU*j/36)*(r+d)]
  for(let j=0;j<36;j++){
    const a=j*r*TAU/36/4.543,b=(j+1)*r*TAU/36/4.543
    m.quad(p(j+1,-2,.737),p(j,-2,.737),p(j,1.04,.737),p(j+1,1.04,.737),0xd6c6ab,M.ashlar,[a,0,b,.697])
    m.quad(p(j+1,1.04,.737),p(j,1.04,.737),p(j,3.719,.027),p(j+1,3.719,.027),0xdac6a0,M.ashlar,[a,0,b,.616])
    if(!(j%2))continue
    const a0=(j+.5)*TAU/36
    m.at(pose(u+r*Math.cos(a0),0,v+r*Math.sin(a0),a0-Math.PI/2),()=>{
      m.box(0,h-.232,.016,.088,.485,.053,bronce,M.marble)
      if(j%4===1)paño(m,0,4.637,.031,.424,.274,0x493729)
    })
  }
}

// En el plano aproximado el paso discurre más cerca de la capilla.
export function solLocal(m){
  m.at(pose(36.36,0,0,-Math.PI/2),()=>{
    masonry(m,0,-.8,0,6.18,17.85,1.41,sillar,M.ashlar,4.55)
    m.box(0,16.76,.73,6.45,.38,.77,caliza,M.marble)
    m.box(0,5.64,.747,6.263,.188,.384,caliza,M.marble)
    m.at(pose(0,4.013,.719),()=>sol(m))
    m.at(pose(0,0,.722),()=>ventanaAlta(m,9.443,.706))
  })
}

function vuelta(m){
  // Los pequeños vanos enrejados siguen la pendiente hacia Cultura.
  masonry(m,0,-3.39,-.783,10.965,9.11,1.568,0xe5c099,M.ashlar,5.22)
  paño(m,0,-.824,.016,10.961,3.938,0xb7afa4,M.ashlar,[0,0,4.783,1.722])
  for(const [i,x] of [-3.861,-.419,3.048].entries()){
    const y=.174+.243*i
    paño(m,x,y,.036,1.107,1.812,0xd6ac87,M.marble)
    paño(m,x,y,.048,.939,1.528,0x30271e,M.window)
    for(let j=-2;j<=2;j++)paño(m,x+.179*j,y,.081,.034,1.54,bronce,M.metal)
    for(const t of [-1,1])paño(m,x,y+t*.322,.087,.936,.048,bronce,M.metal)
    m.box(x,y-.819,.076,1.119,.094,.224,0xac8867,M.marble)
  }
  paño(m,2.253,3.467,.032,.981,.621,0x3c3028,M.window)
  paño(m,2.253,3.467,.051,.886,.568,bronce,M.rail)
  for(const a of [1.894,4.636])m.box(0,a,.037,10.974,.094,.195,0xd8b18f,M.marble)
  for(const x of [-3.636,3.874])farolPared(m,x,2.749,.038)
  m.box(0,5.705,.057,10.998,.176,.394,caliza,M.marble)
  for(let j=-2;j<=2;j++)m.box(2.368*j,5.382,.263,.203,.199,.647,arena,M.marble)
}

export function calleCubo(site){
  const {m,bloque,muro,ilumina}=site
  for(const [u,v,r,h] of [[33.33,-12.695,5.917,17.839],[32.017,15.051,5.719,17.137]]){
    baluarte(m,u,v,r,h)
    muro(u,v,r+.736,h)
  }
  masonry(m,29.24,-3,0,5.787,19.338,30.064,sillar,M.ashlar,4.573)
  bloque(29.24,0,5.787,30.064,16.34)
  const centro=35.132,v=.417,r=7.923
  conTambor(m,centro,v,r,18.078,8,Math.PI/8)
  const radio=r*Math.cos(Math.PI/8)
  for(const ang of [-Math.PI/4,0,Math.PI/4]){
    m.at(pose(centro+radio*Math.cos(ang),0,v+radio*Math.sin(ang),ang-Math.PI/2),()=>{
      ventanaAlta(m,ang?8.952:9.796,ang?.623:.766)
      for(let j=-2;j<=2;j++)paño(m,j*1.351,17.777,.023,.091,.619,0x5f4e3f)
    })
  }
  conTambor(m,37.145,9.041,2.032,18.631,16,0)
  muro(37.145,9.041,2.031,18.631)
  for(let j=0;j<3;j++)m.box(39.15,8.33+3.038*j,9.014,.042,.641,.241,0x574a37)
  bloque(35.188,0,8.252,13.711,18.078)
  const frente=44.492
  m.at(pose(frente,0,1.068,-Math.PI/2),()=>{
    masonry(m,0,-2.69,-3.829,12.493,8.098,7.66,0xe3c7ac,M.ashlar,4.528)
    m.box(0,5.427,.059,12.767,.129,.367,caliza,M.marble)
    paño(m,0,.329,.017,12.489,3.426,0xc5b6a3,M.ashlar,[0,0,2.77,.742])
    m.box(0,1.966,.044,12.506,.093,.167,arena,M.marble)
    m.at(pose(.651,3.729,.017),()=>sol(m))
    farolPared(m,4.376,2.231,.083)
  })
  bloque(frente-3.829,1.068,7.66,12.493,6.502)
  ilumina(frente+.767,-3.309,2.686,.381)
  m.at(pose(44.426,0,12.714,-Math.PI/2),()=>vuelta(m))
  ilumina(45.046,8.84,3.064,.282)
  ilumina(45.046,16.35,3.064,.298)
  masonry(m,39.173,-3.29,12.711,7.385,8.934,10.968,0xefbc95,M.ashlar,4.448)
  bloque(39.906,12.711,8.991,10.974,7.057)
  // El quiebro del testero sigue la parcela hasta la medianera de
  // la antigua casa de Diputación. A partir de aquí se ve Bendicho.
  const a=-.132,w=9.724
  m.at(pose(50.784,0,22.94,-Math.PI/2+a),()=>{
    masonry(m,0,-3.718,-2.117,w,12.209,4.239,0xedc4a4,M.ashlar,4.29)
    paño(m,0,-.541,.019,w,4.127,0xbaafa2,M.ashlar,[0,0,4.196,1.782])
    m.box(0,8.425,.039,w+.061,.199,.335,arena,M.marble)
    m.box(0,1.597,.025,w,.124,.159,caliza,M.marble)
    paño(m,2.088,4.822,.024,1.163,1.628,bronce,M.window)
    paño(m,2.088,4.822,.047,1.172,1.631,bronce,M.rail,[0,0,1.187,1])
    for(const x of [-3.036,.138,3.007]){
      paño(m,x,.085,.043,.909,1.612,0x392f2a,M.window)
      paño(m,x,.085,.114,.91,1.617,bronce,M.rail)
      m.box(x,-.775,.094,1.053,.124,.23,arena,M.marble)
    }
    farolPared(m,-3.142,1.834,.077)
  })
  bloque(48.661,23.235,4.239,w,11.331,a)
  masonry(m,35.63,-3.72,22.908,22.925,12.211,10.044,sillar,M.ashlar,4.488)
  bloque(35.63,22.908,22.925,10.044,11.391)
  masonry(m,25.25,-3.495,28.071,20.979,10.237,6.027,sillar,M.ashlar,4.45)
  bloque(25.25,28.071,20.979,6.027,10.032)
}
