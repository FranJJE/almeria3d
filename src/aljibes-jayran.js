import { masonry } from './architecture.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { postal } from './postales.js'
import { districtRooms, registerRoom } from './rooms.js'

// Tres vasos de 15 × 3,5 m. El zaguán desemboca en el extremo de la
// primera nave, paralelo a Tenor Iribarne. La sala sólo se construye al entrar.
const fondo=7.5,luz=3.5,pared=.638,eje=luz+pared,ancho=eje+luz/2
const ladrillo=0xe6a075,teja=0xcd7f53,arena=0xe7d2b2,cal=0xf6e2c6,bronce=0x5d422c
const imposta=2.455,alto=imposta+luz/2

// Bóveda de cañón y roscas de los arcos. Cada dovela se prolonga
// hasta el dintel en los pasos que cruzan los muros longitudinales.
function cañon(m,x,y,z,r,d,intradós,relleno=0){
  const n=20
  const p=(j,a,b)=>[x+a*Math.cos(j*Math.PI/n),y+a*Math.sin(j*Math.PI/n),z+b]
  for(let i=0;i<n;i++){
    m.quad(p(i,r,-d),p(i,r,d),p(i+1,r,d),p(i+1,r,-d),ladrillo,M.buffBrick,[0,i*r*.077,d,i*r*.077+r*.077])
    if(!intradós)continue
    for(const k of [-d,d]){
      const a=p(i,r+intradós,k),b=p(i+1,r+intradós,k)
      m.quad(p(i,r,k),p(i+1,r,k),b,a,i%2?teja:ladrillo,M.buffBrick,[0,0,.22,.145])
      if(relleno)m.quad(a,b,[b[0],relleno,z+k],[a[0],relleno,z+k],arena,M.ashlar,[i*.09,0,i*.09+.09,.607])
    }
  }
}

function separacion(m,r,x,huecos,redondos){
  let inicio=-fondo
  const paño=(a,b)=>{
    masonry(m,x,0,(a+b)/2,pared,alto,b-a,arena,M.ashlar,3.713)
    r.block(x,(a+b)/2,pared,b-a)
  }
  for(const [z,w] of huecos){
    const radio=w/2
    paño(inicio,z-radio)
    inicio=z+radio
    if(!redondos)m.box(x,3.319,z,pared,1.811,w,arena,M.ashlar)
    else m.at(pose(x,0,z,Math.PI/2),()=>{
      cañon(m,0,1.913,0,radio,pared/2+.011,.237,alto)
      for(const s of [-1,1])masonry(m,s*(radio+.115),0,0,.233,1.926,pared+.032,ladrillo,M.buffBrick,2.139)
    })
  }
  paño(inicio,fondo)
}

function linterna(m,x,z){
  m.post(x,3.728,z,.469,.014,bronce,M.metal,6)
  m.post(x,3.673,z,.126,.133,bronce,M.metal,8,.037)
  m.ellipsoid(x,3.513,z,.151,.22,.151,0xffcb76,M.light,8,6)
  for(const h of [3.361,3.516,3.665])m.post(x,h,z,.025,h===3.516?.166:.131,bronce,M.metal,8)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    m.tube([x+Math.sin(a)*.109,3.355,z+Math.cos(a)*.109],
      [x+Math.sin(a+.695)*.179,3.632,z+Math.cos(a+.695)*.179],.012,.012,bronce,M.metal,5)
  }
}

function nave(m,r,x){
  cañon(m,x,imposta,0,luz/2,fondo,0)
  for(const s of [-1,1]){
    masonry(m,x,0,s*(fondo+.125),luz,alto,.25,arena,M.ashlar,3.713)
    m.box(x+s*1.704,2.427,0,.104,.05,15,0xffdd97,M.light)
    m.box(x+s*1.715,2.481,0,.097,.097,15,bronce,M.metal)
    for(const z of [-3.554,3.554]){
      const u=x+s*1.579
      masonry(m,u,0,z,.353,imposta,.488,ladrillo,M.buffBrick,2.139)
      r.block(u,z,.353,.488)
    }
  }
  for(const z of [-3.554,3.554])cañon(m,x,imposta,z,1.397,.244,.353)
  for(const z of [-5.334,-.051,5.306])if(x!==eje || z<5)linterna(m,x,z)
}

// Un único perfil decide tanto la altura de los peldaños visibles como
// la que pisa el jugador. Dejar un corredor al lado de la escalera.
const inicio=3.962,huella=.293,subida=.153,peldanos=9,fin=inicio+peldanos*huella
function nivel(x,z){
  if(x>4.337 || x<2.433 || z<inicio)return 0
  return Math.min(peldanos,1+Math.floor((z-inicio)/huella))*subida
}

