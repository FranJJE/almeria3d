import { copete, numeroPlaza } from './casas-santo-domingo.js'
import { vuelo } from './escaparates-centro.js'
import { sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const plaza='Plaza Virgen del Mar',cal=0xfcf1df,crema=0xe6d4bd,rosa=0xe9b7a3
const hierro=0x323136,vidrio=0x4c575c,bronce=0x675342,marfil=0xf5ebdf,grisMetal=0x989893

function muro({m,w,y,top},color,mat=M.plaster){
  paño(m,0,(y+top)/2,0,w,top-y,color,mat,[0,0,w/3,(top-y)/3])
}

function ventanaPersiana(m,x,y,w,h,detalle,i){
  ventana(m,x,y+h/2,.055,w,h,cal,vidrio,detalle)
  const d=h*[.943,.253,.746,.517,.991,.444,.119][i%7]
  paño(m,x,y+h-d/2,.124,w-.075,d,0xcac1b2,M.shutter,[0,0,w,d*1.013])
  if(detalle)m.box(x,y+.588,.158,w,.038,.057,0x909394,M.metal)
}

function belleza(m,t,w,h,detalle){
  const n=w>6?2:1,alto=h-.708
  paño(m,0,(h-.498)/2,.041,w,h+.507,hierro)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    paño(m,u,alto*.5,.062,w/n-.35,alto,cal,M.services,[.104,.255,.884,.494])
    const x=u+(i===1?-.528:.628)
    m.box(x,alto*.5,.086,1.161,alto,.082,0x464648,M.metal)
    paño(m,x,alto*.5,.137,1.043,alto-.15,0x445157,M.window)
    if(detalle){
      m.box(x+.451,1.167,.183,.043,.483,.077,cal,M.chrome)
      letters(m,i?'DEPILACIÓN LÁSER':'ESTÉTICA',[x,1.629,.146],[1,0],.917,.117,marfil)
    }
  }
  const titulo=n===2?'BLLZN':'DIVAS'
  letters(m,titulo,[0,h-.319,.095],[1,0],w-.496,.449,cal)
  if(n===2)letters(m,'BELLEZONE',[1.613,h-.372,.095],[1,0],1.186,.151,marfil)
  return true
}

function portal(m,t,w,h,detalle){
  const historica=t.number==='12'
  if(historica){
    paño(m,0,1.683,.039,w+.382,3.737,cal)
    paño(m,0,1.559,.081,w,3.714,0x2d2627)
    paño(m,-w*.373,1.463,.098,w*.221,3.345,0x674537,M.iroko)
    if(detalle){
      reja(m,0,.745,.136,w,1.455,hierro)
      copete(m,0,3.529,w+.33,cal)
      for(let j=0;j<4;j++)m.box(0,.086+j*.145,.111,w-.234,.074,.144,0xb39c89,M.ashlar)
    }
  }else cristalera(m,0,.047,w,h-.048,hierro,0x363434,detalle)
  numeroPlaza(m,w/2+.299,2.12,t.number)
  return true
}

function instaladora(m,t,w,h,detalle){
  const marron=0x572d2e
  paño(m,0,(h-.459)/2,.036,w,h+.466,marron)
  if(detalle){
    paño(m,0,(h-.836)/2,.055,w-.212,h-.816,0xebd2bb,M.workshops,[.092,.257,.915,.493])
    const n=14,d=(w-.075)/n
    for(let i=0;i<n;i++){
      const u=d*(i-n/2)
      m.box(u,h/2-.397,.116,.031,h-.661,.053,marron,M.metal)
      for(let j=0;j<3;j++){
        const l=(h-.708)*j/3
        m.quad([u,l,.111],[u+.023,l,.111],[u+d+.023,l+.742,.111],[u+d,l+.742,.111],marron,M.metal,undefined,[0,0,1])
      }
    }
  }
  letters(m,'INSTALADORA VIRGEN DEL MAR',[0,h-.26,.133],[1,0],w-.138,.296,marfil)
  return true
}

