import { balcones, cartel, muro, numero, porton, toldo, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePared } from './portadas.js'
import { banderola } from './tiendas-mendez.js'

const crema=0xfff5e3,verde=0x155f41,jade=0x158258,pardo=0x615347
const hierro=0x302e31,blanco=0xfffbf4,azul=0x212338,arena=0xdbcab5

// La medianera queda al descubierto por encima de la finca del 27.
// La vela y las dos siluetas se leen desde Lectoral Sirvent y Real.
function sirena(m,w,top){
  const u=-w*.5+2.493,y=top-4.695
  const p=(x,z,d=.055)=>[u+x,y+z,d]
  const curva=(x,v,r,a,b,color,d)=>{
    const punto=t=>p(x+r*Math.cos(t),v+r*Math.sin(t),d)
    for(let i=0;i<9;i++)
      m.tri(p(x,v,d),punto(a+(b-a)*i/9),punto(a+(b-a)*(i+1)/9),color)
  }
  paño(m,u,y+1.663,.052,3.994,1.643,azul)
  curva(-.317,.854,1.681,Math.PI,Math.PI*1.5,azul,.053)
  paño(m,u+.839,y+.391,.052,2.312,.945,azul)
  curva(1.167,.859,.832,-Math.PI/2,0,azul,.054)
  paño(m,u+.936,y+2.722,.052,2.126,1.416,azul)
  curva(.665,3.425,.792,Math.PI/2,Math.PI,azul,.053)
  paño(m,u+.939,y+3.803,.052,.552,.827,azul)
  curva(1.21,3.425,.788,0,Math.PI*.5,azul,.053)
  m.tri(p(-1.986,2.882),p(-1.421,2.882),p(-1.421,3.478),azul)
  m.tri(p(-1.372,2.882),p(-.094,2.882),p(-1.372,4.153),azul)
  m.quad(p(-1.669,2.548),p(.18,2.548),p(.18,2.811),p(-1.98,2.811),azul)
  curva(1.075,3.414,.628,Math.PI,2*Math.PI,blanco,.069)
  for(const s of [-1,1]){
    paño(m,u+1.074+s*.206,y+3.265,.082,.084,.113,azul)
    curva(1.075+.224*s,2.264,.138,0,Math.PI*2,azul,.085)
  }
  paño(m,u+1.075,y+3.287,.082,.04,.268,azul)
  m.tri(p(.528,2.084,.07),p(1.622,2.084,.07),p(1.079,2.721,.07),blanco)
  curva(-.784,1.973,.389,Math.PI*.52,Math.PI*1.5,blanco,.069)
  paño(m,u+.443,y+1.733,.069,2.474,.299,blanco)
  letters(m,'LA SIRENA',[u+5.253,top-1.339,.068],[1,0],5.441,.976,0x535e66)
}

function vueltaNatura(m,x,y,h,detalle){
  vitrina(m,x,y+.014,2.031,h-.761,detalle,arena,M.services,0,.24)
  cartel(m,'SANTIVERI',x,y+h-.446,.152,2.094,.541,verde)
}

export function almacenAzara(o){
  const {m,i,w,y,nivel,top,cota,detalle}=o
  if(i===0){
    paño(m,0,(y+top)/2,0,w,top-y,blanco)
    sirena(m,w,top)
    return
  }
  muro(o,0xebdccc,arena)
  m.box(0,nivel-.12,.118,w,.168,.298,0x80604e,M.marble)
  const n=i===8?4:3,d=w/n,h=(top-nivel-.255)/4
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w/2
    if(i===7 && k===2)continue
    for(let j=0;j<4;j++){
      const v=nivel+(j+.488)*h
      paño(m,x,v,.011,1.368,2.096,0xcdbaa9,M.marble)
      paño(m,x,v,.031,1.178,1.933,0x4a5050,M.window)
      if(!detalle)continue
      m.box(x,v-.384,.075,1.199,.035,.092,pardo,M.metal)
      m.box(x,v-1.016,.072,1.354,.096,.161,arena,M.marble)
      if((j+2*k+i)%5<2)paño(m,x,v+.353,.051,1.164,1.237,0xb7b0a7,M.shutter)
    }
  }
  if(i===6){
    vitrina(m,-3.071,cota(-3.071),2.419,2.624,detalle,pardo,M.showcase,3,.221)
    cartel(m,'',-3.071,nivel-.523,.159,2.517,.683,arena)
  }
  if(i===7){
    const x=-2.998
    porton(m,x,cota(x)-.073,1.96,nivel-cota(x)-.394,detalle,jade,true)
    cartel(m,'JUANJO',x,nivel-.429,.187,2.289,.408,blanco,jade)
    if(detalle)farolDePared(m,w*.5-.891,nivel+1.318,hierro)
  }
  if(i!==8)return
  const x=-w/2+1.247,a=cota(x)
  vueltaNatura(m,x,a,nivel-a,detalle)
  if(detalle){
    placaCalle(m,-w/2+.781,nivel+.333,'DE LAS TIENDAS')
    farolDePared(m,1.076,nivel+1.147,hierro)
  }
}

