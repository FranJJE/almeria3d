import { vuelo } from './escaparates-centro.js'
import { sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { bajos, cornisa, jamba, portal, puertaBalcon, vitrina } from './purchena-vanos.js'

const calle='Puerta de Purchena',cal=0xf8eddb,arena=0xdec7ab,piedra=0xe6d6c3
const terracota=0xcf8e69,hierro=0x29282a,marfil=0xfffaeb

// Los dos locales comparten el zócalo de terracota del hotel. El
// segundo combina un botellero estrecho y una entrada de dos hojas.
function alquimico(m,t,w,h,detalle,suelo){
  const nivel=h-.784,d=w*.215
  for(const [x,a] of [[-.44275*w,w*.1145],[-.278*w,d],[-.121*w,.099*w],[.173*w,.489*w],[.45875*w,.0825*w]]){
    if(a<d)jamba(m,x,a,h,terracota,detalle)
    else{
      vitrina(m,x,a,nivel,suelo(x)+.059,hierro,M.grocers,0,detalle,x>0,.818)
      m.box(x,nivel+.141,.021,a,.298,.188,hierro,M.metal)
      paño(m,x,nivel+.531,.031,a,.505,terracota)
      if(x>0)letters(m,t.title,[x,nivel+.131,.125],[1,0],a*.71,.284,0xc0ad99)
      if(x<0 && detalle){
        paño(m,x,nivel*.48,-.716,a,nivel,0x231e21)
        for(let i=0;i<5;i++){
          const y=.412+i*.489
          m.box(x,y,-.379,a,.082,.514,hierro,M.metal)
          for(let k=-2;k<=2;k++){
            const u=x+k*.321,c=[0x5c7053,0xba8159,0x584038][(i+k+3)%3]
            m.box(u,y+.172,-.316,.121,.254,.123,c,M.glass)
            paño(m,u,y+.334,-.296,.057,.091,c)
            paño(m,u,y+.177,-.249,.108,.107,arena)
          }
        }
      }
    }
  }
  return true
}

function estrella(m,x,y,z){
  const punta=k=>{
    const r=k%2?.162:.371,a=k*Math.PI/5
    return [x+Math.sin(a)*r,y+Math.cos(a)*r,z]
  }
  for(let k=0;k<10;k++)m.tri([x,y,z],punta(k+1),punta(k),0xf5b648,M.backlit)
}

function hamburgueseria(m,t,w,h,detalle,suelo){
  const nivel=h-1.189
  vitrina(m,0,w,nivel,suelo(0)+.054,hierro,M.grocers,1,detalle,true,.856)
  m.box(0,nivel+.444,.025,w,.894,.223,hierro,M.metal)
  paño(m,0,h-.151,.017,w,.306,terracota)
  letters(m,t.title,[.28,nivel+.606,.174],[1,0],3.174,.654,cal,null,M.backlit)
  letters(m,'CALIFORNIA BURGERS 1941',[0,nivel+.182,.181],[1,0],4.374,.288,cal)
  estrella(m,-1.531,nivel+.639,.193)
  if(detalle)for(const s of [-1,1]){
    m.box(s*w*.298,nivel/2,.037,.113,nivel,.214,hierro,M.metal)
    paño(m,s*w*.397,1.66,-.222,1.057,1.477,0xecccb0,M.grocers,[.27,.254,.521,.491])
  }
  return true
}

// Entre el toldo de La Dulce Alianza y la vuelta de la hamburguesería
// hay una persiana clara. Se desconoce la actividad de ese bajo.
export function esquinaHotel(m,w,l,base,nivel,detalle){
  const d=w-l,x=l/2,u=x-d*.185,h=nivel-base
  paño(m,x,base+h/2-.224,.038,d,h+.447,terracota,M.marble)
  paño(m,u,base+h/2,.055,d*.529,h-.217,marfil,M.marble)
  paño(m,u,base+h*.391,.076,d*.289,h*.762,0xcacbc6,M.shutter,[0,0,2.638,2.922])
  for(const s of [-1,1])paño(m,u+s*d*.208,base+h*.392,.077,d*.106,h*.76,0x353639,M.window)
  const a=w/2-d*.184
  paño(m,a,base+h*.482,.061,d*.268,h*.938,hierro,M.metal)
  paño(m,a,base+h*.408,.086,d*.233,h*.803,0xe3e0da,M.grocers,[.412,.255,.613,.493])
  estrella(m,a,base+h*.878,.109)
  if(detalle){
    m.box(a,base+1.518,.088,.061,3.073,.093,hierro,M.metal)
    m.box(a-.173,base+1.163,.183,.043,.481,.059,piedra,M.chrome)
  }
}

// El mirador de hierro ocupa el eje central del ala que mira al
// Paseo. La caja acristalada se mantiene al cambiar de detalle.
function miradorHotel(m,y,h,detalle){
  const c=0x202126,a=3.292,d=1.008
  m.box(0,y+h/2,d/2,a,h,d,c,M.metal)
  for(let k=0;k<2;k++){
    const base=y+k*h/2,luz=h/2-.667
    for(let i=0;i<4;i++){
      const x=(i-1.5)*(a-.183)/4
      paño(m,x,base+.495+luz/2,d+.015,.686,luz-.989,0x354758,M.window)
      paño(m,x,base+.612,d+.013,.654,.725,0x434752,M.rail,[0,0,.812,1])
      if(detalle){
        paño(m,x,base+luz+.073,d+.014,.657,.135,0x6a726b,M.glass)
        m.box(x,base+.976,d+.027,.767,.083,.102,c,M.metal)
        for(const s of [-1,1])m.box(x+s*.343,base+luz/2,d+.029,.062,luz,.113,c,M.metal)
      }
    }
    for(const s of [-1,1]){
      const x=s*(a/2+.011)
      m.quad([x,base+.302,.098],[x,base+.302,d-.094],[x,base+luz,d-.094],
        [x,base+luz,.098],0x384759,M.window,undefined,[s,0,0])
      if(detalle)m.box(x,base+1.013,d/2,.079,.114,d,c,M.metal)
    }
    m.box(0,base+luz+.322,d/2,a+.108,.613,d+.067,0x313236,M.metal)
    if(detalle)for(let t=-3;t<=3;t++)
      paño(m,t*.44,base+luz+.334,d+.047,.336,.387,c,M.rail,[0,0,.482,.684])
    m.box(0,base+h/2-.039,d/2,a+.211,.093,d+.18,c,M.metal)
  }
}

// Cinco ejes en cada uno de los dos paños del hotel. Las hojas
// blancas del segundo piso se abren a balcones individuales.
export function balconesHotel(m,w,terraza,detalle,mirador=false){
  const d=w/5,paso=3.821,inicio=terraza-2*paso
  vuelo(m,0,inicio,w-.47,.524,arena,detalle)
  if(mirador)miradorHotel(m,inicio,2*paso-.318,detalle)
  for(let k=0;k<2;k++){
    const y=inicio+k*paso
    if(k)m.box(0,y-.078,.089,w,.165,.312,arena,M.marble)
    for(let j=-2;j<=2;j++){
      if(mirador && j===0)continue
      const x=d*j,a=k?2.387:2.807
      puertaBalcon(m,x,y+.019,1.483,a,detalle,cal,arena)
      if(k)vuelo(m,x,y,1.984,.301,arena,detalle)
      if(!detalle)continue
      const p=(u,v)=>[x+u,y+a+.348-.182*u*u+v,.271]
      for(let i=-5;i<5;i++){
        const u=i*.212
        m.quad(p(u,-.112),p(u+.212,-.112),p(u+.212,.012),p(u,.012),arena,M.marble)
      }
      m.box(x,y+a+.319,.209,.204,.234,.234,piedra,M.marble)
    }
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.187)
    m.box(x,inicio+paso,.081,.333,2*paso,.194,arena,M.ashlar)
    if(detalle)paño(m,x,inicio+paso,.185,.155,2*paso-.17,piedra)
  }
  cornisa(m,w,terraza,detalle)
  paño(m,0,terraza+.427,.153,w-.074,.853,hierro,M.rail,[0,0,w,1])
  m.box(0,terraza+.88,.141,w,.068,.121,hierro,M.metal)
}

