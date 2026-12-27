import { numero } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const cal=0xffedd5,marmol=0xeed8be,arena=0xd7b895,ocre=0xb99472,sombra=0x8c6b53
const nogal=0x422b24,hierro=0x151719,lados=[-1,1]
const tallar=(m,a,b,r,t,c=marmol)=>m.tube(a,b,r,t,c,M.marble,5,true)

// La cabeza del mascarón y las dos de los atlantes miran a la calle.
// Las sienes y los pómulos sobresalen de la cuenca de los ojos.
function rostro(m,x,y,z,detalle){
  const bola=(a,b,d,w,h,p,c)=>m.ellipsoid(x+a,y+b,z+d,w,h,p,c,M.marble,7,4)
  bola(0,.068,-.047,.209,.229,.196,arena)
  bola(0,-.013,.047,.169,.211,.152,marmol)
  if(!detalle)return
  bola(0,-.022,.181,.036,.073,.043,cal)
  bola(0,-.108,.163,.054,.014,.017,ocre)
  for(const s of lados){
    bola(s*.169,.073,.033,.062,.106,.091,arena)
    bola(s*.084,.179,.104,.101,.063,.071,marmol)
    bola(s*.069,.013,.177,.043,.017,.017,sombra)
    tallar(m,[x+s*.027,y+.034,z+.195],[x+s*.128,y+.06,z+.155],.022,.026,cal)
  }
}

// Dos cartelas afiladas con racimos. La figura izquierda cruza el pecho
// con la mano libre y la derecha baja el brazo hasta la cadera.
function atlante(m,s,detalle){
  const x=s*1.704
  m.at(pose(x,4.132,0),()=>{
    const p=(u,y,v)=>[s*u,y,v]
    m.box(0,1.389,.127,.573,2.939,.29,arena,M.marble)
    const a=p(-.104,0,.323),b=p(.104,0,.323)
    const c=p(.307,1.49,.768),d=p(-.307,1.49,.768)
    m.quad(a,b,c,d,arena,M.marble)
    for(const l of lados){
      m.quad(p(l*.104,0,.152),p(l*.104,0,.323),p(l*.307,1.49,.768),p(l*.307,1.49,.124),marmol,M.marble)
      tallar(m,p(l*.104,.027,.337),p(l*.299,1.456,.77),.022,.05,cal)
    }
    m.box(0,3.027,.503,.804,.209,1.093,arena,M.marble)
    m.box(0,2.887,.426,.697,.124,.945,cal,M.marble)
    m.ellipsoid(0,1.827,.513,.328,.476,.248,marmol,M.marble,9,6)
    m.ellipsoid(0,2.078,.522,.337,.208,.242,cal,M.marble,8,4)
    m.post(0,2.142,.548,.228,.126,marmol,M.marble,7)
    rostro(m,-s*.039,2.483,.622,detalle)
    const codo=p(.337,2.707,s<0?.823:.796)
    tallar(m,p(.249,2.097,.53),codo,.124,.097)
    m.ellipsoid(...codo,.104,.104,.104,marmol,M.marble,7,4)
    tallar(m,codo,p(-.221,2.79,s<0?.862:.591),.104,.083,cal)
    m.ellipsoid(...p(-.223,2.801,s<0?.849:.59),.126,.057,.086,marmol,M.marble,6,4)
    const bajo=p(-.409,1.77,.699),mano=s<0?p(.076,2.052,.797):p(-.274,1.63,.67)
    tallar(m,p(-.266,2.107,.495),bajo,.128,.09)
    m.ellipsoid(...bajo,.104,.104,.104,marmol,M.marble,7,4)
    tallar(m,bajo,mano,.097,.063)
    m.ellipsoid(...mano,.111,.066,.081,cal,M.marble,6,4)
    m.post(0,1.237,.49,.427,.385,arena,M.marble,9,.308)
    if(!detalle)return
    for(let i=0;i<5;i++){
      const v=.46+i*.147
      m.ellipsoid((i%2-.5)*.084,v,.375+v*.317,.064+i*.021,.111,.116,marmol,M.marble,6,3)
    }
    for(const l of lados)for(let i=0;i<3;i++)
      tallar(m,p(.017,1.542+i*.064,.813),p(.343*l,1.177+i*.147,.699),.036,.068,marmol)
    tallar(m,p(0,1.586,.821),p(-.034,1.118,.864),.062,.128,cal)
    for(let i=-2;i<=2;i++)
      m.post(i*.115,2.775,.92,.083,.051,marmol,M.marble,5)
  })
}

