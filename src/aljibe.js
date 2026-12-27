import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { letters } from './lettering.js'
import { districtRooms, registerRoom } from './rooms.js'
import { arquerias, eje, fila, fondo, luz, tramo } from './aljibe-bovedas.js'

const agua=-.242,alto=5.301,hierro=0x323d38,cal=0xddd2bb,ocre=0x9d6949
const escalon=.164,huella=.316,primero=fondo-3.497,centro=-1.146

function muro(m,largo){
  for(const [a,b,c,u,v] of [[-.681,.581,0x966141,.57,1.08],[.581,2.526,0x675449,1.27,.91],
    [2.526,3.325,0xa58b77,.694,1.281],[3.325,alto+.097,0x815e47,1.055,.51]]){
    const l=largo/2
    m.quad([-l,a,0],[l,a,0],[l,b,0],[-l,b,0],c,M.granito,[0,a,largo,b],null,[u,u,v,v])
  }
}

function fondoVaso(m){
  // Solera sin baldosas. El agua deja cercos de hierro y cal al retirarse.
  const rng=random(2024),paso=6
  const p=(u,v)=>[eje+tramo*u,0,fila*v]
  const tono=(u,v)=>{
    const a=1-Math.abs(Math.cos(u*Math.PI)),b=1-Math.abs(Math.cos(v*Math.PI))
    const foco=Math.max(0,-Math.cos(u*Math.PI))*Math.max(0,Math.cos((v-.49)*Math.PI))
    return .779+.133*(a+b)+.362*foco+.058*Math.sin(u*6+v*13)
  }
  for(let i=-6*paso;i<0;i++)for(let j=-4*paso;j<4*paso;j++){
    const l=i/paso,r=l+1/paso,u=j/paso,v=u+1/paso
    m.quad(p(l,v),p(r,v),p(r,u),p(l,u),0xb7835e,M.plaster,[l,u,r,v],null,
      [tono(l,v),tono(r,v),tono(r,u),tono(l,u)])
  }
  for(let i=0;i<165;i++){
    const x=eje-rng()*luz,z=(rng()*2-1)*fondo
    const a=.063+rng()*.382,b=a*(.21+.227*rng()),c=tint(ocre,.84+.45*rng())
    m.quad([x-a,.004,z],[x-a*.13,.004,z+b],[x+a,.004,z+.22*b],[x,.004,z-b],c,M.plaster)
  }
}

// Corte didáctico en el tabique. La sección permite ver el segundo
// vaso sin ocupar su superficie ni dividir en pasarelas el que se visita.
function separacion(m,r,glazing){
  const corte=2*fila
  r.block(eje+luz/2,0,luz+.241,fondo*2,alto)
  glazing.floor(eje+luz/2,agua,0,luz,fondo*2,0x40685f,M.balustrade,[0,0,luz,2*fondo])
  m.box(eje-.13,-.229,0,.259,.462,2*fondo,ocre,M.plaster)
  for(const s of [-1,1]){
    m.box(eje,2.304,s*(corte+fila),.389,5.786,2*fila,0x705543,M.granito)
    m.box(eje,2.64,s*(fondo+.048),2*luz,.1,.152,cal,M.plaster)
  }
  const u=eje-.159
  m.box(u,.122,0,.292,.244,2*corte,0x8e715a,M.granito)
  for(const y of [.358,.722,1.048])m.box(u,y,0,.057,.046,2*corte,hierro,M.metal)
  for(let i=-4;i<=4;i++)m.post(u,.176,i*fila/2,.894,.04,hierro,M.metal,6)
}

function escalera(m,r){
  const y=10*escalon
  m.at(pose(centro,0,primero),()=>{
    for(let i=0;i<10;i++){
      const v=huella*(i+.5),h=(i+1)*escalon
      m.box(0,h/2-.022,v,1.877,h+.044,huella+.002,0xb4977b,M.granito)
      m.box(0,h-.016,v-.151,1.878,.03,.021,cal,M.metal)
    }
    m.box(0,y/2,3.301,1.872,y,.381,0xab8767)
    for(const s of [-1,1]){
      const x=s*.948
      m.box(x,1.491,1.794,.127,2.983,3.521,0x88694e,M.granito)
      m.tube([s*.84,.907,.014],[s*.84,y+.907,3.181],.049,.049,hierro,M.metal,8)
      r.block(centro+x,primero+1.794,.207,3.521,3.027)
    }
    m.box(0,y+1.168,3.391,1.816,2.378,.125,0x303136)
    m.box(0,y+1.171,3.311,1.447,2.359,.051,0x1d4778,M.metal)
    m.box(0,y+2.01,3.264,.923,.304,.033,0x296858)
    letters(m,'SALIDA',[0,y+2.014,3.237],[-1,0],.861,.262,0xfffaeb)
    m.box(0,y+2.416,3.271,.613,.063,.133,0xffddb4,M.light)
  })
}

function draw(m,r,roof,tiles,glazing){
  r.block(eje-luz-.946,0,2.079,2*fondo,alto)
  for(const s of [-1,1]){
    roof.at(pose(eje+s*(luz-.065),0,0,s*Math.PI/2),()=>muro(roof,2*fondo))
    roof.at(pose(eje,0,s*(fondo-.059),s>0?Math.PI:0),()=>muro(roof,2*luz))
  }
  arquerias(roof,r)
  fondoVaso(m)
  separacion(m,r,glazing)
  escalera(m,r)
  // Los dos visitantes dejan libres la escalera y la primera nave.
  r.person(-9.57,-12.682,2.82,5)
  r.person(-13.67,-4.821,1.44,6)
}

// En el plano se distinguen el agua que queda al otro lado de la
// barandilla, la nave seca que se puede recorrer y los peldaños de salida.
function plano(g){
  g.fillStyle='#175360'
  g.fillRect(eje+.18,-fondo+.36,luz-.58,2*fondo-.72)
  g.fillStyle='#142d39'
  for(let i=1;i<6;i++)for(let j=-3;j<=3;j++)g.fillRect(eje+i*tramo-.28,j*fila-.28,.56,.56)
  g.fillStyle='#ade8e0'
  g.fillRect(eje-.27,-fila*2,.14,fila*4)
  g.fillStyle='#d3b792'
  for(let i=0;i<10;i++)g.fillRect(centro-.82,primero+huella*i,1.64,.173)
}

export function cisternRoom(city,origen,y,puerta,carAccess){
  const [x,z,a]=origen
  registerRoom(city,districtRooms.cistern,[x,z,1,a],y,{
    name:'Depósitos de Santa Isabel',label:'Depósitos',title:'Galería de los aljibes · 2024',
    aliases:'avenida de Santa Isabel 3 depósito de generales agua bóvedas vaciado Barrio Alto',
    hint:'Visita de 2024 · El corte en la pared permite ver el segundo vaso.',
    w:luz+eje,d:fondo-.181,h:alto,pool:agua,carAccess,
    doors:[puerta],entry:[-4.831,11.38,.022,-.191],exitDistance:1.88,
    arrivals:{SegundoVaso:[-1.183,1.976,1.529,.041]},
    level:(u,v)=>Math.abs(u-centro)<.926 && v>=primero?
      Math.min(10,1+Math.floor((v-primero)/huella))*escalon:0,
    exit:[centro,fondo-.383],exitAt:(u,v)=>Math.abs(u-centro)<.91 && v>fondo-1.752?0:null,
    exitLabels:['Salir a la avenida'],drawPlan:plano,draw
  })
  return city.rooms.get(districtRooms.cistern)
}
