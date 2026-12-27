import { letters } from './lettering.js'
import { M } from './mesh.js'
import { TAU } from './math.js'
import { bulbs, cinta } from './portada-luces.js'

const nata=0xfff8e6,limon=0xffd251,rojo=0xba2531,menta=0x77f0d7,rosa=0xff9ec6
const acero=0xa9b8ba,azul=0x183a62,oscuro=0x302525,cacao=0x672c1f,tostado=0xe99839
// Fondo del remolque, moldura, frente, especialidad y carta interior.
const ventas=[
  [0x9c2025,limon,'CHURRERÍA','CHOCOLATE','CAFÉ · CHURROS','PORRAS'],
  [0x15774b,limon,'PATATAS','AL HORNO','RELLENAS · FRITAS','ASADAS'],
  [0x8c3620,0xffcc73,'TURRONES','ARTESANOS','ALMENDRAS · COCO','GUIRLACHE'],
  [0x9c2163,rosa,'ALGODÓN','DULCES','MANZANAS · CHUCHES','DE AZÚCAR'],
  [0x523128,0xffcb77,'GOFRES','CREPES','NATA · CHOCOLATE','DULCES'],
  [0x216692,menta,'HELADOS','GRANIZADOS','HORCHATA · LIMÓN','POLOS'],
  [0x9b2622,0xffb33e,'HAMBURGUESAS','PERRITOS','BOCADILLOS · PINCHOS','PLANCHA']
]
export const churreriaEntrada=[2911,246.541]
const churrerias=[churreriaEntrada,[2957,300.89],[2949.917,446],[2949.917,578],
  [3084,225.46],[3068,246.54]]
const vinos=[[2950,246.54],[3005,321.11],[3013,300.89],[2948.214,268]]

// Conservar la huella y el dependiente de cada puesto. Las cuatro
// churrerías se reparten entre las mesas, las casetas y las atracciones.
export function ventaFeria(x,z,tipo){
  const aqui=([a,b])=>Math.abs(x-a)<.02 && Math.abs(z-b)<.02
  if(churrerias.some(aqui))return 0
  if(vinos.some(aqui))return ventas.length
  return tipo || 6
}

// Los puestos de vino tienen una fachada propia de tablas y un frontón
// verde achaflanado. La barra se abre entera hacia el paseo.
function bodega(m){
  const nogal=0x5c361d,verde=0x296750,pino=0xc8945b
  m.box(0,.071,0,6.422,2.067,4.35,nogal,M.iroko)
  m.box(0,1.128,0,6.591,.149,4.567,acero,M.chrome)
  m.box(0,2.023,-2.059,6.408,1.838,.181,nogal,M.iroko)
  m.box(0,3.019,.328,6.773,.366,5.181,pino,M.iroko)
  for(let i=0;i<18;i++)m.box((i-8.5)*.352,.544,2.181,.339,.968,.091,
    [nogal,0xaa7941,0x93612c,pino,0x845431][i%5],M.iroko)
  for(const s of [-1,1]){
    m.box(s*3.104,2.019,-.941,.158,1.771,2.286,pino,M.iroko)
    m.box(s*3.079,2.015,2.031,.153,1.726,.151,nogal,M.iroko)
    m.box(s*2.997,2.476,2.189,.529,.69,.474,oscuro,M.rubber)
    for(let k=0;k<2;k++)m.tube([s*2.997,2.336+k*.279,2.414],[s*2.997,2.336+k*.279,2.443],
      .139,.136,0x151515,M.rubber,9)
    m.box(s*3.18,3.471,.266,.169,.779,4.544,verde,M.iroko)
    letters(m,'VINOS',[s*3.279,3.464,.324],[0,-s],3.71,.754,nata,null,M.backlit)
    m.box(s*1.874,2.434,-1.936,1.887,.592,.131,verde,M.iroko)
    for(const [j,t] of (s<0?['MOSTO','VINO']:['LOMO','JAMÓN']).entries())
      letters(m,t,[s*1.874,2.559-j*.25,-1.843],[1,0],1.593,.249,nata,null,M.backlit)
  }
  m.quad([-3.321,3.184,2.327],[3.321,3.184,2.327],[2.181,4.361,2.327],[-2.181,4.361,2.327],verde,M.iroko)
  letters(m,'VINOS',[0,3.752,2.369],[1,0],4.243,1.116,nata,null,M.backlit)
  m.box(0,2.782,1.184,5.772,.286,.149,nogal,M.iroko)
  letters(m,'BODEGA DE FERIA',[0,2.771,1.273],[1,0],5.113,.296,nata,null,M.backlit)
  for(let j=-5;j<=5;j++)m.post(j*.597,2.775,2.675,.097,.117,nata,M.lamp,7)
}

