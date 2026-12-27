import { fincaAlmedina } from './casas-almedina.js'
import { frentesGaleno } from './galeno-plan.js'
import { forja, placa, portada, ventana } from './huecos-almedina.js'
import { letters } from './lettering.js'
import { cuarterones, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { along, distance, offset, pose } from './math.js'
import { M, tint } from './mesh.js'
import { farolDePared, oculo } from './portadas.js'

const cal=0xfff9ee,crema=0xf5dfbd,arena=0xd6ac75,salmon=0xeaa676
const celeste=0xa9c8ea,madera=0x875034,hierro=0x393d38,vidrio=0x455b60

// Altura desde la plaza, encalado y eje y anchura de la puerta. La casa
// del fondo tiene dos números y la planta de arriba se retira sobre el vado.
const casas=[
  [4.57,cal,.972,1.381],[3.892,cal,.674,1.066],[4.12,cal,-.724,1.01],
  [6.65,0xffefd0,1.378,.967],[7.516,0xd4a386,-.843,.995],[7.126,cal,-2.841,.943]
]
const vado=[1.737,2.351]

function azulejo(m,x,y){
  m.box(x,y,.072,.862,.459,.069,cal,M.porcelain)
  paño(m,x,y,.112,.823,.423,0x345368)
  paño(m,x,y,.117,.803,.401,cal)
  letters(m,'PLAZA',[x,y+.093,.122],[1,0],.429,.129,0x425855)
  letters(m,'GALENO',[x,y-.077,.122],[1,0],.733,.166,0x254655)
}

function cornisa(m,w,y,color,detalle){
  m.box(0,y-.088,.062,w,.174,.268,color,M.plaster)
  if(!detalle)return
  m.box(0,y-.205,.057,w,.067,.196,tint(color,.896),M.plaster)
  m.box(0,y-.271,.032,w,.072,.184,color,M.plaster)
}

function arcoRejado(m,x,y,w,h,color,detalle){
  paño(m,x,y+h/2,.045,w,h,vidrio,M.window)
  oculo(m,x,y+h,.045,w/2,color,vidrio,detalle,true)
  m.box(x,y-.054,.096,w+.208,.105,.311,color,M.marble)
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*(w*.5+.055),y+h/2,.064,.11,h,.128,color,M.plaster)
  const n=Math.ceil(w/.149)
  for(let i=0;i<=n;i++){
    const u=w*(i/n-.5),alto=h+Math.sqrt(Math.max(0,w*w/4-u*u))
    m.box(x+u,y+alto/2,.167,.022,alto,.028,0xa9a59a,M.metal)
  }
  for(const k of [.28,.68,1])m.box(x,y+h*k,.172,w,.04,.043,0xb7b2a4,M.metal)
}

function persiana(m,x,y,w,h,paños,detalle){
  paño(m,x,y+h*.5,.047,w,h,vidrio,M.window)
  const d=w/paños
  for(let i=0;i<paños;i++){
    const u=x-w/2+d*(i+.5),c=i===0?.957:.56+i*.057
    paño(m,u,y+h*(1-c/2),.081,d-.027,h*c,0xe6ded1,M.shutter)
    if(!detalle)continue
    for(const j of [-1,0,1])paño(m,u+j*d*.253,y+h*.5,.066,.028,h,0xc0b29e)
    m.box(u-d/2,y+h*.5,.079,.049,h,.067,cal,M.metal)
  }
  m.box(x,y+h+.083,.088,w+.116,.166,.162,0xb7afa4,M.metal)
}

function casasBajas(m,{w,base,low},top,n,x,d,detalle){
  const c=n===1?arena:salmon,zocalo=base+(n===1?.421:.796),y=base+.128
  paño(m,0,(low+zocalo)/2,.016,w,zocalo-low,c,n===1?M.ashlar:M.plaster)
  cornisa(m,w,top,c,detalle)
  const q={marco:n===3?cal:c,madera,curva:n===1,detalle}
  if(n===1){
    portada(m,x,y,d,2.665,{...q,madera:0x493d38},'1')
    for(const u of [-2.174,3.713])ventana(m,u,y+.421,1.432,2.19,q,u<0?4:2)
    if(detalle){
      azulejo(m,-3.828,y+2.663)
      m.at(pose(0,0,-.243),()=>farolDePared(m,.761,base+3.625,hierro))
      for(const s of [-1,1])m.box(s*(w/2-.133),base+1.94,.054,.261,4.626,.127,c,M.plaster)
    }
  }else{
    cuarterones(m,x,y,.048,d,2.287,madera,detalle)
    const marco=n===2?.246:.119
    for(const s of [-1,1])m.box(x+s*(d+marco)/2,y+1.141,.053,marco,2.302,.152,q.marco,M.plaster)
    m.box(x,y+2.287+marco/2,.055,d+marco*2,marco,.156,q.marco,M.plaster)
    m.box(x,y-.07,.122,d+.08,.153,.279,crema,M.marble)
    ventana(m,n===2?-1.103:.825,y+.668,n===2?1.012:.829,1.298,q,2)
    if(detalle){
      placa(m,x+(n===2?.935:-.784),y+2.016,String(n),true)
      if(n===2){
        paño(m,x,y+1.517,.147,.419,1.233,vidrio,M.window)
        reja(m,x,y+1.517,.17,.419,1.233,hierro)
        forja(m,0,top+.018,.062,w-.126,.483,true)
        m.box(1.944,y+1.398,.066,.523,.547,.126,0xc7c6bf,M.metal)
        paño(m,1.944,y+1.003,.078,.382,.068,hierro)
      }
    }
  }
}

