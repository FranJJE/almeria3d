import { joyeria } from './casa-pedro-plaza.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { clamp, offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { plaza } from './plazas.js'
import { alzado, balcon, cristalera, direccion, porteria, ventana } from './sebastian-fachadas.js'
import { puertaMurcia } from './sebastian-naves.js'
import { terminal } from './tiendas.js'

const cal=0xfff9eb,plata=0xded7c8,gris=0x465057,cobre=0xb78d61,caoba=0x412c27
const rojo=0xd01e24,verde=0x38584e,piedra=0xc4b197

function ladoBarea(m,t,w,h,detalle){
  const fondo=0x382a29,alto=h-.564
  paño(m,0,h*.5-.204,.026,w,h+.407,caoba,M.iroko)
  const n=3,a=w/n
  for(let i=0;i<n;i++){
    const u=a*(i-1),base=i===1?.421:.733
    cristalera(m,u,base,a-.078,alto-base,detalle,fondo,M.grocers,0)
    if(detalle){
      paño(m,u,1.699,.164,a-.198,.037,cobre,M.metal)
      letters(m,'BAREA',[u,1.796,.171],[1,0],.683,.186,cal)
      if(i===1)for(const d of [-1,1])m.box(d*.091,1.511,.202,.036,.357,.103,plata,M.chrome)
      else paño(m,u,.453,.111,a-.171,.295,0x645857,M.rejilla,[0,0,45,9])
    }
  }
  m.box(0,h-.257,.438,w+.083,.531,.988,fondo,M.metal)
  for(const s of [-1,1]){
    const x=s*2.489
    m.tube([x,h-.218,.878],[x,h-.218,.967],.39,.39,cal,M.metal,18)
    m.tube([x,h-.218,.961],[x,h-.218,.989],.308,.308,caoba,M.metal,18)
    letters(m,'B',[x,h-.218,1.012],[1,0],.306,.545,cobre,null,M.backlit)
    if(detalle)for(let k=0;k<4;k++)m.post(x+s*k*.938,alto-.029,.649,.033,.116,0xffdb9c,M.lamp,8)
  }
  letters(m,'Barea',[0,h-.227,.987],[1,0],3.667,.766,cal,null,M.backlit)
  letters(m,'CAFÉ BAR',[-1.654,h-.238,.974],[1,0],1.063,.174,cal)
  return true
}

function sagredo(m,t,w,h,detalle){
  return joyeria(m,w,h,detalle,0,'Joyería Sagredo')
}

function banda(m,w,h,detalle){
  m.box(0,h-.269,.147,w,.694,.334,rojo,M.metal)
  letters(m,'Santander',[.295,h-.271,.341],[1,0],3.419,.546,cal,null,M.backlit)
  if(detalle){
    m.ellipsoid(-1.487,h-.304,.322,.269,.08,.037,cal,M.light,12,4)
    for(const s of [-1,0,1])
      m.tube([-1.485+s*.096,h-.301,.342],[-1.571+s*.092,h-.029-Math.abs(s)*.062,.353],.063,.021,cal,M.light,6)
  }
}

function banco(m,t,w,h,detalle){
  paño(m,0,h*.5-.228,.026,w,h+.458,plata,M.marble)
  cristalera(m,0,.209,w-.269,h-.849,detalle,0x583d39)
  banda(m,w,h,detalle)
  if(detalle)for(const s of [-1,1]){
    m.box(s*.683,1.349,.134,.078,2.369,.122,rojo,M.metal)
    m.box(s*.169,1.351,.249,.044,.398,.086,plata,M.chrome)
  }
  return true
}

