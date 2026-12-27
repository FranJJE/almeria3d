import { balconera, vuelo } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { mesaCalle } from './terrazas-centro.js'
import { cristalera, ventana } from './ventanas.js'

const calle='Parque Nicolás Salmerón',cal=0xfcf7e7,piedra=0xe6cc9f,gris=0xa69b8a,negro=0x292a2b
const rojo=0x983f41,verde=0x244743,oro=0xe9ce8d

function cartel(m,x,y,z,w,h,texto,tinta=cal,fondo=verde){
  paño(m,x,y,z,w,h,fondo,M.metal)
  letters(m,texto,[x,y,z+.014],[1,0],w-.174,h*1.014,tinta)
}

function coaal(m,t,w,h,detalle){
  cristalera(m,0,.045,w-.059,h-.219,negro,0x26373e,detalle)
  cartel(m,0,h-.533,.196,w,.671,'COAAL')
  if(detalle){
    cartel(m,-w/2-.304,1.827,.201,.501,.749,'33',negro,piedra)
    m.box(0,h-.139,.218,w+.242,.173,.449,piedra,M.marble)
  }
  return true
}

function berlin(m,t,w,h,detalle){
  const gris=0x50464a
  paño(m,0,h*.5,.038,w,h,gris,M.metal)
  for(const s of [-1,1]){
    cristalera(m,s*w*.249,.022,w*.464,h-.922,negro,0x302935,detalle)
    if(detalle)for(const d of [1.32,1.902,2.486])
      paño(m,s*w*.249,d,.248,w*.441,.026,gris,M.metal)
  }
  m.box(0,h-.496,.399,w+.147,1.093,.854,negro,M.metal)
  cartel(m,0,h-.369,.827,w-.477,.727,'BERLÍN',cal,negro)
  letters(m,'SOCIAL CLUB',[0,h-.856,.85],[1,0],w-1.482,.303,cal)
  if(detalle)for(const s of [-1,1]){
    const x=s*(w/2-.17)
    m.box(x,h-.465,.819,.031,.776,.054,0xf5bd92,M.lamp)
    m.box(x,h-1.061,.6,.639,.052,.082,0xf7cd97,M.lamp)
  }
  return true
}

function arcoRebajado(m,x,y,z,w,color){
  const q=(i,r)=>[x+i*w/2,y+.136*(1-i*i)+r,z]
  for(let i=-4;i<4;i++)m.quad(q(i/4,0),q(i/4+.25,0),q(i/4+.25,.151),q(i/4,.151),color,M.marble)
  m.ellipsoid(x,y+.278,z+.011,.159,.155,.066,color,M.marble,8,4)
}

function rotulos(m,i,w,y,detalle){
  const principal=i===1
  const texto=principal?'EFECTOS NAVALES · MUEBLES · ARTÍCULOS PARA VIAJE':'FERRETERÍA · HERRAMIENTAS · MAQUINARIA'
  m.box(0,y-.516,.061,w,1.116,.189,piedra,M.marble)
  cartel(m,0,y-.492,.168,w-.165,.796,texto,cal)
  m.box(0,y+.024,.154,w+.125,.175,.479,cal,M.marble)
  for(const s of [-1,0,1]){
    const g=s*(w*.5-2.423),a=s?4.756:5.711
    const titulo=principal?['FERRERA','CEMENTOS','HIERROS'][s+1]:['ACEROS','FERRETERÍA','CASA'][s+1]
    m.box(g,y+.621,.039,a,1.183,.339,piedra,M.ashlar)
    cartel(m,g,y+.628,.216,a-.36,.91,titulo,cal)
    m.box(g,y+1.238,.057,a+.188,.119,.424,cal,M.marble)
    if(!detalle)continue
    for(const k of [-1,1]){
      const x=g+k*a*.401
      m.post(x,y+1.264,.131,.262,.111,piedra,M.marble,8,.154)
      m.ellipsoid(x,y+1.612,.131,.138,.176,.141,oro,M.marble,7,4)
      m.tube([g,y+1.819,.06],[g+k*1.25,y+1.322,.06],.113,.069,piedra,M.marble,6)
    }
    m.ellipsoid(g,y+1.628,.138,.273,.275,.093,piedra,M.marble,9,5)
    m.post(g,y+1.818,.082,.474,.153,piedra,M.marble,8,.016)
  }
}

