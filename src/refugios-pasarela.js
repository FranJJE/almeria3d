import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { paño } from './levante-arquitectura.js'
import { bancoLima, redGrabada } from './refugios-grabados.js'
import { letters } from './lettering.js'

const cal=0xe6d9bb,pizarra=0x323834,corten=0x643e32,metal=0xa9a89f,vidrio=0x465854

// El vidrio se pisa en toda su anchura. La retícula se sostiene en
// perfiles por debajo de los pies y deja ver la muralla a ambos lados.
function excavacion(m,g){
  const rng=random(1238)
  m.floor(0,-2.047,0,9.3,12,0x92745c,M.dirt,[0,0,2.1,2.6])
  for(const s of [-1,1]){
    m.box(s*4.22,-1.03,0,.8,2.06,12,0xb89c7b,M.stone)
    m.box(0,-1.03,s*4.671,8,2.06,1.53,0x926e50,M.ashlar)
    m.floor(0,0,s*4.95,9.24,2.1,cal,M.paving,[0,0,3.8,.87])
    m.floor(s*4,0,0,1.24,7.8,cal,M.paving,[0,0,1,3.2])
  }
  for(const [x,z,n,alto,a] of [[-.31,.27,12,4,.28],[-1.85,-1.94,8,3,-1.291],[2.98,2.91,7,2,.28]]){
    m.at(pose(x,-2.042,z,a),()=>{
      for(let j=0;j<alto;j++)for(let i=0;i<n;i++){
        if(j>1 && i<j*.88 || i>n-j*.79)continue
        const u=(i+(j%2)*.5-n/2)*.665
        const color=tint(0xb28964,.79+.43*rng())
        m.box(u,.187+j*.347,(rng()-.5)*.084,.636+.044*rng(),.352,.97+.145*rng(),color,M.ashlar,false)
      }
    })
  }
  for(let i=0;i<64;i++){
    const x=rng()*6.488-3.244,z=rng()*7.2-3.6
    m.ellipsoid(x,-2.033,z,.238,.108+rng()*.211,.127,tint(0xb39672,.8+rng()*.4),M.stone,5,3)
  }
  g.floor(0,0,0,6.76,7.8,0x94b6ae,M.autoGlass)
  for(const x of [-3.38,-2.36,-1.31,0,1.31,2.36,3.38])
    m.box(x,-.063,0,.031,.141,7.8,pizarra,M.metal)
  for(let i=-3;i<=3;i++)m.box(0,-.041,i*1.3,6.771,.094,.036,pizarra,M.metal)
  for(const s of [-1,1]){
    m.box(s*2.83,-.155,0,.036,.051,7.81,0xffd497,M.light)
    m.box(s*1.283,-.192,0,.067,.346,7.81,0x806454,M.metal)
    for(const z of [-3.86,3.86]){
      m.box(s*1.283,-1.089,z,.117,2.073,.116,0x634737,M.metal)
      m.box(s*1.625,-.142,z,3.29,.061,.071,0xffd497,M.light)
    }
  }
}

function salida(m,nombre,w){
  paño(m,0,1.587,0,w,3.178,0xb7af97,M.marble)
  m.box(0,1.232,.057,2.372,2.46,.125,pizarra,M.metal)
  for(const s of [-1,1]){
    paño(m,s*.569,1.204,.126,1.097,2.299,vidrio,M.glass)
    m.box(s*.113,1.094,.181,.036,.571,.054,metal,M.chrome)
    m.box(s*.569,1.094,.157,1.097,.043,.039,metal,M.metal)
    redGrabada(m,s*.569,1.694,.154,1.071,.41*s,0x9caea6,.013)
  }
  m.box(0,2.625,.084,1.013,.259,.128,0x166143,M.metal)
  letters(m,'SALIDA',[0,2.619,.166],[1,0],.967,.249,cal,null,M.backlit)
  letters(m,nombre,[0,2.975,.066],[1,0],w-.39,.241,pizarra)
}