function casasNorte(m,{w,base,low},top,n,x,d,detalle){
  const y=base+.107,c=n===4?cal:crema,q={marco:c,madera,curva:false,detalle}
  paño(m,0,(low+y+.446)/2,.012,w,y+.446-low,0xc9bda5,M.ashlar)
  cornisa(m,w,top,c,detalle)
  cuarterones(m,x,y,.047,d,2.267,n===4?madera:0x744e39,detalle)
  oculo(m,x,y+2.247,.05,d*.5,c,0x4c3b35,detalle,true)
  m.box(x,y-.04,.119,d+.222,.126,.284,crema,M.marble)
  for(const s of [-1,1])m.box(x+s*(d/2+.065),y+1.137,.061,.123,2.273,.155,c,M.plaster)
  if(detalle)placa(m,x+(n===4?.676:.696),y+2.089,String(n),true)
  if(n===4){
    for(const u of [-1.451,-.028])arcoRejado(m,u,y+.397,1.023,1.82,c,detalle)
    persiana(m,0,y+3.505,w-.433,1.933,3,detalle)
    m.box(0,y+3.403,.106,w-.224,.124,.296,c,M.marble)
    if(detalle){
      m.post(.786,top,-.825,1.536,.021,hierro,M.metal,5)
      for(let j=0;j<3;j++)m.box(.786,top+1.412-j*.104,-.825,.584+j*.166,.022,.021,hierro,M.metal)
    }
  }else{
    m.box(0,y+3.087,.076,w,.163,.189,c,M.plaster)
    m.box(x,y+2.933,.133,.201,.514,.194,c,M.marble)
    ventana(m,.673,y+.424,1,1.95,q,2)
    persiana(m,0,y+4.066,1.846,1.862,1,detalle)
    forja(m,0,y+4.058,.301,1.928,.737,detalle,true)
    m.box(0,y+4.036,.138,2.018,.081,.361,crema,M.marble)
    oculo(m,0,y+6.639,.044,.127,crema,crema,detalle)
    for(const s of [-1,1])m.box(s*(w/2-.054),y+3.61,.043,.104,7.42,.101,crema,M.plaster)
  }
}

function entradaAzul(m,{w,base,low},top,x,d,detalle){
  const y=base+.098,[g,r]=vado
  paño(m,0,(low+y+.68)/2,.009,w,y+.68-low,0xb3a99a,M.ashlar,[0,0,w/3,.69])
  cornisa(m,w,top,cal,detalle)
  paño(m,x,y+1.184,.036,d,2.37,cal,M.shutter)
  paño(m,x,y+1.487,.046,.183,1.524,hierro,M.window)
  paño(m,x,y+2.099,.048,.719,.273,hierro,M.window)
  if(detalle){
    for(let i=0;i<13;i++)paño(m,x,y+.743+.119*i,.052,i>=11?.719:.183,.014,cal)
    for(let i=-3;i<=3;i++)paño(m,x+.099*i,y+2.099,.053,.014,.273,cal)
    paño(m,x,y+1.487,.054,.014,1.524,cal)
  }
  for(let i=0;i<(detalle?3:1);i++){
    const u=d/2+.044+i*.067,h=2.401+i*.078
    for(const s of [-1,1])m.box(x+s*u,y+h/2,.065,.076,h,.23-i*.042,0xc0ad9c,M.ashlar)
    m.box(x,y+h,.081,u*2+.071,.082,.231-i*.043,0xc0ad9c,M.ashlar)
  }
  m.box(x,y+2.507,.163,.198,.331,.17,0xb3a091,M.ashlar)
  for(const u of [-1.394,-.711])arcoRejado(m,u,y+.948,.428,.917,cal,detalle)
  paño(m,g,y+1.239,.046,r,2.566,0xece7df,M.shutter)
  if(!detalle)return
  placa(m,x+.862,y+2.03,'6',true)
  placa(m,g+r/2+.334,y+1.827,'7',true)
  azulejo(m,g-r/2-.142,y+2.949)
  for(const s of [-1,1]){
    const u=g+s*(r/2+.043)
    m.box(u,y+1.22,.048,.099,2.604,.142,0xd9d3ca,M.marble)
    const centro=u+s*.138
    oculo(m,centro,y+2.282,.083,.086,0xb93934,0x415b9b,true)
    const punto=(k,d)=>[centro+k*.074+d,y+2.282-k*.074+d,.123]
    m.quad(punto(-1,-.01),punto(1,-.01),punto(1,.01),punto(-1,.01),0xd34138)
  }
  m.box(g,y+2.573,.054,r+.18,.115,.152,cal,M.marble)
}

