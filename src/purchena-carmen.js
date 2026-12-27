import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { bajos, cornisa, jamba, portal, puertaBalcon, vitrina } from './purchena-vanos.js'

const plaza='Plaza del Carmen',cal=0xfaf5e7,arena=0xceb08f,piedra=0xe6cfb0
const hierro=0x27272c,rosa=0xfd3696,rojo=0xb32855,gris=0x57595b

// En la torre del 14 el escaparate da la vuelta por Regocijos.
// Alternar las piezas de las jambas con las del dintel forma el marco.
function pizzas(m,t,w,h,detalle,suelo){
  const n=t.lateral?3:2,d=w/n,nivel=h-1.383
  for(let k=0;k<n;k++){
    const x=(k+.5-n*.5)*d,a=d-.798,puerta=!t.lateral && k===0,base=suelo(x)
    vitrina(m,x,a,nivel,base+.048,hierro,M.grocers,1,detalle,puerta,.516)
    for(const s of [-1,1]){
      const u=x+s*(d-.399)*.5
      jamba(m,u,.4,h,cal,detalle)
      paño(m,x+s*(a+.087)*.5,(nivel+base)*.5,.111,.117,nivel-base,rojo,M.metal)
      if(detalle)for(let y=nivel-.237;y>base;y-=.807)
        paño(m,u,y,.052,.377,.389,hierro)
    }
    if(!puerta){
      m.box(x,base+.357,-.09,a,.831,.283,hierro,M.iroko)
      m.box(x,base+.816,-.072,a+.057,.114,.334,arena,M.iroko)
      if(detalle)for(const s of [-1,1]){
        m.post(x+s*.641,nivel-.713,-.23,.728,.018,hierro,M.metal,5)
        m.post(x+s*.641,nivel-.834,-.23,.328,.25,hierro,M.metal,7,.068)
        m.post(x+s*.641,nivel-.85,-.23,.05,.22,0xffdbac,M.lamp,7)
      }
    }
    paño(m,x,nivel+.688,.031,a,1.391,cal)
    paño(m,x,nivel+.044,.112,a+.193,.088,rojo)
    m.box(x,nivel+.432,.086,d,.698,.142,hierro,M.metal)
    for(let i=0;i<8;i++)paño(m,x+d*(i-3.5)/8,nivel+.435,.161,.027,.692,0x928988)
    if(!k)
      letters(m,t.title,[x,nivel+.441,.186],[1,0],d-.337,.611,rosa,null,M.backlit)
    else if(k===1){
      for(let j=0;j<3;j++){
        const v=nivel+.649-.103*j,r=.268-j*.06
        m.tri([x-r,v,.178+j*.008],[x,v-.286,.178+j*.008],[x+r,v,.178+j*.008],j===1?hierro:rojo)
      }
    }
  }
}

function torreCarmen(m,b,city,detalle){
  const nivel=4.552,color=0xecdcbf,h=b.height,paso=(h-nivel)/9
  return volumen(m,b,city,color,f=>{
    const {w,i,wall}=f
    if(i!==0 && i!==1 && i!==6)return wall()
    const filas=i===0?b.facades.get(0):b.vueltas.get(i)
    bajos(m,b,city,f,nivel,detalle,cal,filas)
    if(i===1){
      for(const x of [3.233,7.263]){
        paño(m,x,2.284,.026,3.271,4.694,piedra,M.ashlar)
        paño(m,x,2.047,.051,2.677,3.61,gris,M.shutter,[0,0,2.677,3.61])
      }
    }
    wall(-w*.5,w*.5,nivel)
    m.box(0,nivel+.047,.121,w+.272,.239,.343,piedra,M.marble)
    const n=i===1?4:1
    for(let k=0;k<9;k++){
      const y=nivel+paso*(k+.5)
      paño(m,0,y-paso*.5,.014,w,.059,0xae9b87,M.marble)
      for(let j=0;j<n;j++){
        const x=i===1?(j-1.5)*w/n:i===0?w*.117:-.767
        const a=i===1?2.387:4.71
        paño(m,x,y,.048,a+.152,1.873,0xcabda6,M.marble)
        paño(m,x,y,.069,a,1.654,0x45535b,M.window)
        const cerrada=(k+3*j+i)%5
        if(cerrada<3){
          const t=[1.54,.48,1.083][cerrada]
          paño(m,x,y+.818-t*.5,.079,a-.035,t,0xe5d7c6,M.shutter,[0,0,a,t])
        }
        if(!detalle)continue
        for(let l=-1;l<=1;l++)paño(m,x+a*l/4,y,.103,.057,1.639,cal,M.metal)
        m.box(x,y-.861,.075,a+.121,.081,.229,cal,M.marble)
      }
    }
    m.box(0,h-.065,.062,w+.122,.137,.216,cal,M.marble)
  })
}

