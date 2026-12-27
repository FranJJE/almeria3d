import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { bajos, cornisa, jamba, portal, puertaBalcon, vitrina } from './purchena-vanos.js'

const plaza='Plaza Manuel Pérez García'
const cal=0xfffaeb,piedra=0xe6cbaa,arena=0xc8a17e,salmon=0xdb9f80,negro=0x232327

function centroEstetico(m,t,w,h,detalle,suelo){
  const paso=w/3,nivel=h-1.189
  for(let k=-1;k<=1;k++){
    const x=k*paso,a=k?1.641:1.817
    for(const s of [-1,1]){
      const u=x+s*(a+paso)*.25
      jamba(m,u,(paso-a)/2,h,salmon,detalle)
      const l=x+s*(a+.134)/2
      m.box(l,nivel*.5-.209,.037,.154,nivel+.584,.176,piedra,M.ashlar)
    }
    vitrina(m,x,a,nivel,suelo(x)+.078,negro,M.services,1,detalle,!k,.397)
    paño(m,x,nivel+.547,.041,a,1.296,salmon)
    m.box(x,nivel,.049,a+.471,.148,.176,piedra,M.marble)
    paño(m,x,nivel-.302,.069,a,.481,negro,M.metal)
    if(k)paño(m,x,nivel-1.184,.054,a,1.055,0xacc4c4,M.glass)
    else letters(m,'CENTRO ESTÉTICO',[x,nivel-.303,.104],[1,0],a-.18,.202,cal)
  }
  m.box(0,nivel+.588,.087,paso-.493,.794,.133,0x353239,M.metal)
  letters(m,'NATURAMAR',[0,nivel+.633,.163],[1,0],paso-.862,.327,cal)
  if(detalle){
    paño(m,0,nivel+.373,.174,1.035,.051,0xeb8359)
    placaCalle(m,paso+.451,h-.528,'M. PÉREZ GARCÍA','PLAZA')
  }
}

function casaSeis(m,b,city,detalle){
  const h=b.height,nivel=4.409,azotea=h-1.951
  return volumen(m,b,city,salmon,f=>{
    const {w,i,wall}=f
    if(i!==0)return wall()
    bajos(m,b,city,f,nivel,detalle,salmon)
    wall(-w*.5,w*.5,nivel)
    const paso=w/4
    for(let i=0;i<2;i++){
      const y=nivel+(i?3.713:0),alto=i?2.104:2.775
      for(let j=0;j<4;j++){
        const x=paso*(j-1.5)
        puertaBalcon(m,x,y+.047,1.416,alto,detalle,cal,piedra)
        if(!i)vuelo(m,x,y,2.073,.395,piedra,detalle)
        if(i && j%2)paño(m,x,y+1.706,.148,1.372,.732,0xa88b7b,M.shutter)
        if(detalle)m.box(x,y+alto+.236,.176,1.944,.112,.336,arena,M.marble)
      }
      if(i)vuelo(m,0,y,w-.258,.392,piedra,detalle)
    }
    cornisa(m,w,nivel+3.621,detalle)
    cornisa(m,w,azotea,detalle)
    m.box(0,azotea+.951,-2.588,w-.761,1.924,3.257,piedra,M.plaster)
    m.box(0,h-.081,-2.573,w-.412,.227,3.816,cal,M.marble)
    paño(m,0,azotea+.448,.05,w-.262,.893,negro,M.rail,[0,0,w,1])
  },azotea)
}