function barriles(m){
  m.box(0,1.228,-1.403,5.755,.098,1.071,0x5c361d,M.iroko)
  for(let k=-2;k<=2;k++){
    const x=k*1.097
    m.tube([x,1.688,-1.938],[x,1.688,-.911],.415,.397,0x9c5e33,M.iroko,12)
    m.tube([x,1.688,-1.077],[x,1.688,-.926],.411,.418,oscuro,M.metal,12)
    m.tube([x,1.688,-.951],[x,1.688,-.888],.368,.362,0xbd8246,M.iroko,12)
    m.tube([x,1.487,-.899],[x,1.487,-.72],.041,.039,acero,M.chrome,5)
    m.post(x,1.437,-.729,.147,.044,acero,M.chrome,5)
  }
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=s*(1.799+.213*j)
      m.post(x,1.209,1.924,.303,.084,j%2?0x59712b:0x65262e,M.porcelain,7)
      m.post(x,1.309,1.924,.113,.087,nata,M.cloth,7)
      m.post(x,1.508,1.924,.152,.036,oscuro,M.porcelain,7)
    }
    for(let j=0;j<5;j++){
      const x=s*(.341+j*.224)
      m.post(x,1.206,2.061,.132,.068,acero,M.metal,8,.084)
      m.post(x,1.339,2.061,.009,.074,j%2?0x7d1c28:0xd19c34,M.plaster,8)
    }
  }
}

function marquesina(m,i){
  const [color,borde,nombre,sub]=ventas[i]
  const curva=i===2 || i===3 || i===5
  const plano=i===1 || i===6
  const alto=curva?3.576:3.47
  m.box(0,alto,2.079,6.693,1.173,.267,color,M.metal)
  m.box(0,alto-.015,2.214,6.368,.987,.049,plano?oscuro:color,M.metal)
  if(curva){
    const perfil=x=>4.107+.713*(1-(x/3.326)**2)
    for(let j=0;j<12;j++){
      const u=(j-6)*.555,v=u+.555
      m.quad([u,4.118,2.19],[v,4.118,2.19],[v,perfil(v),2.19],[u,perfil(u),2.19],color,M.metal)
      cinta(m,u,perfil(u),2.253,v,perfil(v),.112,borde,M.bulbs)
    }
    letters(m,sub,[0,4.321,2.242],[1,0],3.72,.485,borde,null,M.backlit)
  }else{
    m.box(0,4.101,2.108,3.737,.609,.253,plano?color:oscuro,M.metal)
    letters(m,sub,[0,4.151,2.258],[1,0],3.423,.524,nata,null,M.backlit)
    for(const s of [-1,1])bulbs(m,s*2.589,4.036,2.258,1.48,.139,borde,.123)
    bulbs(m,0,4.394,2.258,3.737,.084,borde)
  }
  letters(m,nombre,[0,alto,2.263],[1,0],6.011,1.082,nata,null,M.backlit)
  for(const s of [-1,1]){
    bulbs(m,s*3.247,alto,2.252,.143,1.153,borde,.117)
    m.box(s*3.244,3.284,.128,.145,.842,4.48,color,M.metal)
    letters(m,nombre,[s*3.329,3.301,.101],[0,-s],4.06,.68,nata,null,M.backlit)
  }
  bulbs(m,0,alto-.534,2.255,6.611,.117,nata,.116)
}

