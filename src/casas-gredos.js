import { replantear } from './fincas.js'
import { forecourt } from './forecourt.js'
import { numero, porton } from './huecos-tiendas.js'
import { contorno, frente, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M, tint } from './mesh.js'
import { connectStreet } from './paseos.js'
import { paving, surface } from './suelo.js'
import { ventana } from './ventanas.js'

const cal=0xfffaeb,crema=0xe7d5ba,terracota=0xc07555,ladrillo=0xb86249,teja=0x9c5039
const vidrio=0x40545e,aluminio=0xc7c3b9,negro=0x292a2a,pizarra=0x585e60,ocre=0xedb487
const escalera=[.628,.955,1.282,1.609,1.936,2.263],altura=.166,ancho=1.613

function hueco(m,x,y,w,h,cerco,detalle,persiana=0,barrotes,z=.05){
  ventana(m,x,y,z,w,h,cerco,vidrio,detalle,w<.89?1:2)
  if(persiana)paño(m,x,y+h*(1-persiana)/2,z+.091,w-.087,h*persiana,aluminio,M.shutter)
  if(barrotes && detalle){
    reja(m,x,y,z+.171,w+.074,h+.117,barrotes)
    m.box(x,y-.22,z+.181,w+.104,.036,.048,barrotes,M.metal)
  }
}

function cota(city,b,f,x){
  return city.land.base(...offset([f.x,f.z],x,0,f.yaw))-city.land.base(b.cx,b.cz)
}

function azotea(m,w,h,c,detalle){
  m.box(0,h-.039,.038,w,.116,.169,c,M.marble)
  if(detalle)m.box(0,h-.186,.016,w,.088,.089,tint(c,.871),M.plaster)
}

// El portal del 4 y los huecos de la esquina pertenecen a la misma
// casa aunque la parcela quede dividida en tres volúmenes del plano.
function entrada(m,x,y,detalle,real){
  porton(m,x,y,1.152,2.632,detalle,negro,true)
  numero(m,x+.872,y+1.964,'4',negro)
  m.box(x+.926,y+.886,.077,.327,.539,.095,crema,M.metal)
  if(detalle){
    m.box(x-.312,y+.998,.184,.174,.059,.093,0xd1a351,M.metal)
    for(let i=-1;i<=1;i++)m.box(x+i*.351,y+2.169,.167,.029,.899,.058,negro,M.metal)
    m.box(x,y+2.876,.197,.62,.11,.327,negro,M.metal)
    m.box(x,y+2.822,.234,.486,.074,.185,0xffdb94,M.lamp)
  }
  if(!real)return
  for(const [i,d] of escalera.entries()){
    const top=y-i*altura
    m.box(x,top-.24,d/2,ancho,.429,d,0xc49f7b,M.ashlar)
    m.box(x,top-.031,d/2,ancho+.037,.062,d+.004,0xe6cfb2,M.marble)
    if(detalle)m.box(x,top+.001,d-.081,1.396,.004,.024,0x956e58,M.granito)
  }
}

function gredos(m,b,city,detalle){
  const real=!!city.survey
  return volumen(m,b,city,ladrillo,f=>{
    const {i,w,wall,base,low}=f
    wall(-w/2,w/2,low,b.height,ladrillo,M.buffBrick)
    const calle=i===(real?2:3)
    if(!calle && (real || i===0))return
    const x=real?.082:-1.634,y=calle && real?cota(city,b,f,x)+.04:base
    const vuelo=y+3.031
    m.box(0,vuelo+.114,.191,w,.227,.456,teja,M.buffBrick)
    m.box(0,(b.height+vuelo)/2,.161,w,b.height-vuelo,.476,ladrillo,M.buffBrick)
    if(calle)entrada(m,x,y,detalle,real)
    const xs=real?[-1.001]:calle?[-7.069,-4.516,.619,3.717,6.488]:
      Array.from({length:Math.floor(w/2.973)},(_,j)=>w*((j+.5)/Math.floor(w/2.973)-.5))
    for(const [j,u] of xs.entries()){
      const ancho=real?.612:1.393
      hueco(m,u,y+1.927,ancho,1.372,aluminio,detalle,j%2?.354:.661,negro)
      hueco(m,u,y+4.582,ancho,1.456,aluminio,detalle,j%2?.827:.346,null,.428)
    }
    if(calle)hueco(m,x+.381,y+4.614,1.257,1.531,aluminio,detalle,.916,null,.428)
    if(!real && (calle || i===2))placaCalle(m,w/2-.843,y+2.498,'SIERRA DE GREDOS')
    m.box(0,b.height-.027,.243,w,.093,.463,crema,M.marble)
  })
}