function terraza(m,{i,w,low},top,detalle){
  if(i===2){
    arcoRejado(m,0,low+1.116,.874,.941,cal,detalle)
    for(const s of [-1,1])m.box(0,top-.119+s*.067,.066,w-.547,.061,.131,cal,M.plaster)
    if(detalle)for(const u of [-1.1,.895,1.266])maceta(m,u,low,.327,.164)
  }
  if(i!==0)return
  persiana(m,0,low+.609,w-.621,1.882,2,detalle)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)paño(m,s*(w/2-.133-j*.126),top-.365+.11*j,.029,.272,.716-.221*j,celeste)
    const x=s*w*.218
    m.box(x,low+.468,.165,w*.422,.313,.443,celeste,M.plaster)
    if(detalle)for(const a of [-.54,-.205,.162,.52])maceta(m,x+a,low+.486,.193,.13,0xb52135)
  }
}

// El balcón del 7 se abre sobre el garaje. Se corta la planta superior
// desde el mismo contorno para cerrar los dos retornos y la azotea.
function retranqueo({b,p,i,yaw},nivel){
  const [a,c,d,...resto]=p.slice(i).concat(p.slice(0,i))
  const medio=along(a,c,.51)
  return {cx:b.cx,cz:b.cz,height:b.height,minHeight:nivel,outer:[a,medio,offset(medio,0,-1.571,yaw),along(c,d,1.571/distance(c,d)),d,...resto]}
}

function dibuja(m,b,city,detalle){
  const {n,i,esquina,planta}=b.galeno
  const [,color,x,d]=casas[n-1],top=planta?.minHeight||b.height
  volumen(m,b,city,color,f=>{
    f.wall()
    if(f.i===i){
      if(n<=3)casasBajas(m,f,top,n,x,d,detalle)
      else if(n<=5)casasNorte(m,f,top,n,x,d,detalle)
      else{
        entradaAzul(m,f,top,x,d,detalle)
        reja(m,f.w*.255,top+.294,.045,f.w*.488,.588,cal)
      }
    }
    if(f.i===esquina){
      cornisa(m,f.w,top,arena,detalle)
      const q={marco:arena,madera,curva:true,detalle}
      for(let j=0;j<2;j++)ventana(m,(j-.5)*1.697,f.base+.512,1.073,2.186,q,j)
    }
  },top)
  if(planta)volumen(m,planta,city,celeste,f=>{
    f.wall(-f.w/2,f.w/2,f.low,b.height,f.i===0?cal:celeste)
    terraza(m,f,b.height,detalle)
  })
  return true
}

export function casasGaleno(city,dx){
  const portales=[]
  for(const [k,[altura,,u,d]] of casas.entries()){
    const [cx,cz]=along(frentesGaleno[k],frentesGaleno[k+1],.5)
    const solar=fincaAlmedina(city,cx-dx,cz)
    if(!solar || solar.b.passages || solar.b.facades?.size)continue
    const {b,i,p,w,x,z,yaw}=solar,n=k+1
    const y=city.land.base(x,z),base=y-city.land.base(b.cx,b.cz)
    b.height=altura+base
    b.levels=n<=3?1:2
    b.galeno={n,i}
    if(n===1){
      b.galeno.esquina=(i+p.length-1)%p.length
      city.fixture(offset([x,z],.761,.647,yaw),y+3.556,1.476)
    }
    if(n===6)b.galeno.planta=retranqueo(solar,base+3.661)
    b.modelo=dibuja
    const portal=(num,eje,ancho)=>{
      const t=alta(city,b,i,w/2+eje-ancho/2,w/2+eje+ancho/2,'door','',String(num),null,'Plaza Galeno')
      if(t)portales.push(t)
    }
    portal(n,u,d)
    if(n===6)portal(7,...vado)
  }
  return portales
}
