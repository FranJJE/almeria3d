import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { portalSolis } from './portales-solis.js'
import { ventana } from './ventanas.js'

const hueso=0xfff1de,tierra=0xc6a06e,forja=0x342e2c,verde=0x206251,burdeos=0x892955

function papeleria(m,t,w,h,detalle){
  const v=h-.46,izq=-w/2
  paño(m,0,(v-.278)/2,.049,w,v+.278,0x443329)
  paño(m,.361,v/2,.081,w-.863,v-.154,0xe3d2c0,M.workshops,[.021,.76,.978,.986])
  m.box(0,v+.129,.133,w+.127,.449,.196,verde,M.metal)
  letters(m,'PAPELERÍA VALERO',[0,v+.137,.241],[1,0],w-.04,.254,hueso)
  // El toldo de rayas cubre el escaparate y la entrada. El festón
  // queda por encima del peatón incluso en la punta de la cuesta.
  const ancho=w+.425,d=ancho/15,z=1.332,bajo=v-.186
  for(let i=0;i<15;i++){
    const a=ancho*-.5+d*i,b=a+d,c=i%2?hueso:verde
    m.quad([a,h-.036,.175],[a,bajo,z],[b,bajo,z],[b,h-.036,.175],c,M.cloth)
    paño(m,(a+b)/2,bajo-.085,z,d,.17,c,M.cloth)
    if(detalle)m.tri([a,bajo-.161,z],[(a+b)/2,bajo-.243,z],[b,bajo-.161,z],c,M.cloth,[0,0,1])
  }
  if(!detalle)return true
  for(const s of [-1,1])m.tube([s*w/2,v-.58,.113],[s*w/2,bajo-.029,z-.065],.029,.028,forja,M.metal,5)
  m.box(izq+.906,v/2,.135,.081,v,.108,hueso,M.metal)
  m.box(izq+.639,1.076,.125,.046,.263,.059,hueso,M.metal)
  for(const [j,color] of [0xe3c39c,0x7d99b3,0xe6a24f].entries()){
    const x=izq+1.314+j*.541
    m.box(x,.784,.138,.495,1.467,.071,color,M.metal)
    for(let i=0;i<4;i++)paño(m,x,.435+i*.281,.188,.453,.237,0xf5ebd7,M.workshops,[.39,.756,.69,.985])
    letters(m,['PAPEL','LIBROS','PRENSA'][j],[x,1.419,.202],[1,0],.462,.124,forja)
  }
  return true
}

function tres({m,w,y,top,cota,detalle}){
  const nivel=top-4.117,rosa=0xc24a78
  paño(m,0,(y+top)/2,0,w,top-y,rosa)
  paño(m,0,(y+nivel)/2,.013,w,nivel-y,0xaa3361)
  paño(m,0,y+.61,.031,w,1.227,0xc0a284,M.marble)
  m.box(0,nivel-.113,.092,w,.183,.263,burdeos,M.marble)
  m.box(0,top-.389,.103,w,.123,.285,tierra,M.ashlar)
  m.box(0,top-.133,.159,w,.265,.437,0xe6bd96,M.ashlar)
  for(const x of [-5.942,-2.947,.017,2.964,5.896]){
    const v=nivel+.177,h=2.456
    paño(m,x,v+h/2,.043,1.617,h+.192,tierra,M.ashlar)
    ventana(m,x,v+h/2,.071,1.371,h,0x663629,0x544139,detalle,2,true)
    vuelo(m,x,v,2.031,.446,tierra,detalle)
    if(detalle){
      m.box(x,v+h+.084,.161,1.728,.156,.319,0xe8c69f,M.marble)
      m.box(x,v+h+.189,.178,.227,.268,.197,tierra,M.marble)
      m.tube([x-.721,v+h-.171,.239],[x+.721,v+h-.171,.239],.114,.114,0x92603e,M.iroko,8)
      for(const s of [-1,1])paño(m,x+s*.493,v+h/2,.162,.204,h-.023,0xd3c0a3,M.cloth)
      paño(m,x,nivel-.539,.057,.639,.424,burdeos)
      paño(m,x,nivel-.537,.082,.574,.376,forja,M.rail)
    }
  }
  for(const [x,a] of [[-5.839,2.302],[-2.965,2.245],[3.233,1.712]]){
    const base=cota(x)-.098,h=nivel-base-.993
    paño(m,x,base+h/2,.053,a+.249,h+.186,tierra,M.marble)
    paño(m,x,base+h/2,.081,a,h,0xc8ad8d,M.shutter,[0,0,a,h])
  }
  const b=cota(1.039),v=nivel-.927
  paño(m,1.039,(b+v)/2,.067,2.064,v-b+.186,0xe3bf9a,M.ashlar)
  cuarterones(m,1.039,b,.096,1.667,v-b,0x773c2a,detalle)
  numeroPlaza(m,-.241,b+2.139,'3')
  if(!detalle)return
  farolPared(m,4.412,nivel+2.55,.026)
  // Azulejo entre las dos balconeras centrales.
  m.box(1.451,nivel+2.19,.137,.902,1.138,.108,tierra,M.marble)
  paño(m,1.451,nivel+2.19,.201,.771,.991,0x374463)
  m.ellipsoid(1.451,nivel+2.443,.216,.122,.151,.02,0xf3c48e,M.marble,8,4)
  m.tri([1.173,nivel+1.823,.23],[1.729,nivel+1.823,.23],[1.451,nivel+2.405,.23],hueso,M.marble,[0,0,1])
}

