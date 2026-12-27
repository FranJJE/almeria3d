import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { esquinaBellablack } from './purchena-carmen.js'
import { carmenAlgarra, lopezRull } from './purchena-miradores.js'
import { jamba, portal, vitrina } from './purchena-vanos.js'

const calle='Puerta de Purchena',piedra=0xe0cdb5,hueso=0xfff9ef,marfil=0xfff2d9
const gris=0x9e9991,hierro=0x393336,caramelo=0xb67239,arena=0xc4ac91

function helados(m,t,w,h,detalle,suelo){
  const n=t.lateral?3:4,d=w/n,a=1.644
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*d,nivel=h-.968,puerta=!t.lateral && i===n-1
    for(const s of [-1,1])jamba(m,x+s*(a+d)*.25,(d-a)*.5,h,piedra,detalle,true)
    vitrina(m,x,a,nivel,suelo(x)+.068,hierro,M.services,2,detalle,puerta,.693)
    paño(m,x,nivel+.473,.039,a,.99,piedra,M.ashlar)
    paño(m,x,nivel+.187,.076,a,.487,hueso,M.shutter,[0,0,a,.616])
    if(puerta){
      m.box(x,nivel+.236,.126,a+.024,.597,.14,hueso,M.metal)
      paño(m,x,nivel+.236,.201,a-.089,.497,caramelo)
      paño(m,x,nivel+.236,.213,a-.17,.396,hueso)
      letters(m,t.title,[x,nivel+.234,.231],[1,0],a-.316,.323,caramelo,null,M.backlit)
      continue
    }
    m.box(x,.534,-.24,a-.032,1.116,.434,marfil,M.marble)
    if(!detalle)continue
    for(let k=0;k<5;k++){
      const c=[0x874934,0xd18d75,0xacc065,0xe3cc97,0xebd8b8][(k+i)%5]
      m.box(x+(k-2)*.307,1.134,-.257,.283,.162,.297,c,M.plaster)
    }
    for(const [j,l] of ['LA','INN','ATA'].entries())
      letters(m,l,[x,2.284-j*.216,-.131],[1,0],.526,.271,hueso)
  }
}

function vestido(m,x,y,c){
  // La prenda cuelga de un busto de escaparate. La falda se abre
  // hasta el zócalo de mármol, con el talle por delante del vidrio.
  m.post(x,y,-.492,1.026,.417,c,M.cloth,9,.143)
  m.post(x,y+1.024,-.492,.47,.14,c,M.cloth,8,.238)
  m.post(x,y+1.487,-.492,.142,.197,0xcdbca0,M.iroko,7,.069)
  m.post(x,y+1.623,-.492,.084,.067,0xcdbca0,M.iroko,7)
  paño(m,x,y+1.055,-.33,.291,.041,0xc6a37a,M.metal)
}

function novias(m,t,w,h,detalle,suelo){
  const n=t.lateral?6:4,d=w/n,a=t.lateral?2.425:1.524,nivel=h-.919
  for(let k=0;k<n;k++){
    const x=(k+.5-n*.5)*d,puerta=!t.lateral && k===1
    const base=suelo(x)+(puerta?.06:.228)
    for(const s of [-1,1])jamba(m,x+s*(d+a)*.25,(d-a)/2,h,piedra,detalle,true)
    vitrina(m,x,a,nivel,base,hueso,M.showcase,1,detalle,puerta,.912)
    paño(m,x,nivel+.44,.028,a,.97,piedra,M.marble)
    paño(m,x,nivel+.218,.064,a,.486,hueso,M.marble)
    letters(m,t.title,[x,nivel+.241,.084],[1,0],a*.784,.272,hierro)
    if(!detalle)continue
    for(const s of [-1,1]){
      const u=x+s*a*.523
      m.box(u,nivel+.113,.083,.176,.173,.186,hueso,M.marble)
    }
    if(!puerta){
      const c=[marfil,0x70858f,0xeeecea,0xfffcf4,0x93a072,0xc75551][k]
      paño(m,x,(nivel+base)/2,-.873,a,nivel-base,0x776a61,M.cloth)
      m.box(x,base+.126,-.448,a,.241,.888,hueso,M.marble)
      vestido(m,x,base+.232,c)
    }
  }
}