// El Barea y la oficina que dobla por Triunfo comparten altura y
// galería hacia la plaza. Cada bloque conserva su propia medianera.
function torre({m,i,w,y,nivel,top,cota,detalle,filas},barea){
  const plaza=i===(barea?6:5),l=-w/2,r=w/2,chaflan=barea && i===5
  const hormigon=barea?0xe2ded3:0xd9d2c4
  paño(m,0,(y+top)/2,0,w,top-y,hormigon,M.plaster)
  if(plaza || chaflan){
    const u=filas[0].l,v=filas.at(-1).r
    for(const [a,b] of [[0,u],[v,w]])if(b-a>.856){
      const x=(a+b-w)/2,base=cota(x)+.256
      cristalera(m,x,base,b-a-.093,nivel-base-.442,detalle,caoba,barea?M.grocers:M.services,barea?0:3)
      if(!barea && a===0){
        m.box(x,nivel-.357,.086,b-a,.655,.209,rojo,M.metal)
        if(detalle)m.at(pose(x,cota(x)+.328,0),()=>terminal(m,0))
      }
    }
  }else if(!barea){
    const base=cota(0)
    m.at(pose(0,base,0),()=>{
      cristalera(m,0,.109,w-.156,nivel-base-.803,detalle,0x6a574e)
      banda(m,w,nivel-base-.048,detalle)
    })
    if(detalle)placaCalle(m,l+.929,nivel-.977,'TRIUNFO')
  }else{
    const d=(filas[0].l-.182)/3
    for(let i=0;i<3;i++){
      const x=l+d*(i+.5),a=cota(x)
      cristalera(m,x,a+.139,d-.179,nivel-a-.417,detalle,gris,M.workshops,3)
    }
    if(detalle)placaCalle(m,r-.899,nivel-.649,'GRANADA')
  }
  // Planta de oficinas bajo la primera terraza volada.
  const n=plaza?3:chaflan?4:barea?6:2,d=w/n,h=(top-nivel-.461)/10
  for(let j=0;j<n;j++){
    const x=l+(j+.5)*d
    ventana(m,x,nivel+.333,d*.614,h*.741,17+j,detalle,0x60534b,0x443d32)
  }
  for(let k=1;k<10;k++){
    const z=nivel+k*h,galeria=plaza
    for(let j=0;j<n;j++){
      const x=l+(j+.5)*d
      if(!barea && !plaza && j===0)continue
      const ancho=d*(galeria?.86:.723)
      ventana(m,x,z+(galeria?.079:.448),ancho,h*(galeria?.748:.624),4*j+7*k,detalle,cal,0x596566)
      if(!galeria && barea){
        paño(m,x,z+.641,.118,ancho,.742,verde,M.rail,[0,0,ancho,1])
        m.box(x,z+.986,.143,ancho,.064,.061,verde,M.metal)
      }
    }
    if(galeria){
      balcon(m,0,z,w,1.037,detalle,verde)
      if(detalle)for(let j=1;j<n;j++)m.box(l+j*d,z+.452,1.027,.073,.922,.074,verde,M.metal)
    }else if(chaflan){
      for(const s of [-1,1])balcon(m,s*(r-d*.463),z,d*.881,.801,detalle,verde)
    }else if(!barea){
      balcon(m,w*.236,z,d*.778,.779,detalle,verde)
      if(k%2===0)ventana(m,l+w*.361,z+.891,.626,.671,3,detalle,piedra)
    }
  }
  if(chaflan || barea && !plaza){
    const y=nivel+h-.136,g=top-y
    for(let j=0;j<=n;j++){
      const x=(w-.415)*(j/n-.5)
      m.box(x,y+g*.5,.221,.442,g,.489,0xcac8c2,M.granito)
    }
    m.box(0,y,.172,w,.317,.887,cal,M.marble)
  }
  m.box(0,top-.134,.122,w,.312,.519,cal,M.marble)
}

const sobreBarea=d=>torre(d,true)
const sobreBanco=d=>torre(d,false)

// Se conserva el objeto de cada portal del extracto. La caja de
// escaleras del 1 da a la plaza, igual que la del 2.
function orientarPortal(b,old,i,l,r){
  const fila=b.facades.get(old),t=fila.find(t=>t.kind==='door')
  if(!t)return
  if(i!==old){
    const quedan=fila.filter(q=>q!==t)
    if(quedan.length)b.facades.set(old,quedan)
    else b.facades.delete(old)
    b.facades.set(i,[t])
  }
  colocar(t,b,i,l,r)
  t.street=direccion
  t.modelo=porteria
}

function rampa({m,h,on,p,city,y,a,rect}){
  const izq=-4.639,der=1.171,d=1.39,luz=u=>.137+.326*clamp((u-izq)/3.582,0,1)
  const q=(u,v)=>on(u,v,luz(u))
  for(let i=0;i<8;i++){
    const l=izq+(der-izq)*i/8,r=izq+(der-izq)*(i+1)/8
    m.quad(q(l,d),q(r,d),q(r,0),q(l,0),0x6e635d,M.rejilla,[0,0,15,31])
    m.quad(on(l,d,.127),on(r,d,.127),q(r,d),q(l,d),caoba,M.metal)
  }
  city.addStep(...p((izq+der)/2,d/2),der-izq,d,a,y,(u,v)=>{
    const x=u+(izq+der)/2
    return h(x,v+d/2)+luz(x)
  })
  // El antepecho acaba antes del rellano. También se llega a la
  // puerta por la pareja de peldaños perpendiculares al escaparate.
  const t=(u,n)=>on(u,d,luz(u)+n)
  for(let i=0;i<4;i++){
    const x=izq+i*1.168
    m.post(x,t(x,0)[1],d,.934,.028,plata,M.chrome,7)
    if(i)for(const f of [.235,.503,.921])m.tube(t(x-1.168,f),t(x,f),.029,.03,plata,M.chrome,6)
  }
  rect(izq+1.754,d,3.512,.062,1.325)
  for(let j=0;j<2;j++){
    const z=d+.174+j*.346,x=.046,v=h(x,z)+.358-.111*j
    m.box(x,v-.136,z,2.192,.272,.352,gris,M.granito)
    city.addStep(...p(x,z),2.192,.352,a,y+v)
  }
}