// La casa historicista del 12 queda entre dos bloques de pisos.
// Tres balcones de rejería con contraventanas y revoco a dos tonos.
function casaDoce(datos){
  const {m,w,y,nivel,top,cota,detalle}=datos
  muro(datos,rosa)
  paño(m,0,(nivel+y)/2,.008,w,nivel-y,0xe5bea5)
  const h=top-nivel
  for(let i=0;i<9;i++){
    paño(m,0,nivel+(i+.5)*h/9,.019,w,.081,0xb96660)
    if(detalle)paño(m,0,nivel-.488-i*.408,.024,w,.021,0xb08873)
  }
  for(const s of [-1,1]){
    const x=w*.309*s,b=cota(x),d=nivel-b-1.339
    ventana(m,x,b+.672+d/2,.057,1.617,d,cal,0x4f5355,detalle,2,true)
    paño(m,x,b+.367,.067,1.378,.365,0x574742)
    m.box(s*(w/2-.223),(y+top)/2,.093,.316,top-y,.217,crema,M.ashlar)
    if(detalle){
      reja(m,x,b+.672+d/2,.162,1.556,d,hierro)
      copete(m,x,nivel-.534,1.784,cal)
      reja(m,x,b+.367,.104,1.314,.311,hierro)
    }
  }
  for(const s of [-1,0,1]){
    const x=w*.309*s
    ventana(m,x,nivel+.203+(h-.929)/2,.074,1.639,h-.929,marfil,0x4b3b31,detalle)
    for(const d of [-1,1]){
      const ancho=!s?.34:.692
      paño(m,x+d*(.706-ancho/2),nivel+.203+(h-.929)/2,.169,ancho,h-1.061,0x955e41,M.shutter,[0,0,.473,2.791])
    }
    vuelo(m,x,nivel+.143,2.172,.506,marfil,detalle)
    if(detalle)copete(m,x,top-.642,1.817,cal)
  }
  for(const v of [nivel,top-.074])m.box(0,v,.1,w,.158,.362,marfil,M.marble)
  paño(m,0,top+.248,.041,w,.506,hierro,M.rail,[0,0,w,1])
  for(let k=0;k<4;k++)m.box((w-.282)*(k/3-.5),top+.233,0,.237,.524,.255,crema,M.marble)
  m.box(0,top+.495,.055,w,.053,.064,hierro,M.metal)
}

function portalOnce(datos){
  const {m,w,y,top,nivel,detalle,cota}=datos
  muro(datos,0xc6b4a3,M.marble)
  if(datos.i===11){
    for(let k=0;k<4;k++){
      const u=(k-1.5)*w/4,v=cota(u)
      if(k<3)ventana(m,u,v+1.619,.077,2.898,1.533,hierro,0x3e3d3b,detalle,3)
      else cristalera(m,u,v,3.567,nivel-v-.751,0x353536,0x41494b,detalle)
    }
    if(detalle)placaCalle(m,w/2-.843,top-.394,'GRAVINA')
  }
  m.box(0,top-.053,.057,w,.151,.221,0x918479,M.marble)
  m.box(0,y+.254,.029,w,.489,.073,0x8c8076,M.marble)
}

// Las losas de las galerías se interrumpen al llegar a la vivienda
// rosa. En el bloque de enfrente la esquina vuela también hacia Séneca.
function once(datos){
  const {m,w,y,top,detalle}=datos
  muro(datos,0xe2d6c6,M.marble)
  const ancho=w/4,h=(top-y-.263)/5
  for(let j=0;j<5;j++){
    const v=y+j*h
    for(let i=0;i<4;i++){
      const x=ancho*(i-1.5),balcon=i===(datos.i===14?3:0)
      ventanaPersiana(m,x,v+(balcon?.139:.811),ancho*.677,balcon?2.444:1.544,detalle,2*i+3*j)
      if(balcon)vuelo(m,x,v+.121,ancho,.978,crema,detalle)
    }
  }
  if(detalle)for(let k=1;k<4;k++)for(const d of [-1,1]){
    const x=(k-2)*ancho+d*.399
    m.box(x,(y+top)/2,.054,.692,top-y,.145,0xd1c4b8,M.marble)
  }
  m.box(0,top-.122,.102,w,.182,.258,cal,M.marble)
}

