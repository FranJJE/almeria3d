import { arcadeTop } from './architecture.js'
import { arcoPiedra, medioPunto } from './catedral-piedra.js'
import { aEscala, edificio } from './fincas.js'
import { letters } from './lettering.js'
import { arco, contorno, cuarterones, frente, paño, reja, volumen } from './levante-arquitectura.js'
import { offset, pose, TAU } from './math.js'
import { M, tint } from './mesh.js'
import { columna, cruz, tejado } from './portadas.js'
import { costado, remate, silleria } from './sebastian-naves.js'

const cal=0xffedd4,marfil=0xf5dfbd,paja=0xe5c79e,arena=0xceb08b,rosa=0xd9ad91
const forja=0x393337,madera=0x50342b,metal=0x7d7155,relieve=0xf6e6cb
const ancho=21.88,alto=16.073,eje=-7.287,hora=17.092,radio=.683,salida=.223

const focos=[[-4.577,14.756,.472,.811],[4.577,14.756,.472,.811],[eje,23.991,-.336,.932]]

function esfera(m,detalle){
  for(const [z,r,c,mat] of [[.083,.897,arena,M.marble],[.128,.789,forja,M.metal],[.169,radio,0xf2eedc,M.lamp]]){
    m.tube([eje,hora,z-.097],[eje,hora,z],r,r,c,mat,detalle?32:14)
  }
  if(!detalle)return
  for(const [i,n] of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].entries()){
    const a=TAU*i/12,x=Math.sin(a),y=Math.cos(a)
    paño(m,eje+.641*x,hora+.641*y,.179,.042,.044,forja)
    letters(m,n,[eje+.498*x,hora+.498*y,.187],[1,0],.238,.191,forja)
  }
}

function campana(m){
  m.box(0,20.897,-.353,2.025,.089,.111,forja,M.metal)
  m.box(0,21.164,-.353,.539,.593,.371,madera,M.iroko)
  m.loft([[0,.611],[.071,.613],[.209,.481],[.644,.359],[.731,.23],[.812,.134]]
    .map(([h,r])=>[20.116+h,r,r,0,-.353]),metal,M.metal,12)
  m.post(0,20.142,-.353,.055,.614,0xcdb488,M.metal,12,.572)
  m.post(0,19.913,-.353,.509,.047,forja,M.metal,6)
  m.ellipsoid(0,19.962,-.353,.102,.136,.102,forja,M.metal,7,4)
}

// Octógono de lados desiguales. Los chaflanes unen cuatro vanos
// pasantes y la única esfera del reloj da a la plaza.
function torre(m,detalle){
  const r=2.868,d=1.773,z=-3.442,base=18.257,h=6.586
  m.box(eje,17.093,z,6.661,2.166,6.743,marfil,M.ashlar)
  m.box(eje,18.164,z,6.898,.218,6.968,paja,M.marble)
  esfera(m,detalle)
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,b=a+Math.PI/4
    m.at(pose(eje-r*Math.sin(a),0,z+r*Math.cos(a),a),()=>{
      for(const s of [-1,1]){
        m.box(s*1.369,base+h/2,-.291,.835,h,.599,marfil,M.ashlar)
        if(detalle){
          m.box(s*1.54,base+h/2,.048,.419,h,.179,paja,M.marble)
          for(let j=0;j<4;j++)paño(m,1.329*s,19.423+j*1.283,.174,.086,.093,forja)
        }
      }
      m.box(0,18.636,-.219,2.168,.819,.506,paja,M.ashlar)
      arcadeTop(m,0,22.633,.019,.968,base+h,.614,.139,marfil,paja,detalle?13:6)
      if(detalle){
        m.box(0,23.879,.057,2.455,.132,.231,arena,M.marble)
        campana(m)
      }
    })
    m.at(pose(eje-(r+d)*Math.sin(b)/Math.SQRT2,base,z+(r+d)*Math.cos(b)/Math.SQRT2,b),()=>{
      m.box(0,h/2,-.077,(r-d)*Math.SQRT2+.076,h,.174,paja,M.ashlar)
      if(detalle)paño(m,0,h/2,.035,1.193,h-.718,marfil,M.ashlar)
    })
  }
  // Anillos del tambor y perfil de teja hasta la veleta.
  m.at(pose(eje,base+h,z,Math.PI/8),()=>{
    for(const [y,s,w,c] of [[-.38,.187,3.396,paja],[-.182,.314,3.615,cal],[.123,.266,3.427,marfil]])
      m.post(0,y,0,s,w,c,M.marble,8)
    m.loft([[.367,2.924],[.853,2.83],[1.557,2.534],[2.143,1.925],[2.621,1.117],[2.81,.238]]
      .map(([y,r])=>[y,r,r]),0xbc8560,M.tile,detalle?20:10)
    remate(m,0,2.478,0,1.572,detalle)
    cruz(m,0,3.981,0,1.622,forja)
    if(detalle)m.box(.109,5.064,0,1.313,.055,.048,forja,M.metal)
  })
}