function toldo(m,i){
  const [color,borde]=ventas[i],corto=i===1 || i===6
  const z=corto?2.968:3.257,h=corto?2.742:2.584
  for(let j=0;j<14;j++){
    const u=(j-7)*.49,v=u+.49
    const c=j%2?color:corto?borde:nata
    m.quad([u,2.899,2.14],[v,2.899,2.14],[v,h,z],[u,h,z],c,M.cloth)
    m.quad([u,h,z],[v,h,z],[v,h-.191,z],[u,h-.191,z],c,M.cloth)
    if(!corto)m.quad([u,h-.191,z],[v,h-.191,z],[v-.105,h-.288,z],[u+.105,h-.288,z],c,M.cloth)
  }
  bulbs(m,0,h-.021,z+.009,6.847,.092,borde,.106)
  for(const s of [-1,1]){
    m.box(s*3.121,1.978,2.032,.094,1.804,.088,color,M.metal)
    bulbs(m,s*3.121,1.941,2.091,.074,1.47,borde,.093)
    m.tube([s*3.122,1.952,2.053],[s*3.122,h,z],.022,.022,acero,M.metal,4,false)
  }
}

// Chapa, mostrador, faldón hasta el firme, vitrinas y cubierta luminosa.
// El letrero queda por encima del toldo para leerse al cruzar la portada.
export function puestoFeria(m,i){
  if(i===ventas.length)return bodega(m)
  const [color,borde,,,,frente]=ventas[i]
  m.box(0,.042,0,6.41,2.1,4.312,color,M.metal)
  m.box(0,1.12,0,6.565,.117,4.584,nata,M.metal)
  m.box(0,1.958,-2.083,6.396,1.723,.141,nata,M.metal)
  m.box(0,2.794,0,6.777,.171,4.5,nata,M.metal)
  m.box(0,2.671,1.651,5.972,.074,.353,nata,M.lamp)
  m.box(0,1.838,-1.96,2.996,.93,.107,color,M.metal)
  m.box(0,.58,2.168,6.392,.858,.068,i===2 || i===4?cacao:color,M.metal)
  for(const y of [.158,1.017])bulbs(m,0,y,2.216,6.29,.061,borde,.078)
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)m.box(s*(1.949+.327*j),.586,2.211,.149,.749,.037,j%2?borde:nata,M.metal)
    m.box(3.128*s,1.951,-1.977,.149,1.732,.191,color,M.metal)
    m.box(2.297*s,1.229,1.847,1.474,.121,.821,acero,M.metal)
    m.box(2.297*s,1.495,1.496,1.441,.454,.062,oscuro,M.metal)
    for(const k of [-1,1])m.box(2.297*s+.696*k,1.529,2.204,.032,.563,.036,acero,M.chrome)
    m.box(2.297*s,1.838,1.869,1.486,.07,.812,acero,M.metal)
    m.box(2.297*s,1.792,1.931,1.414,.031,.424,nata,M.lamp)
  }
  letters(m,frente,[0,.586,2.229],[1,0],3.469,.663,nata,null,M.backlit)
  marquesina(m,i)
  toldo(m,i)
}

// Las cocinas y la mercancía se comparten por oficio y sólo se envían
// a las cámaras próximas al mostrador.
function cocina(m,i){
  const [color,borde,,,carta]=ventas[i]
  letters(m,carta,[0,1.977,-1.889],[1,0],2.855,.29,nata,null,M.backlit)
  letters(m,'ALMERÍA',[0,1.601,-1.889],[1,0],2.255,.293,borde,null,M.backlit)
  for(const s of [-1,1]){
    m.box(2.341*s,1.891,-1.942,1.421,1.33,.092,acero,M.metal)
    for(let j=0;j<3;j++){
      const y=1.255+.399*j
      m.box(2.341*s,y,-1.773,1.411,.058,.371,oscuro,M.metal)
      for(let k=0;k<6;k++){
        const x=2.341*s+(k-2.5)*.212,c=[rojo,azul,color,0x468951,borde][(j+k)%5]
        m.post(x,y+.031,-1.751,.218,.084,c,M.metal,5,.066)
        m.post(x,y+.249,-1.751,.101,.038,nata,M.metal,5)
      }
    }
    m.box(s*3.218,.61,-.774,.052,.728,1.635,acero,M.metal)
    for(let j=0;j<6;j++)m.box(s*3.251,.363+j*.101,-.774,.027,.039,1.582,oscuro,M.metal)
    m.box(s*1.721,1.477,-2.166,1.912,1.947,.073,acero,M.metal)
    m.box(s*1.721,1.477,-2.212,1.782,1.816,.034,nata,M.metal)
    m.box(s*1.127,1.317,-2.247,.307,.041,.067,oscuro,M.metal)
    for(const y of [.807,2.149])m.box(s*2.592,y,-2.249,.137,.064,.079,acero,M.chrome)
    bulbs(m,s*2.297,1.843,2.286,1.436,.061,borde)
  }
}