function entrada(m,r){
  const h=subida*peldanos,u=3.482
  for(let j=0;j<peldanos;j++){
    const z=inicio+huella*(j+.5),cota=nivel(u,z)
    m.box(u,cota/2,z,1.448,cota,huella,cal,M.marble)
    m.box(u,cota-.027,z-huella/2,1.452,.048,.029,bronce,M.metal)
  }
  m.box(u,h/2,(fin+fondo)/2,1.448,h,fondo-fin,cal,M.marble)
  for(const s of [-1,1]){
    const x=u+s*.764
    for(const z of [inicio+.089,fin-.116,fondo-.109])
      m.post(x,0,z,nivel(u,z)+.88,.038,bronce,M.metal,7)
    for(const a of [.391,.807]){
      m.tube([x,a+.121,inicio],[x,a+h,fin],.039,.039,bronce,M.metal,7)
      m.tube([x,a+h,fin],[x,a+h,fondo],.039,.039,bronce,M.metal,7)
    }
    r.block(x,(inicio+fondo)*.5,.115,fondo-inicio,2.332)
  }
  m.at(pose(u,h,fondo,Math.PI),()=>{
    m.box(0,1.062,.037,1.427,2.123,.133,0x423123,M.iroko)
    for(let i=-6;i<=6;i++)m.box(i*.101,1.056,.118,.016,2.107,.032,bronce,M.metal)
    m.box(0,1.799,.142,.872,.271,.053,0x285849,M.metal)
    letters(m,'SALIDA',[0,1.799,.178],[1,0],.687,.162,cal)
  })
  r.block(u,fondo-.094,1.432,.188,3.736)
}

function tablao(m,r){
  const z=-6.654
  m.box(-eje,.204,z,3.425,.408,1.693,0xcb8a4c,M.iroko)
  r.block(-eje,z,3.436,1.704)
  for(let j=0;j<8;j++)m.box(-eje,.421,z+(j-3.5)*.212,3.431,.032,.205,0xdea663,M.iroko)
  for(const s of [-1,1]){
    const x=-eje+s*.799
    m.box(x,.863,z,.469,.066,.45,0xc99054,M.iroko)
    for(const i of [-1,1])for(const j of [-1,1])
      m.post(x+.208*i,.43,z+.195*j,j>0?.427:1.074,.023,bronce,M.iroko,7)
    for(const y of [1.124,1.273,1.414])m.box(x,y,z-.195,.441,.06,.052,bronce,M.iroko)
  }
  m.box(-eje,1.651,-7.453,.899,1.878,.012,cal,M.linen)
  letters(m,'PEÑA',[-eje,2.281,-7.432],[1,0],.641,.17,bronce)
  for(const [j,l] of [...'TARANTO'].entries())
    letters(m,l,[-eje,2.021-.185*j,-7.427],[1,0],.233,.166,0x34446a)
}

function sala(m,r,techo){
  for(let j=0;j<20;j++)for(let i=0;i<16;i++){
    const a=ancho/8,b=fondo/10
    m.floor((i-7.5)*a,0,(j-9.5)*b,a,b,(i+2*j)%5?0xd9cebd:0xd3c5b2,M.marble)
  }
  for(const s of [-1,1])masonry(techo,s*(ancho+.15),0,0,.3,alto,15,arena,M.ashlar,3.713)
  separacion(techo,r,eje/2,[[-4.873,1.462],[-.352,1.788],[2.12,1.357]],false)
  separacion(techo,r,-eje/2,[[-4.952,1.273],[.12,1.433],[5.328,1.362]],true)
  for(const x of [-eje,0,eje])nave(techo,r,x)
  entrada(m,r)
  tablao(m,r)
  // Exposición temporal de paisajes, con las estampas locales del juego.
  for(const s of [-1,1])for(const [j,z] of [-5.503,-1.829,1.706,5.427].entries())
    m.at(pose(s*(ancho-.024),1.512,z,s*Math.PI/2),()=>{
      m.box(0,0,0,1.174,.66,.05,bronce,M.iroko)
      m.box(0,0,.024,1.109,.605,.017,cal,M.plain)
      postal(m,j+(s>0?4:0),0,0,.043,1.005)
    })
}

export function aljibesJayran(city,puerta,yaw,carAccess){
  const origen=offset(puerta,-eje,-6.82,yaw+Math.PI/2)
  registerRoom(city,districtRooms.jayran,[...origen,1,yaw+Math.PI/2],city.land.base(...puerta)-4.765,{
    name:'Aljibes de Jayrán',label:'Aljibes',title:'Aljibes de Jayrán · Peña El Taranto',
    carAccess,aliases:'Tenor Iribarne 20 Peña Flamenca El Taranto Aljibes árabes de Jairán',
    arrivals:{Tablao:[-eje,1.336,0,-.074]},
    doors:[[eje,6.82,2.511,-Math.PI/2]],w:ancho,d:fondo,h:alto,
    entry:[3.482,5.916,.051,.174,nivel(3.482,5.916)],exit:[3.482,7.362],
    exitAt:(x,z)=>Math.abs(x-3.482)<.791 && z>6.127?0:null,exitLabels:['Salir a Tenor Iribarne'],
    stacked:true,level:nivel,draw:sala
  })
}
