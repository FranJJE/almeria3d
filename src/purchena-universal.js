import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { bajos, cornisa, jamba, portal, puertaBalcon, vitrina } from './purchena-vanos.js'
import { castiza } from './purchena-castiza.js'

const calle='Puerta de Purchena',plaza='Plaza Manuel Pérez García'
const cal=0xfff8ec,piedra=0xdec9ac,arena=0xbaa383,hierro=0x242631
const turquesa=0x168f95,oro=0xc6a067

function salon(m,t,w,h,detalle,suelo){
  const nivel=h-.98
  for(const s of [-1,1]){
    const x=s*(w-.438)/2
    jamba(m,x,.438,h,piedra,detalle)
    if(detalle)for(let k=0;k<4;k++){
      const y=.921+.522*k
      paño(m,x,y,.048,.397,.513,k%2?0xa14864:0xe8939f)
      for(let j=-1;j<=1;j++)paño(m,x+j*.115,y,.053,.069,.203,[0x872049,0xffd0c0,0x542441][j+1])
    }
  }
  vitrina(m,0,w-.876,nivel,suelo(0)+.023,0x745458,M.services,1,detalle,false,.743)
  paño(m,0,nivel+.487,.021,w-.876,.987,piedra,M.marble)
  m.box(0,nivel+.432,.128,w-.104,.742,.252,0xe68caa,M.metal)
  letters(m,t.title,[0,nivel+.441,.273],[1,0],w-.572,.595,0x6a2846)
  m.box(.283,nivel/2,.021,.079,nivel,.151,cal,M.metal)
  if(detalle)m.box(.459,1.224,.123,.039,.517,.078,oro,M.chrome)
  return true
}

function yogur(m,t,w,h,detalle,suelo){
  const nivel=h-1.11,d=w/2,verde=0x61911c
  for(const s of [-1,1]){
    const x=s*d/2
    jamba(m,x-d/2+.102,.204,h,cal,detalle)
    jamba(m,x+d/2-.102,.204,h,cal,detalle)
    vitrina(m,x,d-.408,nivel,suelo(x)+.041,cal,M.services,2,detalle,s<0,.564)
    if(s>0){
      m.box(x,.467,-.234,d-.444,1.275,.441,cal,M.metal)
      m.box(x,1.101,-.198,d-.394,.123,.503,verde,M.marble)
      if(detalle)for(let k=-2;k<=2;k++){
        const u=x+k*.321
        m.post(u,1.159,-.146,.146,.066,cal,M.porcelain,6,.108)
        m.post(u,1.304,-.146,.091,.099,k%2?0xcf5967:0x9aca4a,M.plaster,6,.061)
      }
    }
    m.box(x,nivel+.556,.047,d,1.113,.197,cal,M.metal)
    letters(m,t.title,[x,nivel+.514,.187],[1,0],d-.356,.584,verde)
  }
  return true
}

function tasca(m,t,w,h,detalle,suelo){
  const cartelas=['TASCA','VERMÚ','TAPAS',t.title,'SALAZONES','ENCURTIDOS']
  const d=w/cartelas.length,nivel=Math.min(3.676,h-.607)
  for(const [k,texto] of cartelas.entries()){
    const x=d*(k+.5)-w/2,base=suelo(x)
    vitrina(m,x,d-.273,nivel,base+.029,turquesa,M.grocers,0,detalle,k===3,.447)
    paño(m,x,(h+nivel)/2,.023,d,h-nivel,piedra,M.marble)
    for(const s of [-1,1]){
      const u=x+s*(d-.136)/2
      m.box(u,nivel/2-.464,.045,.141,nivel+1,.218,turquesa,M.iroko)
      if(detalle)m.box(u,nivel-.512,.108,.146,.198,.226,turquesa,M.iroko)
    }
    m.box(x,nivel-.245,.072,d,.497,.151,turquesa,M.iroko)
    if(k!==3){
      const alféizar=base+.648
      paño(m,x,alféizar-.524,.057,d-.259,1.064,turquesa,M.iroko)
      m.box(x,alféizar,.092,d-.258,.084,.269,turquesa,M.iroko)
      paño(m,x,nivel-.949,.087,d-.257,.096,turquesa,M.iroko)
    }
    letters(m,texto,[x,nivel-.226,.161],[1,0],d-.291,.344,hierro)
  }
  // El toldo bicolor deja a la vista todas las cartelas de la barra.
  const l=-w/2,p=(u,s)=>[u,nivel+.361-.351*s,.146+1.062*s]
  const partes=detalle?103:35
  for(let i=0;i<partes;i++){
    const a=l+w*i/partes,b=l+w*(i+1)/partes,c=i%2?cal:hierro
    m.quad(p(a,0),p(a,1),p(b,1),p(b,0),c,M.cloth)
    paño(m,(a+b)/2,nivel-.047,1.208,b-a,.123,c,M.cloth)
  }
  if(detalle)for(const s of [-1,1]){
    const x=s*(w/2-.144)
    m.tube([x,nivel-.71,.114],p(x,1),.027,.023,oro,M.metal,5)
    m.box(x,nivel-.38,.671,.397,1.043,.089,hierro,M.metal)
    paño(m,x,nivel-.377,.721,.328,.934,0xffdfaf,M.lamp)
    for(const [j,l] of [...'TASCA'].entries())letters(m,l,[x,nivel-.023-j*.176,.733],[1,0],.25,.182,hierro)
  }
  return true
}

