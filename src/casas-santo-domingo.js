import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño, reja } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { cruzFarmacia } from './tiendas.js'
import { cristalera, ventana } from './ventanas.js'

const plaza='Plaza Virgen del Mar',cal=0xfef5e8,piedra=0xc9ad92,gris=0xa2978b,castaño=0x6a4836
const nogal=0x4e3e39,hierro=0x383435,vidrio=0x47535d,crema=0xeedbc5

export function numeroPlaza(m,x,y,n){
  m.box(x,y,.147,.31,.234,.037,0x293f4a,M.metal)
  letters(m,n,[x,y,.171],[1,0],.257,.19,cal)
}

function botica(m,t,w,h,detalle){
  const burdeos=0x622845,v=h-.739
  paño(m,0,(v-.32)/2,.058,w,v+.32,0xeaecea,M.services,[.12,.004,.88,.246])
  m.box(0,v+.344,.155,w+.151,.686,.387,burdeos,M.metal)
  letters(m,'FARMACIA',[0,v+.471,.362],[1,0],w-.452,.357,cal,null,M.backlit)
  letters(m,'SANTO DOMINGO',[0,v+.152,.362],[1,0],w-.528,.207,cal)
  cruzFarmacia(m,-w/2+.065,h-.227)
  if(detalle){
    for(const x of [-w/2,-.572,.572,w/2])m.box(x,v/2,.143,.067,v,.116,hierro,M.metal)
    for(const s of [-1,1]){
      const x=s*(w/4+.291)
      paño(m,x,1.116,.147,.808,1.358,s<0?0xd1d5ca:0xbad2d8,M.plaster)
      for(let j=0;j<3;j++)m.box(x+(j-1)*.142,1.052,.181,.118,.324,.082,j===1?cal:0x9ca6a0,M.plaster)
      m.box(x,.852,.197,.628,.038,.087,burdeos,M.metal)
    }
  }
  return true
}

function portal(m,t,w,h,detalle){
  cristalera(m,0,.048,w,h-.125,0x56514c,0x414442,detalle)
  numeroPlaza(m,w/2-.224,h-.282,t.number)
  return true
}

// La farmacia ocupa la crujía del mirador. A un lado queda la cochera
// y al otro, bajo el arco, el acceso a las viviendas.
function mirador({m,w,y,nivel,top,cota,detalle}){
  const x=.659,nogalClaro=0x8c7260
  paño(m,0,(top+y)/2,0,w,top-y,crema,M.plaster)
  const h=(top-nivel-.237)/4
  const acceso=cota(3.759)
  cristalera(m,3.759,acceso,1.176,nivel-acceso-.52,0x64574d,0x36302c,detalle)
  numeroPlaza(m,3.759,nivel-.284,'9')
  paño(m,-3.176,(nivel+y)/2,.033,2.638,nivel-y,gris,M.shutter,[0,0,1.744,2.669])
  if(detalle){
    paño(m,-3.176,cota(-3.176)+1.548,.075,.688,.688,0x874344)
    paño(m,-3.176,cota(-3.176)+1.548,.091,.563,.141,cal)
  }
  for(const u of [-4.564,-1.653,3.073,4.522])m.box(u,(top+y)/2,.067,.296,top-y,.168,piedra,M.ashlar)
  for(let k=0;k<4;k++){
    const v=nivel+h*k
    for(const u of [-2.814,3.767]){
      const w=u>0?1.017:1.324
      ventana(m,u,v+h*.506,.058,w,h-.49,cal,vidrio,detalle,2,true)
      m.box(u,v+h-.197,.069,w+.233,.138,.187,nogalClaro,M.marble)
      if(detalle)reja(m,u,v+.608,.175,w,.904,hierro)
    }
    const l=v+.179,fondo=.656
    m.box(x,v+.043,.329,3.651,.208,.747,piedra,M.marble)
    const p=[[x-1.785,.021],[x-1.261,fondo],[x+1.261,fondo],[x+1.785,.021]]
    for(let i=0;i<3;i++){
      const [u,a]=p[i],[r,b]=p[i+1]
      m.quad([u,l,a],[r,l,b],[r,v+h-.049,b],[u,v+h-.049,a],0x52626a,M.window)
      const n=detalle?i===1?5:2:1
      for(let j=0;j<=n;j++){
        m.box(u+(r-u)*j/n,v+h/2,a+(b-a)*j/n,.076,h,.079,cal,M.metal)
      }
      for(const d of [.261,h-.674])m.tube([u,v+d,a],[r,v+d,b],.067,.067,cal,M.metal,4)
    }
    if(!k){
      m.box(x,l+.476,.692,2.533,.997,.081,cal,M.plaster)
      letters(m,'PARAFARMACIA',[x,l+.526,.747],[1,0],2.373,.223,nogal)
    }
  }
  m.box(0,top-.136,.081,w,.176,.262,cal,M.marble)
  m.box(x,top-.052,.278,3.803,.189,.883,cal,M.marble)
}

