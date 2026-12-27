import { numeroPlaza } from './casas-santo-domingo.js'
import { alturaZocalo, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaeb,arenisca=0xb69b77,luz=0xd9c4a4,oscuro=0x85694d,hoja=0x6a3620,forja=0x302d2d

// Tres relieves en la portada. Las dos cabezas quedan en el dintel,
// sobre las jambas estriadas. La placa del salón va entre las dos rejas.
function leon(m,x,y,z,s,c,d){
  const cara=(u,v,p,a,h,color)=>paño(m,x+u*s,y+v*s,z+p*s,a*s,h*s,color)
  for(const a of [-1,1]){
    cara(a*.328,.341,0,.259,.245,c)
    cara(a*.105,.049,.015,.479,.695,c)
    cara(a*.309,-.041,.025,.201,.424,c)
    cara(a*.226,.1,.041,.19,.076,d)
    cara(a*.072,-.233,.05,.244,.16,c)
    cara(a*.27,-.32,.05,.067,.143,c)
  }
  cara(0,.387,.019,.517,.118,c)
  cara(0,-.116,.069,.209,.118,d)
  cara(0,-.364,.07,.253,.061,d)
  cara(0,-.437,.08,.314,.065,c)
}

function portada(m,t,w,h,detalle){
  const vano=w-.596,v=h-.975
  m.box(0,v*.5,.087,w,v+.112,.186,oscuro,M.ashlar)
  cuarterones(m,0,.076,.181,vano,v-.076,hoja,detalle)
  for(const s of [-1,1]){
    const x=(w/2-.157)*s
    m.box(x,v/2,.153,.296,v,.293,arenisca,M.ashlar)
    m.box(x,.193,.181,.364,.417,.311,arenisca,M.marble)
    if(detalle)for(const k of [-1,0,1])m.box(x+k*.08,v/2+.198,.304,.034,v-.434,.036,luz,M.marble)
  }
  m.box(0,v+.362,.138,w,.731,.272,arenisca,M.ashlar)
  for(const [d,a,u] of [[-.016,.098,.347],[.686,.118,.417],[.788,.082,.496]])
    m.box(0,v+d,u*.49,w+u*.878,a,u,luz,M.marble)
  if(detalle){
    for(const s of [-1,0,1]){
      const x=s*w*.316
      m.box(x,v+.345,.298,.61,.516,.065,oscuro,M.ashlar)
      if(s)leon(m,x,v+.347,.341,.461,luz,oscuro)
      else for(const a of [-1,1])for(const b of [-1,1])
        m.box(x+a*.136,v+.341+b*.114,.337,.222,.187,.075,luz,M.marble)
    }
    for(const j of [-3,-1,1,3])m.box(w*j*.158,v+.337,.293,.059,.557,.091,luz,M.marble)
    m.box(0,.042,.32,vano,.084,.368,arenisca,M.marble)
  }
  numeroPlaza(m,-w/2-.299,2.52,'9')
  return true
}

function bajo({m,w,i,y,cota,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  const zocalo=top-2.551
  paño(m,0,(y+zocalo)/2,.019,w,zocalo-y,0xe4dace,M.marble,[0,0,w/3,.61])
  for(const x of i===9?[0]:[-3.087,2.191,4.589]){
    const b=cota(x)+.128,h=top-b-.736
    ventana(m,x,b+h/2,.043,1.197,h,hoja,0x353931,detalle,2,true)
    paño(m,x,b+h/2,.159,1.228,h,forja,M.rail,[0,0,1.211,h])
    if(detalle)for(const v of [.043,h*.506,h-.047])m.box(x,b+v,.169,1.247,.056,.068,forja,M.metal)
  }
  if(i===9 || !detalle)return
  const x=3.39,v=top-1.771
  m.box(x,v,.087,.711,1.024,.09,0x1d2121,M.metal)
  leon(m,x,v+.289,.147,.311,cal,0x1d2121)
  letters(m,'LA CASA DE',[x,v+.025,.154],[1,0],.573,.109,cal)
  letters(m,'LOS LEONES',[x,v-.09,.154],[1,0],.637,.121,cal)
  for(let j=0;j<6;j++)paño(m,x,v-.241-j*.033,.154,j%2?.462:.557,.013,0xb6b8ad)
  for(const u of [-1.537,1.553,x]){
    m.box(u,top-.399,.129,.288,.106,.302,forja,M.metal)
    m.box(u,top-.461,.201,.24,.046,.132,0xffddb5,M.lamp)
  }
}

function alto({m,w,y,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  for(const [h,a,d] of [[top-.31,.11,.221],[top-.111,.186,.33]])
    m.box(0,h,d*.437,w,a,d,0xf6edda,M.marble)
  for(const x of [-3.03,0,2.191,4.589]){
    const u=x?1.09:2.315,h=top-y-1.201
    cuarterones(m,x,y+.237,.041,u,h,hoja,detalle)
    if(x===0){
      m.box(0,y+.142,.15,u+.322,.234,.492,cal,M.marble)
      if(detalle)for(const s of [-1,0,1])m.box(s*.594,y+.237+h/2,.168,.061,h,.086,0x532e23,M.iroko)
    }
  }
}

export function leones(city,finca){
  const b=finca(-207.68,293.47),a=b?.plinth && sobreZocalo(city,b)[0]
  if(!a || contorno(b).length!==12 || contorno(a).length!==14 ||
    Math.abs(frente(contorno(a),8).w-11.72)>.05)return
  // El salón tiene más altura libre que una planta de vivienda.
  a.height=8.763
  alturaZocalo(city,b,4.968)
  for(const i of [9,10])(b.frentesCentro??=[])[i]=bajo
  ;(a.frentesCentro??=[])[8]=alto
  const t=alta(city,b,10,4.728,7.046,'office','Casa de los Leones','9',portada,'Calle Solís')
  if(!t)return
  t.aliases='La Casa de los Leones salón de eventos'
  const llegada={face:t.face,access:[-205.94,281.366],pitch:-.34,carAccess:[-217.007,249.996],continueOnFoot:true}
  connectStreet(city,llegada,llegada.carAccess,[-219.389,255.136],[-207.729,264.775],
    [-205.091,266.491],[-201.793,270.16],[-200.41,272.49],[-202.56,282.7])
  t.arrival=llegada
  vistaBarrio(city,'Casco histórico',{key:'CasaLeones',description:'Solís · Casa de los Leones',
    aliases:['Casa de los Leones','Calle Solís 9'],hour:16.028,...llegada})
}
