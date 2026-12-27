import { arcadeTop, masonry } from './architecture.js'
import { banderaAlmeria, flag } from './brisa.js'
import { letters } from './lettering.js'
import { TAU } from './math.js'
import { M } from './mesh.js'
import { diamondRail, panel } from './viviendas.js'

// Alzado entre los ejes de dos quiebros. En el plano de OSM se aplica
// a la anchura el mismo factor que a los tendidos y a la boca del túnel.
const marfil=0xffecd4,canteria=0xf5dfbd,arena=0xdeb884,caliza=0xebd2a9
const rojo=0xa6362d,ocre=0xffc360,hierro=0x393e3d,forja=0x282926
const ancho=2*44.75*Math.tan(TAU/40)
const frente=[0,0,1]

function borde(m,centro,y,z,r,grosor,color,n=18,angulo=Math.PI){
  const pt=(i,d)=>[centro+Math.cos(i*angulo/n)*d,y+Math.sin(i*angulo/n)*d,z]
  for(let i=0;i<n;i++)m.quad(pt(i,r),pt(i,r+grosor),pt(i+1,r+grosor),pt(i+1,r),color,M.plaster,undefined,frente)
}

function redondo(m,x,y,z,r,c,n=12){
  const p=i=>[x+Math.cos(i*TAU/n)*r,y+Math.sin(i*TAU/n)*r,z]
  for(let i=0;i<n;i++)m.tri([x,y,z],p(i),p(i+1),c,M.plaster,frente)
}

function remate(m,x,y,z,s){
  m.post(x,y,z,.135*s,.19*s,hierro,M.metal,7,.116*s)
  m.post(x,y+.131*s,z,.243*s,.094*s,hierro,M.metal,7,.217*s)
  m.post(x,y+.374*s,z,.109*s,.207*s,hierro,M.metal,7,.068*s)
  m.post(x,y+.478*s,z,.262*s,.072*s,hierro,M.metal,7,.022*s)
}

// En el trasdós, el yeso amarillo sube por encima del tejadillo rojo de la galería.
function fronton(m,d,x,y,z,b,h,fondo,grande=false){
  const n=grande?22:14
  const p=(j,dy,v)=>{
    const a=1.054*(2*j/n-1)
    return [x+b*Math.sin(a)/.8694,y+h*(Math.cos(a)-.494)/.506+dy,z+v]
  }
  for(let i=0;i<n;i++){
    const pie=(j,v)=>[p(j,0,0)[0],y-.043,z+v]
    m.quad(pie(i,0),pie(i+1,0),p(i+1,.02,0),p(i,.02,0),canteria,M.plaster,undefined,frente)
    m.quad(p(i,.067,-fondo),p(i+1,.067,-fondo),pie(i+1,-fondo),pie(i,-fondo),caliza,M.plaster,undefined,[0,0,-1])
    m.quad(p(i,.074,0),p(i+1,.074,0),p(i+1,.074,-fondo),p(i,.074,-fondo),arena,M.plaster)
    m.quad(p(i,-.073,.063),p(i+1,-.073,.063),p(i+1,.074,.063),p(i,.074,.063),marfil,M.plaster,undefined,frente)
    d.quad(p(i,-.181,.037),p(i+1,-.181,.037),p(i+1,-.11,.037),p(i,-.11,.037),arena,M.plaster,undefined,frente)
  }
  remate(d,x,y+h+.064,z-.15,grande?1.18:.779)
}