function esquinaRio(m,b,city,detalle){
  return volumen(m,b,city,ladrillo,f=>{
    const {i,w,wall,base,low}=f
    wall(-w/2,w/2,low,b.height,ladrillo,M.buffBrick)
    if(i<9)return
    azotea(m,w,b.height,crema,detalle)
    if(i===11){
      m.box(0,base+3.282,.083,w,.222,.286,teja,M.buffBrick)
      for(let j=0;j<3;j++){
        const x=(j-1)*w*.319
        hueco(m,x,base+1.989,j===0?.621:1.106,1.371,aluminio,detalle,j*.336,negro)
        hueco(m,x,base+4.628,1.071,1.405,aluminio,detalle,.788-j*.228)
      }
      return
    }
    const n=i===10?7:3
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(i===10 && j===3){
        porton(m,0,base-.077,1.248,2.468,detalle,negro,true)
        numero(m,.941,base+1.875,'23')
        m.box(0,base+2.807,.121,2.415,.182,.375,crema,M.marble)
      }else hueco(m,x,base+1.717,j%3?1.513:.765,1.493,cal,detalle,.838,negro)
      hueco(m,x,base+4.577,1.412,1.546,cal,detalle,.219+.157*(j%5))
    }
    if(i===10)placaCalle(m,w/2-.829,base+2.736,'SIERRA DE GREDOS')
  })
}

function cocheras(m,b,city,detalle){
  return volumen(m,b,city,terracota,f=>{
    const {i,w,base,low,wall}=f
    wall(-w/2,w/2,low,b.height,terracota,M.buffBrick)
    if(i<2)return
    azotea(m,w,b.height,crema,detalle)
    const frente=i===3
    if(frente || i===4){
      const linea=3.401
      paño(m,0,(linea+low)/2,.013,w,linea-low,cal)
      m.box(0,.5*(low+.176),.028,w,.176-low,.073,0xc3ac98,M.ashlar)
      const xs=frente?[-w*.243,w*.237]:[-w*.341,0,w*.334]
      for(const x of xs){
        const y=cota(city,b,f,x)-.119
        if(frente){
          m.box(x,y+1.067,.048,2.936,2.625,.121,pizarra,M.metal)
          paño(m,x,y+1.091,.122,2.689,2.368,0x747c80,M.shutter,[0,0,1.9,1.632])
          if(detalle){
            m.box(x,y+.168,.148,2.76,.089,.056,pizarra,M.metal)
            m.box(x,y+.436,.167,.309,.051,.092,0x292b2e,M.metal)
          }
        }else hueco(m,x,y+1.767,.942,1.28,aluminio,detalle,.37,pizarra)
      }
      if(frente && detalle){
        m.box(0,1.525,.093,.492,.587,.155,aluminio,M.metal)
        placaCalle(m,-w/2+.817,3.788,'VIRGEN DEL PILAR')
      }
    }
    if(i===4)for(let j=0;j<4;j++){
      const x=w*(j-1.5)/4
      hueco(m,x,4.969,j%2?1.256:.637,1.332,cal,detalle,.483,cal)
      if(j!==1)hueco(m,x,7.285,1.097,1.225,cal,detalle,.679)
    }
    if(!frente)return
    for(const x of [-w*.32,-w*.026]){
      hueco(m,x,5.138,1.079,1.682,cal,detalle,.281,cal)
      hueco(m,x,7.439,1.095,1.367,cal,detalle,.514)
    }
    const u=w*.283
    for(const h of [3.667,6.22]){
      hueco(m,u,h+1.056,2.348,2.051,cal,detalle,h>5?.266:.058)
      m.box(u,h,.315,3.279,.199,.949,crema,M.marble)
      m.box(u,h+.416,.681,3.17,.732,.114,terracota,M.buffBrick)
      m.box(u,h+.857,.681,3.224,.106,.156,cal,M.marble)
      for(const s of [-1,1])m.box(u+1.522*s,h+.467,.342,.166,.923,.791,terracota,M.buffBrick)
      if(detalle)maceta(m,u+.948,h+.907,.625,.184)
    }
  })
}

