import { flag } from './brisa.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, parcela, volumen } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { farolPared } from './catedral-piedra.js'

const cal=0xfff3de,marmol=0xe6cfad,rosa=0xd78977,vidrio=0x465659,hierro=0x2a2b2b,castaño=0x714124
const placa=0x4c494a

function calle(m,x,y,nombre,tipo){
  m.box(x,y,.083,1.129,.477,.168,0xe7d9c3,M.marble)
  letters(m,tipo,[x,y+.107,.175],[1,0],.665,.125,placa)
  letters(m,nombre,[x,y-.095,.175],[1,0],.937,.194,placa)
}

function vuelta(m,x,y,w,z,detalle,tono=cal){
  paño(m,x,y+.504,z,w,1.011,hierro,M.rail,[0,0,w*.811,.983])
  if(!detalle)return
  m.box(x,y-.093,z*.427,w+.184,.175,z+.113,tono,M.marble)
  m.box(x,y-.221,z*.316,w+.025,.081,z-.028,marmol,M.marble)
  for(const a of [.087,.971])m.box(x,y+a,z,w+.036,.055,.061,hierro,M.metal)
  for(const s of [-1,1]){
    const u=x+w*.5*s
    m.box(u,y+.499,z,.052,1.037,.051,hierro,M.metal)
    for(const a of [.087,.971])m.box(u,y+a,z/2,.055,.051,z,hierro,M.metal)
  }
}

function balcon(m,x,y,w,abierto,detalle){
  const h=2.316
  paño(m,x,y+h/2,.024,w+.229,h+.193,cal,M.marble)
  paño(m,x,y+h/2,.06,w,h,vidrio,M.window)
  if(detalle){
    for(const s of [-1,0,1])paño(m,x+s*(w/2-.048),y+h/2,.085,.097,h,cal)
    for(const a of [.477,1.873])paño(m,x,y+a,.086,w,.08,cal)
    if(!abierto)paño(m,x,y+h-.806,.091,w,1.599,0xe2dfd5,M.shutter,[0,0,1,1.94])
    m.box(x,y+h+.161,.084,w+.488,.157,.239,marmol,M.marble)
  }
  vuelta(m,x,y,w+.448,.477,detalle)
}

function rejas(m,x,y,detalle){
  const w=1.346,h=2.716
  paño(m,x,y+h/2,.038,w+.305,h+.311,marmol,M.marble)
  paño(m,x,y+h/2,.054,w,h,vidrio,M.window)
  paño(m,x,y+h/2,.181,w,h,hierro,M.rail,[0,0,1.054,1.176])
  if(!detalle)return
  paño(m,x,y+h/2,.088,.087,h,cal)
  for(const a of [.147,.604,1.731,2.486])paño(m,x,y+a,.189,w,.047,hierro,M.metal)
  for(const s of [-1,1])m.box(x+(w/2+.108)*s,y+h/2,.06,.193,h+.186,.213,cal,M.marble)
  m.box(x,y+h+.132,.068,w+.53,.103,.288,cal,M.marble)
  m.box(x,y-.137,.103,w+.404,.106,.363,cal,M.marble)
}

// La casa del 1 cierra la vista desde el Sol. El zócalo de mármol
// desciende hacia la cochera, pero las dos cornisas son continuas.
function bendicho(m,b,city,detalle){
  const alto=b.height,nivel=4.615
  return volumen(m,b,city,rosa,({i,w,low,base,wall})=>{
    wall()
    if(i!==1 && i!==2)return
    const basePiedra=1.081
    paño(m,0,(nivel+low)/2,.009,w,nivel-low,0xf5dfc2,M.plaster)
    paño(m,0,(basePiedra+low)/2,.021,w,basePiedra-low,0xe2baab,M.ashlar,[0,0,w/4.776,(basePiedra-low)/4.776])
    if(detalle){
      for(let y=1.134;y<nivel;y+=.484)paño(m,0,y,.024,w,.026,0xb19577,M.marble)
      for(const y of [nivel-.327,nivel-.137,alto-.712,alto-.166,alto-.043])
        m.box(0,y,.066,w+.071,.082,.313,cal,M.marble)
      for(const s of [-1,1])paño(m,(w/2-.19)*s,(nivel+alto)/2,.05,.391,alto-nivel,marmol,M.marble)
      for(let k=0;k<8;k++)m.box((k-3.5)*w/8,alto-.447,.122,.18,.264,.316,marmol,M.marble)
    }
    const n=i===1?3:4
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      const puerta=i===2 && j===2,cochera=i===2 && j===3
      if(puerta || cochera){
        const d=cochera?2.846:1.524,h=3.724-low
        paño(m,x,low+h/2,.057,d+.248,h+.249,marmol,M.marble)
        paño(m,x,low+h/2,.079,d,h,puerta?hierro:0x626563,cochera?M.shutter:M.metal,[0,0,1.35,3.124])
        paño(m,x,3.382,.093,d,.65,hierro,M.rail)
        if(detalle && puerta){
          paño(m,x,1.769,.092,d-.253,2.251,0x523c33,M.iroko)
          paño(m,x,1.769,.103,d-.261,2.254,hierro,M.rail,[0,0,1,2])
          paño(m,x+.985,2.021,.067,.213,.239,cal)
          letters(m,'1',[x+.985,2.021,.079],[1,0],.19,.165,placa)
        }
      }else rejas(m,x,1.287,detalle)
      const ancho=i===2?1.392:1.186
      for(const k of [0,1]){
        const y=nivel+k*3.597
        if(detalle)for(const s of [-1,1])paño(m,x+s*1.193,y+1.717,.024,.22,3.668,marmol)
        balcon(m,x,y,ancho,(j+k)%3===0,detalle)
      }
    }
    if(!detalle)return
    if(i===2){
      calle(m,-w/2+.756,3.887,'BENDICHO','PLAZA DE')
      farolPared(m,w/2-.318,4.099,.034)
    }else calle(m,w/2-.772,3.824,'CUBO','CALLE')
  },alto,0xbc8e7c)
}