// Los dos lados del umbral dejan pasar la luz hasta la escalera. El
// hueco del ascensor se queda en el muro de hormigón a la derecha.
function frente(m,w,a){
  const u=(w/2+a)/2,d=w/2-a
  m.box(u,2.051,-5.985,d,4.223,.069,0xdfd5c1,M.plaster)
  for(let i=1;i<7;i++){
    const y=i*.604
    m.box(u,y,-5.949,d,.012,.014,0xb3a99a,M.plaster)
    for(const x of [a+.328,w/2-.312])paño(m,x,y-.146,-5.94,.035,.035,0x9b9080)
  }
  m.box(3.233,1.177,-5.901,1.391,2.368,.116,pizarra,M.metal)
  for(const s of [-1,1])m.box(3.233+s*.317,1.143,-5.838,.617,2.282,.083,metal,M.chrome)
  m.box(2.375,1.144,-5.895,.083,.231,.093,pizarra,M.metal)
  paño(m,2.375,1.153,-5.836,.046,.039,0xffe6af,M.light)
  paño(m,3.233,2.482,-5.931,.174,.098,pizarra,M.metal)
  letters(m,'0',[3.233,2.482,-5.92],[1,0],.131,.088,cal,null,M.backlit)
  m.box(-u,2.051,-5.985,d,4.223,.069,corten,M.metal)
  for(let i=1;i<=3;i++)m.box(-a-d*i/4,2.046,-5.949,.017,4.189,.014,0x4f3026,M.metal)
  redGrabada(m,-u,2.099,-5.93,d*.883,.486,0xa36c4f,.02)
  m.box(-u,1.487,-5.911,2.462,.813,.119,0x432d24,M.metal)
  letters(m,'REFUGIOS',[-u,1.659,-5.839],[1,0],2.116,.419,cal)
  letters(m,'GALERÍA DEL PASEO',[-u,1.28,-5.838],[1,0],1.998,.176,cal)
  paño(m,-u+1.079,1.281,-5.836,.132,.02,cal)
  m.tri([-u+1.181,1.281,-5.834],[-u+1.117,1.222,-5.834],[-u+1.117,1.343,-5.834],cal,M.metal,[0,0,1])
}

// Al cambiar de escena no se conserva la calle detrás de las ventanas.
// El fondo desaturado y el plano grabado ocupan planos distintos.
function cristalera(m,g,ancho){
  paño(m,0,2.046,-.216,ancho,4.284,0x68828b,M.glass)
  paño(m,0,.472,-.203,ancho,1.056,0x9c9b8e,M.plaster)
  for(let i=-5;i<=5;i++){
    const x=i*1.071
    m.box(x,2.013,-.009,.024,4.133,.054,metal,M.metal)
    if(i%3===0)paño(m,x,2.084,-.194,.305,4.182,0x7f8882,M.plaster)
    redGrabada(m,x,1.643+.353*Math.sin(i),.027,1.716,.42*i,0xc0c9bd,.018)
  }
  for(const y of [.041,4.092])m.box(0,y,-.021,ancho,.079,.153,pizarra,M.metal)
  paño(g,0,2.069,.011,ancho,4.078,0x96afad,M.autoGlass)
}

function taquilla(m,r){
  const x=3.64,z=.614,d=2.886
  r.block(x,254+z,1.061,d,1.037)
  m.box(x,.5,z,1.06,1,d,corten,M.metal)
  m.box(x,1.019,z,1.094,.063,d+.064,cal,M.marble)
  m.box(x-.133,1.293,z-.342,.067,.357,.571,pizarra,M.metal)
  m.box(x-.133,1.146,z-.342,.067,.283,.147,pizarra,M.metal)
  m.at(pose(x-.54,.592,z,Math.PI/2),()=>{
    letters(m,'INFORMACIÓN',[0,0,.015],[1,0],2.117,.242,cal)
    letters(m,'REFUGIOS DE ALMERÍA',[0,.554,.014],[1,0],1.723,.141,cal)
    m.box(0,.546,0,1.88,.192,.019,pizarra,M.metal)
  })
}