export function juanjo(m,t,w,h,detalle){
  const d=w/3
  for(let k=-1;k<=1;k++)vitrina(m,d*k,.021,d-.302,h-.69,detalle,verde,M.services,0,.504+.246*k,!k)
  cartel(m,'DROGUERÍA   JUANJO   PERFUMERÍA',0,h-.361,.167,w,.616,blanco,jade)
  if(detalle){
    numero(m,-d*.515,h-.943,'13',verde)
    banderola(m,-d-.734,h+.312,1.231,.561,blanco,'DROGUERÍA','JUANJO',jade)
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const y=.72+i*.361
      for(let j=-2;j<=2;j++){
        const x=d*s+j*.263
        paño(m,x,y,.113,.146,.219,[0xb6532d,0xc0ad66,0x6bb2b4][(i+j+3)%3])
        paño(m,x,y+.127,.129,.061,.062,crema)
        paño(m,x,y-.048,.132,.122,.071,blanco)
      }
      paño(m,d*s,y-.125,.157,1.491,.042,verde)
    }
  }
  return true
}

export function herbolario(m,t,w,h,detalle){
  const d=w/3
  vueltaNatura(m,d,0,h,detalle)
  for(let k=-1;k<=0;k++)
    vitrina(m,d*k,.013,d-.211,h-.762,detalle,arena,M.services,0,.372+.216*k,!k)
  cartel(m,'HERBOLARIO NATURA',-d/2,h-.458,.181,2*d-.126,.567,crema,verde)
  if(detalle)banderola(m,-d-.717,h+.448,.813,.586,crema,'CENTRO','DIETÉTICO',verde)
  return true
}

export function cerveceria(m,t,w,h,detalle){
  const d=w/3,alto=h-.667
  paño(m,0,h*.5-.092,.02,w,h+.225,0xb9a893,M.marble)
  for(let j=-1;j<=1;j++){
    const x=j*d
    vitrina(m,x,.024,d-.197,alto,detalle,hierro,M.grocers,0,.469+j*.22,!j)
    if(j){
      paño(m,x,.541,.134,d-.137,1.015,0x62544b,M.iroko)
      m.box(x,1.038,.171,d-.103,.103,.293,arena,M.marble)
    }
  }
  cartel(m,'CERVECERÍA LAS TIENDAS',0,h-.314,.197,w,.533,0x472e25,crema)
  if(detalle){
    numero(m,-w/2+.141,2.196,'25')
    banderola(m,w/2-.155,h+.273,.908,.638,crema,'BAR','LAS TIENDAS',0x773b27)
    for(const s of [-1,1])for(let i=-3;i<=3;i++){
      const x=d*s+i*.159
      paño(m,x,1.238,.151,.078,.304,i%2?0x3f432d:0x764431)
      paño(m,x,1.405,.162,.038,.121,0x514132)
      paño(m,x,1.227,.164,.081,.099,crema)
    }
  }
  return true
}