function hueco(m,d,x,y,z,r,h,persiana=false){
  // La ventana de la planta baja tiene librillo de madera y la de
  // la galería una reja de hierro. Ambas quedan bajo el mismo arco.
  const c=persiana?0x67452e:0x433830
  const p=(j,v)=>[x+r*Math.cos(j*Math.PI/12),y+h+r*Math.sin(j*Math.PI/12),z+v]
  panel(m,x,y,z,2*r,h,c,M.plaster)
  for(let i=0;i<12;i++){
    m.tri([x,y+h,z],p(i,0),p(i+1,0),c,M.plaster)
    m.quad(p(i,0),p(i+1,0),p(i+1,.104),p(i,.104),0xb49778,M.plaster)
  }
  borde(m,x,y+h,z+.102,r,.117,marfil,12)
  for(const s of [-1,1]){
    m.box(x+s*(r+.062),y+h/2,z+.059,.123,h+.032,.125,canteria,M.plaster)
    d.box(x+s*(r+.06),y+h,z+.093,.206,.118,.181,marfil,M.plaster)
  }
  if(persiana){
    for(let i=0;i<(h+r-.111)/.165;i++){
      const v=.084+i*.165
      const w=Math.sqrt(Math.max(0,r*r-Math.max(0,v-h)**2))
      panel(d,x,y+v,z+.027,2*w,.075,0xb48253,M.iroko)
    }
  }
  const n=Math.max(2,Math.round(r/.19))
  for(let j=1-n;j<n;j++){
    const u=j*r/n
    panel(d,x+u,y,z+.077,j===0?.049:.031,h+Math.sqrt(r*r-u*u),forja,M.metal)
  }
  for(let j=.136;j<h+r-.112;j+=.382){
    const w=2*Math.sqrt(r*r-Math.max(0,j-h)**2)
    panel(d,x,y+j,z+.087,w,.036,hierro,M.metal)
  }
  m.box(x,y-.05,z+.042,2*r+.218,.106,.227,marfil,M.marble)
}

function farol(d,x,y,z){
  d.box(x,y-.182,z+.082,.146,.727,.099,hierro,M.metal)
  d.tube([x,y-.415,z+.124],[x,y,z+.588],.036,.041,forja,M.metal,5)
  d.box(x,y-.039,z+.396,.059,.067,.548,forja,M.metal)
  d.post(x,y,z+.594,.086,.096,hierro,M.metal,5,.164)
  d.post(x,y+.084,z+.594,.435,.169,0xffe6ba,M.lamp,5,.233)
  for(let i=0;i<5;i++){
    const a=i*TAU/5,p=(h,r)=>[x+r*Math.cos(a),y+h,z+.594+r*Math.sin(a)]
    d.tube(p(.064,.171),p(.529,.237),.021,.024,forja,M.metal,4,false)
  }
  d.post(x,y+.517,z+.594,.045,.276,hierro,M.metal,5)
  d.post(x,y+.559,z+.594,.156,.277,hierro,M.metal,5,.053)
  d.post(x,y+.713,z+.594,.111,.063,hierro,M.metal,6,.026)
}

function caseton(m,x,y,z,w,h,color){
  const k=.168,l=x-w*.5,r=x+w*.5
  panel(m,x,y+k,z,w,h-2*k,color,M.plaster)
  panel(m,x,y,z,w-2*k,k,color,M.plaster)
  panel(m,x,y+h-k,z,w-2*k,k,color,M.plaster)
  for(const [a,s] of [[l,1],[r,-1]]){
    m.tri([a,y+k,z],[a+s*k,y,z],[a+s*k,y+k,z],color,M.plaster,frente)
    m.tri([a,y+h-k,z],[a+s*k,y+h,z],[a+s*k,y+h-k,z],color,M.plaster,frente)
  }
}