function ventana(m,x,y,h,detalle){
  const w=h>2?1.048:.931
  paño(m,x,y,.054,w+.508,h+.447,arena,M.marble)
  paño(m,x,y,.079,w+.374,h+.306,marfil,M.marble)
  paño(m,x,y,.113,w,h,0x453636,M.iroko)
  if(!detalle)return
  m.box(x,y-h/2-.043,.141,w+.526,.129,.233,paja,M.marble)
  m.box(x,y,.147,w,.061,.084,madera,M.iroko)
  reja(m,x,y,.211,w,h,forja)
  if(h>2)for(const d of [-1,1])
    m.tube([x+d*(w/2+.189),y+h/2+.138,.144],[x,y+h/2+.231,.144],.079,.079,paja,M.marble,6)
}

// Relieve entre pilastras. La figura se separa del plano de la piedra
// en las manos, la rodilla y el paño que cruza la cadera.
function hornacina(m,detalle){
  paño(m,0,8.29,.138,2.726,3.453,paja,M.ashlar)
  paño(m,0,8.29,.159,1.881,2.689,arena,M.marble)
  paño(m,0,8.29,.187,1.677,2.482,0xd7bd99,M.marble)
  for(const s of [-1,1])columna(m,s*1.205,6.66,.301,3.241,.137,marfil,detalle)
  m.box(0,9.981,.237,3.118,.137,.601,arena,M.ashlar)
  m.box(0,10.123,.258,3.489,.174,.693,marfil,M.marble)
  if(!detalle)return
  m.tube([-.263,7.19,.288],[-.44,9.326,.286],.113,.069,paja,M.ashlar,6)
  m.ellipsoid(.153,8.973,.367,.183,.212,.126,relieve,M.marble,8,4)
  m.loft([[7.989,.184,.113,-.077,.368],[8.574,.259,.149,.042,.337],[8.853,.071,.068,.071,.349]],cal,M.marble,8)
  for(const [a,b] of [[[-.197,8.618,.356],[-.401,9.262,.366]],[[.219,8.609,.374],[.426,8.063,.354]],
    [[-.103,8.046,.317],[-.254,7.213,.369]],[[.107,8.025,.373],[.374,7.684,.46]],[[.374,7.684,.46],[.109,7.21,.357]]])
    m.tube(a,b,.094,.048,relieve,M.marble,6)
  m.tube([-.448,7.792,.402],[.242,8.077,.406],.105,.171,marfil,M.marble,6)
  m.box(0,7.151,.229,1.132,.099,.439,cal,M.marble)
}

function retablo(m,y,detalle){
  const dintel=3.724,r=1.271
  medioPunto(m,0,y,.051,r,dintel-y,madera,M.iroko,detalle)
  cuarterones(m,0,y,.063,2*r,dintel-y,madera,detalle)
  arcoPiedra(m,0,dintel,.057,r,.387,.219,paja,detalle)
  arcoPiedra(m,0,dintel,.095,1.669,.256,.277,marfil,detalle)
  for(const s of [-1,1]){
    const x=2.923*s
    m.box(s*1.607,(dintel+y)/2,.137,.653,dintel-y,.269,paja,M.ashlar)
    m.box(s*1.627,dintel,.188,.89,.137,.411,marfil,M.marble)
    m.box(x,(1.775+y)/2,.296,1.293,1.775-y,.689,marfil,M.ashlar)
    m.box(x,1.758,.357,1.418,.149,.814,paja,M.marble)
    columna(m,x,1.782,.392,4.158,.315,marfil,detalle)
    m.box(x,6.206,.267,1.263,.568,.849,paja,M.ashlar)
    m.box(x,7.031,.277,1.141,.713,.674,marfil,M.ashlar)
    m.box(x,7.415,.348,1.294,.129,.927,paja,M.marble)
    remate(m,x,7.443,.344,1.326,detalle)
    if(!detalle)continue
    for(const d of [-1,1]){
      m.box(x+d*.462,3.742,.236,.192,3.991,.221,arena,M.ashlar)
      m.box(s*1.636+d*.199,(dintel+y)/2,.338,.076,dintel-y,.149,marfil,M.marble)
      m.ellipsoid(x+d*.314,5.793,.631,.183,.149,.132,paja,M.marble,8,4)
    }
    m.box(x,.188,.311,1.416,.233,.791,paja,M.ashlar)
    paño(m,x,1.019,.662,1.031,.864,arena,M.marble)
    paño(m,x,1.019,.679,.937,.773,marfil,M.marble)
    m.box(x,5.981,.331,1.175,.179,.94,marfil,M.marble)
  }
  m.box(0,6.201,.128,5.188,.538,.409,paja,M.ashlar)
  m.box(0,6.479,.259,7.408,.233,.819,marfil,M.marble)
  m.box(0,6.668,.209,7.043,.121,.634,arena,M.marble)
  const fanal=10.236
  medioPunto(m,0,fanal-.201,.034,1.862,.201,0x372b2c,M.plain,detalle)
  arcoPiedra(m,0,fanal,.047,1.855,.326,.207,paja,detalle)
  if(detalle){
    arco(m,0,fanal,.293,2.193,.091,marfil)
    arco(m,0,fanal,.147,.74,.074,madera,12)
    arco(m,0,dintel,.413,1.788,.068,arena,18)
    m.box(0,dintel+.614,.088,.071,1.274,.053,0x35252a)
    for(let i=1;i<16;i++){
      const a=i*Math.PI/16
      m.tube([0,fanal,.125],[1.86*Math.cos(a),fanal+1.86*Math.sin(a),.125],.022,.028,0x81624e,M.iroko,4,false)
    }
    m.box(0,12.423,.151,.323,.432,.32,marfil,M.marble)
  }
  hornacina(m,detalle)
}