function vestibulo(m,r,roof,g,a){
  const w=9.24
  excavacion(m,g)
  for(const s of [-1,1]){
    r.block(s*(r.w+w/2)/2,254,r.w-w/2,12)
    const giro=pose(s*w/2,0,0,s*Math.PI/2)
    m.at(giro,()=>g.at(giro,()=>cristalera(m,g,12)))
  }
  for(const [x,z] of [[-2.649,-.56],[-2.649,.925],[-2.649,2.41],[2.65,-2.61]]){
    bancoLima(m,x,0,z)
    r.block(x,254+z,1.472,.427,.452)
  }
  taquilla(m,r)
  // El pequeño atril de lectura acompaña el tramo de muralla que
  // queda justo bajo el cristal, fuera de la franja de paso central.
  m.box(-2.898,.422,-3.884,.147,.862,.146,pizarra,M.metal)
  m.box(-2.898,.009,-3.884,.672,.035,.337,pizarra,M.metal)
  r.block(-2.898,250.116,1.787,.391,1.011)
  m.at(pose(-2.898,.912,-3.884,0,-.565),()=>{
    m.box(0,0,0,1.791,.396,.044,pizarra,M.metal)
    letters(m,'PUERTA DE PECHINA',[0,.065,.028],[1,0],1.613,.151,cal)
    letters(m,'RESTOS DE LA MURALLA',[0,-.079,.028],[1,0],1.612,.093,metal)
  })
  // Falso techo oscuro de perfiles cruzados y puntos de luz empotrados.
  roof.box(0,4.211,0,w,.121,12,0x263031,M.metal)
  for(let i=-27;i<=27;i++)roof.box(0,4.121,i*.219,w,.051,.019,0x515b59,M.metal)
  for(let i=-21;i<=21;i++)roof.box(i*.219,4.118,0,.019,.053,12,0x515b59,M.metal)
  for(const x of [-3.127,-.931,1.265,3.455])for(let i=-2;i<=2;i++)
    roof.box(x,4.104,.106+i*2.19,.112,.031,.113,0xfff0cc,M.light)
  frente(m,w,a)
  m.at(pose(0,0,5.981,Math.PI),()=>{
    salida(m,'PLAZA MANUEL PÉREZ GARCÍA',w)
    paño(m,0,3.655,0,w,1.011,cal,M.marble)
  })
  r.person(-2.885,251.895,-1.34,2)
}

export function pabellones(m,r,roof,g,ancho){
  const vest=pose(0,9,254)
  m.at(vest,()=>roof.at(vest,()=>g.at(vest,()=>vestibulo(m,r,roof,g,ancho))))
  // La parte final de la salida tiene un peto bajo y paños grabados
  // como los del lucernario de la plaza. Se amplía el rellano para
  // conservar la cámara al entrar en sentido inverso.
  for(const s of [-1,1]){
    r.block(s*(r.w+2.113)/2,-254,r.w-2.113,12)
    const giro=pose(s*2.113,9,-254,s*Math.PI/2)
    m.at(giro,()=>{
      paño(m,0,1.965,-.12,12,2.597,0x687d83,M.glass)
      m.box(0,.381,0,12,.791,.115,cal,M.plaster)
      m.box(0,.789,.016,12,.063,.151,metal,M.metal)
      m.tube([-6,.982,.123],[6,.982,.123],.031,.031,metal,M.chrome,6)
      const n=8
      for(let i=0;i<n;i++){
        const x=(i+.5)*12/n-6
        m.box(x-.75,2.029,-.007,.043,2.438,.057,metal,M.chrome)
        redGrabada(m,x,1.827,-.016,1.192,i*.382,0x9faea2,.014)
      }
    })
    g.at(giro,()=>paño(g,0,2.028,-.041,12,2.455,0x9aacad,M.autoGlass))
    m.box(s*(2.113+ancho)/2,10.597,-248.037,2.113-ancho,3.39,.074,corten,M.metal)
    for(const z of [-252,-256])roof.box(s*1.33,12.127,z,.114,.051,1.352,0xffdea6,M.light)
  }
  roof.box(0,12.251,-254,4.26,.087,12,0x8fa19e,M.glass)
  for(let i=1;i<8;i++)roof.box(0,12.19,-260+i*1.5,4.256,.063,.048,metal,M.metal)
  m.floor(0,9,-254,4.231,12,0xddd4c1,M.paving,[0,0,2.116,6])
  m.at(pose(0,9,-259.969,0),()=>salida(m,'CALLE GENERAL TAMAYO',4.235))
}