function frentePeluqueria(m,t,w,h,detalle){
  const v=h-.391
  paño(m,0,(v-.144)/2,.073,w,v+.144,0x533932)
  paño(m,0,v/2,.1,w-.231,v-.095,0xf7ece1,M.services,[.051,.252,.915,.497])
  m.box(0,v+.096,.112,w+.239,.456,.134,0x963c3e,M.metal)
  letters(m,'A.M. Stylos',[0,v+.106,.191],[1,0],w-.061,.31,hueso)
  if(detalle)for(const x of [-.718,.122])m.box(x,v/2,.173,.058,v,.041,forja,M.metal)
  return true
}

function ocho({m,i,w,y,cota,top,detalle}){
  const real=i===7,n=real?3:8,d=w/n,nivel=top-4.634,zocalo=nivel-2.614
  paño(m,0,(y+top)/2,0,w,top-y,0xf3e7d0)
  paño(m,0,(y+nivel)/2,.013,w,nivel-y,0xfff6e8)
  paño(m,0,(y+zocalo)/2,.028,w,zocalo-y,0xc8ab88,M.ashlar,[0,0,w/3.471,(zocalo-y)/3.471])
  for(const s of [-1,1])paño(m,(w/2-.221)*s,(nivel+top)/2,.067,.453,top-nivel,tierra,M.ashlar)
  for(const [a,t,z] of [[nivel-.068,.138,.248],[top-.879,.13,.256],[top-.371,.173,.286],[top-.116,.232,.433]])
    m.box(0,a,z*.416,w,t,z,tierra,M.ashlar)
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w/2,h=2.676,v=nivel+.132
    const base=cota(x),alto=nivel-base-.807
    if(!real && k===4){
      const a=2.894,b=cota(a)
      paño(m,a,(b+nivel-.542)/2,.048,2.171,nivel-b-.324,tierra,M.ashlar)
      cuarterones(m,a,b+.039,.078,1.84,nivel-b-.652,0x66442d,detalle)
      numeroPlaza(m,a-1.383,b+2.193,'8')
    }else if(!real && k===0){
      paño(m,x,base+alto/2,.069,1.733,alto+.182,tierra,M.ashlar)
      paño(m,x,base+alto/2,.111,1.337,alto-.192,0xf6e1d7,M.services,[.073,.251,.387,.494])
    }else if(real && k!==1 || !real && k!==5){
      ventana(m,x,base+(alto+.149)/2,.065,1.272,alto-.208,0x84715b,0x464846,detalle)
      paño(m,x,base+(alto+.149)/2,.167,1.312,alto-.152,forja,M.rail,[0,0,1.263,alto])
      if(detalle)for(let j=0;j<5;j++)for(const s of [-1,1])
        m.box(x+s*.775,base+.231+j*(alto-.217)/4,.089,.222,.236,.192,tierra,M.ashlar)
    }
    paño(m,x,v+h/2,.034,1.746,h+.171,tierra,M.ashlar)
    ventana(m,x,v+h/2,.073,1.362,h,0x6a462f,0x504436,detalle,2,true)
    if(k<2 || k===6){
      const l=x-.682,r=x+.682
      m.quad([l,v+.536,.455],[r,v+.536,.455],[r,v+h,.175],[l,v+h,.175],0xb69381,M.shutter,[0,0,1.363,h])
    }
    if(!real || k===1)vuelo(m,x,v,real?w-.473:2.178,.514,tierra,detalle)
  }
  if(!real && detalle)placaCalle(m,-w/2+.752,nivel-.569,'GRAVINA')
  if(real && detalle)farolPared(m,w/2-.654,nivel-.984,.032)
}

function atico({m,i,w,top,y,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xf5ebd8)
  m.box(0,top-.116,.095,w,.198,.374,tierra,M.ashlar)
  if(i>=2)return
  for(const s of [-1,1]){
    const x=s*w*.234
    if(i===0){
      ventana(m,x,y+1.343,.068,1.083,2.38,0x684b3e,0x514b44,detalle)
      vuelo(m,x,y+.126,1.632,.416,tierra,detalle)
    }else{
      paño(m,x,y+1.528,.063,1.394,1.416,tierra)
      paño(m,x,y+1.532,.083,1.237,1.294,0xe3d9cd,M.shutter)
    }
  }
}

export function portalesGravina(city,finca){
  const calle='Calle Gravina'
  const valero=portalSolis(city,finca,{parcela:[-146.42,319.255,13],caras:[11],modelo:tres,
    altura:8.322,plantas:2,puerta:[11,14.99,1.039,1.667,'3'],calle})
  if(valero)alta(city,finca(-146.42,319.255),11,11.741,14.792,'store','Papelería Valero','3',papeleria,calle)
  const esquina=portalSolis(city,finca,{parcela:[-149.81,295.965,10],caras:[7,8],modelo:ocho,
    altura:9.022,plantas:2,puerta:[8,26.33,2.894,1.84,'8'],calle})
  if(!esquina)return
  const b=finca(-149.81,295.965)
  const t=alta(city,b,7,3.319,5.691,'studio','A.M. Stylos','8',frentePeluqueria,calle)
  if(t)t.aliases='AM Stylos'
  const {x,z,yaw}=frente(contorno(b),7)
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const torre=pisosSobre(city,b,[p(-4.033,-.348),p(.931,-.348),p(.931,-9.651),p(-4.033,-9.651)],1,3.209)
  torre.frentesCentro=Array(4).fill(atico)
}
