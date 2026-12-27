import { letters } from './lettering.js'
import { arco, cuarterones, paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const piedra=0xcebca3,cal=0xf7ecda,hierro=0x352f2e,nogal=0x583933,vidrio=0x45535b
const ocre=0xe6b569,bronce=0xb3945c

function forja(m,x,y,z,w,h,detalle,col=hierro){
  paño(m,x,y,z,w,h,col,M.rail,[0,0,w*.716,1])
  if(!detalle)return
  for(const s of [-1,1]){
    m.box(x,y+s*(h/2-.022),z,w+.048,.051,.089,col,M.metal)
    m.box(x+s*w/2,y,z,.041,h,.063,col,M.metal)
  }
  paño(m,x,y+.128*h,z+.024,w,.041,col,M.metal)
}

function placa(m,x,y,texto){
  paño(m,x,y,.074,.294,.218,0x263e52,M.metal)
  letters(m,texto,[x,y,.094],[1,0],.181,.153,cal)
}

function seis(m,w,base,alto,detalle){
  const pie=3.665,piso=(alto-pie)/7
  paño(m,0,(base+pie)/2,.019,w,pie-base,0xded7cd,M.marble,[0,0,4.611,1.98])
  const puerta=-.088*w
  paño(m,puerta,base+1.371,.056,1.694,3.027,0x3d3833)
  forja(m,puerta,base+1.371,.106,1.529,2.935,detalle,0x86847e)
  placa(m,puerta+1.148,base+2.812,'6')
  for(const [x,ancho] of [[-.335,.298],[.253,.436]]){
    paño(m,x*w,base+1.436,.073,ancho*w,3.129,x<0?0x9b9792:0x666564,M.shutter,[0,0,3.4,2.82])
    if(x>0)forja(m,x*w,base+1.436,.114,ancho*w,3.129,false)
  }
  if(detalle){
    letters(m,'EDF GOYA',[puerta,3.111,.08],[1,0],1.329,.192,hierro)
    m.box(-w*.335,2.911,.231,3.057,.394,.47,0x817767,M.metal)
    m.box(w*.253,3.013,.27,w*.441,.748,.546,0x5b575a,M.metal)
    letters(m,'ANA GARCÍA',[w*.21,3.161,.563],[1,0],2.667,.283,cal)
    letters(m,'PELUQUERÍA',[w*.293,2.828,.568],[1,0],2.443,.208,cal)
    for(const s of [-1,1])paño(m,puerta+s*1.14,base+1.813,.094,.337,.481,bronce,M.metal)
  }
  // Cuatro balcones en vuelo y los pisos retranqueados bajo el peto.
  for(let j=0;j<7;j++){
    const y=pie+j*piso,salida=j<4?.689:.284
    m.box(0,y-.112,.5*salida,w+.021,.196,salida+.046,j<4?0x986851:cal,M.marble)
    const col=j===1?cal:0x789592
    for(const s of [-1,1]){
      const x=w*s*.245,ancho=.465*w,galeria=(j===0 && s<0)||(j===1 && s>0)||(j===2 && s<0)
      const z=galeria?salida-.149:.044
      ventana(m,x,y+1.352,z,ancho-.155,2.547,0xefe9dc,vidrio,detalle,4)
      if(!galeria && j!==4)
        paño(m,x,y+1.962,.121,ancho-.221,1.244,j%2?0xcbbba0:0xb9a98e,M.shutter,[0,0,3.61,1.4])
      if(galeria || j<5)forja(m,x,y+.519,salida,ancho+.114,1.012,detalle,col)
      if(detalle && !galeria && j<4){
        m.box(x,y+2.665,.294,ancho,.139,.537,0xc0ad8e,M.cloth)
        for(const lado of [-1,1])m.tube([x+lado*ancho*.471,y+1.282,.07],
          [x+lado*ancho*.471,y+2.605,.512],.026,.028,hierro,M.metal,4)
      }
    }
    m.box(0,y+piso/2,salida/2,.143,piso,salida,0x996c58,M.brick)
  }
}

function ocho(m,w,base,alto,detalle){
  paño(m,0,base+.355,.04,w,.901,0xaa9888,M.marble,[0,0,4.633,.615])
  const porton=-.334*w
  cuarterones(m,porton,base-.165,.072,2.846,3.451,nogal,detalle)
  placa(m,porton+1.141,base+2.809,'8')
  for(const s of [-1,1]){
    m.box(porton+s*1.494,base+1.684,.064,.136,3.445,.171,piedra,M.marble)
    const entrada=s===1,x=entrada?.352*w:.011*w
    const h=entrada?3.29:1.923,y=base+(entrada?1.466:2.144),ancho=entrada?1.624:2.217
    ventana(m,x,y,.076,ancho,h,nogal,vidrio,detalle,2,true)
    forja(m,x,y,.191,ancho-.141,h-.135,detalle)
    if(entrada)paño(m,x,base+.421,.217,ancho,.898,nogal,M.iroko)
  }
  m.box(porton,base+3.379,.123,3.16,.163,.341,piedra,M.marble)
  m.box(0,4.24,.34,w,.257,.733,ocre)
  const tramo=(alto-4.521)/2
  for(let j=0;j<2;j++){
    const y=4.393+j*tramo
    const x=-w*.33,l=w*.303
    ventana(m,x,y+1.34,.057,l*.738,2.702,nogal,vidrio,detalle,2)
    m.box(x,y-.05,.42,l+.297,.157,.92,piedra,M.marble)
    forja(m,x,y+.568,.879,l+.216,1.111,detalle,0x91846f)
    m.box(w*.165,y+tramo/2,.332,w*.671,tramo,.724,ocre)
    const d=w*.145
    for(let i=0;i<4;i++){
      const u=w*.165+(i-1.5)*d,v=y+1.958
      ventana(m,u,v,.715,d-.232,2.089,nogal,vidrio,detalle)
      const h=i===3 && !j?1.073:1.824
      paño(m,u,y+2.934-h/2,.802,d-.291,h,0x684d3e,M.shutter,[0,0,1.347,2.873])
    }
    m.box(w*.165,y+.891,.708,w*.596,.109,.349,piedra,M.marble)
    m.box(0,y+tramo-.054,.419,w,.206,.974,ocre)
  }
}

// Los paños de la esquina de Arapiles forman un mirador con antepecho
// de balaustres. El resto de balcones lleva barandilla de hierro.
function mirador(m,i,w,alto,detalle,base){
  const eje=i===6
  if(eje){
    const radio=.821,y=base+3.659
    paño(m,0,(base+y)/2,.049,1.837,y-base+.093,piedra)
    cuarterones(m,0,base-.068,.099,radio*2,y-base+.074,0x392824,detalle)
    for(let j=0;j<12;j++){
      const q=t=>[radio*Math.cos(t*Math.PI/12),y+radio*Math.sin(t*Math.PI/12),.132]
      m.tri([0,y,.132],q(j+1),q(j),hierro)
    }
    arco(m,0,y,.166,radio,.155,piedra,12)
    if(detalle){
      m.box(0,y+.975,.182,.182,.333,.167,piedra,M.marble)
      paño(m,-w*.461,base+1.739,.103,.182,.252,hierro,M.metal)
    }
  }
  m.box(0,5.398,.526,w*1.331,.237,1.091,piedra,M.marble)
  m.box(0,7.939,.153,w+.028,4.927,.469,0xdbc2a4)
  const ancho=w*.804,y=7.492
  ventana(m,0,y,.405,ancho,3.331,cal,0xabb3b1,detalle,2)
  paño(m,0,y,.524,ancho-.121,3.133,cal,M.shutter,[0,0,ancho,3.125])
  for(const s of [-1,1]){
    m.box(s*w*.442,7.719,.429,.117,4.403,.093,piedra,M.marble)
    m.tube([s*ancho*.5,9.107,.488],[0,9.655,.488],.094,.093,piedra,M.marble,5)
  }
  const n=Math.floor(w/.244)
  for(let j=0;j<n;j++){
    const x=w*1.28*((j+.5)/n-.5)
    m.post(x,5.534,.974,.802,.069,cal,M.marble,5,.057)
    if(detalle)m.post(x,5.681,.974,.354,.101,piedra,M.marble,6,.064)
  }
  m.box(0,6.389,.964,w*1.35,.124,.211,piedra,M.marble)
  m.box(0,alto-.283,.28,w*1.227,.266,.777,piedra,M.marble)
}

function balcon(m,x,detalle){
  const y=5.623
  ventana(m,x,7.49,.051,1.662,3.583,piedra,vidrio,detalle,2,true)
  paño(m,x,7.492,.145,1.452,3.301,0xb7aa9c,M.shutter,[0,0,1.713,3.37])
  m.box(x,9.38,.165,2.062,.193,.318,piedra,M.marble)
  m.box(x,y-.102,.332,2.067,.169,.829,0xb7a58d,M.marble)
  forja(m,x,y+.514,.745,1.972,1.054,detalle)
  for(const s of [-1,1]){
    m.box(x+s*.801,7.516,.114,.12,3.681,.26,piedra,M.marble)
    m.box(x+s*.841,9.559,.136,.293,.277,.311,piedra,M.marble)
    m.box(x+s*.699,5.327,.235,.256,.238,.415,hierro,M.metal)
    m.box(x+s*.948,6.151,.411,.036,1.041,.686,hierro,M.metal)
  }
}

function arapiles(m,b,city,detalle){
  const alto=b.height
  return volumen(m,b,city,0xe9d1b3,({i,w,base,low,wall})=>{
    if(i<4 || i>8){wall();return}
    const esquina=i!==8 && i!==4
    wall(-w/2,w/2,low,alto,0xbc785c,M.brick)
    const zocalo=1.066
    paño(m,0,(low+zocalo)/2,.024,w,zocalo-low,piedra,M.ashlar,[0,0,w/3,1])
    m.box(0,zocalo,.057,w,.111,.144,piedra,M.marble)
    if(esquina)return mirador(m,i,w,alto,detalle,base)
    const n=i===8?2:5,d=w/n
    for(let j=0;j<n;j++){
      const x=d*(j+.5-n/2)
      balcon(m,x,detalle)
      if(i===4 && j===1){
        cuarterones(m,x,base-.063,.062,1.861,4.461,nogal,detalle)
        placa(m,x-1.25,2.79,'15')
        paño(m,x+1.418,1.995,.096,.574,.414,bronce,M.metal)
        if(detalle)letters(m,'ARAPILES',[x+1.418,2.045,.119],[1,0],.458,.098,hierro)
      }else{
        ventana(m,x,3.072,.067,1.62,3.131,hierro,vidrio,detalle,2,true)
        forja(m,x,3.072,.261,1.721,3.163,detalle)
        paño(m,x,.553,.052,1.062,.552,hierro,M.rail)
        m.box(x,4.767,.107,1.816,.153,.278,piedra,M.marble)
      }
      if(detalle)for(const y of [5.171,9.753])m.box(x,y,.096,.278,.215,.207,piedra,M.marble)
    }
    m.box(0,alto-.337,.161,w+.097,.396,.681,piedra,M.marble)
    m.box(0,alto-.673,.139,w+.055,.118,.446,cal,M.marble)
    if(detalle){
      const n=Math.round(w/.348)
      for(let j=0;j<n;j++)m.box(w*((j+.5)/n-.5),alto-.796,.085,.133,.182,.239,piedra,M.marble)
    }
  })
}

function pisos(color,pinta){
  return (m,b,city,detalle)=>volumen(m,b,city,color,({i,w,base,wall})=>{
    wall()
    if(i===5)pinta(m,w,base,b.height,detalle)
    else if(i===1 && w>3.5)for(let y=2;y<b.height-1;y+=3.206)
      ventana(m,0,y,.036,1.472,1.936,hierro,vidrio,false)
  })
}

export function casasGerona(a,b,c){
  a.modelo=pisos(0xc39570,seis)
  b.modelo=pisos(ocre,ocho)
  c.modelo=arapiles
}