export function casaMikami(o){
  const {m,w,y,nivel,top,cota,detalle}=o
  muro(o,0xe2cdb8,arena)
  const h=top-nivel
  paño(m,0,nivel+h/2,.017,w,h-.033,0xe6a28e,M.brick,[0,0,w/3.2,h/3.2])
  paño(m,0,(y+nivel)/2,.011,w,nivel-y,0xcbbb9f,M.marble,[0,0,w/3.8,1])
  balcones(o,5,1,{ancho:1.021,corrido:true,marco:arena,tallado:true,bronce:true,persiana:0xb19c85})
  porton(m,-4.126,cota(-4.126),1.226,nivel-cota(-4.126)-.644,detalle,pardo)
  for(const x of [-2.129,-.134]){
    const b=cota(x)
    vitrina(m,x,b,1.321,nivel-b-.645,detalle,pardo,M.showcase,1,.256+.093*x,x< -1)
    paño(m,x,nivel-.49,.098,1.397,.326,hierro,M.shutter)
  }
  if(!detalle)return
  numero(m,-3.279,nivel-1.132,'27')
  for(let i=-8;i<=8;i++)m.box(i*.596,top-.308,.151,.157,.239,.244,arena,M.marble)
  for(let i=-2;i<=2;i++)m.box(i*2.013,nivel-.299,.168,.154,.242,.337,arena,M.marble)
  farolDePared(m,-w*.5+.241,nivel+.676,hierro)
}

// Dos huecos independientes en la piedra. El rótulo redondo sólo
// ocupa el montante superior de la entrada, a la izquierda.
export function mikami(m,t,w,h,detalle){
  const d=w*.493
  for(const s of [-1,1]){
    const x=s*d/2,v=h-.464
    vitrina(m,x,.101,1.327,v,detalle,0xc6beb1,M.showcase,0,s<0?.36:.649,s<0)
    m.box(x,h-.329,.138,1.628,.138,.214,0x705543,M.iroko)
    if(s<0){
      paño(m,x,v-.23,.131,1.351,.632,crema)
      m.tube([x,v-.231,.136],[x,v-.231,.161],.331,.331,0x83aeb5,M.metal,18)
      letters(m,'MIKAMI',[x,v-.237,.171],[1,0],.728,.242,hierro)
    }else if(detalle){
      for(const k of [-1,0,1]){
        const u=x+k*.397,y=k?1.289:1.557,c=k?0x26263b:crema
        paño(m,u,y,.126,.31,.513,c,M.cloth)
        paño(m,u,y+.149,.136,.407,.141,c,M.cloth)
        paño(m,u,y+.012,.145,.213,.066,0xb77449)
      }
      m.box(x,.599,.111,1.255,.115,.218,arena,M.iroko)
      for(let j=-1;j<=1;j++){
        const a=x+j*.418
        paño(m,a,.352,.123,.393,.41,0x685144,M.iroko)
        paño(m,a,.359,.147,.326,.323,0x423a3a)
        for(let k=0;k<3;k++)paño(m,a,.235+k*.053,.169,.241,.043,[0x587189,crema,0x856562][k])
      }
    }
  }
  return true
}

export function esquinaReal(o){
  const {m,i,w,nivel,cota,detalle}=o
  muro(o,0xefdcb0)
  balcones(o,i===5?2:1,1,{ancho:1.297,persiana:0xb8ac93})
  if(i===4)return
  const n=i===5?3:1,d=w/n
  for(let k=0;k<n;k++){
    const x=d*(k+.5)-w*.5
    const a=cota(x),h=nivel-a-.873
    vitrina(m,x,a,d-.284,h,detalle,hierro,M.grocers,0,.216+.262*k,k===1)
    if(k!==1){
      paño(m,x,a+.475,.177,d-.132,.992,0x373734,M.marble)
      paño(m,x,a+.156,.195,d-.079,.201,0xc49432)
    }
  }
  cartel(m,'',0,nivel-.574,.145,w-.024,.475,0x286650)
  if(detalle){
    m.box(0,nivel-.931,.132,w,.126,.317,pardo,M.iroko)
    if(i===6)placaCalle(m,-w*.5+.983,nivel+.466,'REAL')
    else toldo(m,-w*.288,nivel+2.989,1.371,.778,crema)
  }
}