// Los once ejes del Parque y los nueve del retorno comparten el
// mismo orden de balcones y el remate de cerámica verde.
function ferrera({m,i,w,y,base,top,detalle,cota,filas}){
  const nivel=base+4.332,n=i===1?11:9,d=(w-.92)/n
  paño(m,0,(y+top)/2,0,w,top-y,rojo)
  paño(m,0,(y+base+.721)/2,.019,w,base+.721-y,gris,M.marble)
  for(let j=0;j<n;j++){
    const u=d*(j+.5-n*.5),pie=cota(u)
    if(!filas?.some(t=>t.l<u+w/2 && t.r>u+w/2)){
      const a=nivel-.471-pie
      paño(m,u,pie+a/2,.056,2.074,a,piedra,M.marble)
      paño(m,u,pie+a/2,.073,1.736,a-.091,j<6?0x4e4648:0x3c4748,j<6?M.shutter:M.glass,[0,0,1.76,3.027])
      paño(m,u,nivel-.964,.093,1.795,.781,negro,M.window)
      if(detalle)arcoRebajado(m,u,nivel-.511,.141,2.164,piedra)
    }
    balconera(m,u,nivel+.151,1.348,2.725,piedra,detalle,true)
    vuelo(m,u,nivel+.118,1.94,.459,piedra,detalle)
    if(detalle){
      paño(m,u,nivel+1.5,.205,1.274,2.654,j%4?cal:0xd9d3c8,M.shutter,[0,0,1.6,2.736])
      arcoRebajado(m,u,nivel+2.982,.327,2.053,piedra)
      for(const s of [-1,1])m.box(u+s*.667,nivel-.042,.142,.135,.271,.283,piedra,M.marble)
    }
  }
  for(const s of [-1,1])m.box(s*(w-.697)/2,(y+top)/2,.063,.713,top-y,.166,piedra,M.marble)
  m.box(0,nivel+.033,.037,w,.172,.252,piedra,M.marble)
  rotulos(m,i,w,top,detalle)
  if(detalle)placaCalle(m,i===1?-w/2+1.166:w/2-1.409,nivel-.681,
    i===1?'NICOLÁS SALMERÓN':'MARTÍNEZ CAMPOS',i===1?'PARQUE':'CALLE')
}

function puertaOcho(m,t,w,h,detalle){
  const alto=h-.143
  paño(m,0,alto*.5,.046,w+.095,alto,piedra,M.marble)
  paño(m,0,alto*.5,.068,w-.241,alto-.111,0x574e44,M.iroko)
  if(detalle){
    arcoRebajado(m,0,alto-.053,.182,w+.14,piedra)
    for(let i=-4;i<=4;i++)m.box(i*.154,alto/2,.143,.034,alto-.114,.047,negro,M.metal)
    cartel(m,1.123,alto-.445,.172,.343,.387,'8',negro,cal)
    m.post(.455,1.02,.182,.372,.042,oro,M.metal,6)
  }
  return true
}

function solarOcho({m,w,y,top,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe5b262)
  for(const i of [-2,-1,1,2]){
    const x=i*w*.193,h=top-.755,b=cota(x)+1.04
    paño(m,x,(b+h)/2,.046,1.859,h-b,piedra,M.marble)
    paño(m,x,(b+h)/2,.068,1.519,h-b-.17,0x574e44,M.glass)
    if(detalle){
      arcoRebajado(m,x,h-.056,.182,1.9,piedra)
      for(let j=-4;j<=4;j++)m.box(x+j*.154,(b+h)/2,.144,.034,h-b-.115,.045,negro,M.metal)
    }
  }
  m.box(0,top-.097,.106,w,.189,.285,piedra,M.marble)
}

function favorita(m,t,w,h,detalle){
  const n=4,d=w/n
  paño(m,0,h*.5,.014,w,h,rojo)
  for(let i=0;i<n;i++){
    const x=(i-1.5)*d,a=d-.688
    cristalera(m,x,.037,a,h-.317,0x443738,0x39464d,detalle)
    const b=h-.317,v=b-.729
    m.at(pose(x,b-.376,1.012,0,.402),()=>m.box(0,0,0,a,.051,1.895,cal,M.cloth))
    paño(m,x,v-.169,1.893,a,.337,cal,M.cloth)
    letters(m,'LA FAVORITA',[x,v-.167,1.901],[1,0],a-.132,.293,negro)
    if(i===0)cartel(m,x,h-.18,.193,a,.448,'LA FAVORITA',cal,negro)
    if(!detalle || i===3)continue
    m.box(x+d*.5,2.24,.249,.215,.064,.412,negro,M.metal)
    m.post(x+d*.5,2.184,.472,.368,.131,0xffd69a,M.lamp,7,.16)
    m.post(x+d*.5,2.533,.472,.187,.219,negro,M.metal,7,.054)
  }
  return true
}