function churros(m){
  for(const s of [-1,1]){
    const x=s*2.31
    m.post(x,1.292,1.852,.124,.333,acero,M.chrome,12,.383)
    m.post(x,1.417,1.852,.014,.351,0x703316,M.plaster,12)
    const p=j=>{
      const r=.045+.0042*j,a=TAU*j/15
      return [x+r*Math.cos(a),1.457,1.852+r*Math.sin(a)]
    }
    for(let j=0;j<64;j++)m.tube(p(j),p(j+1),.027,.028,j%2?tostado:0xfbb64c,M.plaster,4,false)
    for(let j=0;j<4;j++){
      const u=s*(.694+.214*j)
      m.post(u,1.181,2.017,.153,.068,nata,M.porcelain,8,.097)
      m.post(u,1.335,2.017,.011,.086,cacao,M.plaster,8)
    }
  }
  m.box(0,1.243,1.901,.864,.131,.571,acero,M.metal)
  for(let k=0;k<4;k++){
    const x=(k-1.5)*.194,alto=.201+.062*Math.cos(k*5)
    const p=j=>[x-.083*Math.cos(j*Math.PI/7),1.312+alto*Math.sin(j*Math.PI/7),1.813+.042*j]
    for(let j=0;j<7;j++)m.tube(p(j),p(j+1),.028,.028,k%2?tostado:0xfbb64c,M.plaster,6,false)
  }
}

function patatas(m){
  for(const s of [-1,1]){
    m.box(s*2.289,1.546,2.193,1.314,.472,.042,0x38221a,M.metal)
    for(let j=0;j<3;j++){
      const x=s*(1.859+.421*j)
      m.box(x,1.542,2.226,.387,.396,.053,rojo,M.metal)
      m.box(x,1.55,2.264,.28,.233,.061,0xff8d22,M.bulbs)
      m.box(x,1.687,2.289,.29,.034,.064,acero,M.chrome)
    }
    for(let j=0;j<4;j++){
      const x=s*(.237+.335*j),z=2.004
      m.post(x,1.18,z,.067,.129,acero,M.chrome,7,.162)
      m.ellipsoid(x,1.282,z,.143,.092,.146,0x9c4e26,M.plaster,7,3)
      m.ellipsoid(x,1.343,z,.135,.064,.112,j%2?limon:nata,M.plaster,7,3)
      for(let k=-1;k<=1;k++)m.box(x+.061*k,1.404,z+.038*Math.cos(k*4),.053,.042,.043,k?rojo:0x538345,M.plaster)
      m.post(x,1.179,1.656,.297,.068,[rojo,limon,nata,0x6b833e][j],M.porcelain,6)
      m.post(x,1.471,1.656,.091,.052,nata,M.plaster,6,.019)
    }
  }
}

function turrones(m){
  const dulces=[0xedd5a4,cacao,0xd18f35,nata,0xd47d6d]
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const x=(1.788+i*.255)*s
    for(let j=0;j<3;j++){
      const y=1.336+j*.129
      m.box(x,y,1.927,.232,.112,.482,dulces[(i+j)%5],M.plaster)
      m.box(x,y,1.927,.061,.118,.487,nata,M.cloth)
    }
    const u=(.139+i*.283)*s
    for(let j=0;j<2;j++){
      m.box(u,1.226+j*.097,1.917,.264,.089,.51,dulces[(i+j)%5],M.plaster)
      for(let k=-1;k<=1;k++)m.box(u+.072*k,1.231+j*.099,2.17,.029,.026,.015,j?cacao:nata,M.plaster)
    }
  }
  for(const s of [-1,1])for(let j=0;j<5;j++){
    const x=(1.617+.352*j)*s
    m.box(x,2.426,1.728,.018,.582,.019,oscuro,M.metal)
    m.ellipsoid(x,2.167,1.728,.154,.181,.113,j%2?nata:tostado,M.plaster,7,4)
    m.box(x,2.187,1.737,.047,.338,.217,rojo,M.cloth)
  }
}