function trece(datos){
  const {m,w,y,nivel,top,cota,detalle,b}=datos,atico=!!b.minHeight
  muro(datos,0xede0ce,M.marble)
  if(!atico){
    const u=-w*.386,v=cota(u)
    paño(m,u,(v+nivel)/2,.065,2.154,nivel-v,0x6a483d,M.shutter)
    paño(m,w*.383,(v+nivel)/2,.067,1.956,nivel-v,0x353330,M.rail,[0,0,2.318,1])
  }
  const n=atico?1:4,h=(top-nivel)/n
  for(let j=0;j<n;j++){
    const v=nivel+j*h,d=w/3
    for(let i=-1;i<=1;i++)ventanaPersiana(m,d*i,v+(i<0?.098:.588),d*.685,i<0?2.54:1.923,detalle,i+3*j+1)
    if(!atico){
      paño(m,-d,v+1.529,.039,d-.054,2.999,0x936f54,M.iroko)
      m.box(-d,v+.048,.451,d,.137,.936,0xc09a76,M.iroko)
      m.box(0,v+.422,.411,w,.773,.865,0xd8cabb,M.marble)
      m.box(0,v+1.107,.826,w,.065,.074,grisMetal,M.metal)
      if(detalle){
        m.box(-d,v+.928,.826,d,.057,.067,grisMetal,M.metal)
        for(let k=0;k<7;k++)m.box((w-.139)*(k/6-.5),v+.937,.818,.046,.319,.071,grisMetal,M.metal)
      }
    }
  }
}

function catorce(datos){
  const {m,w,y,nivel,top,cota,detalle}=datos
  const lateral=datos.i===12,n=lateral?3:5
  muro(datos,0xbfa596,M.marble)
  if(!lateral)paño(m,-w*.194,(top+nivel)/2,.029,w*.61,top-nivel,marfil)
  const d=w/n,h=(top-nivel-.582)/2
  for(let k=0;k<n;k++){
    const x=(k-(n-1)/2)*d,balcon=!lateral && k<3
    for(let j=0;j<2;j++){
      const v=nivel+j*h
      ventanaPersiana(m,x,v+(balcon?.249:.787),1.621,balcon?h-1.134:h-1.593,detalle,2*k+j+1)
      if(balcon){
        vuelo(m,x,v+.154,2.167,.567,crema,detalle)
        m.box(x,v+h-.812,.117,2.051,.142,.286,cal,M.marble)
      }
    }
    if(!lateral && k===4)continue
    const b=cota(x)
    paño(m,x,(b+nivel)/2,.059,d-.554,nivel-b-.088,0x57524b,M.window)
    if(detalle){
      m.box(x,nivel-.624,.071,d-.529,.121,.11,bronce,M.metal)
      m.box(x,(b+nivel)/2,.079,.063,nivel-b,.083,bronce,M.metal)
    }
  }
  for(const v of [nivel,top-.554,top-.123])m.box(0,v,.128,w,.157,.388,cal,M.marble)
  if(detalle)for(let j=0;j<28;j++)m.box(w*((j+.5)/28-.5),top-.333,.096,.144,.247,.251,cal,M.marble)
}

// Dos huecos volados en la casa estrecha de la acera de los impares.
// La verja del portal se queda detrás de las molduras de las ventanas.
function rejas(datos){
  const {m,w,y,nivel,top,i,detalle,cota}=datos,extremo=i===11
  muro(datos,0xe3c7b6)
  m.box(0,nivel+.084,.083,w,.148,.214,0xb6a497,M.ashlar)
  m.box(0,top-.193,.114,w,.24,.374,marfil,M.marble)
  const x=extremo?-1.021:-1.403,v=cota(x),h=Math.min(3.489,top-nivel-2.141)
  if(extremo){
    ventana(m,.539,v+1.251,.056,.824,1.34,hierro,0x443630,detalle)
    if(detalle)reja(m,.539,v+1.251,.152,.839,1.395,hierro)
    paño(m,.539,nivel+2.617,.037,.91,.614,0x3e302e)
    return
  }
  paño(m,x,(v+nivel)/2,.057,1.512,nivel-v-.183,0x302724)
  paño(m,1.522,(v+nivel)/2,.051,2.38,nivel-v-.137,0x8f7970,M.shutter)
  if(detalle){
    reja(m,x,(v+nivel)/2,.094,1.448,nivel-v-.18,hierro)
    numeroPlaza(m,x+.95,v+1.967,'3')
  }
  for(const u of [x,1.522]){
    const a=nivel+.57
    ventana(m,u,a+h/2,.081,1.509,h,marfil,0x4a362c,detalle,2,true)
    m.box(u,a-.045,.167,1.856,.094,.341,cal,M.ashlar)
    if(detalle){
      reja(m,u,a+h/2,.273,1.577,h,hierro)
      for(const s of [-1,1]){
        const d=u+s*.784
        m.box(d,a+h*.5,.171,.044,h,.204,hierro,M.metal)
        m.tube([d,a+h,.281],[d,a+h+.27,.021],.026,.024,hierro,M.metal,4)
      }
    }
  }
}

