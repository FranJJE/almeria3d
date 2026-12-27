import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M, Mesh, tint } from './mesh.js'
import { bancoLima, nombreCalado, redGrabada } from './refugios-grabados.js'

const cal=0xe1d5bc,caliza=0xcfbfa3,acero=0xbcbeb2,corten=0x663f31,antracita=0x302d28
const junta=0x645042,letra=0xd4a37b,vidrio=0x6a868a,luz=0xffd99b

// La arista junto al quiosco es el origen. U sigue la calle de las
// Tiendas, V sale a la acera. La puerta abre en el quiebro del acero.
// La manzana simplificada sólo tiene calle en la cara corta del edificio.
export function plantaPabellon(city,b){
  const real=!!city.survey,i=real?1:3,planta=contorno(b)
  const {w:largo,yaw}=frente(planta,i),ancho=frente(planta,0).w
  const p=(u,v)=>offset(planta[i],u,v,yaw)
  const fin=largo*(real?.377:.48),retranqueo=real?1.558:.394
  const entrada=real?[fin-.754,-.412]:[largo/2+1.73,1.044]
  const y=city.land.base(...p(real?0:entrada[0],0))+(real?.118:.079)
  const alto=city.land.base(b.cx,b.cz)+b.height-y
  const fondo=real?ancho:frente(planta,2).w
  return {p,y,yaw,real,largo,fondo,fin,retranqueo,entrada,alto,techo:alto-.872}
}

function dintel(m,largo,fondo,alto,detalle){
  const u=largo/2,v=-fondo/2
  // La imposta es una sola pieza. Las líneas de las tablas se
  // prolongan a la misma altura también en los dos testeros.
  m.box(u,alto-.426,v,largo+.136,.852,fondo+.136,cal,M.plaster)
  m.box(u,alto-.862,v,largo+.101,.045,fondo+.109,caliza,M.marble)
  m.box(u,alto+.012,v,largo+.17,.041,fondo+.17,cal,M.marble)
  if(detalle)for(const y of [alto-.318,alto-.622])
    m.box(u,y,v,largo+.151,.012,fondo+.151,0xb7a58d,M.plaster)
  const x=.452*largo,z=-.542*fondo,w=largo*.413,d=fondo*.323
  m.box(x,alto+.727,z,w,1.459,d,corten,M.metal)
  m.box(x,alto+1.477,z,w+.082,.079,d+.072,antracita,M.metal)
  paño(m,x+.153*w,alto+.741,z+d/2+.011,.654*w,1.347,antracita,M.rubber)
  for(const s of [-1,1]){
    if(detalle)for(let i=0;i<10;i++)
      m.box(x+.153*w,alto+.131+i*.131,z+s*(d/2+.041),.663*w,.047,.096,0x896456,M.metal)
    m.box(x+s*(w/2-.117),alto+1.499,z,.161,.064,d+.125,acero,M.chrome)
  }
  m.box(x-.339*w,alto+1.527,z,w*.244,.051,d+.067,vidrio,M.glass)
}

// La chapa oblicua termina en el marco de la puerta, por debajo de
// la losa horizontal. El dibujo de la red se ve mejor con luz rasante.
function panelCorten(m,{fin,retranqueo,techo},detalle){
  const ancho=Math.hypot(fin,retranqueo)
  m.at(pose(0,0,0,-Math.atan2(retranqueo,fin)),()=>{
    const n=5,w=ancho/n
    for(let i=0;i<n;i++){
      const x=w*(i+.5)
      paño(m,x,(techo-.43)/2,0,w+.006,techo+.46,tint(corten,[.87,1,.938,1.038,.951][i]),M.metal)
      m.box(x,.016,.072,.149,.032,.093,luz,M.lamp)
      if(!detalle)continue
      m.box(i*w,(techo-.13)/2,.003,.012,techo+.149,.016,junta,M.metal)
      for(const h of [.076,techo-.127])paño(m,i*w+.046,h,.011,.029,.03,0x463329,M.metal)
    }
    nombreCalado(m,.098,.064,.036,ancho*.598,.308,letra)
    if(detalle){
      redGrabada(m,ancho*.329,techo*.598,.026,1.922,-.294,0xb88461,.023)
      redGrabada(m,ancho*.616,techo*.494,.022,1.772,.677,0x90614b,.013)
      redGrabada(m,ancho*.766,techo*.772,.017,1.037,-1.23,0xa27355,.012)
    }
  })
}