function persianas(m,t,w,h,detalle,suelo){
  const n=Math.round(w/3),d=w/n,a=1.962
  for(let k=0;k<n;k++){
    const x=(k+.5-n*.5)*d,nivel=h-.739,y=suelo(x)
    for(const s of [-1,1])jamba(m,x+s*(d+a)*.25,(d-a)*.5,h,piedra,detalle,true)
    paño(m,x,nivel+.365,.031,a,.763,piedra,M.marble)
    paño(m,x,(nivel+y)*.5-.216,.015,a,nivel-y+.452,gris,M.shutter,[0,0,a,3.825])
    if(detalle)m.box(x,nivel,.071,a+.104,.176,.178,arena,M.marble)
  }
}

function bordados(m,t,w,h,detalle,suelo){
  const nivel=h-.967,d=w/2
  for(const s of [-1,1]){
    const x=s*d*.5,a=1.881
    for(const j of [-1,1])jamba(m,x+j*(a+d)*.25,(d-a)*.5,h,piedra,detalle,true)
    vitrina(m,x,a,nivel,suelo(x)+.083,gris,M.workshops,1,detalle,s>0,.392)
    paño(m,x,nivel+.469,.033,a,.994,piedra,M.ashlar)
  }
  m.box(0,nivel+.371,.067,w-.915,.644,.159,0x443630,M.metal)
  letters(m,t.title,[0,nivel+.399,.159],[1,0],w-1.305,.429,hueso)
}

// Las fachadas de las dos fincas quedan a la misma cota aunque los
// centroides estén a alturas distintas. La ubicación de la antigua
// botica corresponde también al número 2 de Regocijos.
export function regocijos(city){
  const finca=fincasCentro(city),a=finca(-31.3,-213.05),b=finca(-22.01,-216.57)
  const fila=b?.facades?.get(11),calzado=fila?.find(t=>t.title==='Enyis')
  const talleres=a?.facades?.get(0),taller=talleres?.find(t=>t.title==='Bordados Almería')
  const torre=finca(-49.95,-213.26)
  if(!taller || talleres.length!==1 || !calzado || fila.length!==1 || !torre || torre.facades)return
  const ancho=(b,i)=>frente(contorno(b),i).w
  const cota=city.land.base(-24.76,-200.89)+16.403
  a.height=cota-city.land.base(a.cx,a.cz)
  b.height=cota-city.land.base(b.cx,b.cz)
  a.modelo=carmenAlgarra
  b.modelo=lopezRull
  b.facades.delete(11)
  const helado=alta(city,a,1,.261,ancho(a,1)-.253,'cafe','La Innata','4',helados,calle)
  helado.aliases='Heladería Farmacia Durbán Calle Regocijos 2'
  Object.assign(colocar(taller,a,0,.313,6.874),{modelo:bordados,number:'2'})
  // La acera opuesta permite ver el rótulo de frente, pero obliga a
  // cruzar Regocijos al terminar la ruta. Llegar por el lado del taller.
  const acceso=offset(taller.wall,1.942,.886,Math.atan2(taller.dz,taller.dx))
  const via=city.net.nearest(...acceso,{drive:true,radius:5})
  if(via)taller.arrival={access:acceso,face:taller.face,carAccess:[via.x,via.z],pitch:-.119}
  const puerta=alta(city,a,0,14.498,16.801,'door','','2',portal,'Calle Regocijos')
  a.vueltas=new Map([[0,[taller,colocar({modelo:persianas},a,0,6.967,14.404),puerta,
    colocar({modelo:helados,lateral:true},a,0,16.899,ancho(a,0)-.36)]]])
  alta(city,b,10,.281,ancho(b,10)-.372,'fashion','Pronovias','5',novias,calle)
  b.vueltas=new Map([[11,[colocar({modelo:novias,title:'Pronovias',lateral:true},b,11,.364,ancho(b,11)-.398)]]])
  const f=frente(contorno(b),11)
  for(const u of [-6.768,0,6.768])city.fixture(offset([f.x,f.z],u,.428,f.yaw),cota-6.519,.452)
  esquinaBellablack(city,torre,calzado)
  return {torre,rull:b}
}