function algodon(m){
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=s*(1.775+.263*j)
      m.post(x,1.324,2.034,.353,.011,nata,M.plaster,4)
      m.ellipsoid(x,1.413,2.034,.122,.129,.117,0xf12537,M.porcelain,8,4)
    }
    m.post(.767*s,1.177,1.931,.097,.241,rojo,M.metal,9,.279)
    m.post(.767*s,1.264,1.931,.219,.299,acero,M.chrome,10,.421)
    m.post(.767*s,1.472,1.931,.028,.391,rosa,M.cloth,10)
    for(let j=0;j<4;j++){
      const x=s*(1.631+.393*j),c=[rosa,nata,0x85e2ff,0xff79af][j]
      m.post(x,2.025,1.984,.735,.012,nata,M.plaster,4)
      m.ellipsoid(x,2.229,1.984,.213,.308,.21,c,M.cloth,6,5)
      m.ellipsoid(x-.027,2.367,1.984,.178,.217,.157,c,M.cloth,6,4)
    }
  }
}

function gofres(m){
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const x=s*(.226+.348*j)
    m.box(x,1.214,1.99,.317,.057,.474,nata,M.metal)
    m.box(x,1.263,1.99,.267,.056,.377,tostado,M.plaster)
    for(let k=-2;k<=2;k++){
      m.box(x+.048*k,1.3,1.99,.015,.019,.37,limon,M.plaster)
      m.box(x,1.309,1.99+.073*k,.261,.017,.024,j%2?cacao:nata,M.plaster)
    }
    const u=s*(1.808+.318*j)
    m.post(u,1.305,1.928,.311,.147,cacao,M.metal,7)
    m.post(u,1.346,1.928,.178,.152,nata,M.cloth,7)
    m.post(u,1.613,1.928,.054,.151,rojo,M.plaster,7)
  }
}

function helados(m){
  const sabores=[rosa,limon,menta,cacao,nata,0xe68c47]
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=s*(1.768+.264*j),c=sabores[(j+1)%6]
      m.box(x,1.367,1.923,.257,.152,.607,acero,M.chrome)
      m.ellipsoid(x,1.448,1.923,.122,.16,.28,c,M.plaster,6,4)
    }
    m.box(.804*s,1.244,1.994,1.169,.124,.266,acero,M.metal)
    for(let j=0;j<4;j++){
      const x=s*(.365+.292*j)
      m.post(x,1.241,1.981,.33,.041,tostado,M.plaster,6,.11)
      for(let k=0;k<2;k++)m.ellipsoid(x+.043*k,1.592+.142*k,1.981,.121,.117,.127,sabores[j+k],M.plaster,6,4)
    }
  }
}

function hamburguesas(m){
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const x=s*(1.844+.298*j)
      m.post(x,1.31,1.99,.231,.117,j%2?rojo:azul,M.metal,8)
      m.post(x,1.356,1.99,.06,.12,nata,M.cloth,8)
      m.post(x,1.539,1.99,.014,.11,acero,M.chrome,8)
    }
    for(let j=0;j<3;j++){
      const x=s*(.274+.432*j)
      m.post(x,1.185,2.006,.052,.156,tostado,M.plaster,8)
      m.post(x,1.237,2.006,.052,.159,cacao,M.plaster,8)
      m.box(x,1.306,2.006,.257,.029,.273,limon,M.plaster)
      m.post(x,1.317,2.006,.022,.171,0x6a9c45,M.plaster,7)
      m.ellipsoid(x,1.356,2.006,.159,.079,.161,0xfab14a,M.plaster,8,4)
    }
  }
}

const productos=[churros,patatas,turrones,algodon,gofres,helados,hamburguesas]
export function mostradorFeria(m,i){
  if(i===ventas.length)return barriles(m)
  cocina(m,i)
  productos[i](m)
}