function acceso(m,w,h,detalle){
  m.box(0,1.231,-.059,w,2.658,.098,antracita,M.metal)
  paño(m,0,1.212,-.004,w-.129,2.282,0x364747,M.glass)
  for(const s of [-1,1])m.box(s*(w/2-.034),1.284,.014,.063,2.625,.064,acero,M.chrome)
  m.box(0,.078,.023,w,.083,.073,acero,M.chrome)
  m.box(0,2.393,.021,w,.049,.048,acero,M.chrome)
  paño(m,0,1.157,.034,w-.133,.109,0x96a6a4,M.metal)
  m.box(-w*.337,1.119,.089,.036,.761,.047,acero,M.chrome)
  for(const t of [.842,1.402])m.box(-w*.337,t,.068,.035,.035,.081,acero,M.chrome)
  paño(m,0,(h+2.503)/2,-.019,w,h-2.502,0x2b3433,M.glass)
  m.box(0,2.484,.044,w,.173,.124,antracita,M.metal)
  if(!detalle)return
  paño(m,0,2.682,.021,w*.706,.217,antracita,M.metal)
  letters(m,'ACCESO',[0,2.682,.039],[1,0],w*.661,.174,cal)
  paño(m,-w*.261,1.476,.026,w*.294,.226,cal,M.plaster)
  paño(m,-w*.261,1.487,.035,w*.22,.032,0x58788b,M.metal)
}

function dintelPuerta(m,{fin,retranqueo,techo,real,entrada},detalle){
  if(real){
    m.at(pose(fin,0,-retranqueo*.5,Math.PI/2),()=>acceso(m,retranqueo,techo,detalle))
    m.box(fin-.062,1.593,.005,.14,3.257,.082,acero,M.chrome)
    m.box(fin-.068,2.975,.066,.138,.187,.041,0xe9b84e,M.plaster)
    m.box(fin-.057,1.362,.073,.144,.247,.086,antracita,M.metal)
  }else{
    m.box(fin,techo/2,-retranqueo*.5,.087,techo,retranqueo,corten,M.metal)
    m.at(pose(entrada[0],0,.066),()=>acceso(m,1.972,techo,detalle))
  }
}

function acristalado(m,{largo,fin,fondo,techo,real},detalle){
  const w=largo-fin,n=Math.ceil(w/1.125)
  m.box(fin+w/2,-.668,-fondo/2,w,1.336,fondo,caliza,M.marble)
  m.box(fin+w/2,-.11,-.052,w,.223,.118,antracita,M.metal)
  for(let i=1;i<=n;i++){
    const u=fin+w*(i-.5)/n
    m.box(fin+w*i/n,techo*.5,0,.022,techo,.026,acero,M.chrome)
    m.box(u,.031,-.162,.125,.043,.202,luz,M.lamp)
    if(detalle && (real || Math.abs(u-fin-1.947)>1.063))
      redGrabada(m,u,1.838+.191*Math.cos(i),.023,.943,1.36+i*.224,0xb3b6a7,.013)
  }
  m.box(fin+w/2,techo-.042,-.067,w,.077,.139,acero,M.metal)
  for(let i=0;i<(real?11:7);i++)m.box(largo-w*.176,-.19-.108*i,.023,w*.352,.061,.092,antracita,M.metal)
  // Recepción y ascensor vistos a través de los cristales de Tiendas.
  m.box(fin+w*.33,techo*.5,-fondo*.534,.657*w,techo,.481,cal,M.plaster)
  m.box(fin+w*.46,1.111,-fondo*.534+.258,1.246,2.213,.094,acero,M.metal)
  m.box(fin+w*.46,1.093,-fondo*.534+.321,.025,2.192,.019,antracita,M.metal)
  m.box(fin-.103,techo*.5,-fondo*.54-.673,.236,techo,fondo*.742,corten,M.metal)
  if(!detalle)return
  const x=largo-w*.183
  for(let j=0;j<3;j++)bancoLima(m,x,0,-1.347-j*1.382,Math.min(1.663,w*.234))
  for(let i=0;i<11;i++)m.box(fin+w*.5,techo-.113,-i*.587-.153,w,.063,.029,antracita,M.metal)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)m.box(fin+w*(i+.5)*.25,techo-.161,-j*1.761-.738,.123,.052,.113,luz,M.lamp)
}