function madera(m,x,y,w,h,detalle){
  paño(m,x,y+h/2,.034,w+.273,h+.298,0xcca27d,M.marble)
  paño(m,x,y+h/2,.053,w,h,vidrio,M.window)
  if(!detalle)return
  for(const s of [-1,0,1])paño(m,x+s*(w/2-.044),y+h/2,.075,.084,h,castaño,M.iroko)
  for(const a of [.067,.458,.907,1.652,2.243,h-.068])paño(m,x,y+a,.087,w,.076,castaño,M.iroko)
}

// El portal de Cultura cae entre dos aristas casi colineales. Un
// único eje permite centrar el balcón de las banderas sobre su puerta.
function cultura(m,b,city,detalle){
  const p=contorno(b),{x,z,w,yaw}=frente([p[0],p[2]],0),h=b.height
  const y=city.land.base(b.cx,b.cz),nivel=4.051
  volumen(m,b,city,0xf5e2b9,({wall})=>wall(),h)
  m.at(pose(x,y,z,yaw),()=>{
    paño(m,0,-.214,.023,w,1.714,0xdbc2ac,M.marble,[0,0,w/4.182,.458])
    m.box(0,h-.097,.059,w,.157,.386,0xa2734e,M.iroko)
    paño(m,0,nivel-.314,.038,w,.131,0xcdb893)
    for(const s of [-1,0,1]){
      const u=s*w*.349,base=city.land.base(...offset([x,z],u,0,yaw))-y
      madera(m,u,nivel,1.329,2.699,detalle)
      vuelta(m,u,nivel,s?2.077:2.556,.682,detalle,0xcdab83)
      if(s)madera(m,u,base+.061,1.425,3.077,detalle)
    }
    paño(m,0,1.364,.086,1.932,3.768,0xb19071,M.marble)
    paño(m,0,1.383,.102,1.507,3.433,0x2d2726,M.window)
    if(!detalle)return
    paño(m,0,1.376,.142,1.491,3.449,hierro,M.rail,[0,0,1.3,1])
    for(const a of [.61,2.275])paño(m,0,a,.153,1.523,.076,hierro,M.metal)
    m.box(0,3.371,.136,2.378,.172,.31,0xc8ad8d,M.marble)
    const colores=[[0x086946,cal,0x086946],[0xaf1d24,0xffcb38,0xaf1d24],[cal,0x5ca7a7,cal]]
    for(const s of [-1,0,1]){
      const u=.819*s
      m.tube([u,nivel,.691],[u,nivel+2.691,1.074],.025,.021,cal,M.metal,6)
      m.at(pose(u,nivel+2.602,1.065,2.249,0,-.572),()=>{
        flag(m,0,0,0,.776,.664,colores[s+1],{stripe:s?1/3:.25})
      })
    }
    farolPared(m,2.836,nivel+.49,.025)
    paño(m,1.661,2.116,.054,.865,.545,cal)
    paño(m,1.661,2.313,.063,.862,.169,0x193e82)
    letters(m,'Cultura',[1.661,2.058,.078],[1,0],.71,.164,0x173b6d)
    paño(m,1.139,2.635,.044,.246,.243,hierro)
    letters(m,'15',[1.139,2.635,.059],[1,0],.227,.153,cal)
  })
  return true
}

export function casasBendicho(city){
  const casa=parcela(city,-246.655,218.19,'')
  if(casa && contorno(casa).length===13)Object.assign(casa,{height:12.206,modelo:bendicho})
  const dip=parcela(city,-269.59,245.09,'Área de Cultura de la Diputación Provincial de Almería')
  if(dip && contorno(dip).length===15)Object.assign(dip,{height:7.907,modelo:cultura})
}