// En las doce caras que dan a la calle queda el hueco cegado de las
// puertas auxiliares. Las cinco de los corrales sólo repiten el ático.
export function lienzo(m,d,i){
  const w=ancho+.233,patio=i>=8 && i<=12
  m.box(0,4.264,.046,w,12.489,1.215,patio?canteria:ocre,M.plaster)
  m.box(0,.117,.077,w+.081,2.067,1.257,canteria,M.plaster)
  for(let j=0;j<10;j++)panel(m,0,1.17+j*.579,.68,w,.081,patio?arena:rojo,M.plaster)
  if(patio)m.box(0,8.678,.584,3.994,3.6,.364,canteria,M.plaster)
  else m.box(0,4.976,.584,3.994,10.994,.364,canteria,M.plaster)
  m.box(0,7.004,.243,w+.117,.287,1.328,marfil,M.plaster)
  d.box(0,6.802,.294,w+.081,.121,1.075,caliza,M.plaster)
  d.box(0,7.187,.427,w+.158,.085,1.04,caliza,M.plaster)
  if(!patio){
    m.box(0,5.028,.77,4.205,.15,.182,marfil,M.plaster)
    hueco(m,d,0,3.012,.806,1.106,1.992,true)
    panel(m,0,1.594,.793,2.479,.874,arena,M.plaster)
    panel(m,0,1.677,.814,2.289,.718,0x443630,M.plaster)
    for(let j=-7;j<=7;j++)panel(d,j*.138,1.665,.877,.035,.747,0x241e1b,M.metal)
    d.box(0,2.418,.873,2.422,.089,.21,marfil,M.plaster)
    d.ellipsoid(0,2.724,.778,.384,.198,.095,caliza,M.marble,8,4)
  }
  for(const s of [-1,1]){
    hueco(m,d,s*.666,7.619,.798,.484,1.721)
    caseton(m,s*4.477,7.607,.715,4.134,2.413,rojo)
  }
  if(i===2 || i===4 || i===6 || i===14 || i===16 || i===18)farol(d,i<10?2.667:-2.667,3.881,.67)
  m.box(0,10.431,.079,w+.149,.268,1.62,marfil,M.plaster)
  d.box(0,10.612,.042,w+.151,.136,1.864,caliza,M.plaster)
  m.box(0,10.915,.433,3.741,.786,.712,canteria,M.plaster)
  fronton(m,d,0,11.233,.807,1.979,.994,.648)
  redondo(m,0,11.463,.826,.334,arena)
  redondo(d,0,11.463,.849,.285,marfil)
  redondo(d,0,11.463,.878,.212,0xc17b62)
  redondo(d,0,10.899,.832,.117,0xc17b62)
  for(const s of [-1,1]){
    diamondRail(d,s*4.449,10.673,.57,5.164,.618,hierro)
    if(s<0 && ![4,14,19].includes(i))continue
    m.box(s*(w/2-.138),11.013,.39,.306,.968,.654,rojo,M.plaster)
    for(let k=0;k<3;k++)d.box(s*(w/2-.138),11.532+.156*k,.394,.326-.058*k,.159,.721-k*.157,rojo,M.plaster)
  }
}

function oculo(m,d,x,z){
  redondo(m,x,10.06,z,.714,0x423930,20)
  borde(m,x,10.06,z+.058,.669,.179,marfil,22,TAU)
  borde(d,x,10.06,z+.07,.618,.068,arena,22,TAU)
  d.box(x,10.911,z+.073,.236,.419,.173,marfil,M.plaster)
  d.box(x,9.026,z+.058,1.836,.131,.224,marfil,M.plaster)
  for(const s of [-1,1])d.box(x+s*.676,8.85,z+.051,.157,.237,.179,canteria,M.plaster)
}

function flor(d,x,y,z,s){
  d.ellipsoid(x,y,z,.16*s,.163*s,.077*s,arena,M.marble,7,4)
  for(let i=0;i<6;i++)d.ellipsoid(x+.094*s*Math.cos(i*TAU/6),y+.094*s*Math.sin(i*TAU/6),z+.083*s,
    .058*s,.061*s,.022*s,marfil,M.plaster,6,3)
}

// Cabeza de toro, divisas y útiles cruzados tallados en la clave.
// El relieve está en la arquivolta, no en el letrero del frontón.
function escudo(m,d,z){
  const oro=0xd79c3c,carmesi=0xa22727,verde=0x346458
  for(const s of [-1,1]){
    m.tube([-.918*s,6.818,z],[1.103*s,7.618,z],.05,.037,hierro,M.metal,6)
    d.tube([-.873*s,6.828,z+.051],[.652*s,7.387,z+.051],.025,.027,oro,M.metal,5)
    m.quad([0,7.014,z+.073],[s*.661,7.756,z+.073],[s*.68,7.408,z+.077],[0,6.965,z+.079],carmesi,M.plaster,undefined,frente)
    m.ellipsoid(s*.669,6.944,z+.071,.371,.188,.144,oro,M.metal,8,4)
    d.ellipsoid(s*.571,6.991,z+.188,.17,.165,.074,verde,M.metal,6,4)
    d.tube([s*.31,6.857,z+.132],[s*.977,7.181,z+.155],.065,.024,oro,M.metal,6)
    d.tube([s*.156,7.29,z+.212],[s*.411,7.401,z+.235],.071,.049,marfil,M.marble,5)
    d.tube([s*.411,7.401,z+.235],[s*.485,7.567,z+.222],.05,.007,marfil,M.marble,5)
  }
  m.ellipsoid(0,7.197,z+.177,.261,.294,.206,0x805026,M.metal,8,6)
  d.ellipsoid(0,7.027,z+.311,.156,.134,.139,oro,M.metal,7,4)
  for(const s of [-1,1])d.ellipsoid(.129*s,7.213,z+.334,.043,.039,.043,hierro,M.metal,6,4)
}