function seneca(datos){
  const {m,w,y,top,b,i,cota,detalle}=datos
  muro(datos,b.minHeight?0xe4d6c6:0x765745,M.marble)
  if(!b.minHeight){
    const n=Math.max(1,Math.floor(w/3.251))
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),v=cota(x)
      ventana(m,x,v+1.624,.039,2.165,1.638,crema,0x383432,detalle,2)
      if(detalle)reja(m,x,v+1.624,.119,2.185,1.648,hierro)
    }
    if(i===9 && detalle)placaCalle(m,w/2-.82,top-.399,'SÉNECA')
    return
  }
  const d=w/5,h=(top-y-.239)/5
  for(let j=0;j<5;j++)for(let k=0;k<5;k++){
    const x=(i===1?-1:1)*d*(2-k),v=y+j*h
    ventanaPersiana(m,x,v+(k?.833:.185),1.884,k?1.52:2.279,detalle,k*2+j)
    if(!k)vuelo(m,x,v+.088,d,.83,crema,detalle)
  }
}

function asignar(b,i,w,modelo){
  if(!b || contorno(b).length<=i || Math.abs(frente(contorno(b),i).w-w)>.1)return false
  ;(b.frentesCentro??=[])[i]=modelo
  return true
}

export function* martinezAlmagro(city,finca){
  const bajo=finca(-127.12,299.12),casa=finca(-118.87,287.8)
  if(asignar(bajo,12,16.72,portalOnce)){
    asignar(bajo,11,15.93,portalOnce)
    for(const b of sobreZocalo(city,bajo)){
      asignar(b,15,16.6,once)
      asignar(b,14,15.78,once)
    }
    alta(city,bajo,12,.233,4.564,'studio','DivaS Centro Estético','11',belleza,plaza)
    alta(city,bajo,12,4.952,6.901,'door','','11',portal,plaza)
    const t=alta(city,bajo,12,7.648,16.508,'studio','Clínica Bellezone','11',belleza,plaza)
    if(t)t.aliases='BLLZN depilación láser'
  }
  if(asignar(casa,9,9.81,casaDoce)){
    const t=alta(city,casa,9,4.049,5.762,'door','','12',portal,plaza)
    if(t)t.aliases='Calle Martínez Almagro casa historicista de 1890'
  }
  yield
  const treceCasa=finca(-117.86,276.73)
  if(asignar(treceCasa,19,12.02,trece)){
    alta(city,treceCasa,19,2.769,9.297,'repair','Instaladora Virgen del Mar','13',instaladora,plaza)
    asignar(finca(-113.94,274.87),6,7,trece)
  }
  const catorceCasa=finca(-104.54,268.84)
  if(asignar(catorceCasa,11,13.89,catorce)){
    asignar(catorceCasa,12,8.57,catorce)
    alta(city,catorceCasa,11,11.488,13.456,'door','','14',portal,plaza)
  }
  const rejeria=finca(-109.31,262.19)
  if(asignar(rejeria,10,6,rejas))asignar(rejeria,11,3.17,rejas)
  const esquina=finca(-104.6,247.41)
  if(asignar(esquina,9,5.48,seneca)){
    asignar(esquina,8,14.33,seneca)
    asignar(esquina,10,18.33,seneca)
    for(const alto of sobreZocalo(city,esquina)){
      asignar(alto,0,19.55,seneca)
      asignar(alto,1,14.92,seneca)
    }
  }
  yield
}