function universal(m,b,city,detalle){
  const h=b.height,nivel=4.873
  return volumen(m,b,city,piedra,f=>{
    const {w,i,wall,base,low}=f
    if(i>2)return wall()
    if(i<2){
      const filas=b.facades.get(i)
      bajos(m,b,city,f,nivel,detalle,piedra,i===1?[b.vueltaHeladeria,...filas]:filas)
      wall(-w/2,w/2,nivel)
    }else{
      wall()
      // Vuelta hacia la placeta de los Aljibes.
      for(let k=-1;k<=1;k++){
        const x=k*w*.312
        paño(m,x,base+1.473,.02,2.753,3.966,0x927c6a,M.marble)
        paño(m,x,base+1.482,.041,2.411,3.741,0x526266,M.shutter,[0,0,2.411,3.741])
        m.box(x,base+3.517,.072,2.804,.178,.291,arena,M.marble)
      }
    }
    if(i===1){
      for(let k=0;k<3;k++){
        const x=14.524+2.608*k-w/2
        paño(m,x,1.585,.042,2.236,4.35,k===1?0x857867:0x5b5956,M.shutter,[0,0,2.236,4.35])
        m.box(x,3.791,.104,2.421,.174,.259,arena,M.metal)
      }
      if(detalle)placaCalle(m,7.127-w/2,4.507,'M. PÉREZ GARCÍA','PLAZA')
    }
    const n=i===1?12:i===0?4:3,d=w/n
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2)
      puertaBalcon(m,x,nivel+.114,1.448,2.564,detalle,0x57352c,0xccb597)
      if(detalle){
        paño(m,x,nivel+1.233,.134,1.417,.075,0x624234,M.iroko)
        paño(m,x,nivel+1.541,.135,.077,2.335,0x624234,M.iroko)
        m.box(x,nivel+3.073,.161,2.067,.111,.382,arena,M.marble)
      }
      vuelo(m,x,nivel+.024,2.184,.559,arena,detalle)
    }
    for(const s of [-1,1]){
      const x=s*(w-.293)/2
      m.box(x,(h+low)/2,.041,.294,h-low,.149,0xcdb89d,M.ashlar)
      if(detalle)for(let v=nivel;v<h-.21;v+=.414)paño(m,x,v,.123,.295,.021,arena)
    }
    cornisa(m,w,h,detalle,0xcebaa0)
    paño(m,0,h+.412,.064,w,.817,hierro,M.rail,[0,0,w*.91,1])
    m.box(0,h+.808,.066,w+.071,.051,.056,hierro,M.metal)
    for(let k=0;k<=n;k++)m.box((w-.18)*(k/n-.5),h+.434,.045,.182,.867,.216,piedra,M.marble)
  })
}

export function plazaPerezGarcia(world){
  const {city}=world,finca=fincasCentro(city)
  const casa=finca(-43.18,-167.2),rull=finca(-22.01,-216.57)
  const fila=casa?.facades?.get(1),otros=rull?.facades?.get(11)
  const entrada=otros?.find(t=>t.number==='3' && t.street===calle && t.kind==='door')
  const rincon=fila?.find(t=>t.title==='El Rinconcillo'),bar=fila?.find(t=>t.title==='La Castiza')
  const museo=city.blocks.cell(-58.91,-173.21).find(b=>b.name==='Refugios subterráneos de Almería')
  if(!entrada || !rincon || !bar || !museo || fila.length!==2)return
  // El portal 3 figuraba en la acera de Pablo Iglesias. Mantiene su
  // ficha en la puerta de la antigua casa de huéspedes Universal.
  rull.facades.set(11,otros.filter(t=>t!==entrada))
  Object.assign(colocar(entrada,casa,0,4.574,7.496),{modelo:portal,aliases:'Antiguo Hostal Universal'})
  casa.facades.set(0,[entrada])
  // El directorio da el 2, aunque el rótulo rosa ya queda sobre
  // la piedra del edificio contiguo, pegado al portón del 3.
  const bao=alta(city,casa,0,.353,4.412,'studio','Bao Nails','2',salon,calle)
  bao.aliases='Manicura uñas'
  alta(city,casa,0,7.571,12.746,'food','llaollao','3',yogur,calle)
  const ancho=frente(contorno(casa),1).w
  Object.assign(colocar(rincon,casa,1,21.874,ancho-.299),{modelo:tasca,street:plaza,number:'2'})
  casa.facades.set(1,[rincon])
  casa.vueltaHeladeria=colocar({title:'llaollao',modelo:yogur},casa,1,.349,6.285)
  alta(city,casa,1,10.895,13.128,'door','','1',portal,plaza)
  casa.height=9.017
  casa.modelo=universal
  castiza(world,museo,bar)
  return casa
}