// Dos cuartos de círculo y un tramo horizontal. El hueco y el cerco
// siguen la misma curva, tanto en el montante como en la entreplanta.
function arco(m,y,w,h,z,fondo,detalle){
  const r=w*.188,alto=y+h-r,centro=w*.5-r,n=detalle?7:3
  paño(m,0,y+(h-r)*.5,z,w,h-r,fondo,M.window)
  paño(m,0,alto+r/2,z,centro*2,r,fondo,M.window)
  m.box(0,y+h+.083,z+.029,centro*2,.166,.119,marmol,M.marble)
  for(const s of lados){
    const p=(i,t,v)=>[s*(centro+t*Math.cos(i*Math.PI/(2*n))),alto+t*Math.sin(i*Math.PI/(2*n)),v]
    for(let i=0;i<n;i++){
      m.tri(p(i,r,z),p(i+1,r,z),[s*centro,alto,z],fondo,M.window,[0,0,1])
      m.quad(p(i,r,z+.088),p(i,r+.166,z+.088),p(i+1,r+.166,z+.088),p(i+1,r,z+.088),marmol,M.marble)
      m.quad(p(i,r,z),p(i+1,r,z),p(i+1,r,z+.088),p(i,r,z+.088),arena,M.marble)
    }
    m.box(s*(w*.5+.083),y+(h-r)*.5,z+.029,.166,h-r,.119,marmol,M.marble)
  }
}

function calado(m,detalle){
  m.box(0,4.474,.461,2.721,.124,.973,marmol,M.marble)
  m.box(0,5.291,.849,2.723,.129,.229,cal,M.marble)
  for(const s of lados)m.box(s*1.176,4.847,.74,.27,.831,.422,arena,M.marble)
  if(!detalle){
    paño(m,0,4.851,.882,2.14,.706,marmol,M.rail,[0,0,2,1])
    return
  }
  for(let i=-3;i<=3;i++){
    const u=i*.296
    m.tube([u,4.666,.911],[u,4.666,.976],.129,.118,arena,M.marble,8)
    m.tube([u,4.666,.977],[u,4.666,.982],.071,.07,sombra,M.marble,7)
    for(const s of lados){
      tallar(m,[u,4.733,.939],[u+s*.053,5.037,.939],.024,.036)
      tallar(m,[u,5.235,.938],[u+s*.17,5.028,.938],.033,.022,cal)
      tallar(m,[u+s*.053,5.037,.939],[u+s*.17,4.931,.939],.034,.021)
    }
  }
}

function mascara(m,detalle){
  m.tube([0,4.09,.755],[0,4.09,.989],.53,.47,arena,M.marble,12)
  m.tube([0,4.09,.989],[0,4.09,1.009],.406,.406,ocre,M.marble,12)
  rostro(m,0,4.045,1.046,detalle)
  for(const s of lados){
    tallar(m,[s*.18,4,1.069],[s*.288,3.622,1.12],.052,.123,cal)
    tallar(m,[s*.197,3.825,1.061],[0,3.636,1.061],.029,.052)
    if(detalle)for(let i=0;i<3;i++)
      tallar(m,[0,4.239,1.051],[s*(.041+i*.154),4.543-i*.112,1.051],.087,.039)
  }
}

export function portadaPena(m,base,detalle){
  const w=2.478,alto=3.041-base
  arco(m,base,w,3.639-base,.082,0x48505a,detalle)
  for(const s of lados){
    const x=s*w/4
    paño(m,x,base+alto/2,.106,w/2-.022,alto,nogal,M.iroko)
    m.box(s*1.616,(base+3.161)*.5,.149,.528,3.161-base,.261,arena,M.marble)
    m.box(s*1.655,3.036,.346,.554,.207,.582,marmol,M.marble)
    if(detalle){
      for(const k of [.188,.548,.871]){
        const v=base+alto*k,h=alto*(k>.8?.24:.325)
        paño(m,x,v,.123,w*.421,h,0x281e1c,M.iroko)
        paño(m,x,v,.134,w*.354,h-.172,0x52342a,M.iroko)
      }
      m.box(s*.122,base+1.141,.186,.057,.299,.083,0xc49953,M.metal)
      m.box(s*.611,3.049,.132,1.23,.093,.092,nogal,M.iroko)
      rostro(m,s*1.655,2.766,.316,true)
      for(let j=1;j<=6;j++)paño(m,s*1.638,base+.462*j,.285,.503,.023,ocre)
      for(let j=0;j<3;j++){
        const centro=s*(j+.5)*.323
        const p=t=>[centro+.138*Math.cos(t),3.29+.128*Math.sin(t),.13]
        for(let l=0;l<9;l++)m.tube(p(l*.699),p((l+1)*.699),.018,.018,hierro,M.metal,4,false)
      }
    }
    atlante(m,s,detalle)
  }
  if(detalle)m.at(pose(0,0,.198),()=>numero(m,1.649,2.029,'81',0x31415d))
  for(const [h,w,d,c] of [[3.683,4.087,.632,arena],[3.982,4.19,.811,marmol],[4.156,4.287,.916,arena]]){
    m.box(0,h,d*.5,w,.129,d,c,M.marble)
  }
  arco(m,4.398,1.887,1.92,.109,0x40525c,detalle)
  for(let i=-1;i<=1;i++)m.box(i*.472,5.354,.162,.083,1.92,.084,cal,M.metal)
  m.box(0,6.574,.169,.326,.385,.292,marmol,M.marble)
  calado(m,detalle)
  mascara(m,detalle)
}