export function esquinaBellablack(city,b,t){
  const vista=(i,w)=>colocar({modelo:pizzas,title:t.title,lateral:true},b,i,.087,w-.071)
  const ancho=i=>frente(contorno(b),i).w
  Object.assign(colocar(t,b,0,.079,ancho(0)-.063),{kind:'food',title:'Bellablack',street:plaza,number:'14',
    modelo:pizzas,aliases:'Pizzería Bella Black antiguo Calzados Enyis Regocijos 1'})
  b.facades=new Map([[0,[t]]])
  b.vueltas=new Map([[6,[vista(6,ancho(6))]],[1,[vista(1,10.384)]]])
  b.modelo=torreCarmen
  city.fixture([t.x-.551*t.dz,t.z+.551*t.dx],city.land.base(...t.wall)+3.586,.552)
}

function optica(m,t,w,h,detalle,suelo){
  const n=t.lateral?3:2,d=w/n,nivel=h-.934
  for(let k=0;k<n;k++){
    const x=(k+.5-n*.5)*d,a=d-.276
    vitrina(m,x,a,nivel,suelo(x)+.103,gris,M.showcase,2,detalle,!k&&!t.lateral,.419)
    for(const s of [-1,1])jamba(m,x+s*(d-.138)/2,.138,h,piedra,detalle)
    paño(m,x,h-.469,.02,a,.961,piedra,M.marble)
    if(k || t.lateral){
      m.box(x,.56,-.174,a,.818,.403,cal,M.metal)
      if(detalle)for(let j=0;j<4;j++)m.box(x,1.086+j*.346,-.252,a,.039,.266,cal,M.metal)
    }
  }
  m.box(0,nivel+.38,.084,w,.802,.196,hierro,M.metal)
  letters(m,t.title,[0,nivel+.367,.214],[1,0],w-.231,.564,cal)
}

function vitrinaAntigua(m,t,w,h,detalle,suelo){
  const y=suelo(0)
  paño(m,0,(y+h)/2-.453,.018,w,h-y+.912,piedra,M.marble)
  const a=w-.243,nivel=h-.85
  paño(m,0,(nivel+y)*.5-.087,.038,a,nivel-y+.372,0x8c867f,M.shutter,[0,0,a,4.387])
  paño(m,0,(nivel+y)*.5-.087,.079,a,nivel-y+.372,gris,M.rail,[0,0,a,2.616])
  m.box(0,nivel-.053,.088,a+.194,.226,.312,0xb5a290,M.marble)
}

// La cornisa dobla por el chaflán corto y enlaza las dos series de
// balcones. El local contiguo a la óptica conserva la reja sin letrero.
function opticaCarmen(m,b,city,detalle){
  const h=b.height,nivel=3.951
  return volumen(m,b,city,0xf2e5cf,f=>{
    const {w,i,wall}=f
    if(i>2)return wall()
    if(i===1){
      wall()
      m.box(0,nivel-.573,.068,w+.135,.806,.176,hierro,M.metal)
    }else{
      bajos(m,b,city,f,nivel,detalle,piedra,b.vueltas.get(i))
      wall(-w*.5,w*.5,nivel)
      const n=i===0?3:5
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        puertaBalcon(m,x,nivel+.094,1.436,2.452,detalle,hierro,piedra)
        vuelo(m,x,nivel,2.319,.432,piedra,detalle)
        if(detalle)paño(m,x,nivel+2.291,.145,1.387,.437,0xb09681,M.shutter)
      }
      if(detalle && i===2)placaCalle(m,w*.284,nivel-.487,'DEL CARMEN','PLAZA')
    }
    m.box(0,nivel-.016,.077,w+.175,.121,.254,arena,M.marble)
    cornisa(m,w,h,detalle)
  })
}

export function esquinaOptica(city){
  const b=fincasCentro(city)(-69.75,-198.63)
  if(!b || b.facades)return
  const t=alta(city,b,0,9.383,14.064,'optics','Óptica Zeppelin','1',optica,plaza)
  t.aliases='Centro óptico y auditivo antigua Óptica Orberá'
  const puerta=alta(city,b,2,10.607,12.974,'door','','1',portal,plaza)
  const local=(i,l,r)=>colocar({modelo:vitrinaAntigua},b,i,l,r)
  b.vueltas=new Map([[0,[local(0,.162,9.29),t]],
    [2,[colocar({modelo:optica,title:t.title,lateral:true},b,2,.016,8.925),puerta,local(2,13.186,19.724)]]])
  b.modelo=opticaCarmen
  return b
}