function pilar(m,b,city,detalle){
  return volumen(m,b,city,0xdf9773,f=>{
    const {i,w,base,wall}=f
    wall()
    if(i<5 || i>7)return
    azotea(m,w,b.height,crema,detalle)
    const tono=0xb06e54
    for(const y of [2.023,5.866])m.box(0,y,.053,w,.305,.114,tono,M.buffBrick)
    const n=i===6?7:3
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      const y=cota(city,b,f,x)
      if(i===6 && j===3){
        porton(m,0,y-.089,1.197,2.426,detalle,cal)
        numero(m,.951,y+1.649,'24')
        m.box(0,y+2.786,.131,1.858,.173,.396,crema,M.marble)
      }else if(i!==5 || j>0)hueco(m,x,y+1.293,1.063,1.133,cal,detalle,.437,cal)
      if(i!==6 || j%3!==2)hueco(m,x,4.031,i===5?1.983:1.291,1.459,cal,detalle,.781,cal)
    }
    if(i===5 && detalle){
      placaCalle(m,w/2-.938,2.601,'VIRGEN DEL PILAR')
      // La pérgola queda sobre la terraza adelantada, antes del ático.
      const k=w*.119,h=b.height
      for(const s of [-1,1]){
        for(const z of [-2.034,-.518])m.box(k+s*1.984,h+1.18,z,.14,2.387,.143,pizarra,M.metal)
        m.box(k,h+2.29,-1.276+s*.758,4.431,.187,.178,0x714939,M.iroko)
      }
      for(let j=-5;j<=5;j++)m.box(k+j*.418,h+2.449,-1.286,.197,.135,2.006,0x8c6449,M.iroko)
    }
    if(i===6 && detalle){
      m.box(-w/2+.431,2.377,.129,.082,6.918,.102,pizarra,M.metal)
      m.box(.762,base+.703,.149,.362,.48,.121,cal,M.metal)
    }
  })
}

function azoteaPilar(m,b,city,detalle){
  return volumen(m,b,city,0xf5c4a4,({i,w,wall})=>{
    wall()
    if(i!==2 && i!==3 && i!==4)return
    for(const s of [-1,1])hueco(m,s*w*.274,b.height-1.727,1.19,1.337,cal,detalle,.417)
    m.box(0,b.height-.068,.044,w,.136,.182,crema,M.marble)
  })
}

function rocio(m,b,city,detalle){
  return volumen(m,b,city,terracota,({i,w,base,wall,low})=>{
    wall(-w/2,w/2,low,b.height,terracota,M.buffBrick)
    if(i<2)return
    const n=i===3?4:2
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*w/n
      if(i===2 && !j){
        porton(m,x,base-.228,1.343,2.561,detalle,negro,true)
        numero(m,x+.942,base+1.727,'1')
      }else hueco(m,x,base+1.54,1.39,1.393,cal,detalle,.392,negro)
      hueco(m,x,4.613,1.339,1.419,cal,detalle,.447)
      hueco(m,x,7.503,1.245,1.343,cal,detalle,j%2?.164:.841)
    }
    azotea(m,w,b.height,crema,detalle)
  })
}