function olivencia(m,b,city,detalle){
  const h=b.height,terraza=h-3.117
  return volumen(m,b,city,0xf7ecda,f=>{
    const {w,i,wall}=f
    if(i!==6)return wall()
    bajos(m,b,city,f,4.578,detalle,terracota)
    wall(-w/2,w/2,4.578)
    balconesHotel(m,w,terraza,detalle)
    m.box(0,terraza+1.247,-3.438,w-.79,2.506,4.179,0xf9eedc,M.plaster)
    m.box(w*.283,h-.302,-3.389,w*.387,.643,4.26,cal,M.plaster)
    letters(m,'OLIVENCIA',[w*.279,h-1.112,-1.318],[1,0],5.42,.952,hierro)
  },terraza)
}

export function alaOlivencia(city,b){
  const {w}=frente(contorno(b),6)
  if(w<19.44)return
  alta(city,b,6,.426,8.802,'food','Carl’s Jr.','1',hamburgueseria,calle)
  alta(city,b,6,8.961,w-.143,'food','Alquímico','1',alquimico,calle)
  b.modelo=olivencia
}

// El acceso del número 2 ocupa el tercer eje. El resto del local es
// continuo por detrás del portal y abre dos vitrinas en el lado sur.
function regalos(m,t,w,h,detalle,suelo){
  const n=w>8?4:2,d=w/n
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*d,puerta=n===4 && j===0
    const ancho=puerta?2.139:1.591,y=h-(puerta?.819:.604),base=suelo(x)
    for(const s of [-1,1])jamba(m,x+s*(ancho+d)/4,(d-ancho)/2,h,piedra,detalle,true)
    vitrina(m,x,ancho,y,base+(puerta?.042:.214),marfil,M.workshops,3,detalle,puerta,.814)
    paño(m,x,(h+y)/2,.023,ancho,h-y,piedra,M.marble)
    if(puerta){
      letters(m,t.title,[x,y+.373,.094],[1,0],2.377,.559,hierro)
      continue
    }
    m.box(x,y-.177,-.074,ancho,.36,.076,marfil,M.metal)
    letters(m,t.title,[x,y-.171,-.022],[1,0],1.111,.247,hierro)
    if(detalle)for(let k=0;k<3;k++){
      const f=base+.316+.583*k
      m.box(x,f,-.389,ancho,.058,.489,marfil,M.metal)
      for(let a=-1;a<=1;a++){
        const u=x+.429*a,c=[0x498685,0xdf9a6f,0xeac35b,0xb85a57,0x5c5b88][(k+j+a+2)%5]
        m.box(u,f+.188,-.331,.309,.313,.191,c,M.plaster)
        paño(m,u,f+.151,-.224,.17,.068,0xf6ede5)
        paño(m,u,f+.378,-.319,.153,.083,c,M.rail)
      }
    }
  }
  return true
}

