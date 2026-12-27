import { piloto } from './boletin.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const azul=0x14395b,oscuro=0x141d2a,oro=0xf5c345,blanco=0xf8f8ee,aluminio=0xc2cbca
const espuma=0x243146

// Cada brazo lleva un anclaje en la mesa, dos barras articuladas en
// paralelo y una pinza con el micrófono orientado hacia el asiento.
function micro(m,x,z,a){
  m.at(pose(x,.847,z,a),()=>{
    const eje=(y,v)=>m.tube([-.049,y,v],[.049,y,v],.042,.042,oscuro,M.metal,9)
    m.post(0,0,0,.033,.086,oscuro,M.metal,12)
    m.post(0,.026,0,.255,.029,aluminio,M.chrome,8)
    eje(.224,0)
    eje(.853,.208)
    eje(.767,.811)
    for(const s of [-1,1]){
      const u=s*.022
      m.tube([u,.224,0],[u,.853,.208],.017,.017,oscuro,M.metal,5)
      m.tube([u,.853,.208],[u,.767,.811],.017,.017,oscuro,M.metal,5)
      m.tube([u,.267,0],[u,.808,.194],.008,.008,aluminio,M.metal,5)
      m.tube([u,.824,.211],[u,.724,.803],.007,.007,aluminio,M.metal,5)
    }
    m.tube([0,.787,.811],[0,.608,.839],.022,.022,oscuro,M.metal,7)
    m.at(pose(0,.619,.836,0,.417),()=>{
      m.tube([0,0,-.116],[0,0,.108],.046,.057,oscuro,M.metal,10)
      m.box(0,0,.076,.172,.143,.123,blanco,M.plaster)
      for(const s of [-1,1])letters(m,'SER',[s*.089,0,.075],[0,-s],.12,.088,azul)
      m.ellipsoid(0,0,.198,.087,.089,.115,azul,M.cloth,10,7)
      letters(m,'SER',[0,0,.307],[1,0],.106,.075,oro)
    })
  })
}

function mesaMezclas(m){
  m.at(pose(0,.875,-6.476,0,.121),()=>{
    m.box(0,0,0,1.816,.108,.774,0x293342,M.metal)
    for(const s of [-1,1])m.box(.921*s,0,0,.066,.136,.801,0x8e452c,M.iroko)
    for(let i=0;i<12;i++){
      const x=-.781+i*.113
      m.box(x,.058,0,.106,.009,.719,i<4?0x738a98:0x51616d,M.metal)
      m.box(x,.068,.072,.016,.01,.332,oscuro)
      m.box(x,.086,.051+.122*Math.sin(2.28*i),.074,.042,.054,i===1?oro:aluminio,M.metal)
      for(let j=0;j<3;j++)m.post(x,.064,-.311+j*.081,.041,.03,[0x192327,0x3794b7,0xf3e7d3][j],M.metal,7)
      m.box(x,.076,.305,.066,.027,.077,i<2?0xf04735:0x49b399,M.light)
    }
    m.box(.621,.065,-.143,.439,.017,.302,oscuro,M.rubber)
    for(let i=0;i<10;i++){
      const d=.121+Math.abs(.128*Math.cos(i*.736))
      m.box(.45+i*.036,.079,-.02-d/2,.021,.014,d,0x54d8cb,M.light)
    }
    m.box(.618,.079,.186,.37,.045,.228,0x881a21,M.rubber)
    m.box(.618,.107,.186,.328,.034,.193,0xf33538,M.light)
    letters(m,'Aire',null,null,.256,.113,blanco,(u,v)=>[.618+u,.132,.186-v],M.backlit)
  })
}

function cascos(m,x,z){
  m.at(pose(x,.913,z,-.816),()=>{
    for(let i=0;i<12;i++){
      const p=a=>[.145*Math.cos(a),.017,-.169*Math.sin(a)]
      m.tube(p(i*Math.PI/12),p((i+1)*Math.PI/12),.022,.022,oscuro,M.rubber,6,false)
    }
    for(const s of [-1,1]){
      m.ellipsoid(.143*s,.004,.046,.048,.077,.089,espuma,M.rubber,9,5)
      m.tube([.184*s,.004,.046],[.196*s,.004,.046],.045,.04,aluminio,M.metal,8)
    }
  })
}