function ocho({m,w,y,nivel,top,detalle}){
  paño(m,0,(top+y)/2,0,w,top-y,0xe3c7ac)
  const h=(top-nivel-.3)/3
  for(let j=0;j<3;j++){
    const v=nivel+j*h
    ventana(m,0,v+h*.481,.064,w-.986,h-.348,cal,vidrio,detalle,4,true)
    vuelo(m,0,v+.088,w-.291,.479,crema,detalle)
    if(detalle)m.box(0,v+h-.178,.114,w-.448,.144,.318,cal,M.marble)
  }
  m.box(0,top-.141,.126,w,.237,.389,piedra,M.marble)
}

function porton(m,t,w,h,detalle){
  cuarterones(m,0,-.153,.071,w,h-.262,nogal,detalle)
  numeroPlaza(m,w/2+.453,1.932,t.number)
  return true
}

export function copete(m,x,y,w,c){
  m.box(x,y,.132,w+.152,.11,.328,c,M.marble)
  m.post(x,y+.017,.136,.185,.092,c,M.marble,7,.053)
  for(const s of [-1,1]){
    m.tube([x,y+.221,.132],[x+s*w*.463,y+.022,.132],.068,.047,c,M.marble,6)
    m.ellipsoid(x+s*.233,y+.115,.157,.105,.094,.069,c,M.marble,6,3)
  }
}

// Se conserva el rótulo antiguo sobre los dos vanos tapiados. El
// buscador remite al portal del número 7, con su doble hoja de madera.
function papeleria({m,w,y,nivel,top,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe1c7ac,M.plaster)
  m.box(0,nivel+.053,.113,w,.154,.318,piedra,M.ashlar)
  m.box(0,top-.163,.113,w,.233,.444,piedra,M.marble)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*w/4,b=cota(x),h=nivel-b-.433
    if(j!==2){
      const v=b+h*.5
      paño(m,x,v,.039,1.848,h,piedra,M.ashlar)
      paño(m,x,v,.067,1.596,h-.149,j===3?0x594d42:0xdfd5c6)
      if(detalle && j===3)reja(m,x,v,.108,1.619,h-.18,hierro)
    }
    const alto=top-nivel-.967
    ventana(m,x,nivel+.241+alto/2,.06,1.483,alto,nogal,0x6f685e,detalle,2,true)
    vuelo(m,x,nivel+.188,2.127,.58,piedra,detalle)
    for(const s of [-1,1])m.box(x+s*.813,nivel+.23+alto/2,.081,.128,alto+.082,.186,crema,M.marble)
    if(detalle)copete(m,x,top-.652,1.871,piedra)
  }
  letters(m,'PAPELERÍA Sº DOMINGO',[-w*.232,nivel-.255,.104],[1,0],w*.48,.346,0x624536)
  if(detalle){
    for(let j=0;j<6;j++)paño(m,0,nivel-.594-j*.577,.022,w,.017,0x987f6a)
    paño(m,0,top+.229,.011,w,.568,hierro,M.rail,[0,0,w*.71,1])
    for(let i=0;i<5;i++)m.box((w-.298)*(i/4-.5),top+.233,0,.283,.551,.347,piedra,M.marble)
    m.box(0,top+.493,.032,w,.05,.068,hierro,M.metal)
  }
}

