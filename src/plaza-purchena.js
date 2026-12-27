import { parkingPurchena } from './aparcamiento-orbera.js'
import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { piedraPaseo } from './paseo.js'
import { paving, surface } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'

const piedra=0xc9ae99,clara=0xe0c7ac,bronce=0x49534c,oscuro=0x313c38

// De frente sólo se ven dos piletas. La tercera queda tras el pilar
// hexagonal. Cada pieza tiene un borde moldurado y su surtidor de latón.
const giroCanillo=.917,radioPila=.405,anchoPila=.282,fondoPila=.324
function pileta(m){
  m.box(0,.944,.314,.144,.062,.157,piedra,M.marble)
  m.box(0,.999,.358,.206,.068,.241,clara,M.marble)
  m.box(0,1.052,.389,.24,.055,.299,piedra,M.marble)
  m.box(0,1.088,radioPila,anchoPila,.046,fondoPila,clara,M.marble)
  m.box(0,1.109,radioPila,.224,.011,.255,0x927c66,M.marble)
  for(const s of [-1,1]){
    m.box(s*.119,1.121,radioPila,.031,.034,.31,clara,M.marble)
    m.box(0,1.121,radioPila+s*.14,.215,.034,.03,clara,M.marble)
  }
  m.post(0,1.114,.397,.068,.028,0xa37e51,M.metal,8)
  m.post(0,1.181,.397,.014,.032,0xd4ae72,M.metal,8,.014)
  m.post(0,1.194,.397,.039,.012,0xc49b59,M.metal,8)
  const p=t=>[0,1.231+.225*t-.341*t*t,.397+.082*t]
  for(let i=0;i<6;i++)m.tube(p(i/6),p((i+1)/6),.007,.006,0xc1def0,M.glass,4,false)
}

function canillo(m){
  m.at(pose(0,0,0,Math.PI/6),()=>{
    for(const [y,h,r,t,c] of [[-.08,.309,.332,.332,piedra],[.226,.036,.332,.314,clara],
      [.261,.837,.314,.314,piedra],[1.097,.05,.314,.299,clara],[1.146,.279,.299,.299,piedra],
      [1.423,.042,.343,.341,clara],[1.463,.029,.317,.302,piedra],[1.491,.067,.221,.154,clara]])
      m.post(0,y,0,h,r,c,M.marble,6,t)
  })
  for(let j=0;j<6;j++)m.at(pose(0,0,0,j*Math.PI/3),()=>{
    // Dos recercados concéntricos bajo la tapa de piedra.
    for(const [r,z,c] of [[.132,.26,piedra],[.108,.254,clara]]){
      for(const s of [-1,1]){
        m.box(s*r,1.286,z,.024,r*2+.024,.036,c,M.marble)
        m.box(0,1.286+s*r,z,r*2-.024,.024,.036,c,M.marble)
      }
    }
    if(j%2===0)pileta(m)
  })
}

// Bronce sobre el propio enlosado, con levita y cartera bajo el brazo.
function escultura(m){
  m.box(0,.011,0,.763,.026,1.188,oscuro,M.metal)
  const pieza=(a,b,r,t)=>m.tube(a,b,r,t,bronce,M.metal,9,false)
  for(const s of [-1,1]){
    const rodilla=[s*.127,.625,s*.207+.031],pie=[s*.125,.124,s*.351]
    pieza([s*.109,1.129,0],rodilla,.13,.091)
    pieza(rodilla,pie,.095,.073)
    m.ellipsoid(...rodilla,.094,.091,.092,bronce,M.metal,8,4)
    m.ellipsoid(pie[0],.094,pie[2]+.057,.089,.073,.172,oscuro,M.metal,9,5)
  }
  m.loft([[.74,.284,.227,0,-.061],[.922,.257,.197,0,-.043],[1.223,.185,.148,0,0],
    [1.488,.236,.163,0,.022],[1.569,.234,.135,0,.047],[1.64,.112,.103,0,.041]],bronce,M.metal,15)
  for(const s of [-1,1]){
    const codo=[s*.276,1.294,-s*.058],mano=[s*.29,1.019,-s*.13+.038]
    pieza([s*.213,1.525,.046],codo,.093,.076)
    pieza(codo,mano,.081,.069)
    m.ellipsoid(...codo,.077,.081,.082,bronce,M.metal,8,5)
    m.ellipsoid(...mano,.054,.108,.055,bronce,M.metal,8,5)
    m.tri([s*.167,1.582,.144],[s*.084,1.631,.127],[0,1.238,.174],oscuro,M.metal)
    m.tri([s*.224,.74,.056],[s*.021,1.317,.173],[s*.04,.742,.193],bronce,M.metal)
  }
  m.box(.231,1.119,.061,.084,.368,.343,oscuro,M.metal)
  m.post(0,1.573,.054,.187,.091,bronce,M.metal,8)
  m.ellipsoid(0,1.786,.067,.129,.171,.129,bronce,M.metal,12,8)
  m.ellipsoid(0,1.881,.036,.13,.093,.133,oscuro,M.metal,12,6)
  m.ellipsoid(0,1.779,.19,.021,.043,.033,bronce,M.metal,6,4)
  for(const s of [-1,1])m.ellipsoid(s*.127,1.786,.058,.021,.036,.031,bronce,M.metal,6,4)
}