// Tras la esquina de Rocío se suceden tres casas encaladas. La
// coronación sigue la acera de Siracusa y no la cota del patio alto.
function siracusa(m,parcela,city,detalle){
  const {lado,u,n,acera,alto}=parcela.siracusa
  const b={...parcela,datum:acera,height:alto}
  const zocalo=n===30?0x876b55:0xd9b088,fondo=n===28?0xe9b688:0xfff9e9
  return volumen(m,b,city,cal,({i,w,low,base,wall})=>{
    wall()
    if(n===30 && i===7){
      paño(m,0,(low+1.092)/2,.013,w,1.092-low,zocalo,M.ashlar)
      for(const x of [-w*.273,w*.274])hueco(m,x,4.538,1.148,1.427,cal,detalle,.84,pizarra)
      placaCalle(m,w/2-.811,2.658,'VIRGEN DEL ROCÍO')
    }
    if(i!==lado)return
    const x=u-w/2
    paño(m,0,(3.152+low)/2,.012,w,3.152-low,fondo)
    paño(m,0,(1.144+low)/2,.029,w,1.144-low,zocalo,M.ashlar,[0,0,w/3,.716])
    m.box(0,3.198,.099,w,.132,.243,crema,M.marble)
    azotea(m,w,b.height,crema,detalle)
    porton(m,x,base-.137,1.033,2.542,detalle,cal,n!==28)
    numero(m,x+.824,base+1.958,String(n),0x554435)
    if(n===30){
      hueco(m,x-1.159,1.292,.841,2.127,cal,detalle,.15,cal)
      hueco(m,x+1.918,1.658,1.113,1.308,cal,detalle,.774,cal)
      reja(m,0,b.height+.326,.018,w,.76,pizarra)
    }else if(n===28)hueco(m,x+2.617,1.66,1.875,1.347,cal,detalle,.535,cal)
    else {
      hueco(m,x-1.331,1.39,1.331,1.993,cal,detalle,.239,cal)
      hueco(m,x+1.781,1.649,1.141,1.384,cal,detalle,.922,cal)
    }
    for(const s of [-1,1]){
      const u=s*w*(n===30?.243:.267)
      hueco(m,u,4.789,1.128,1.472,cal,detalle,n===30?.416:.914,n===30?pizarra:null)
      if(detalle && n!==30)reja(m,u,4.288,.336,1.237,.538,cal)
    }
    if(!detalle)return
    const p=w/2-.164
    m.box(p,3.111,.083,.086,6.239,.147,0xab9f90,M.metal)
    for(const v of [3.065,3.129])m.tube([-w/2,v,.153],[w/2,v,.153],.013,.013,negro,M.rubber,4,false)
    if(n===30)placaCalle(m,-w/2+.752,2.664,'VIRGEN DE SIRACUSA')
    if(n===26){
      m.box(-w/2+.599,2.693,.261,.781,.549,.548,cal,M.metal)
      m.tube([-w/2+.599,2.694,.528],[-w/2+.599,2.694,.569],.226,.226,pizarra,M.metal,11)
    }
    if(n!==28){
      const u=w*.314
      m.post(u,b.height,-.717,2.277,.026,pizarra,M.metal,6)
      m.box(u,b.height+2.072,-.717,1.494,.043,.039,aluminio,M.metal)
      for(let j=-3;j<=3;j++)m.box(u+.216*j,b.height+2.076,-.717,.024,.021,.45,aluminio,M.metal)
    }
  })
}

function acceso(city,b,i,n,u,calle,mirar,coche){
  const t=alta(city,b,i,u-.656,u+.656,'door','',n,null,'Calle '+calle)
  if(!t || !mirar)return t
  const {x,z,w,yaw}=frente(contorno(b),i)
  const access=offset([x,z],u-w/2+mirar[0],mirar[1],yaw)
  t.arrival={access,face:t.face,pitch:-.117,carAccess:coche,continueOnFoot:true}
  connectStreet(city,t.arrival,access)
  return t
}

// Las losas estrechas se ajustan a la cuesta entre las casas y el
// bordillo. Dejar libre la escalera para no enterrar el primer peldaño.
function losas(world,origen,izq,der,fondo,conPortal){
  forecourt(world,origen,site=>{
    const {city,p,a}=site
    const suelo=[[izq,-.12],[der,-.12],[der,fondo],[izq,fondo]]
    const d=escalera.at(-1),u=ancho/2
    const huecos=conPortal?[[[-u,-.117],[u,-.117],[u,d],[-u,d]]]:[]
    const altura=.031
    city.land.solado(...p((izq+der)/2,fondo/2),der-izq,fondo+.3,a)
    paving(site,suelo,0xd1b7a3,M.paving,altura,3.126,huecos,.53)
    surface(site,suelo,altura,huecos)
  },Math.max(-izq,der)+fondo,232)
}