// La cancela se pliega sobre las dos jambas. El abanico permanece
// sobre el paso a la cota del arranque del medio punto.
function cancela(m,d,z){
  const y=5.183,r=2.112
  d.box(0,y,z,4.291,.098,.134,hierro,M.metal)
  for(let i=0;i<=28;i++){
    const a=i*Math.PI/28,p=t=>[t*Math.cos(a),y+t*Math.sin(a),z]
    d.tube(p(.282),p(r),.014,.018,forja,M.metal,4,false)
  }
  for(const t of [.281,.362,2.046])borde(d,0,y,z+.035,t,.029,hierro)
  for(let j=-13;j<=13;j++){
    const u=j*.152
    const h=.483+.758*(1-(j/13)**2)
    d.box(u,y-.5*h,z,.024,h,.038,forja,M.metal)
    if(j%2)d.post(u,y-h-.087,z,.146,.008,hierro,M.metal,5,.052)
  }
  for(let j=-12;j<=12;j++){
    const u=j*.161,v=y-.421-.755*(1-(j/12)**2)
    if(j<12)d.tube([u,v,z],[u+.161,y-.421-.755*(1-((j+1)/12)**2),z],.024,.024,hierro,M.metal,4,false)
    if(j%2===0)borde(d,u,v+.193,z+.026,.108,.023,hierro,9,TAU)
  }
  for(const s of [-1,1]){
    m.box(s*2.091,.543,z-1.178,.075,1.247,2.296,0x504b45,M.metal)
    for(const k of [.188,1.178,3.575])m.box(s*2.093,k,z-1.178,.144,.069,2.327,hierro,M.metal)
    for(let i=0;i<11;i++)d.box(s*2.094,2.414,z-.074-i*.22,.043,2.572,.043,forja,M.metal)
    for(const i of [0,1]){
      const v=z-.058-i*2.228
      d.box(s*2.092,1.839,v,.112,3.612,.116,forja,M.metal)
      d.post(s*2.092,3.632,v,.171,.101,hierro,M.metal,6,.026)
    }
  }
}

function rotulo(m,z){
  for(let i=-2;i<=2;i++){
    const a=-i*.329
    const [x,y]=[-1.366*Math.sin(a),12.617+1.366*Math.cos(a)]
    letters(m,'PLAZA'[i+2],[x,y,z],[1,0],.375,.558,0x352a25,
      (u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y+Math.sin(a)*u+Math.cos(a)*v,z])
  }
  letters(m,'DE',[0,13.453,z],[1,0],.642,.436,0x352a25)
  letters(m,'TOROS',[0,13.079,z],[1,0],1.873,.668,0x352a25)
}