// Cada brazo lleva dos focos, orientados hacia lados opuestos de la plaza.
function luminaria(m){
  const gris=0x9c9b93
  m.post(0,-.076,0,.341,.151,gris,M.metal,10)
  m.post(0,.255,0,4.466,.092,gris,M.metal,9,.068)
  for(const s of [-1,1]){
    m.tube([0,4.713,0],[s*1.532,8.35,0],.07,.052,gris,M.metal,7)
    for(let i=0;i<2;i++){
      const x=s*(1.134+i*.276),y=7.398+i*.655
      m.box(x,y,s*.117,.158,.148,.315,gris,M.metal)
      m.box(x,y+.017,s*.293,.447,.131,.391,gris,M.metal)
      m.box(x,y-.05,s*.293,.393,.036,.342,0xffefd7,M.lamp)
    }
  }
}

export function puertaPurchena(site,nivel){
  const {m,city,x,z,a,h,rect,tree}=site
  const uv=([u,v])=>offset([0,0],u-x,v-z,-a)
  // Llegar hasta la alineación de los escaparates sin cubrir las dos
  // rampas de garaje, ni la calzada que viene de Pablo Iglesias.
  const oeste=city.survey?[[-30.701,-182.71],[-30.214,-182.772],[-27.601,-182.732],[-20.312,-183.062]]:
    [[-30.877,-180.38]]
  const limite=[...oeste,[-15.426,-180.827],[-14.241,-177.57],[-9.934,-175.912],
    [-6.005,-175.682],[.745,-176.741],[6.649,-177.707],[8.576,-181.87],
    [16.61,-187.592],[28.794,-178.413],[23.029,-174.748],[32.47,-167.298],
    [29.156,-159.145],[44.936,-147.692],[41.032,-139.497],[28.316,-138.443],
    [.773,-135.722],[-12.617,-156.641]].map(uv)
  paving(site,limite,piedraPaseo,M.tile,nivel,2.786,[],1.28)
  surface(site,limite,nivel)
  parkingPurchena(site,uv)
  const colocar=(p,giro,w,d,alto,modelo)=>{
    const [u,v]=uv(p)
    rect(u,v,w,d,alto,giro-a)
    m.at(pose(u,h(u,v)+nivel,v,giro-a),()=>modelo(m))
  }
  colocar([-8.26,-159.14],-1.024,.582,1.006,2.05,escultura)
  const fuente=[-3.286,-152.829]
  colocar(fuente,giroCanillo,.589,.566,1.621,canillo)
  for(let i=0;i<3;i++){
    const ang=giroCanillo+i*2*Math.PI/3
    rect(...uv(offset(fuente,0,radioPila,ang)),anchoPila,fondoPila,1.233,ang-a)
    const [u,v]=uv(offset(fuente,0,.837,ang)),y=h(u,v)+nivel
    m.box(u,y+.005,v,.174,.017,.174,bronce,M.metal)
    m.post(u,y+.014,v,.009,.067,0xdedbc8,M.lamp,8)
  }
  for(const pos of [[3.217,-167.101],[5.024,-145.412],[24.264,-155.852]]){
    colocar(pos,.994,.191,.191,8.35,luminaria)
    city.fixture(pos,city.land.base(...pos)+7.594,1.23)
  }
  // La terraza de la esquina continúa la curva de la fachada y deja el
  // paso entre las sillas y los locales del Paseo y de Obispo Orberá.
  for(let i=0;i<6;i++){
    const ang=Math.PI+.493+i*.237
    const [u,v]=uv(offset([37,-133],14.56,0,ang))
    mesaCalle(site,u,v,ang-a,i)
  }
  for(const coord of [[-13.912,-166.711],[-10.287,-161.861],[-4.836,-154.697],[.082,-148.31]]){
    const [u,v]=uv(coord),t=tree(u,v,'tree',6.282,.92-a)
    if(!t)continue
    t.copa='redonda'
    t.alcorque=true
    t.y=city.land.base(t.x,t.z)+nivel
  }
  vistaBarrio(city,'Centro',{key:'Canillo',description:'El Cañillo · Puerta de Purchena',
    aliases:['El Cañillo','Estatua de Nicolás Salmerón'],access:[-1.372,-155.177],
    face:[-8.34,-153.615],carAccess:[3.76,-184.18],pitch:-.133,hour:10.079})
}