function edificioMurcia({m,i,w,y,nivel,top,filas,cota,detalle},altas){
  const n=w>17?5:3,d=w/n,l=-w/2
  paño(m,0,(y+top)/2,0,w,top-y,altas?0xd9c7aa:0xe5d6be,M.plaster)
  const portal=filas?.find(t=>t.kind==='door')
  if(portal){
    for(const [a,b] of [[0,portal.l],[portal.r,w]]){
      const x=(a+b-w)/2,base=cota(x),h=nivel-base-.521
      if(a===0)cristalera(m,x,base+.051,b-a-.161,h,detalle,gris,M.workshops,3)
      else cristalera(m,x,base+.096,b-a-.201,h,detalle,0x775257,M.showcase,1)
      m.box(x,nivel-.284,.173,b-a-.053,.339,.344,cal,M.marble)
    }
  }else if(i===1){
    const base=cota(0)
    for(let j=0;j<n;j++){
      const x=l+d*(j+.5)
      paño(m,x,(nivel+base)/2,.043,d-.261,nivel-base-.211,piedra,M.shutter,[0,0,d,4])
    }
  }
  const pisos=altas?8:5,h=(top-nivel-.337)/pisos
  for(let j=0;j<n;j++){
    const x=l+(j+.5)*d
    for(let k=0;k<pisos;k++){
      const z=nivel+k*h,galeria=k>0 && (altas?j===1 || j===n-1:j===0)
      ventana(m,x,z+(galeria?.146:.663),.704*d,h*(galeria?.731:.591),j*7+k*3,detalle,cal)
      if(!k)paño(m,x,z+1.399,.143,.762*d,1.552,gris,M.rail,[0,0,d,2])
      if(galeria)balcon(m,x,z,d-.064,.781,detalle,gris,cal)
    }
  }
  m.box(0,nivel+1.046*h,.337,w,.316,.824,piedra,M.granito)
  m.box(0,top-.116,.096,w+.05,.214,.381,cal,M.marble)
  if(detalle && i===2 && altas)placaCalle(m,l+.825,nivel-.426,'MURCIA')
}

const sobreMurcia=d=>edificioMurcia(d,true)
const sieteMurcia=d=>edificioMurcia(d,false)

export function* frenteNorte(world,finca,templo){
  const {city}=world,bar=finca(90.585,-248.035),bancoRojo=finca(101.505,-247.32)
  const barea=bar?.facades?.get(5)?.find(t=>t.title==='Bar Barea')
  const joyas=bar?.facades?.get(4)?.find(t=>t.title==='Sagredo')
  if(barea && joyas){
    orientarPortal(bar,4,6,1.684,3.519)
    colocar(barea,bar,5,1.843,15.175)
    // El local del chaflán se anuncia en Granada 2. El portal del
    // bloque, contiguo a la rampa, sí está en el 1 de la plaza.
    Object.assign(barea,{street:'Calle Granada',number:'2',modelo:ladoBarea,
      nombres:['Barea','Café Bar Barea','Bar Barea Plaza San Sebastián']})
    Object.assign(joyas,{number:'4',modelo:sagredo,nombres:['Joyería Sagredo']})
    // La acera de enfrente queda más cerca de la distancia de cámara
    // habitual. Mirar en escorzo desde la de los pares de Granada.
    joyas.arrival={access:offset(joyas.wall,-.948,.814,Math.atan2(joyas.dz,joyas.dx)),face:joyas.face,pitch:-.115}
    for(const i of [4,5,6])alzado(city,bar,i,sobreBarea,3.37)
    const giro=Math.atan2(barea.dz,barea.dx)
    plaza(world,{real:[...barea.wall,giro]},rampa,7,103)
    barea.arrival={access:offset(barea.wall,1.041,4.59,giro),face:barea.face}
  }
  if(bancoRojo?.facades?.get(0)?.some(t=>t.number==='2')){
    orientarPortal(bancoRojo,0,5,4.898,6.832)
    const t=alta(city,bancoRojo,5,6.927,12.129,'bank','Banco Santander','2',banco,direccion)
    if(t)t.nombres=['Santander San Sebastián']
    for(const i of [5,0])alzado(city,bancoRojo,i,sobreBanco,3.369)
  }
  yield
  const inicio=finca(119.705,-260.095),siete=finca(137.7,-267.515)
  for(const [b,u,alza] of [[inicio,11.429,sobreMurcia],[siete,9.101,sieteMurcia]]){
    const t=b?.facades?.get(2)?.find(t=>t.kind==='door')
    if(!t)continue
    colocar(t,b,2,u-1.071,u+1.071)
    t.modelo=porteria
    if(b===inicio){
      t.nombres=['Edificio San Sebastián']
      alzado(city,b,1,alza,3.576)
    }
    alzado(city,b,2,alza,3.577)
  }
  // La carpintería y el número están en el modelo de la casa parroquial.
  const p=contorno(templo)
  if(p.length===8 && Math.abs(frente(p,7).w-42.016)<.09){
    const t=alta(city,templo,7,puertaMurcia-.736,puertaMurcia+.736,'door','','2',null,'Calle Murcia')
    if(t){
      t.nombres=['Casa parroquial San Sebastián','Despacho parroquial San Sebastián']
      t.arrival={access:offset(t.wall,-.948,1.317,Math.atan2(t.dz,t.dx)),face:t.face,pitch:-.071}
    }
  }
  yield
}
