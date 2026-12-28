import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const cal=0xfff9ea,marfil=0xefe3ca,mar=0x336877,acero=0x727d7b,forja=0x382f2a,madera=0xc19265
const alto=3.532

// Maqueta de sobremesa. Los arriostramientos sostienen el tablero de
// vía estrecha entre las vigas del tren y la tolva que da al mar.
function cargadero(m){
  m.box(0,.419,0,2.214,.833,.838,cal,M.plaster)
  m.box(0,.86,0,2.29,.17,.906,madera,M.iroko)
  m.box(0,.958,0,2.225,.039,.838,mar,M.plain)
  m.box(-.856,.994,0,.512,.083,.838,marfil,M.stone)
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      const x=-.854+i*.246
      m.box(x,1.174,s*.172,.018,.411,.016,forja,M.metal)
      if(!i)continue
      for(const d of [-1,1])m.tube([x-.238,1.181+.156*d,s*.172],[x,1.181-.156*d,s*.172],.007,.007,forja,M.metal,4)
    }
    m.box(.019,1.381,s*.179,1.756,.043,.039,0x956043,M.metal)
    m.box(.027,1.433,s*.079,1.969,.016,.014,acero,M.metal)
  }
  m.box(.691,1.247,0,.729,.232,.311,0xad6d44,M.metal)
  for(let i=0;i<5;i++){
    const x=-.783+i*.208
    m.box(x,1.487,0,.183,.098,.155,i?0x803e2d:forja,M.metal)
    if(i===0)m.post(x,1.532,0,.074,.022,forja,M.metal,8)
  }
  m.box(0,.635,.431,1.563,.22,.059,forja,M.metal)
  letters(m,'CABLE INGLÉS',[0,.633,.469],[1,0],1.29,.111,cal)
}

// La sala de bienvenida reúne tres estampas para orientar al visitante.
function muralla(m){
  paño(m,0,1.837,0,3.98,1.83,forja)
  paño(m,0,1.873,.011,3.877,1.629,0x60919a)
  paño(m,0,1.277,.026,3.877,.408,0x214764)
  m.at(pose(1.262,2.353,.016,0,Math.PI/2),()=>m.post(0,0,0,.021,.208,0xedc568,M.plain,24))
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.318,t=1.145+.66*Math.sin(.253*i)
    paño(m,x,(1.089+t)*.5,.036,.331,t-1.089,0xb36a43)
    paño(m,x,t+.073,.049,.334,.181,0xecc084)
    if(i%3===1)paño(m,x,t+.126,.062,.224,.377,marfil)
    for(let j=0;j<3;j++)paño(m,x+.104*(j-1),t+(i%3===1?.323:.173),.062,.062,.045,marfil)
  }
  letters(m,'ALMERÍA',[0,.571,.091],[1,0],2.362,.295,forja)
}

function escalera(m,r){
  const u=2.812,z=-.109
  r.block(u,z,2.123,4.553,alto)
  m.at(pose(u,0,z,0),()=>{
    for(let i=0;i<11;i++){
      const y=(i+1)*.164
      m.box(.487,y/2,1.894-i*.303,.964,y,.304,marfil,M.marble)
      m.box(-.486,1.749+y,-1.136+i*.303,.963,.152,.304,marfil,M.marble)
    }
    m.box(0,1.721,-1.803,2.021,.17,1.083,marfil,M.marble)
    for(const s of [-1,1]){
      const x=.492+s*.476
      for(let j=0;j<=5;j++)m.box(x,.635+j*.328,1.886-j*.606,.037,.97,.046,acero,M.metal)
      m.tube([x,1.124,1.894],[x,2.764,-1.136],.039,.039,forja,M.metal,7)
    }
    m.box(.527,.067,2.158,1.116,.128,.189,acero,M.metal)
    m.box(.527,1.169,2.158,1.176,.057,.092,acero,M.metal)
    for(const x of [-.013,1.062])m.post(x,0,2.158,1.193,.035,acero,M.metal,8)
    r.block(u+.527,z+2.158,1.139,.163,1.194)
    m.box(.528,1.077,2.235,1.017,.416,.062,forja,M.metal)
    letters(m,'ASCENSOR',[.439,1.076,2.277],[1,0],.738,.126,cal)
    for(const s of [-1,1])m.tube([.871,1.079+s*.063,2.281],[.979,1.079,2.281],.013,.013,cal,M.metal,6)
  })
}

export function recepcionCIP(m,r,techo){
  const x=4.293,z=-1.477,w=5.094,d=11.733
  m.box(x,-.116,z,w,.223,d,marfil,M.marble)
  techo.box(x,alto+.082,z,w+.14,.175,d+.15,cal,M.plaster)
  for(const s of [-1,1]){
    m.box(x+s*w/2,alto/2,z,.135,alto,d,cal,M.plaster)
    m.box(x,alto/2,z+s*d/2,w,alto,.143,cal,M.plaster)
    m.box(x+s*(w/2-.078),.074,z,.047,.145,d,acero,M.metal)
    for(let i=0;i<5;i++){
      m.box(x+s*1.711,3.47,3.386-i*2.444,.059,.052,1.821,0xfffee4,M.lamp)
    }
  }
  r.block(.371,0,2.924,16.613)
  r.block(7.067,0,.626,16.613)
  r.block(x,-7.76,w,1.017)
  r.block(x,6.354,w,4.099)
  m.at(pose(x,0,-7.262,0),()=>muralla(m))
  m.at(pose(x,0,-5.578,0),()=>cargadero(m))
  r.block(x,-5.578,2.314,.923,1.571)
  escalera(m,r)
  m.box(6.052,1.759,-3.162,1.526,3.549,2.312,cal,M.plaster)
  m.at(pose(6.761,0,1.168,Math.PI/2),()=>{
    paño(m,0,1.747,.008,3.446,3.425,mar)
    letters(m,'CIP',[.175,2.386,.025],[1,0],1.567,.761,cal)
    letters(m,'INFORMACIÓN',[.184,1.853,.023],[1,0],2.291,.181,marfil)
    m.box(0,.524,1.13,3.39,1.078,.658,cal,M.plaster)
    m.box(0,1.103,1.13,3.434,.086,.74,madera,M.iroko)
    m.box(-.869,1.327,1.134,.59,.395,.06,forja,M.metal)
    m.box(-.869,1.223,1.132,.073,.189,.063,acero,M.metal)
    for(let i=0;i<4;i++)m.box(.544+i*.234,1.178,1.167,.203,.074,.314,i%2?mar:marfil,M.plaster)
    r.block(5.631,1.168,.749,3.441,1.156)
  })
  r.person(6.335,1.055,-1.357,3)
  m.at(pose(4.9,0,4.307,Math.PI),()=>{
    m.box(0,1.28,0,2.261,2.586,.095,forja,M.metal)
    for(const s of [-1,1]){
      paño(m,s*.538,1.304,.073,1.029,2.383,0x667682,M.window)
      m.box(s*.157,1.224,.117,.037,.449,.056,acero,M.chrome)
    }
    letters(m,'SALIDA',[0,2.991,.039],[1,0],1.454,.269,forja)
  })
}