function coronacion(m,d,principal,z){
  m.box(0,10.278,1.071,13.79,4.233,4.102,ocre,M.plaster)
  m.box(0,10.209,z-.076,6.321,4.206,.381,canteria,M.plaster)
  for(const s of [-1,1]){
    oculo(m,d,4.955*s,z+.153)
    for(const t of [3.454,6.488]){
      m.box(s*t,10.134,z+.054,.629,3.82,.129,rojo,M.plaster)
      for(let k=0;k<8;k++)panel(d,s*(t+(t>5?-.307:.307)),8.524+k*.423,z+.123,.36,.226,rojo,M.plaster)
    }
    m.box(s*2.826,10.172,z+.182,.338,3.713,.211,marfil,M.plaster)
    for(const h of [8.44,11.488,11.686])d.box(2.826*s,h,z+.235,.532,.108,.271,canteria,M.plaster)
  }
  const n=principal?3:2
  for(let j=0;j<n;j++){
    const u=(j-(n-1)*.5)*1.473
    hueco(m,d,u,8.694,z+.146,.571,1.806)
    if(j>0){
      const x=u-.7365
      d.post(x,8.665,z+.214,1.77,.111,caliza,M.marble,8,.092)
      for(const h of [8.788,10.319,10.428])d.box(x,h,z+.219,.338,.095,.297,marfil,M.plaster)
    }
  }
  for(const [h,w,g,v] of [[11.958,13.987,.162,.312],[12.207,14.379,.336,.411],[12.432,14.702,.112,.521]])
    m.box(0,h,1.085,w,g,z+1.062+v,marfil,M.plaster)
  m.box(0,12.784,z-.242,13.178,.623,.676,canteria,M.plaster)
  m.box(0,13.095,z-.209,13.336,.144,.791,marfil,M.plaster)
  m.box(0,12.889,z+.087,6.082,1.065,.511,canteria,M.plaster)
  fronton(m,d,0,13.298,z+.362,2.688,1.824,.773,true)
  borde(m,0,13.035,z+.436,1.464,.093,marfil,25)
  if(principal){
    rotulo(m,z+.467)
    for(let i=-1;i<2;i++){
      const x=1.627*i,h=i?16.834:17.581,v=z-.985
      d.post(x,12.225,v,h-12.225,.041,hierro,M.metal,7)
      if(i===1)banderaAlmeria(d,x,h-.049,v,.871,1.27,0)
      else if(i===-1)flag(d,x,h-.049,v,.871,1.27,[0x117846,0xfffcf8,0x117846])
      else flag(d,x,h-.049,v,.934,1.414,[0xb52425,0xffc833,0xb52425],{stripe:.25})
    }
  }else{
    redondo(m,0,13.881,z+.461,.399,caliza,16)
    flor(d,0,13.881,z+.493,1.625)
  }
  for(const s of [-1,1]){
    m.box(s*2.841,13.403,z+.177,1.625,.198,.628,marfil,M.plaster)
    remate(d,s*3.027,13.516,z+.121,.936)
    redondo(m,s*5.094,12.818,z+.156,.254,arena)
    redondo(d,s*5.094,12.818,z+.172,.171,0xca8360)
    borde(d,s*3.657,13.313,z+.239,.124,.111,marfil,10,TAU)
    d.tube([s*3.484,13.432,z+.219],[s*4.25,13.181,z+.219],.073,.092,marfil,M.marble,6)
    m.box(6.408*s,13.073,z-.192,.411,1.193,.808,rojo,M.plaster)
    for(let j=0;j<3;j++)d.box(s*6.41,13.683+.142*j,z-.185,.34-.086*j,.149,.702-j*.196,rojo,M.plaster)
  }
}

export function portada(m,d,i){
  const z=3.12
  for(const s of [-1,1]){
    const x=4.481*s
    masonry(m,x,-1.395,1.372,4.683,9.567,3.463,canteria,M.plaster,4.067)
    m.box(x,.394,1.385,4.686,2.013,3.561,caliza,M.plaster)
    hueco(m,d,x,1.453,z+.058,.728,2.596,true)
    farol(d,s*6.524,4.009,z+.011)
    d.box(x,6.517,z+.011,1.725,2.514,.086,canteria,M.plaster)
    for(let k=0;k<10;k++){
      const u=s*(6.317-(k%2)*.112)
      panel(d,u,1.462+k*.632,z-.003,.707,.612,k%3?caliza:canteria,M.plaster)
    }
    m.box(s*2.614,2.179,z-.112,.892,5.761,.55,canteria,M.plaster)
    for(const [h,g,w] of [[.833,1.452,1.044],[1.494,.154,1.16],[4.746,.085,.982],[5.171,.222,1.2],[5.307,.11,1.371]])
      m.box(s*2.646,h,z+.059,w,g,.471,h<2?caliza:marfil,M.plaster)
    flor(d,s*2.639,4.949,z+.223,1.288)
    d.box(s*2.647,2.581,z+.193,.268,.309,.047,marfil,M.plaster)
    redondo(d,s*2.647,2.651,z+.234,.088,s>0?rojo:0x295174)
  }
  arcadeTop(m,0,5.181,z-.015,2.141,8.081,z+.353,.199,canteria,marfil,20)
  borde(d,0,5.181,z+.119,2.356,.061,arena,22)
  cancela(m,d,z-.226)
  if(i===0)escudo(m,d,z+.167)
  for(const [h,w,g,v] of [[7.898,13.814,.247,.233],[8.089,14.233,.178,.389],[8.241,14.679,.148,.568]])
    m.box(0,h,1.248,w,g,z+.681+v,marfil,M.plaster)
  coronacion(m,d,!i,z)
}