function casaLangle({m,i,w,y,nivel,top,cota,detalle}){
  const n=i?7:4,d=(w-.801)/n,h=(top-nivel-.444)/3
  paño(m,0,(y+top)/2,0,w,top-y,rojo)
  m.box(0,nivel+.069,.101,w,.313,.294,piedra,M.ashlar)
  for(const s of [-1,1]){
    const x=(w-.769)*.5*s
    m.box(x,(y+top)/2,.057,.79,top-y,.179,piedra,M.ashlar)
    if(detalle)for(let a=nivel;a<top;a+=.526)
      m.box(x,a,.154,.787,.023,.013,gris,M.marble)
  }
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*d
    if(i){
      const b=cota(x),h=nivel-b-.638
      paño(m,x,b+.5*h,.027,d-.886,h,piedra,M.marble)
      paño(m,x,b+.5*h,.069,d-1.222,h-.164,j<2?negro:0x735e4e,j<2?M.glass:M.shutter)
    }
    const mirador=i?j===2||j===5:j===1||j===2
    for(let k=0;k<3;k++){
      const pie=nivel+.177+h*k
      if(mirador){
        const a=i?d-.384:d+.027
        m.box(x,pie+h*.5,.366,a,h,.987,cal,M.plaster)
        ventana(m,x,pie+h*.606,.866,a-.292,h*.693,cal,0x495964,detalle,3,true)
        m.box(x,pie+.042,.461,a+.089,.122,1.086,piedra,M.marble)
        paño(m,x,pie+.537,.871,a-.17,.672,0x63544a,M.rail,[0,0,a,1])
        if(detalle)for(const s of [-1,1]){
          const u=x+s*(a-.139)*.5
          m.box(u,pie+h*.5,.77,.148,h,.297,piedra,M.marble)
        }
      }else{
        balconera(m,x,pie+.209,1.313,h-.874,piedra,detalle)
        vuelo(m,x,pie+.134,1.941,.472,piedra,detalle)
      }
    }
  }
  m.box(0,top-.247,.13,w,.281,.466,piedra,M.ashlar)
  m.box(0,top-.046,.144,w,.117,.605,cal,M.marble)
  if(i && detalle)placaCalle(m,-w/2+1.131,nivel-.426,'ARAPILES')
}

export function llegadaParque(city,t,u,v,pitch){
  if(!t)return
  const access=offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
  const calzada=city.net.nearest(...access,{drive:true,radius:14,filter:e=>!e.road.private})
  if(calzada && !city.collision(...access,.356) && !city.net.surface(...access,.341,true))
    t.arrival={access,face:t.face,pitch,carAccess:[calzada.x,calzada.z]}
}

function arapiles(world,b){
  const {city}=world,fila=b.facades?.get(0)
  if(fila?.length!==1 || fila[0].title!=='Motown' || contorno(b).length!==4)return
  const {x,z,w,yaw}=frente(contorno(b),0)
  if(Math.abs(w-13.565)>.079)return
  const t=colocar(fila[0],b,0,.511,w-.511)
  // El índice de la antigua hamburguesería sigue sirviendo a la partida.
  Object.assign(t,{title:'La Favorita',number:'7',modelo:favorita,
    nombres:['La Favorita de Maricastaña','Motown','El Barril','Taberna La Favorita']})
  ;(b.frentesCentro??=[])[0]=casaLangle
  b.frentesCentro[1]=casaLangle
  let seat
  forecourt(world,[x,z,yaw],site=>{
    for(const u of [-4.688,-1.357,4.668]){
      const v=.982
      // Las sillas se abordan desde fuera del toldo. Queda una franja
      // continua y libre para pasar junto al bordillo de Arapiles.
      if([-1,1].every(s=>!city.collision(...site.p(u+.788*s,v),.78))){
        mesaCalle(site,u,v,-Math.PI/2,2,null,0x55453d,.116)
        seat??=city.cafeSeats.at(-2)
      }
    }
  },10,164)
  llegadaParque(city,t,2.173,2.862,-.161)
  if(!seat || !t.arrival)return
  const access=seat.cafe.stand,a=Math.atan2(t.dz,t.dx)
  const mesa={key:'Favorita',description:'Café en La Favorita',seat,access,
    face:t.arrival.face,carAccess:t.arrival.carAccess,pitch:-.116,hour:11.045,continueOnFoot:true,
    aliases:'La Favorita de Maricastaña terraza de Arapiles'}
  connectStreet(city,mesa,offset(t.wall,2.173,3.8,a),offset(t.wall,2.173,2.816,a),offset(access,0,1.176,a))
  vistaBarrio(city,'Centro',mesa)
}

export function* casaFerrera(world){
  const {city}=world,finca=fincasCentro(city)
  const casa=finca(-74.545,548.1)
  if(casa?.name==='Casa Ferrera' && !casa.facades?.size && contorno(casa).length===8){
    casa.height=9.774
    ;(casa.frentesCentro??=[])[1]=ferrera
    casa.frentesCentro[0]=ferrera
    const club=alta(city,casa,1,.756,6.212,'pub','Berlín Social Club','9',berlin,calle)
    if(club)club.nombres=['Sala Berlín Social Club','Berlín Almería','Casa Ferrera','El Nuevo Mundo']
    llegadaParque(city,club,1.091,2.994,-.172)
    const sede=alta(city,casa,0,.972,2.991,'office','Colegio Oficial de Arquitectos de Almería',
      '33',coaal,'Calle Martínez Campos')
    if(sede)sede.nombres=['COAAL','Colegio de Arquitectos','Casa Ferrera Martínez Campos']
    llegadaParque(city,sede,1.472,1.386,-.231)
  }
  yield
  const ocho=finca(-54.095,564.445)
  if(ocho && !ocho.facades?.size && Math.abs(frente(contorno(ocho),0).w-15.01)<.147){
    ;(ocho.frentesCentro??=[])[0]=solarOcho
    const puerta=alta(city,ocho,0,6.628,8.395,'door','','8',puertaOcho,calle)
    llegadaParque(city,puerta,-1.288,2.911,-.13)
  }
  const esquina=finca(-43.66,573.035)
  if(esquina)arapiles(world,esquina)
  yield
}
