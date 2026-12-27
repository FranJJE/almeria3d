import { numeroPlaza } from './casas-santo-domingo.js'
import { vuelo } from './escaparates-centro.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'
import { ventana } from './ventanas.js'

const cal=0xfff6e5,crema=0xeed6aa,piedra=0xc6ac8a,madera=0x774832,hierro=0x383638,vidrio=0x494754

// En los huecos bajos los barrotes se separan de la hoja de madera
// a media altura. Los paños de la esquina se unen por el canto.
export function rejaCurva(m,x,y,w,h,detalle,d=.267){
  const u=x-w/2,v=x+w/2
  const quiebros=detalle?[[0,0],[.34,0],[.515,.106],[.761,.037],[1,0]]:[[0,0],[1,0]]
  const punto=(x,j)=>[x,y+h*quiebros[j][0],d+quiebros[j][1]]
  for(let i=1;i<quiebros.length;i++){
    const a=quiebros[i-1][0],b=quiebros[i][0]
    m.quad(punto(u,i-1),punto(v,i-1),punto(v,i),punto(u,i),hierro,M.rail,[0,a*h,w,b*h])
    if(detalle)for(const l of [u,v]){
      m.quad([l,y+a*h,.072],punto(l,i-1),punto(l,i),[l,y+b*h,.072],hierro,M.rail,[0,a*h,d,b*h])
      m.tube(punto(l,i-1),punto(l,i),.026,.026,hierro,M.metal,4,false)
    }
  }
  if(detalle)for(const [v,z] of [[.014,0],[.523,.115],[.989,0]])
    m.box(x,y+v*h,d+z,w+.067,.052,.044,hierro,M.metal)
}

function carpinteria(m,x,y,w,h,detalle){
  ventana(m,x,y+h/2,.032,w,h,madera,vidrio,detalle,4)
  if(detalle){
    for(let i=0;i<5;i++)m.box(x,y+h*(i+1)/6,.097,w,.064,.053,madera,M.iroko)
    m.box(x,y+.221,.132,w,.418,.066,madera,M.iroko)
  }
}

function entradaDos(m,t,w,h,detalle){
  carpinteria(m,0,.027,w,h-.283,detalle)
  numeroPlaza(m,-w/2-.223,2.286,'2')
  return true
}

function dos({m,i,w,y,nivel,top,cota,detalle}){
  const solis=i===7,esquina=i===6 || solis,n=i===5?4:2,d=w/n
  const tono=0xc3964b
  paño(m,0,(y+top)/2,0,w,top-y,tono)
  paño(m,0,(y+nivel-2.673)/2,.019,w,nivel-y-2.673,crema,M.ashlar)
  for(const a of [nivel,top-.643,top-.209])m.box(0,a,.068,w,.111,.201,cal,M.marble)
  m.box(0,top-.077,.128,w,.154,.318,cal,M.marble)
  if(solis){
    carpinteria(m,-w/2+.969,cota(-w/2)+.026,1.941,nivel-cota(-w/2)-.299,detalle)
    if(detalle)placaCalle(m,-.902,nivel-.519,'SOLÍS')
    for(const a of [nivel+1.348,top-1.865])oculo(m,w/2-.906,a,.048,.449,tono,vidrio,detalle)
  }
  for(let k=0;k<n;k++){
    const rincon=esquina && k===(solis?0:n-1)
    const x=rincon?(solis?-1:1)*(w/2-.886):solis?.164:d*(k+.5)-w/2
    const u=rincon?1.771:1.123
    if(!rincon){
      const h=Math.min(nivel-cota(x)-.784,2.224),z=nivel-h-.455
      ventana(m,x,z+h/2,.043,1.112,h,madera,vidrio,detalle)
      rejaCurva(m,x,z,1.182,h,detalle,.184)
    }
    const paso=(top-nivel-.57)/2
    for(let j=0;j<2;j++){
      const v=nivel+paso*j+.134,h=paso-.459
      ventana(m,x,v+h/2,.063,u,h,madera,vidrio,detalle,rincon?3:2,true)
      m.box(x,v-.094,.161,u+.104,.129,.428,cal,M.marble)
      rejaCurva(m,x,v,u,h-.041,detalle)
      if(rincon)m.box(x+(solis?-1:1)*(u/2-.044),v+h/2,.125,.116,h,.276,madera,M.iroko)
    }
  }
  if(i===5 || solis){
    const x=solis?w/2-1.693:-w/2+.082
    m.box(x,(y+top)/2,.06,.192,top-y,.127,cal,M.marble)
  }
}