function regalos(m,t,w,h,detalle,suelo){
  const n=t.lateral?2:3,d=w/n,nivel=h-.842
  for(let i=0;i<n;i++){
    const x=d*(i+.5-n*.5),puerta=!t.lateral && i===1
    const a=puerta?2.139:d-.453,base=suelo(x)
    for(const s of [-1,1])jamba(m,x+s*(a+d)*.25,(d-a)/2,h,negro,detalle)
    vitrina(m,x,a,nivel,base+(puerta?.051:.412),negro,M.workshops,3,detalle,puerta,.558)
    if(!puerta && detalle){
      for(const s of [-1,1]){
        const v=base+1.129+s*.386
        m.box(x,v,-.157,a-.031,.043,.384,cal,M.metal)
        const cantidad=Math.floor(a/.613)
        for(let j=0;j<cantidad;j++){
          const u=x+.605*(j-(cantidad-1)*.5),c=[0xb14035,0xe49e42,0x3c8782,0xdfd5ae][(j+2+s)%4]
          m.box(u,v+.238,-.134,.479,.42,.242,c,M.metal)
          paño(m,u,v+.286,.01,.215,.106,cal)
        }
      }
    }
  }
  m.box(0,h-.408,.091,w+.138,.874,.263,negro,M.metal)
  const x=(t.lateral?1:-1)*w*.301
  letters(m,t.title,[x,h-.422,.247],[1,0],3.887,.769,cal,null,M.backlit)
}

function ventana(m,x,y,a,k,detalle){
  paño(m,x,y,.064,a+.138,1.791,0x977965,M.marble)
  paño(m,x,y,.092,a,1.552,0x414951,M.window)
  if(k%4){
    const t=[0,.741,1.018,1.531][k%4]
    paño(m,x,y+.762-t/2,.12,a-.027,t,0xe9d2b7,M.shutter,[0,0,a,t])
  }
  if(detalle){
    paño(m,x,y,.15,.062,1.561,piedra,M.metal)
    m.box(x,y-.821,.106,a+.193,.088,.216,piedra,M.marble)
  }
}

// La entreplanta sobresale por ambos paños de la esquina de Romero.
// En la parte alta los tabiques resaltados delimitan los huecos.
function esquinaRomero(m,b,city,detalle){
  const h=b.height,nivel=3.967,entresuelo=6.911,paso=(h-entresuelo)/6
  return volumen(m,b,city,0xe4b48f,f=>{
    const {w,i,wall}=f
    if(i!==0 && i!==3)return wall()
    bajos(m,b,city,f,nivel,detalle,negro,i===3?[b.retorno]:b.facades.get(0))
    wall(-w*.5,w*.5,nivel)
    m.box(0,entresuelo-.14,.264,w+1.424,.347,.886,arena,M.marble)
    m.box(0,entresuelo+.019,.267,w+1.509,.091,.957,piedra,M.marble)
    const d=w/3
    for(let j=0;j<3;j++){
      const x=d*(j-1)
      ventana(m,x,5.384,2.263,j+1,detalle)
      for(let k=0;k<6;k++){
        const y=entresuelo+(k+.5)*paso
        ventana(m,x,y,i===0 && j===1?2.798:2.072,j*3+k,detalle)
        if(!j)paño(m,0,y-paso*.5,.014,w,.052,arena,M.marble)
      }
    }
    for(const s of [-1,1])m.box(s*d*.5,(entresuelo+h)/2,.049,.366,h-entresuelo,.237,piedra,M.marble)
    m.box(0,h-.092,.089,w+.221,.187,.246,piedra,M.marble)
  })
}

export function salidaRomero(city){
  const finca=fincasCentro(city),a=finca(-85.83,-181.25),b=finca(-76.7,-188.89)
  const fila=a?.facades?.get(0),tienda=fila?.find(t=>t.title==='No seas...')
  if(tienda && fila.length===1){
    Object.assign(tienda,{street:plaza,number:'5',modelo:regalos,aliases:'Regalos Calle de las Tiendas'})
    a.retorno=colocar({modelo:regalos,title:tienda.title,lateral:true},a,3,.19,frente(contorno(a),3).w-.072)
    a.modelo=esquinaRomero
  }
  if(!b || b.facades)return
  alta(city,b,0,.358,2.836,'door','','6',portal,plaza)
  const centro=alta(city,b,0,3.162,12.475,'studio','Estética Naturamar','6',centroEstetico,plaza)
  centro.aliases='Naturamar Centro Estético'
  b.modelo=casaSeis
  return a?.modelo?a:null
}