function puerta(world,b,i){
  const {city}=world
  const f=frente(contorno(b),i)
  const x=city.survey?.082:-1.634
  const t=acceso(city,b,i,'4',f.w/2+x,'Sierra de Gredos')
  if(!t)return
  b.modelo=gredos
  b.levels=2
  b.height=city.survey?6.056:6.714
  const y=city.land.base(...t.wall)
  const p=d=>offset(t.wall,0,d,f.yaw)
  city.fixture(p(.418),y+2.871,.593)
  if(city.survey){
    for(const [i,d] of escalera.entries())
      city.addStep(...p(d/2),ancho,d,f.yaw,y+.04-i*altura)
    losas(world,[...t.wall,f.yaw],-5.826,9.951,3.181,true)
  }
  return t
}

function retranquear(city,b,i,j,d){
  const p=contorno(b).slice(),{yaw}=frente(p,i)
  p[i]=offset(p[i],0,-d,yaw)
  p[j]=offset(p[j],0,-d,yaw)
  replantear(city,b,p)
}

export function* casasGredos(world){
  const {city}=world
  const finca=fincasCentro(city)
  const casa=(x,z,n)=>{
    const b=finca(x,z)
    if(b && !b.facades && !b.minHeight && !b.plinth && contorno(b).length===n)return b
  }
  if(!city.survey){
    const c=casa(892.97,-1753.07,4)
    if(c)return puerta(world,c,3)
    return
  }
  const b=casa(932.21,-1740.86,5),t=b && puerta(world,b,2)
  const rio=casa(937.87,-1734.76,12),virgen=casa(928.92,-1730.88,9),atico=casa(930.16,-1730.84,6)
  if(rio){
    retranquear(city,rio,10,11,1.146)
    rio.modelo=esquinaRio
    rio.levels=2
    rio.height=6.126
    acceso(city,rio,10,'23',frente(contorno(rio),10).w/2,'Nuestra Señora del Río',[.729,1.092],[946.839,-1729.342])
  }
  if(virgen){
    retranquear(city,virgen,6,7,1.187)
    virgen.modelo=pilar
    acceso(city,virgen,6,'24',frente(contorno(virgen),6).w/2,'Virgen del Pilar',[1.43,1.228],[922.332,-1724.519])
  }
  if(atico)atico.modelo=azoteaPilar
  yield
  const esquina=casa(911.84,-1724.99,6),lado=casa(916.07,-1724.12,4)
  if(esquina){
    esquina.modelo=cocheras
    esquina.height=8.779
    esquina.levels=3
    const {x,z,yaw}=frente(contorno(esquina),3)
    losas(world,[x,z,yaw],-4.418,5.908,2.862,false)
  }
  if(lado){
    lado.modelo=rocio
    retranquear(city,lado,2,3,1.241)
    acceso(city,lado,2,'1',frente(contorno(lado),2).w/4,'Virgen del Rocío',[1.633,1.189],[912.82,-1711.82])
  }
  yield
  const fila=[
    [920.11,-1706.55,10,8,2.486,30,[1.488,1.372],[912.72,-1698.59]],
    [923.31,-1699.44,10,2,1.074,28,[1.626,1.32],[914.42,-1693.99]],
    [924.56,-1693.5,12,0,2.225,26,[1.311,1.194],[917.817,-1684.82]]
  ]
  for(const [x,z,len,lado,u,n,desde,coche] of fila){
    const b=casa(x,z,len)
    if(!b)continue
    const {x:cx,z:cz}=frente(contorno(b),lado),acera=[cx,cz],alto=6.343
    // datum en la parcela identifica una planta sobre otro edificio.
    // Esta casa se apoya en el suelo. Convertir la altura al centro
    // de la finca y usar la referencia de la acera sólo al dibujar.
    b.modelo=siracusa
    b.height=alto+city.land.base(...acera)-city.land.base(b.cx,b.cz)
    b.siracusa={lado,u,n,acera,alto}
    acceso(city,b,lado,String(n),u,'Virgen de Siracusa',desde,coche)
    yield
  }
  return t
}