function testeros(m,{largo,fondo,techo},detalle){
  // Cara corta hacia Amalia y Puerta de Purchena.
  m.at(pose(0,0,-fondo/2,Math.PI/2),()=>{
    paño(m,0,(techo-.867)/2,0,fondo,techo+.89,corten,M.metal)
    const w=fondo*.516
    m.box(fondo*.242,(techo+1.293)/2,.014,w,techo-1.276,.116,cal,M.plaster)
    if(!detalle)return
    for(let i=0;i<4;i++)paño(m,fondo*.242,1.698+i*.449,.081,w,.016,0xbda993,M.plaster)
    for(let i=0;i<15;i++)m.box(-.962-i*.106,techo-.329,.022,.035,.477,.039,0x241d19,M.metal)
    for(const z of [-2.982,-1.496,-.124])paño(m,z,1.486,.018,.012,2.973,junta)
  })
  // El otro testero conserva libre la barra y el aparcabicis.
  m.at(pose(largo,0,-fondo/2,-Math.PI/2),()=>{
    paño(m,0,(techo-1.914)/2,0,fondo,techo+1.931,corten,M.metal)
    m.box(-fondo*.34,(techo-.641)/2,.034,fondo*.32,techo+.668,.082,cal,M.plaster)
    for(let i=0;i<9;i++)paño(m,-fondo*.34,-.55+i*.421,.081,fondo*.32,.014,caliza)
  })
  m.at(pose(largo/2,0,-fondo,Math.PI),()=>{
    paño(m,0,(techo-1.941)/2,0,largo,techo+1.964,0x784736,M.metal)
    if(!detalle)return
    for(let i=-4;i<=4;i++)paño(m,i*largo*.108,techo*.39,.018,.013,techo*1.431,junta)
    letters(m,'REFUGIOS',[0,1.446,.038],[1,0],largo*.654,1.26,0xcc976a)
    letters(m,'GUILLERMO LANGLE    1937',[0,.655,.04],[1,0],largo*.529,.271,caliza)
  })
}

export function pabellon(m,b,city,detalle){
  const f=b.plantaRefugios,[x,z]=f.p(0,0)
  m.at(pose(x,f.y,z,f.yaw),()=>{
    dintel(m,f.largo,f.fondo,f.alto,detalle)
    panelCorten(m,f,detalle)
    dintelPuerta(m,f,detalle)
    acristalado(m,f,detalle)
    testeros(m,f,detalle)
  })
  return true
}

export function cristalPabellon(world,{p,y,yaw,fin,largo,techo,real,entrada}){
  const m=new Mesh(32),[x,z]=p(0,0)
  m.at(pose(x,y,z,yaw),()=>{
    const pañoVidrio=(a,b)=>paño(m,(a+b)/2,techo/2,.016,b-a,techo,0x8db6bc,M.autoGlass)
    if(real)pañoVidrio(fin,largo)
    else{
      pañoVidrio(fin,entrada[0]-.989)
      pañoVidrio(entrada[0]+.989,largo)
    }
  })
  world.attachLandmark(x,z,m,17,283,0,true,true)
}