function portada(m,y,detalle){
  const w=ancho/2
  silleria(m,0,w*2,y,1.444)
  for(const s of [-1,1]){
    for(const x of [4.739,10.399])paño(m,s*x,7.787,.048,1.046,12.697,rosa,M.buffBrick,[0,0,.423,5.178])
    paño(m,s*7.582,13.787,.049,4.972,.704,rosa,M.buffBrick,[0,0,2,.316])
    paño(m,s*7.539,7.502,.027,4.712,11.878,tint(marfil,.952),M.plaster)
    if(detalle)for(const x of [5.223,9.921])m.box(x*s,7.592,.071,.124,12.267,.128,0xe6b996,M.buffBrick)
    ventana(m,s*7.534,5.361,1.417,detalle)
    ventana(m,s*7.534,10.271,2.067,detalle)
  }
  for(const [h,d,g,c] of [[13.996,.31,.215,paja],[14.386,.523,.484,marfil],[14.742,.226,.669,arena],
    [15.199,.734,.806,marfil],[15.718,.192,.974,paja],[15.927,.26,1.208,marfil]])
    m.box(0,h,.024,ancho+g*.626,d,g,c,M.marble)
  m.box(0,16.994,-.472,ancho-.241,1.945,.941,paja,M.ashlar)
  for(const s of [-1,1]){
    paño(m,s*7.447,17.08,.026,6.594,1.786,rosa,M.buffBrick,[0,0,2.66,.75])
    paño(m,s*7.447,17.053,.055,4.985,1.046,marfil,M.plaster)
  }
  m.box(0,17.956,-.511,ancho,.144,1.436,marfil,M.marble)
  m.box(0,18.176,-.565,2.123,.386,1.228,arena,M.ashlar)
  m.box(0,18.495,-.533,1.491,.369,1.202,marfil,M.ashlar)
  m.post(0,18.625,-.517,1.585,.413,relieve,M.marble,8,.238)
  m.ellipsoid(0,20.319,-.513,.198,.257,.185,cal,M.marble,8,4)
  if(detalle)for(const s of [-1,1])m.tube([.281*s,19.993,-.359],[.056*s,19.589,-.137],.138,.061,cal,M.marble,7)
  if(detalle)for(const [x,h,d] of focos){
    m.box(x,h+.061,d,.349,.112,.166,forja,M.metal)
    m.box(x,h,d,.283,.017,.127,0xffdeb6,M.lamp)
  }
  retablo(m,y+.192,detalle)
  torre(m,detalle)
}

function templo(m,b,city,detalle,puerta,s){
  const real=city.survey
  return volumen(m,b,city,marfil,({i,w,wall,base,low})=>{
    if(i===puerta){
      wall(-w/2,w/2,low,b.height,marfil,M.plaster)
      aEscala(m,0,0,0,s,()=>portada(m,base/s,detalle))
      if(!real)aEscala(m,0,b.height,0,s,()=>tejado(m,0,-.018,-11.392,20.249,22.607,2.84,false))
    }else if(real)costado(m,i,w,wall,low,base,detalle)
    else wall(-w/2,w/2,low,b.height,paja,M.ashlar)
  },real?9.214:b.height,0xb88b6d)
}

export function sanSebastian(world){
  const {city}=world
  const b=edificio(city,{barrio:'Centro',key:'Sebastian',nombre:'Iglesia de San Sebastián',
    real:[141.65,-238.94,0,[-8.896,31.337,-.539,-3.741,.357]],local:[135.28,-241.4,0,[-3.23,14.2,-.311]],
    aliases:['Plaza de San Sebastián','San Sebastián de las Huertas','San Sebastián de las Güertas'],
    ancho,alto,dibuja:templo,portalPropio:true,hora:16.09})
  if(!b)return
  const f=frente(contorno(b),0),s=f.w/ancho
  const [x,z]=offset([f.x,f.z],eje*s,0,f.yaw)
  const base=city.land.base(b.cx,b.cz)
  world.clock(x,base+hora*s,z,salida*s,f.yaw,radio*s,forja)
  for(const [u,h,d,potencia] of focos){
    const p=offset([f.x,f.z],u*s,(d+.698)*s,f.yaw)
    city.fixture(p,base+h*s,potencia)
  }
  return b
}
