import { M, tint } from './mesh.js'
import { offset, pose } from './math.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño, reja, volumen } from './levante-arquitectura.js'
import { volumenConPaso } from './porticos.js'
import { colocar } from './locales-centro.js'
import { balconForjado } from './casa-puche.js'
import { farolDePared } from './portadas.js'
import { ventana } from './ventanas.js'

const cal=0xfff0d7,caliza=0xe6d7bd,hierro=0x302c28,ocre=0xc58a3d,arena=0xd4c0a3
const madera=0x653724,cristal=0x4e5656

function escarzano(m,x,y,w,h,cerco,fondo,detalle){
  const v=y+h,r=w/2,a=.126,d=.147
  paño(m,x,y+h/2,.055,w,h,fondo,M.window)
  for(const s of [-1,1])m.box(x+s*(r+d/2),y+h/2,.084,d,h,.139,cerco,M.marble)
  const p=(u,t,z)=>[x+u*(r+t),v+a*(1-u*u)+t,z]
  const n=detalle?8:4
  for(let i=0;i<n;i++){
    const u=i*2/n-1,k=(i+1)*2/n-1
    m.tri(p(u,0,.056),[x,v-.014,.055],p(k,0,.056),fondo,M.plain,[0,0,1])
    m.quad(p(u,0,.153),p(k,0,.153),p(k,d,.153),p(u,d,.153),cerco,M.marble)
    if(detalle){
      m.quad(p(u,0,.056),p(k,0,.056),p(k,0,.153),p(u,0,.153),tint(cerco,.735),M.marble)
      m.quad(p(u,.073,.161),p(k,.073,.161),p(k,.103,.161),p(u,.103,.161),tint(cerco,.787),M.marble)
    }
  }
}

function esquinas(m,w,h,detalle){
  for(const s of [-1,1]){
    if(!detalle){
      paño(m,s*(w/2-.224),h/2,.037,.448,h,caliza)
      continue
    }
    const n=Math.round(h/.498)
    for(let i=0;i<n;i++){
      const d=i%2?.466:.718
      m.box(s*(w/2-d/2),h*(i+.5)/n,.05,d,h/n-.021,.113,caliza,M.ashlar)
    }
  }
}

// Los balcones son individuales. Las dos rejas bajas protegen las
// ventanas altas de planta baja y se repiten en los huecos del sótano.
function balcon(m,x,detalle){
  const y=4.687,w=1.469
  escarzano(m,x,y,w,2.554,caliza,madera,detalle)
  ventana(m,x,y+1.236,.071,w-.08,2.483,madera,cristal,detalle,2,true)
  balconForjado(m,x,y,1.996,.529,caliza,detalle,hierro)
  if(!detalle)return
  m.box(x,y-.182,.249,2.062,.081,.584,cal,M.marble)
  for(let i=-6;i<=6;i++){
    const u=x+i*.142
    m.tube([u-.048,y+.143,.557],[u+.048,y+.299,.557],.013,.013,hierro,M.metal,4,false)
    m.tube([u+.048,y+.299,.557],[u-.048,y+.511,.557],.013,.013,hierro,M.metal,4,false)
  }
}

function ventanaBaja(m,x,detalle){
  escarzano(m,x,.926,1.589,2.859,caliza,madera,detalle)
  ventana(m,x,2.314,.078,1.552,2.861,madera,cristal,detalle,2,true)
  reja(m,x,2.345,.243,1.564,2.909,hierro)
  escarzano(m,x,-.068,1.473,.457,arena,hierro,detalle)
  if(!detalle)return
  reja(m,x,.162,.178,1.463,.473,hierro)
  for(const h of [1.207,1.468,2.831,3.717])m.box(x,h,.255,1.581,.039,.039,hierro,M.metal)
  for(let i=-4;i<=4;i++){
    const u=x+i*.142
    m.tube([u-.046,1.043,.273],[u+.051,1.207,.273],.014,.014,hierro,M.metal,4,false)
    m.tube([u+.051,1.207,.273],[u-.046,1.46,.273],.014,.014,hierro,M.metal,4,false)
  }
}

function portada(m,detalle){
  escarzano(m,0,.064,1.74,3.707,caliza,madera,detalle)
  cuarterones(m,0,.063,.071,1.724,3.766,madera,detalle)
  m.box(0,.042,.098,2.017,.132,.308,caliza,M.marble)
  m.box(-1.431,1.946,.069,.711,.564,.091,cal,M.marble)
  letters(m,'CASA DEL',[-1.431,2.034,.137],[1,0],.586,.117,0x76513b)
  letters(m,'POETA',[-1.431,1.887,.137],[1,0],.571,.166,0x6a4832)
  paño(m,1.248,2.406,.087,.194,.228,hierro,M.metal)
  letters(m,'7',[1.248,2.406,.102],[1,0],.144,.179,cal)
  if(!detalle)return
  // La fotografía catastral y las fotos de la casa dejan a la vista
  // el portero, el armario enrasado y la farola de la esquina.
  m.box(-1.43,1.381,.071,.232,.119,.076,caliza,M.marble)
  m.box(1.359,1.674,.071,.419,.319,.082,arena,M.marble)
  m.box(1.352,2.703,.043,.387,.219,.055,0x557483,M.metal)
  paño(m,1.352,2.707,.088,.315,.046,0xe7dca8)
  m.box(-4.091,1.591,.032,.562,.783,.036,0xb7803b,M.metal)
  for(const s of [-1,1])m.box(s*.131,1.194,.216,.043,.431,.057,0x916d36,M.metal)
  farolDePared(m,4.281,4.618,hierro)
}

