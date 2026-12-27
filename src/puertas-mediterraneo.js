import { M, Mesh } from './mesh.js'
import { clamp, offset, pose, smooth } from './math.js'
import { letters } from './lettering.js'
import { nombreAlcampo } from './alcampo-rotulo.js'

const plata=0xd9dbd8,junta=0x293535,mar=0x1b8c76
const ancho=1.986,alto=2.932

// Cuatro paños de vidrio por entrada. Las dos hojas centrales viajan
// por delante de las fijas, en el mismo carril a ambos lados de la junta.
function hoja(m){
  m.box(0,alto/2-.078,0,ancho,alto+.156,.074,0x354956,M.window)
  for(const s of [-1,1])m.box(.481*ancho*s,alto/2,0,.071,alto,.117,plata,M.metal)
  for(const y of [.098,alto-.055])m.box(0,y,0,ancho,.12,.128,plata,M.metal)
  m.box(0,1.043,.051,ancho,.093,.027,0xe3e9e2,M.glass)
  for(const x of [-.47,.47]){
    m.tri([x-.192,1.464,.047],[x+.192,1.464,.047],[x,1.842,.047],mar,M.plaster)
    m.tri([x-.084,1.527,.051],[x+.084,1.527,.051],[x,1.697,.051],0xdcf7ed,M.plaster)
  }
  return m
}

export function frenteCristal(m){
  // Desde la calle se distinguen los escaparates a los lados, los dos
  // filetes del suelo y el arco iluminado que da paso a la galería.
  m.box(0,1.42,-.238,ancho*4,3.126,.074,0x24272b,M.metal)
  m.box(0,1.436,-.173,3.98,2.865,.043,0x59696a,M.window)
  m.quad([-.902,1.056,-.124],[.902,1.056,-.124],[.902,2.046,-.124],[-.902,2.046,-.124],0xfff9eb,M.goods)
  m.quad([-2,-.12,-.07],[2,-.12,-.07],[1.211,1.066,-.141],[-1.211,1.066,-.141],0xbeb9a6,M.marble)
  m.quad([-1.329,2.006,-.145],[1.329,2.006,-.145],[2,2.91,-.071],[-2,2.91,-.071],0xd4d8d1,M.plaster)
  for(const s of [-1,1]){
    m.quad([s*2,.011,-.068],[s*1.037,1.061,-.133],[s*1.037,2.092,-.133],[s*2,2.846,-.068],
      0xe9e9df,M.retail,[0,s>0?.501:.251,1,s>0?.749:.499])
    m.tube([s*1.398,.016,-.05],[s*.449,1.062,-.117],.038,.017,junta,M.marble,5,false)
    m.tube([s*1.876,2.752,-.045],[s*.884,2.154,-.118],.032,.023,0xffefcd,M.light,5,false)
    m.box(s*.921,1.571,-.119,.097,1.147,.111,plata,M.metal)
    m.box(s*.649,1.945,-.099,.665,.134,.043,0xc41c33,M.metal)
    m.box(s*.649,1.853,-.088,.665,.044,.023,0xfffcdd,M.light)
    m.post(s*.602,1.05,-.067,.45,.046,plata,M.metal,6)
    m.post(s*.602,1.489,-.067,.078,.051,0xc41c33,M.metal,6)
  }
  m.box(0,2.25,-.107,1.861,.493,.056,0xfff9ea,M.plaster)
  nombreAlcampo(m,0,2.246,-.076,1.544)
  m.box(0,2.728,-.079,3.992,.049,.045,0xffefd7,M.light)
  for(const s of [-1,1]){
    m.at(pose(s*1.5*ancho,0,0),()=>hoja(m))
    m.box(s*ancho*1.987,1.42,.022,.13,3.137,.275,plata,M.metal)
    m.box(s*3.61,1.838,.084,.501,.659,.034,0xecefe2,M.plaster)
    letters(m,s===1?'ABIERTO':'HORARIO',[s*3.61,2.006,.106],[1,0],.46,.11,0x222525)
    for(let i=0;i<4;i++)m.box(s*3.61,1.865-.071*i,.112,.341,.025,.014,junta,M.metal)
  }
  m.box(0,2.99,.084,8.243,.212,.409,plata,M.metal)
  m.box(0,2.897,.188,7.867,.041,.242,junta,M.metal)
  m.box(0,3.004,.296,.428,.14,.123,junta,M.metal)
  m.box(0,3.01,.36,.069,.045,.025,0x63ffe5,M.light)
}

// El alcance de F y la apertura automática usan el mismo acceso. El ascensor
// del sótano es la tercera entrada de la sala y tiene su propio mecanismo.
export function correderas(world,anclajes){
  const {city}=world,entradas=city.rooms.get(23).doors
  const posiciones=[]
  city.correderas=anclajes.map(([x,y,z],i)=>{
    const puerta={acceso:entradas[i],apertura:0}
    const a=puerta.acceso[3]
    for(const s of [-1,1])posiciones.push(()=>{
      const u=ancho*(.5+.944*smooth(0,1,puerta.apertura))
      const [l,v]=offset([x,z],u*s,.161,a)
      return pose(l,y,v,a)
    })
    return puerta
  })
  const [[x,,z],[u,,v]]=anclajes
  world.movingPart(hoja(new Mesh(246)),(x+u)/2,(z+v)/2,195,...posiciones)
}

export function abrirCorrederas(sim,dt){
  const aPie=!sim.drive && !sim.room && !sim.rider && !sim.passenger && !sim.walker.onDeck
  for(const puerta of sim.city.correderas){
    const [x,z,r]=puerta.acceso
    const cerca=aPie && (sim.walker.x-x)**2+(sim.walker.z-z)**2<r*r
    puerta.apertura=clamp(puerta.apertura+dt*(cerca?1.63:-.91),0,1)
  }
}