function cabina(m,r){
  const z=-10.562
  r.block(0,z,2*r.w,.395)
  // La sintonía gráfica está en el paño acústico de detrás de la mesa.
  paño(m,0,1.725,z,9.12,3.456,azul,M.cloth)
  for(const s of [-1,1]){
    for(let j=0;j<20;j++){
      const alto=.174+1.151*Math.abs(Math.sin(j*.702+.14*s)*Math.cos(j*.183))
      m.box(s*(2.03+j*.12),1.904,z+.026,.066,alto,.037,j%4?0x4288a1:0x57b8c2,M.metal)
    }
    for(let i=0;i<14;i++){
      const x=s*(4.61+i*.275)
      m.box(x,1.732,z+.011,.264,3.46,.092,i%3?0x213749:0x2d4d65,M.cloth)
      m.box(x-.08*s,1.732,z+.093,.058,3.46,.086,0xb78051,M.iroko)
    }
    m.box(s*4.454,1.732,z+.084,.052,3.46,.044,0x68d2f3,M.light)
    // Altavoces de escucha y pies.
    const x=s*2.886
    m.post(x,0,-9.628,.052,.319,oscuro,M.metal,12)
    m.post(x,.045,-9.628,1.409,.049,oscuro,M.metal,8)
    m.box(x,1.769,-9.628,.427,.668,.463,espuma,M.rubber)
    for(const [y,radio] of [[1.663,.155],[1.97,.071]]){
      m.tube([x,y,-9.41],[x,y,-9.36],radio,radio,oscuro,M.rubber,16)
      m.tube([x,y,-9.362],[x,y,-9.352],radio*.829,radio*.472,y<1.8?oro:aluminio,M.metal,15)
      m.ellipsoid(x,y,-9.349,.048,.048,.017,oscuro,M.rubber,8,5)
    }
    r.block(x,-9.628,.56,.594,2.117)
  }
  letters(m,'SER',[0,1.986,z+.026],[1,0],3.286,1.739,oro,null,M.backlit)
  letters(m,'Radio Almería',[0,1.167,z+.031],[1,0],3.472,.519,blanco)
  piloto(m,r)
}

function mesaRadio(m,r){
  const z=-6.775
  r.block(0,z,5.151,1.933,1.812)
  for(const s of [-1,1]){
    m.box(s*1.873,.391,z,.271,.779,1.445,espuma,M.metal)
    m.box(s*1.873,.057,z,.631,.114,1.695,oscuro,M.rubber)
  }
  m.box(0,.482,z-.418,4.291,.613,.062,azul,M.metal)
  m.box(0,.775,z,5.092,.116,1.834,azul,M.metal)
  m.box(0,.832,z,5.102,.047,1.847,0xdfb57b,M.iroko)
  mesaMezclas(m)
  for(const s of [-1,1]){
    micro(m,1.478*s,-6.871,.74*s)
    micro(m,1.924*s,-7.123,Math.PI-.217*s)
    cascos(m,1.772*s,-6.157)
    for(let i=0;i<3;i++)m.at(pose(s*(1.125+i*.095),.859+i*.002,-7.323,.06*i*s),()=>{
      m.floor(0,0,0,.231,.326,blanco)
      for(let j=0;j<6;j++)m.floor(0,.001,-.123+j*.033,.198,.006,0x545e62)
    })
  }
}

// Los tableros y los cristales de separación son mallas distintas. Dejar
// libre la entrada central con el mismo ancho que el hueco de paso.
export function estudio(m,r,vidrio,silla){
  const z=-3.49
  m.floor(0,.019,-7.093,16.932,7.223,0x344459,M.cloth,[0,0,11,5])
  for(const s of [-1,1]){
    const x=s*4.847
    r.block(x,z,7.338,.263)
    m.box(x,.442,z,7.338,.884,.223,azul,M.plaster)
    m.box(x,3.101,z,7.338,.768,.223,azul,M.plaster)
    for(const y of [.859,2.742])m.box(x,y,z,7.331,.077,.281,oscuro,M.metal)
    for(let i=0;i<=4;i++)m.box(s*(1.21+1.808*i),1.788,z,.069,1.929,.216,oscuro,M.metal)
    paño(vidrio,x,1.795,z,7.218,1.869,0xb2cbd8,M.balustrade)
    m.box(s*1.21,1.344,z,.11,2.705,.266,oscuro,M.metal)
    letters(m,'SER Almería',[s*3.411,3.099,z+.132],[1,0],3.39,.424,oro)
    for(let i=0;i<3;i++)silla(s*(.718+i*1.439),-8.34,Math.PI+s*(i-1)*.178,azul)
  }
  m.box(0,3.101,z,2.416,.768,.223,oscuro,M.metal)
  letters(m,'Estudio',[0,3.071,z+.126],[1,0],1.975,.39,blanco,null,M.backlit)
  cabina(m,r)
  mesaRadio(m,r)
}