function casa(m,b,city,detalle){
  const h=b.height
  return volumen(m,b,city,ocre,({i,w,wall,low,base})=>{
    wall()
    if(i!==b.casaPoeta)return
    esquinas(m,w,h,detalle)
    paño(m,0,(low+base+.784)/2,.031,w,base+.784-low,caliza,M.ashlar)
    m.at(pose(0,base,0),()=>{
      for(const s of [-1,1]){
        m.box(s*(w+1.929)/4,.76,.101,(w-1.929)/2,.167,.185,caliza,M.marble)
        ventanaBaja(m,s*w*.296,detalle)
      }
      for(const x of [-w*.296,0,w*.296])balcon(m,x,detalle)
      m.box(0,4.35,.067,w,.108,.179,cal,M.marble)
      portada(m,detalle)
    })
    for(const [a,d] of [[.511,.154],[.351,.227],[.145,.319],[.028,.413]])
      m.box(0,h-a,.079,w+.106,.142,d,caliza,M.marble)
  },h,0xae705a)
}

export function casaValente(city,b,i){
  const {x,z,yaw,w}=frente(contorno(b),i)
  const ficha=b.facades?.get(i)?.find(t=>t.number==='7' && t.kind==='door')
  if(ficha)colocar(ficha,b,i,w/2-.992,w/2+.992)
  b.modelo=casa
  b.casaPoeta=i
  b.height=city.land.base(x,z)-city.land.base(b.cx,b.cz)+8.511
  const p=(u,v)=>offset([x,z],u,v,yaw)
  city.fixture(p(4.281,.89),city.land.base(x,z)+4.659,.853)
  return {p,yaw,ficha}
}

function balcones(m,w,base,h,detalle,esquina){
  const n=Math.max(2,Math.round(w/3.354)),d=w/n,altura=(h-3.643)/4
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*d
    if(esquina && j===(esquina>0?n-1:0)){
      cuarterones(m,x,base,.064,1.673,2.762,0x583c31,detalle)
    }else{
      ventana(m,x,base+1.655,.063,d*.617,1.97,hierro,cristal,detalle)
      if(detalle)reja(m,x,base+1.646,.209,d*.648,2.033,hierro)
    }
    for(let k=0;k<4;k++){
      const y=3.423+k*altura
      ventana(m,x,y+1.036,.051,d*.621,2.089,cal,0x506062,detalle,2)
      if(detalle && (j+k)%3===1)paño(m,x,y+1.632,.178,d*.617,.879,0xc0ad94,M.shutter)
    }
  }
  for(let k=0;k<4;k++){
    const y=3.352+k*altura
    if(!esquina){
      m.box(0,y,.128,w,.174,.342,caliza,M.marble)
      continue
    }
    const largo=d*1.134,x=esquina*(w*.5-largo/2-1.092)
    m.box(x,y,.331,largo,.203,.839,caliza,M.marble)
    if(detalle)reja(m,x,y+.576,.706,largo,.972,hierro)
    else m.box(x,y+.543,.706,largo,.921,.038,hierro,M.rail)
    for(const s of [-1,1]){
      const u=x+s*largo/2
      for(const nivel of [.15,.956])m.box(u,y+nivel,.353,.038,.046,.701,hierro,M.metal)
      if(detalle)for(let j=1;j<=4;j++)m.box(u,y+.549,j*.132,.028,.818,.026,hierro,M.metal)
    }
  }
}

function esquinaBailen(m,b,city,detalle){
  return volumen(m,b,city,0xf0dcbb,({i,w,base,low,wall})=>{
    wall()
    if(![2,3,4].includes(i))return
    paño(m,0,(low+3.355)/2,.028,w,3.355-low,0xc9ac8c,M.ashlar,[0,0,w/3,1])
    balcones(m,w,base,b.height,detalle,i===3?1:i===4?-1:0)
    m.box(0,b.height-.166,.123,w,.263,.421,cal,M.marble)
  })
}

function casaBlanca(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,w,wall})=>{
    wall()
    if(i!==4)return
    for(const u of [-2.633,.019,2.681]){
      ventana(m,u,1.829,.054,1.347,2.16,madera,cristal,detalle,2,true)
      if(detalle)reja(m,u,1.836,.208,1.371,2.163)
      ventana(m,u,5.627,.071,1.473,2.163,madera,cristal,detalle)
      balconForjado(m,u,4.545,1.587,.313,caliza,detalle)
    }
    m.box(0,b.height-.146,.088,w,.262,.376,caliza,M.marble)
  })
}

// En la acera opuesta se conserva el paso existente por la esquina con
// Gutiérrez de Cárdenas. Sólo se visten los paños macizos de la casa baja.
function casaBaja(m,b,city,detalle){
  return volumenConPaso(m,b,city,detalle,0xd9a955,({i,w,wall})=>{
    wall()
    if(i===8)m.box(0,b.height-.146,.088,w,.262,.376,caliza,M.marble)
  },({i,l,r,base})=>{
    if(i!==8 || r-l<8.219)return
    m.at(pose((l+r)/2,base,0),()=>{
      esquinas(m,r-l,b.height,detalle)
      cuarterones(m,-.103,0,.076,1.617,3.359,madera,detalle)
      for(const s of [-1,1])ventanaBaja(m,s*(r-l)*.314,detalle)
    })
  })
}

export function entornoValente(city,finca){
  const esquina=finca(-344.68,126.82)
  if(esquina)esquina.modelo=esquinaBailen
  const blanca=finca(-374.33,110.18)
  if(blanca)Object.assign(blanca,{modelo:casaBlanca,height:8.107})
  const baja=city.blocks.cell(-365.27,99.47).find(b=>Math.hypot(b.cx+365.27,b.cz-99.47)<.15 &&
    !b.modelo && !b.modelled && !b.facades && b.passages && b.clearance<5.124)
  if(baja)Object.assign(baja,{modelo:casaBaja,height:5.239})
}