function medianera({m,w,y,top}){
  paño(m,0,(top+y)/2,0,w,top-y,0xe5d6c1,M.plaster)
  m.box(0,top-.109,.057,w,.212,.244,piedra,M.ashlar)
}

function alvarez({m,i,w,y,nivel,top,detalle}){
  const esquina=i===4,alto=(top-nivel-.241)/7,n=esquina?2:8
  const ancho=(w-3.148)/n
  paño(m,0,(top+y)/2,0,w,top-y,0xe0c7a8,M.marble,[0,0,w/4.14,(top-y)/3.2])
  paño(m,0,(y+nivel)/2,.031,w,nivel-y,0xb6aca0,M.marble,[0,0,w/2.5,1.24])
  m.box(0,nivel,.088,w,.214,.377,piedra,M.ashlar)
  for(let j=0;j<7;j++){
    const v=nivel+alto*j
    for(let k=0;k<n;k++){
      const u=(k+.5)*ancho-w/2+(esquina?3.148:0)
      ventana(m,u,v+alto*.52,.028,1.858,1.479,cal,vidrio,detalle)
      const d=.203+((k+4*j)%5)*.298
      paño(m,u,v+alto*.52+.739-d/2,.082,1.795,d,0xd7d1c5,M.shutter,[0,0,1.362,d])
    }
    const x=(esquina?-1:1)*(w/2-1.573)
    ventana(m,x,v+1.257,.043,2.293,2.327,crema,vidrio,detalle)
    vuelo(m,x,v+.067,3.136,.773,crema,detalle)
  }
  for(let j=0;j<n+1;j++){
    if(!esquina && j===5)continue
    const x=w*((j+.5)/(n+1)-.5)
    ventana(m,x,nivel-1.342,.054,2.108,1.345,hierro,0x4a4b48,detalle,3)
  }
  if(detalle){
    if(esquina)placaCalle(m,-w/2+.86,nivel-.52,'VIRGEN DEL MAR','PLAZA')
    else placaCalle(m,w/2-.91,nivel-.52,'ÁLVAREZ DE CASTRO')
  }
}

export function casasSantoDomingo(city,finca){
  const farmacia=finca(-114.38,339.76),ochoCasa=finca(-109.54,342.56)
  const siete=finca(-101.11,346.28),esquina=finca(-90.33,354.39)
  const t=farmacia?.facades?.get(11)?.find(t=>t.title==='Farmacia Santo Domingo')
  if(t){
    ;(farmacia.frentesCentro??=[])[11]=mirador
    colocar(t,farmacia,11,3.191,7.627)
    Object.assign(t,{number:'9',modelo:botica})
    farmacia.frentesCentro[12]=medianera
  }
  if(ochoCasa && contorno(ochoCasa).length>13 && Math.abs(frente(contorno(ochoCasa),13).w-4.52)<.109){
    ;(ochoCasa.frentesCentro??=[])[13]=ocho
    alta(city,ochoCasa,13,.407,4.124,'door','','8',portal,plaza)
  }
  if(siete && contorno(siete).length>7 && Math.abs(frente(contorno(siete),7).w-12.84)<.115){
    ;(siete.frentesCentro??=[])[7]=papeleria
    const t=alta(city,siete,7,7.161,8.898,'door','','7',porton,plaza)
    if(t)t.aliases='Antigua Papelería Santo Domingo'
  }
  if(esquina && contorno(esquina).length>4 && Math.abs(frente(contorno(esquina),4).w-11.031)<.106){
    for(const i of [3,4])(esquina.frentesCentro??=[])[i]=alvarez
    esquina.frentesCentro[5]=medianera
    alta(city,esquina,3,18.783,21.352,'door','','2',portal,'Calle Álvarez de Castro')
  }
}
