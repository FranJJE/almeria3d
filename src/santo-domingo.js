import { atrioDominicos } from './atrio-dominicos.js'
import { casasSantoDomingo } from './casas-santo-domingo.js'
import { gravinaVirgen } from './gravina-virgen.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { marimorena } from './marimorena.js'
import { martinezAlmagro } from './martinez-almagro.js'
import { offset } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaeb,crema=0xece3d0,gris=0xa9a5a1,vidrio=0x46525b,hierro=0x362f32
const puerta=3.067

function aula(m,x,y,w,h,detalle,orden){
  ventana(m,x,y,.033,w,h,cal,vidrio,detalle,3)
  const d=h*[1,.742,.851,.377,.91,.089,.568][orden%7]
  paño(m,x,y+(h-d)/2,.106,w,d,crema,M.shutter,[0,0,w/2,d])
  if(detalle)m.box(x,y+h/2-d,.122,w,.047,.061,gris,M.metal)
}

function colegio({m,w,y,top,cota,detalle}){
  // Los dos huecos de la izquierda, junto a Dalia, quedan a diferente
  // altura que los del ala que linda con el crucero de Santo Domingo.
  const planta=(top-cota(0))/4
  paño(m,0,(y+top)/2,0,w,top-y,crema)
  m.box(0,top-.097,.072,w,.185,.282,0xbb9578,M.marble)
  m.box(0,top+.743,0,w,.054,.06,0x366254,M.metal)
  paño(m,0,top+.349,.103,w,.735,0x36554d,M.rail,[0,0,w,1])
  for(let k=0;k<8;k++){
    const x=(k-3.5)*w/8,alto=cota(x)
    for(let j=1;j<=3;j++){
      const v=top-(3.5-j)*planta+(k<2?.467:-.221)
      aula(m,x,v,w/8-.784,1.677,detalle,k+j*2)
    }
    const a=alto+.325
    m.box(x,(y+a)/2,.02,w/8,a-y,.128,0x948679,M.marble)
    if(k===4)continue
    const u=x+(k===5?.717:0),d=w/8-(k===5?1.534:.804)
    ventana(m,u,a+.999,.057,d,1.77,hierro,0x353639,detalle,4)
    if(detalle)reja(m,u,a+.975,.143,d,1.71,0x645953)
  }
  const b=cota(puerta)
  paño(m,puerta,b+1.184,.077,4.46,2.779,0x221f21)
  for(const s of [-1,1]){
    m.box(puerta+s*2.235,b+1.137,.105,.186,2.911,.234,cal,M.marble)
    if(detalle){
      const x=puerta+s*1.081
      reja(m,x,b+1.241,.137,2.106,2.442,hierro)
      m.box(x,b+.837,.174,2.128,.071,.071,0x75634d,M.metal)
    }
  }
  m.box(puerta,b+2.663,.164,4.642,.376,.467,0xd4c9b5,M.ashlar)
  letters(m,'NTRA. SRA. DEL MILAGRO',[puerta,b+2.665,.406],[1,0],4.143,.232,hierro)
  if(detalle){
    paño(m,puerta-2.674,b+1.614,.082,.424,.572,0x305b83)
    letters(m,'2',[puerta-2.674,b+1.616,.091],[1,0],.263,.321,cal)
  }
}

function anexo({m,y,w,top,detalle}){
  paño(m,0,(top+y)/2,0,w,top-y,crema)
  const n=Math.max(1,Math.floor(w/3.15))
  for(let i=0;i<n;i++)for(let j=0;j<2;j++)
    aula(m,w*((i+.5)/n-.5),y+(top-y)*(.235+j*.444),w/n-.875,1.562,detalle,2*i+j)
  m.box(0,top-.117,.062,w,.212,.235,cal,M.marble)
}

// Revestimiento claro y cuatro huecos por piso al fondo de la plaza.
// El zócalo de granito oscuro dobla por la peatonal Martínez Almagro.
function dalia({m,i,w,y,nivel,top,cota,detalle}){
  const n=i===1?4:9,frente=i===1
  paño(m,0,(y+top)/2,0,w,top-y,frente?cal:0xd9a892,frente?M.marble:M.brick,[0,0,w/3,(top-y)/3])
  paño(m,0,(y+nivel)/2,.027,w,nivel-y,0x6e5146,M.marble,[0,0,w/2,1.84])
  m.box(0,nivel,.083,w,.148,.258,gris,M.marble)
  m.box(0,top-.134,.051,w,.227,.253,crema,M.marble)
  const h=(top-nivel)/4
  for(let j=0;j<4;j++)for(let k=0;k<n;k++){
    const x=w*((k+.5)/n-.5),v=nivel+(j+.463)*h
    ventana(m,x,v,.054,1.437,2.018,gris,vidrio,detalle,2)
    const d=.247+((j*5+k*3)%8)*.21
    paño(m,x,v+1.009-d/2,.132,1.398,d,0xd4c9b6,M.shutter,[0,0,1.092,d*.91])
    if(detalle)m.box(x,v-.544,.185,1.515,.037,.046,hierro,M.metal)
  }
  if(!frente){
    for(let k=0;k<7;k++){
      const x=w*((k+.5)/7-.5)
      paño(m,x,cota(x)+1.637,.061,2.625,1.802,0x423e3d,M.window)
      paño(m,x,cota(x)+1.637,.095,2.652,1.816,hierro,M.rail,[0,0,2.25,1])
    }
    return
  }
  for(const x of [-5.083,-2.613]){
    paño(m,x,cota(x)+1.618,.068,2.251,3.588,0x342f2e)
    paño(m,x,cota(x)+1.618,.093,2.22,3.49,gris,M.rail,[0,0,2.76,1])
  }
  for(let k=0;k<5;k++)ventana(m,1.593+k*.971,nivel-1.446,.078,.678,1.983,0x6b5b4c,vidrio,detalle,1)
  if(detalle)placaCalle(m,-2.585,nivel-.514,'VIRGEN DEL MAR','PLAZA')
}

function colegioMilagro(city,finca){
  const b=finca(-54.04,270.94),altos=finca(-60.59,258.13),esquina=finca(-77.74,231.58)
  if(b && contorno(b).length>28 && Math.abs(frente(contorno(b),28).w-33.69)<.126){
    ;(b.frentesCentro??=[])[28]=colegio
    const {x,z,yaw}=frente(contorno(b),28),p=(u,v)=>offset([x,z],u,v,yaw)
    vistaBarrio(city,'Centro',{key:'Milagro',description:'Colegio Nuestra Señora del Milagro',
      nombres:['Colegio del Milagro','Colegio El Milagro','El Milagro','Plaza Virgen del Mar 2'],
      access:p(-1.453,10.629),face:p(puerta,0),hour:16.862,pitch:-.221,carAccess:[-97.52,275]})
  }
  if(altos?.minHeight && contorno(altos).length>3)
    for(const i of [1,2])(altos.frentesCentro??=[])[i]=anexo
  if(esquina && contorno(esquina).length>2 && Math.abs(frente(contorno(esquina),1).w-13.49)<.137)
    for(const i of [0,1])(esquina.frentesCentro??=[])[i]=dalia
}

export function* santoDomingo(world,iglesia){
  const {city}=world,finca=fincasCentro(city)
  atrioDominicos(world,iglesia)
  yield
  marimorena(world)
  yield
  colegioMilagro(city,finca)
  yield
  casasSantoDomingo(city,finca)
  yield
  gravinaVirgen(world,finca)
  yield
  yield* martinezAlmagro(city,finca)
}
