import { maniqui } from './escaparate-moda.js'
import { cartel, numero, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { banderola } from './tiendas-mendez.js'

const cal=0xfffaeb,crema=0xeedccb,hierro=0x332e2c,madera=0x644436,acero=0xb3ada1
const naranja=0xdf5722,granate=0x6a2f28,arena=0xd6bb95,amarillo=0xf1bf5a

export function arte21(m,t,w,h,detalle){
  const alto=h-.775
  vitrina(m,0,.022,w-.437,alto,detalle,hierro,M.workshops,0,.408)
  cartel(m,'ARTE 21',0,h-.533,.168,w-.379,.519,0x765049,hierro)
  if(!detalle)return true
  banderola(m,w/2-.186,h-.289,.867,.951,cal,'GALERÍA','ARTE 21',granate)
  m.box(.736,1.204,.118,.043,2.382,.078,hierro,M.metal)
  m.box(.887,1.121,.146,.039,.461,.096,acero,M.chrome)
  // Los cuadros descansan con marialuisa y moldura sobre la peana
  // clara del ventanal, por detrás del vidrio.
  m.box(-.398,.247,.116,1.766,.317,.177,cal,M.marble)
  for(const [x,y,a,b,c] of [[-.921,.864,.716,.908,0xc45441],[.039,1.134,.967,1.452,0xc49143]]){
    paño(m,x,y,.113,a,b,madera,M.iroko)
    paño(m,x,y,.124,a-.06,b-.06,cal)
    paño(m,x,y,.141,a-.216,b-.236,0x738a8c)
    m.tri([x-a*.272,y-b*.324,.15],[x+a*.263,y-b*.324,.15],[x+a*.175,y+b*.199,.15],c)
    m.tube([x-a*.146,y+b*.213,.15],[x-a*.146,y+b*.213,.171],.081,.081,amarillo,M.plain,11)
  }
  return true
}

export function barcelona(m,t,w,h,detalle){
  const d=w/2,alto=h-1.154
  for(const s of [-1,1]){
    const x=d*s/2
    vitrina(m,x,.052,d-.791,alto,detalle,arena,M.showcase,0,.5+.216*s,s>0)
    cartel(m,s<0?'ALMACENES':'BARCELONA',x,h-.82,.169,d-.793,.489,0xa6765f,hierro)
    if(!detalle || s>0)continue
    // Tejidos entre los expositores y el cristal.
    for(let i=-1;i<=1;i++)for(let j=0;j<6;j++){
      const y=.316+.086*j,u=x+.719*i
      paño(m,u,y,.167,.636,.073,[0xb55649,0x3e4758,0x84806c,0xe3b98e,0xab954e,crema][(i+j+6)%6],M.cloth)
      paño(m,u+.197,y,.179,.046,.069,cal)
    }
    m.box(x,.251,.151,2.211,.098,.199,madera,M.iroko)
  }
  if(detalle){
    for(const s of [-1,1])banderola(m,s*(d-.356),h-.29,.677,.694,cal,'AB','BARCELONA',madera)
    m.box(0,1.52,.092,.424,3.54,.18,0xb38a70,M.marble)
    letters(m,'AB',[0,2.765,.193],[1,0],.339,.265,hierro)
  }
  return true
}

function boutique(m,w,h,detalle,titulo,rosa){
  const alto=h-.594,marco=rosa?crema:0x9e8368
  const d=w*.5,puerta=rosa?-d*.552:d*.52
  vitrina(m,puerta,.029,d-.491,alto,detalle,marco,M.showcase,0,.263,true)
  const x=-puerta
  vitrina(m,x,.057,d-.373,alto,detalle,marco,M.showcase,0,.69)
  cartel(m,titulo,0,h-.279,.173,w-.046,.531,rosa?0xeed6c7:0xfff1de,rosa?0x66443c:hierro)
  if(!detalle)return
  maniqui(m,x-(rosa?.337:.452),2,rosa?0xe1b587:0x556b63)
  if(!rosa)maniqui(m,x+.39,3,granate)
  else{
    m.box(x+.26,.498,.159,.803,.843,.21,cal,M.marble)
    m.box(x+.26,1.071,.196,.474,.292,.112,0xad8064,M.leather)
    m.tube([x+.26,1.233,.212],[x+.26,1.233,.239],.127,.127,amarillo,M.metal,9)
    m.box(x+.26,1.127,.269,.079,.055,.014,amarillo,M.metal)
  }
}

export function coShopping(m,t,w,h,detalle){
  boutique(m,w,h,detalle,'CO-SHOPPING',true)
  if(detalle)banderola(m,-w/2+.188,h-.193,.74,.721,cal,'CO','SHOPPING',0x704c3e)
  return true
}

export function suitie(m,t,w,h,detalle){
  boutique(m,w,h,detalle,'SUITIÉ',false)
  if(detalle)numero(m,w/2-.19,h-.988,'36')
  return true
}

export function chato(m,t,w,h,detalle){
  const alto=h-1.124
  paño(m,0,h/2,.017,w,h,0xf2eee2)
  paño(m,0,.254,.024,w,.693,0x817671,M.marble)
  for(const s of [-1,1]){
    const x=s*w*.203
    vitrina(m,x,.022,w*.343,alto,detalle,madera,M.grocers,0,.461+.219*s,s>0)
    if(s<0){
      paño(m,x,.593,.147,w*.352,1.125,madera,M.iroko)
      m.box(x,1.141,.163,w*.368,.103,.293,arena,M.marble)
    }
  }
  m.box(0,h-1.073,.143,w*.843,.129,.251,madera,M.iroko)
  letters(m,'TASKILLA',[0,h-.262,.061],[1,0],1.521,.233,granate)
  letters(m,'EL CHATO',[0,h-.621,.064],[1,0],3.462,.578,granate)
  if(!detalle)return true
  banderola(m,w/2-.379,h-.424,.776,.678,cal,'TASKILLA','EL CHATO',granate)
  numero(m,w/2-.345,h-1.538,'30',granate)
  // Racimos de uvas y hojas sobre el friso claro de la antigua frutería.
  for(const s of [-1,1]){
    const u=s*1.939
    for(let j=0;j<4;j++)for(let k=0;k<=j;k++){
      const x=u+(k-.5*j)*.128,y=h-.849+j*.109
      m.tube([x,y,.042],[x,y,.073],.062,.062,granate,M.plain,6)
    }
    for(const i of [-1,0,1]){
      const x=u+.296*i
      m.tri([u-.096,h-.459,.078],[u+.096,h-.469,.078],[x,h-.106,.078],0x725441)
    }
    paño(m,u,h-.993,.074,1.331,.032,granate)
    paño(m,u,h-.086,.074,1.331,.032,granate)
  }
  return true
}

export function orion(m,t,w,h,detalle){
  const d=w*.5,alto=h-.739
  paño(m,0,h*.5-.124,.031,w,h+.288,0xd4cdc0,M.marble)
  vitrina(m,-d/2,.024,d-.274,alto,detalle,acero,M.workshops,3,.342,true)
  vitrina(m,d/2,.034,d-.257,alto,detalle,acero,M.workshops,3,.72)
  cartel(m,'ORIÓN',0,h-.438,.178,w,.558,crema,0x4f312c)
  if(!detalle)return true
  numero(m,-d+.128,h-1.117,'32')
  for(const s of [-1,1])letters(m,s<0?'CÓMICS':'JUEGOS',[s*w*.301,h-.458,.197],[1,0],.992,.226,granate)
  const colores=[0x3b4056,0x93565a,0x2d836e,0xd4a03e,0x955c3e,0x8e8952,0xd28666]
  // Las cajas de juegos no se repiten en el escaparate de recuerdos.
  const ancho=d-.454
  paño(m,d/2,1.026,.091,ancho,1.747,0x47372b,M.iroko)
  for(let j=0;j<4;j++){
    const y=.375+j*.41
    paño(m,d/2,y-.194,.175,ancho,.058,crema)
    const n=j===3?10:5,a=ancho/n
    for(let i=0;i<n;i++){
      const x=(d-ancho)/2+(i+.5)*a
      paño(m,x,y,.117,a-.022,.311,colores[(i+3*j)%7])
      paño(m,x,y+.095,.125,a*.738,.036,cal)
      if(j===3)continue
      m.tri([x-a*.339,y-.103,.128],[x+a*.296,y-.102,.128],[x+.051,y+.073,.128],colores[(i+j+4)%7])
      paño(m,x,y-.125,.137,a*.577,.024,amarillo)
    }
  }
  return true
}

export function valenciano(m,t,w,h,detalle){
  const d=w/4,alto=h-.748
  paño(m,0,h*.5-.282,.025,w,h+.572,arena,M.marble,[0,0,w/3.5,h/3.5])
  for(let i=0;i<4;i++){
    const x=d*(i-1.5),abierta=i===1 || i===2
    vitrina(m,x,.068,d-.546,alto,detalle,0xafa08b,M.workshops,3,.149+i*.233,abierta)
    cartel(m,'EL VALENCIANO',x,h-.258,.197,d-.104,.443,naranja,cal)
    if(!detalle)continue
    for(const s of [-1,1])m.box(x+s*d*.45,alto*.5,.075,.119,alto+.614,.167,0xe4cda2,M.marble)
    if(i===2)numero(m,x+d/2,alto-.119,'34')
    if(abierta)continue
    cartel(m,i?'CATEDRAL DE ALMERÍA':'ALMERÍA',x,alto-.254,.156,d-.451,.231,0x483e53)
    for(let j=0;j<3;j++){
      const y=.412+j*.349
      m.box(x,y-.162,.122,d-.632,.022,.126,acero,M.chrome)
      for(let k=-2;k<=2;k++){
        const u=x+k*.343,c=(j+k+i)%2?0x335583:0xf2b547
        m.tube([u,y,.113],[u,y,.149],.142,.131,c,M.marble,9)
        m.tube([u,y,.148],[u,y,.163],.101,.086,cal,M.marble,9)
        paño(m,u,y,.166,.074,.084,c)
      }
    }
  }
  return true
}