function zocalo(m,b,city,detalle){
  return volumen(m,b,city,piedra,f=>{
    if(f.i!==0)return f.wall()
    bajos(m,b,city,f,b.height,detalle,piedra,[b.vitrinasArcos,...b.facades.get(0)])
    if(detalle){
      const x=-f.w*.121
      paño(m,x,2.426,.044,.629,.273,hierro,M.metal)
      letters(m,'ARCOS',[x,2.421,.057],[1,0],.518,.168,marfil)
    }
  })
}

function abanico(m,x,y){
  const p=(i,r)=>[x+Math.cos(i*Math.PI/11)*r,y+Math.sin(i*Math.PI/11)*r,.184]
  for(let k=0;k<11;k++){
    m.tri(p(0,0),p(k,.364),p(k+1,.364),k%2?0xa47649:cal,M.marble)
    m.quad(p(k,.36),p(k,.413),p(k+1,.413),p(k+1,.36),arena,M.marble)
  }
}

// El peto calado está en el borde de la línea amarilla de la plaza.
// La caja que sostiene el gran rótulo retrocede respecto a este plano.
function gestoria(m,b,city,detalle){
  const h=b.height,azotea=h-3.049
  return volumen(m,b,city,0xe3aa5b,({w,i,low,wall})=>{
    wall()
    if(i!==2)return
    const d=w/7,y=low+.083,cota=y+4.839
    m.box(0,low-.045,.129,w+.218,.167,.494,piedra,M.marble)
    m.box(0,cota,.108,w,.151,.353,arena,M.marble)
    vuelo(m,0,y,3*d,.669,arena,detalle)
    for(let j=-3;j<=3;j++){
      const x=j*d,centro=Math.abs(j)<2,alto=centro?3.017:2.781
      puertaBalcon(m,x,y+.094,centro?1.505:1.314,alto,detalle,marfil,arena)
      if(!centro)vuelo(m,x,y,1.948,.361,arena,detalle)
      if(detalle){
        if(centro)abanico(m,x,y+alto+.41)
        else m.box(x,y+alto+.306,.181,.307,.221,.173,piedra,M.marble)
      }
      const v=cota+.934
      paño(m,x,v,.052,1.331,1.441,arena,M.marble)
      paño(m,x,v,.083,1.177,1.291,0xd0c3b4,M.shutter,[0,0,1.397,1.971])
      if(detalle)paño(m,x,v,.108,.049,1.284,piedra,M.metal)
    }
    for(const s of [-1,1]){
      m.box(s*1.529*d,(low+azotea)/2,.131,.358,azotea-low,.304,arena,M.marble)
      m.box(s*1.529*d,cota,.207,.47,.252,.389,piedra,M.marble)
    }
    cornisa(m,w,azotea,detalle)
    paño(m,0,azotea+.404,.088,w,.788,piedra,M.rail,[0,0,w*.565,1])
    m.box(0,azotea+.822,.093,w+.102,.099,.289,piedra,M.marble)
    for(let i=0;i<=7;i++){
      const x=(i/7-.5)*(w-.176)
      m.box(x,azotea+.459,.097,.171,.929,.233,piedra,M.marble)
      if(detalle)m.post(x,azotea+.909,.098,.182,.119,cal,M.marble,6,.077)
    }
    m.box(0,(h+azotea)/2,-3.49,w-.862,h-azotea+.021,4.714,0xe3ac72,M.plaster)
    m.box(0,h-.388,-1.097,w-.58,1.229,.171,0x38363a,M.metal)
    letters(m,'GESTORIA ARCOS',[0,h-.397,-.988],[1,0],16.119,1.774,marfil)
  },azotea)
}

export function tiendasPurchena(city){
  const b=fincasCentro(city)(-30.15,-157.74)
  if(!b?.plinth || b.facades)return
  const alto=sobreZocalo(city,b).find(t=>Math.hypot(t.cx+24.22,t.cz+160.39)<.18 && !t.modelo)
  if(!alto)return
  const w=frente(contorno(b),0).w,d=w/7
  const puerta=alta(city,b,0,2*d+.377,3*d-.392,'door','','2',portal,calle)
  const local=alta(city,b,0,3*d+.058,w-.059,'store','ALE-HOP','2',regalos,calle)
  b.vitrinasArcos=colocar({title:local.title,modelo:regalos},b,0,.069,2*d-.058)
  local.aliases='Alehop regalos'
  puerta.aliases='Gestoría Arcos'
  b.modelo=zocalo
  alto.modelo=gestoria
}
