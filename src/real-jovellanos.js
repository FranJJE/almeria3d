import { dintel } from './fachada-puga.js'
import { balcones, cartel, muro, numero, porton, toldo, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { maceta, paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePared, oculo } from './portadas.js'
import { banderola } from './tiendas-mendez.js'

const cal=0xfff9eb,hierro=0x302d28,marron=0x655043,arena=0xdec299
const oro=0xd6aa69,verde=0x235444,pizarra=0x333b41,crema=0xeedbc1,marino=0x264457

// Una sola cornisa rodea las tres calles. El chaflán sobre la fuente
// conserva sus propios huecos aunque La Plazuela se trasladó enfrente.
export function manzanaReal(o){
  const {m,i,w,nivel,cota,detalle}=o
  muro(o,0xefd6ad,crema,i===4?0xf3ddc2:0xeadaac)
  const n=[5,4,3,7,7][i],d=w/n
  balcones(o,n,2,{ancho:1.55,marco:0xf5dfc5,persiana:0xa07d69,bronce:true,corrido:'primero',salida:.593,plantas:true})
  const entradas=i===4?3:n
  for(let k=0;k<entradas;k++){
    const x=i===4?(k+.5)*3.025-w*.5:d*(k+.5)-w*.5
    const a=cota(x),h=nivel-a-.742
    if(i===4){
      porton(m,x,a-.051,1.486,h-.177,detalle,marron,k!==0)
    }else if(i===2 || i===0 && k<2){
      const frente=i===2
      vitrina(m,x,a+.026,d-.892,h-.302,detalle,frente?cal:marino,M.grocers,0,.217+.196*k,k===1)
      if(frente){
        paño(m,x,a+.539,.14,d-.758,1.123,0x75524b,M.iroko)
        paño(m,x,a+h-.565,.138,d-.864,.678,0xc0ad9a,M.shutter)
      }
      if(detalle)toldo(m,x,nivel-.748,d-.469,1.197,frente?0x736855:marino,frente?'':'REAL 31')
    }else{
      const cerrada=(k+2*i)%4!==2
      porton(m,x,a-.068,1.708,h-.037,detalle,cerrada?hierro:marron,cerrada)
      if(detalle && cerrada && !(k%2)){
        paño(m,x,a+.331,.172,1.808,.791,arena,M.marble)
        paño(m,x,a+.733,.187,1.877,.084,marron)
      }
    }
  }
  if(!detalle)return
  for(const s of [-1,1]){
    const x=s*(w/2-.117),h=nivel-cota(x)
    m.box(x,nivel-h*.5,.073,.253,h+.285,.143,arena,M.marble)
    m.box(x,nivel-.434,.11,.418,.149,.22,crema,M.marble)
  }
  if(i===0 || i===2 || i===4)farolDePared(m,-w*.5+.216,nivel+.727,hierro)
  if(i===0)placaCalle(m,-w/2+.944,nivel+.418,'JOVELLANOS')
  if(i===3){
    placaCalle(m,w/2-.918,nivel+.438,'REAL')
  }
}

export function real31(m,t,w,h,detalle){
  const d=w/5
  for(let k=-2;k<=2;k++){
    const x=k*d,alto=h-.903
    vitrina(m,x,.014,d-.553,alto,detalle,marino,M.grocers,0,.482+.162*k,k%2!==0)
    if(!(k%2)){
      m.box(x,.344,.098,d-.518,.709,.17,marino,M.iroko)
      m.box(x,.724,.139,d-.465,.073,.226,oro,M.metal)
    }
    for(const s of [-1,1])m.box(x+s*d*.464,alto/2,.095,.257,alto+.182,.211,crema,M.marble)
  }
  m.box(0,h-.51,.142,w,.669,.292,marino,M.metal)
  for(const s of [-1,1]){
    const x=d*s*1.453
    letters(m,'REAL 31',[x,h-.517,.309],[1,0],3.066,.612,cal)
    if(detalle){
      banderola(m,s*(w/2-.416),h+.032,.941,.696,marino,'REAL','31',oro)
      m.box(x,h-.827,.299,d*1.582,.031,.034,oro,M.metal)
    }
  }
  if(detalle){
    numero(m,-d*1.5,h-1.49,'31',marino)
    toldo(m,0,h-.794,d*1.97,1.012,marino,'REAL 31',oro)
  }
  return true
}

export function lopeDeVega(o){
  const {m,i,w,nivel,top,cota,detalle}=o
  muro(o,0xf2dfa8,arena,0xe2cdab)
  const chaflan=i===2,n=chaflan?1:4,d=w/n,h=(top-nivel)/2
  for(let j=0;j<n;j++){
    const x=(j+.5)*d-w/2
    if(!chaflan){
      const local=i===1?j>1:j<2,b=cota(x)
      if(local){
        vitrina(m,x,b+.029,2.284,nivel-b-.958,detalle,marron,M.grocers,1,.233+.131*j)
        m.box(x,b+.324,.105,2.39,.678,.169,0x814933,M.iroko)
        m.box(x,b+.669,.193,2.434,.078,.304,arena,M.marble)
      }else porton(m,x,b-.038,1.674,nivel-b-.529,detalle,hierro,i===1 || j===3)
    }
    for(const s of [-1,1]){
      const u=x+.627*s,v=nivel+h*1.517
      paño(m,u,v-.662,.054,.913,1.349,arena)
      paño(m,u,v-.552,.061,.803,1.115,0xaa8868,M.shutter)
      oculo(m,u,v,.043,.402,arena,0x997d67,detalle,true)
      paño(m,u,nivel+.306+h*.338,.052,1.197,h*.687,0xd4b698,M.shutter)
      paño(m,u,nivel+h*.738,.071,1.212,.139,0xb86c5c)
    }
    m.box(x,nivel+.124,.14,2.736,.162,.369,arena,M.marble)
    paño(m,x,nivel+.627,.293,2.618,.869,hierro,M.rail,[0,0,2.618,1])
    m.box(x,nivel+1.052,.284,2.64,.064,.073,hierro,M.metal)
    if(detalle && (chaflan || (j+i)%3===1)){
      for(const s of [-1,1])maceta(m,x+s*.718,nivel+.811,.249,.193,0xca3440)
    }
  }
  if(!detalle || chaflan)return
  const u=(i===1?1:-1)*(w/2-.941)
  placaCalle(m,u,nivel-.507,i===1?'LOPE DE VEGA':'MARIANA')
  farolDePared(m,u,nivel+.817,hierro)
}

export function quincho(m,t,w,h,detalle){
  const d=w/3
  for(let j=-1;j<=1;j++){
    vitrina(m,j*d,.018,d-.222,h-.816,detalle,marron,M.grocers,0,.502+j*.171,!j)
    if(j){
      paño(m,j*d,.389,.166,d-.187,.823,0x894637,M.iroko)
      paño(m,j*d,.832,.171,d-.17,.073,oro)
    }
  }
  cartel(m,'EL QUINCHO',0,h-.493,.183,w,.576,0x773c2a)
  if(detalle){
    numero(m,w/2-.127,h-1.013,'9')
    banderola(m,-w*.5+.21,h+.027,.763,.697,0x743c2e,'EL QUINCHO','TAPERÍA')
  }
  return true
}

export function casaChumbera(o){
  const {m,i,w,nivel,cota,detalle}=o
  const n=i===7?5:4,d=w/n
  muro(o,cal,0xe1caaa,0xe2cab1)
  balcones(o,n,2,{marco:arena,ancho:1.366,bronce:true,corrido:'primero',persiana:0xd9c298,salida:.576})
  // El portal y el café dan a Jovellanos. La entrada del café queda
  // a la vuelta, antes del local de moda y de El Valenciano.
  const a=-w/2+d*.5
  if(i===0){
    for(let k=0;k<2;k++){
      const x=a+k*d,v=cota(x)
      vitrina(m,x,v+.021,1.717,nivel-v-.871,detalle,marron,M.grocers,0,.373+.227*k,!k)
      if(!k)cartel(m,'LA CHUMBERA',x,nivel-.688,.146,1.775,.343,marron)
    }
  }else{
    porton(m,a,cota(a)-.041,1.408,nivel-cota(a)-.733,detalle,hierro,true)
    if(detalle)numero(m,a+.886,nivel-.935,'10')
  }
  const u=(w/2-.166)*(i===7?1:-1)
  m.post(u,cota(u)-.042,.066,nivel-cota(u)-.163,.161,arena,M.marble,8)
  if(!detalle)return
  m.post(u,nivel+.038,.061,o.top-nivel-.324,.143,arena,M.marble,8)
  for(const v of [nivel-.163,nivel+.149,o.top-.438])
    m.post(u,v,.084,.093,.198,arena,M.marble,8,.219)
  for(let k=0;k<2*n;k++)m.box((k+.5)*d*.5-w/2,o.top-.349,.167,.135,.139,.228,arena,M.marble)
  placaCalle(m,u*.862,nivel+.539,i===0?'DE LAS TIENDAS':'JOVELLANOS')
  farolDePared(m,u*.389,nivel+.754,hierro)
}

export function chumbera(m,t,w,h,detalle){
  const d=w/4,alto=h-.819
  for(let k=0;k<4;k++){
    const x=(k-1.5)*d
    vitrina(m,x,.031,1.639,alto,detalle,marron,M.grocers,0,.171+k*.214,k===3)
    if(k<3){
      m.box(x,.516,.105,1.663,.987,.155,0xc6ac86,M.iroko)
      m.box(x,1.051,.146,1.691,.084,.269,marron,M.iroko)
    }
    if(!detalle)continue
    for(const s of [-1,1])m.box(x+s*.917,alto/2,.12,.171,alto+.231,.23,arena,M.marble)
    if(k<3)for(let j=-2;j<=2;j++){
      const u=x+j*.239
      m.post(u,1.094,.171,.101,.063,cal,M.marble,6,.081)
    }
  }
  cartel(m,'LA CHUMBERA',.486,h-.488,.177,w*.567,.559,cal,verde)
  if(detalle)banderola(m,w/2-.328,h+.447,1.103,.686,cal,'LA CHUMBERA','CAFÉ',verde)
  return true
}

export function palaceteJovellanos(o){
  const {m,i,w,nivel,cota,detalle}=o,n=i===19?6:2
  muro(o,0xf5eddf,crema,0xdac6af)
  balcones(o,n,2,{marco:arena,ancho:1.434,tallado:true,corrido:'primero',persiana:0xc0ae97})
  const d=w/n
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w/2,v=cota(x),h=nivel-v-.711
    dintel(m,x,v,nivel-.516,1.766,detalle)
    porton(m,x,v-.062,1.629,h-.029,detalle,pizarra,i===18 || k!==1)
    if(detalle && i===19 && k===1)numero(m,x+1.206,nivel-1.137,'1')
  }
  if(!detalle)return
  const esquina=(i===19?-1:1)*(w/2-.187)
  for(const s of [-1,1]){
    const x=s*esquina
    m.box(x,(o.y+o.top)/2,.083,.392,o.top-o.y,.163,arena,M.marble)
    for(const v of [nivel-.251,nivel+.079,o.top-.44])
      m.box(x,v,.115,.455,.153,.236,crema,M.marble)
  }
  for(const k of [1,2,3]){
    const v=nivel+(o.top-nivel)*k/3
    m.box(esquina,v-.187,.119,.486,.086,.272,arena,M.marble)
  }
  if(i===19)farolDePared(m,w*.347,nivel+.817,hierro)
}