function entradaSeis(m,t,w,h,detalle){
  const altura=h-.239
  m.box(0,altura/2,.081,w,altura+.185,.137,piedra,M.ashlar)
  cuarterones(m,0,.019,.164,w-.307,altura-.179,madera,detalle)
  numeroPlaza(m,w/2+.116,2.38,'6')
  return true
}

// La manzana blanca tiene dos frentes que caen casi tres metros
// entre Bendicho y Solís. Nivelar el cuerpo superior, escalonar el zócalo.
function seis({m,i,w,y,top,cota,detalle}){
  const jardin=i===5 || i===6,galeria=i===4 || i===6
  const n=[4,5,2,1,9,1,7,4][i],d=w/n,atico=top-3.226
  const bajo=atico-3.408,tono=0xf5ebd8
  paño(m,0,(y+top)/2,0,w,top-y,tono)
  for(const [h,a,v] of [[bajo,.113,.123],[atico-.22,.081,.224],[atico-.08,.176,.33],[top-.092,.185,.294]])
    m.box(0,h,v*.438,w,a,v,piedra,M.ashlar)
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w/2
    const base=cota(x),h=Math.min(3.183,bajo-base-.831),alto=2.397
    if(i!==2 || k){
      const puerta=i===6 && k===2 || i===1 && k===3
      if(puerta){
        m.box(x,base+h/2,.061,2.396,h+.712,.139,piedra,M.ashlar)
        cuarterones(m,x,base,.135,2.114,h+.197,0x443432,detalle)
      }else{
        const v=bajo-.457-h
        paño(m,x,v+h/2,.024,1.493,h+.192,piedra)
        ventana(m,x,v+h/2,.051,1.253,h,madera,vidrio,detalle,2,true)
        paño(m,x,v+h/2,.128,1.264,h,hierro,M.rail,[0,0,1.26,h])
      }
    }
    const a=atico-(galeria?0:1)*.056
    paño(m,x,bajo+1.368,.027,1.481,alto+.264,piedra,M.ashlar)
    ventana(m,x,bajo+1.368,.052,1.263,alto,madera,vidrio,detalle,2,true)
    if(detalle)m.box(x,bajo+2.803,.131,1.734,.098,.279,crema,M.marble)
    const ancho=galeria && k>1 && k<5
    if(!ancho)vuelo(m,x,bajo+.141,1.745,.394,piedra,detalle)
    if(ancho && k===3)vuelo(m,x,bajo+.141,2*d+1.746,.471,piedra,detalle)
    ventana(m,x,a+1.288,.057,1.418,1.688,cal,0x514c47,detalle,2)
    if(detalle){
      for(const s of [-1,1])paño(m,x+s*.548,a+1.298,.144,.358,1.691,0x785643,M.shutter)
    }
  }
  if(jardin){
    paño(m,0,top+.302,.031,w,.668,hierro,M.rail,[0,0,w,.68])
    m.box(0,top+.659,.046,w,.051,.035,hierro,M.metal)
  }
  if(i===2 && detalle)placaCalle(m,-1.628,bajo-.62,'CISNEROS')
}

export function casasCisneros(city,finca){
  const esquina=finca(-193.86,271.33),casa=finca(-221.96,266.23)
  if(esquina && contorno(esquina).length===9 && Math.abs(frente(contorno(esquina),6).w-6.83)<.035){
    for(const i of [5,6,7])(esquina.frentesCentro??=[])[i]=dos
    alta(city,esquina,6,4.817,6.821,'door','','2',entradaDos,'Calle Cisneros')
  }
  if(casa && contorno(casa).length===8 && Math.abs(frente(contorno(casa),6).w-23.91)<.035){
    casa.height=11.854
    casa.frentesCentro=Array(8).fill(seis)
    const t=alta(city,casa,2,1.031,3.126,'door','','6',entradaSeis,'Plaza Bendicho')
    if(t)t.aliases='Calle Cisneros 6'
  }
}
