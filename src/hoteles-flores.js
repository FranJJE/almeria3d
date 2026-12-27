import { balconera, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { cuarterones, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { banderasFachada, farolDePared } from './portadas.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xfff6df,miel=0xf6d8a1,arena=0xdecdb7,mate=0x54565a,forja=0x343238,bronce=0xbd905b
const calle='Plaza de las Flores'

function placaHotel(m,x,y){
  m.box(x,y,.173,.448,.537,.132,0x245586,M.metal)
  letters(m,'H',[x,y,.246],[1,0],.317,.401,cal)
}

function hotel({m,w,nivel,y,top,detalle}){
  // Los paños de piedra se retranquean en el centro y en las dos
  // esquinas. Las bandas bajo las ventanas siguen los mismos quiebros.
  paño(m,0,(y+top)/2,0,w,top-y,arena,M.ashlar)
  const d=w/6,h=(top-nivel)/4
  for(let k=0;k<6;k++){
    const x=(k-2.5)*d,z=k===1 || k===4?.059:.413
    m.box(x,(top+nivel)/2,z*.5,d-.012,top-nivel,z,0xeadcc8,M.ashlar)
    for(let j=0;j<4;j++){
      const b=nivel+j*h
      ventana(m,x,b+1.746,z+.019,2.284,1.825,0x89654f,0x56595a,detalle,2)
      if(!detalle)continue
      m.box(x,b+.678,z+.066,2.427,.126,.184,cal,M.ashlar)
      for(let i=0;i<3;i++)m.box(x,b+.159+i*.131,z+.027,d-.01,.064,.115,cal,M.marble)
    }
  }
  m.box(0,top-.12,.224,w,.237,.67,cal,M.ashlar)
  // Una misma marquesina cubre la recepción y la entrada a la taberna.
  m.box(0,nivel-.394,.729,w-.214,.196,1.848,mate,M.metal)
  m.box(0,nivel-.208,1.687,w-.193,.662,.136,0xe6e1d3,M.metal)
  letters(m,'NUEVO TORRELUZ',[-2.714,nivel-.214,1.765],[1,0],6.036,.584,0x684d34)
  letters(m,'HOTEL',[-7.042,nivel-.153,1.766],[1,0],1.787,.256,forja)
  if(detalle){
    letters(m,'EVENTOS Y GASTRONOMÍA',[5.145,nivel-.213,1.766],[1,0],6.956,.264,forja)
    m.box(0,nivel-.542,1.694,w-.197,.056,.159,mate,M.metal)
    for(let k=-8;k<=8;k++){
      m.box(k*1.078,nivel-.502,1.012,.134,.03,.107,cal,M.lamp)
      if(k<8)m.box(k*1.078+.539,nivel-.497,.827,.014,.017,1.623,forja,M.metal)
    }
    for(let i=0;i<4;i++){
      const u=-7.583+i*.361
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,b=a+Math.PI/8
        m.tri([u+.047*Math.cos(a),nivel-.41+.047*Math.sin(a),1.767],
          [u+.105*Math.cos(b),nivel-.41+.105*Math.sin(b),1.767],
          [u+.047*Math.cos(a+Math.PI/4),nivel-.41+.047*Math.sin(a+Math.PI/4),1.767],
          forja,M.metal,[0,0,1])
      }
      m.ellipsoid(u,nivel-.41,1.767,.049,.049,.014,forja,M.metal,8,3)
    }
    banderasFachada(m,-3.591,nivel+.217,.413,2.583)
  }
}

// Las ramas de la entrada se recortan sobre el revestimiento violeta.
// Se quedan dentro del umbral para poder andar bajo la marquesina.
function ramas(m,x){
  const madera=0x9b6b3f
  for(const s of [-1,1]){
    let p=[x,.12,.32]
    for(let i=1;i<=8;i++){
      const b=i*.31,u=x+s*(.163+.107*Math.sin(i*1.82))
      const q=[u,b,.313+.053*Math.sin(i*1.51)]
      m.tube(p,q,.055-.004*i,.051-.004*i,madera,M.iroko,6,false)
      if(i%2===0)m.tube(q,[u+s*.163,b+.265,.29],.026,.009,bronce,M.iroko,5)
      p=q
    }
  }
  for(const [b,r] of [[.428,.181],[.953,.119],[1.51,.173],[2.014,.132]]){
    const u=x+Math.sin(b*5)*.136
    m.ellipsoid(u,b,.368,r,r,.093,bronce,M.iroko,9,5)
    for(const s of [-1,1])m.tube([u-r*.67,b+s*r*.65,.431],[u+r*.67,b-s*r*.65,.431],
      .014,.014,madera,M.iroko,5)
  }
}

function recepcion(m,t,w,h,detalle){
  cristalera(m,0,.045,w-.123,h-.112,mate,0x495053,detalle)
  if(detalle){
    for(const s of [-1,1]){
      const x=s*2.479
      m.box(x,h*.5,.109,.73,h,.225,0x523559,M.marble)
      for(let i=0;i<7;i++)m.box(x,.201+i*.433,.221,.735,.012,.013,0x402e46,M.metal)
      m.box(x,.087,.194,.867,.174,.47,mate,M.marble)
      if(s>0)ramas(m,x)
    }
    placaHotel(m,-2.481,2.038)
  }
  return true
}

function taberna(m,t,w,h,detalle){
  paño(m,0,h*.5-.24,.031,w,h+.48,forja,M.iroko)
  for(const s of [-1,1]){
    const x=s*w*.234
    paño(m,x,1.424,.076,w*.449,2.729,cal,M.grocers,s<0?[.014,.01,.487,.242]:[.506,.01,.983,.242])
    m.box(x,.29,.145,w*.456,.406,.183,0x695447,M.iroko)
    if(detalle)m.box(x,1.527,.153,.053,2.416,.118,forja,M.metal)
  }
  m.box(0,h-.836,.187,w,.47,.197,forja,M.metal)
  letters(m,'TABERNA',[0,h-.836,.297],[1,0],w-.416,.341,cal)
  return true
}

function apartamentos({m,w,cota,nivel,y,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe2b18e,M.plaster)
  m.box(0,nivel,.119,w,.215,.297,cal,M.marble)
  const h=(top-nivel-.21)/10
  for(let i=0;i<10;i++){
    const b=nivel+i*h
    for(const x of [-9.91,-4.098,4.087,9.878]){
      ventana(m,x,b+1.487,.051,3.719,1.48,cal,0x737882,detalle,3)
      if(detalle)m.box(x,b+.521,.097,3.789,.124,.279,arena,M.marble)
    }
    ventana(m,0,b+1.561,.067,1.314,1.681,cal,0x4e5056,detalle)
  }
  for(const x of [-9.21,6.682,10.297]){
    const b=cota(x),d=x<0?5.269:3.119
    ventana(m,x,b+1.159,.063,d,2.229,forja,0x4e5353,detalle,3)
    if(detalle)paño(m,x,b+1.183,.125,d-.195,2.237,0x777874,M.shutter,[0,0,d,2.237])
  }
}

function alojamiento(m,t,w,h,detalle){
  const torre=t.number==='8'
  paño(m,0,h*.5-.126,.039,w,h+.252,torre?forja:0x564f56,M.marble)
  cristalera(m,0,.017,w-.49,h-.638,forja,0x554843,detalle)
  m.box(0,h-.349,.164,w-.128,.662,.326,torre?cal:forja,M.metal)
  if(torre){
    letters(m,'HOTEL TORRELUZ',[0,h-.227,.341],[1,0],w-.344,.281,forja)
    letters(m,'CENTRO',[0,h-.503,.341],[1,0],w-.358,.236,forja)
    if(detalle)placaHotel(m,-w/2+.198,2.018)
  }else letters(m,'APARTAMENTOS',[0,h-.359,.341],[1,0],w-.219,.262,cal)
  return true
}

function exe({m,w,nivel,y,top,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,miel)
  const h=(top-nivel-.156)/2
  for(let j=0;j<2;j++){
    const b=nivel+j*h
    m.box(0,b,.101,w,.227,.321,cal,M.ashlar)
    for(let k=0;k<6;k++){
      const x=(k-2.5)*w/6
      balconera(m,x,b+.191,1.389,h*.7,cal,detalle,true)
      vuelo(m,x,b+.19,1.778,.328,arena,detalle)
    }
  }
  m.box(0,top-.084,.112,w,.175,.397,cal,M.ashlar)
  for(const x of [-1.565,2.117,5.747,9.246]){
    const b=cota(x),h=nivel-b-.42
    ventana(m,x,b+h/2,.067,2.884,h,forja,0x585457,detalle,2,true)
  }
  if(detalle){
    for(const x of [-3.393,3.892])farolDePared(m,x,nivel-.125,forja)
    for(const x of [2.117,5.747,9.246]){
      paño(m,x,cota(x)+1.677,.093,2.651,2.373,0xe6ddce,M.services,[.025,.263,.647,.49])
      m.box(x,cota(x)+.274,.132,2.744,.427,.207,arena,M.marble)
      m.box(x,cota(x)+2.961,.129,2.831,.354,.193,0x625755,M.cloth)
    }
  }
}

function hotelExe(m,t,w,h,detalle){
  const azul=0x46525b
  paño(m,0,h*.5-.147,.019,w,h+.296,arena,M.ashlar)
  cristalera(m,-1.774,.023,3.123,h-.414,bronce,0x4c4946,detalle)
  // Portón del garaje al lado de la puerta giratoria. Los dos están
  // protegidos por la misma visera metálica.
  paño(m,1.832,h*.388,.054,3.099,h*.775,0x4c474a,M.shutter,[0,0,2.234,2.951])
  m.box(0,h-.265,.791,w+.196,.086,1.763,0x92a6b0,M.metal)
  m.box(0,h-.169,1.714,w+.217,.416,.116,azul,M.metal)
  letters(m,'HOTEL EXE ALMERÍA',[0,h-.173,1.781],[1,0],w-.209,.436,cal)
  if(detalle){
    for(let i=0;i<11;i++)m.box((i-5)*w/10,h-.296,.812,.062,.1,1.747,azul,M.metal)
    for(const x of [-3.516,0,3.519])m.box(x,h*.451,.067,.261,h*.889,.196,arena,M.marble)
    placaHotel(m,-3.454,1.926)
    m.box(1.843,2.847,.094,.405,.42,.097,0x1b4489,M.metal)
    letters(m,'P',[1.843,2.853,.152],[1,0],.318,.334,cal)
  }
  return true
}

function casaOcre({m,i,w,nivel,y,cota,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,miel)
  const h=top-nivel-.382,n=i===18?3:4
  m.box(0,nivel,.088,w,.187,.241,arena,M.marble)
  m.box(0,top-.343,.146,w,.215,.419,cal,M.marble)
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*w/n
    balconera(m,x,nivel+.242,1.538,h*.696,cal,detalle,k===1)
    vuelo(m,x,nivel+.229,2.187,.626,arena,detalle)
    if(detalle){
      m.box(x,nivel+h*.813,.076,2.133,.136,.252,cal,M.marble)
      for(const s of [-1,1])m.box(x+.917*s,nivel+h*.44,.114,.092,h*.703,.188,cal,M.marble)
    }
    const b=cota(x)
    if(i===18 && k===1)cuarterones(m,x,b,.039,1.931,nivel-b-.156,0x805034,detalle)
    else{
      const a=i===18?3.836:1.858
      ventana(m,x,(b+nivel)/2,.043,a,nivel-b-.241,arena,0x554c43,detalle,2)
      if(detalle)paño(m,x,(b+nivel)/2,.137,a-.086,nivel-b-.263,0x937961,M.rejilla,[0,0,a*12,32])
    }
  }
  if(i===18 && detalle)placaCalle(m,w/2-.748,nivel-.48,'FLORES','PLAZA')
}

export function* hotelesFlores(city,finca){
  const nuevo=finca(-137,-89.29),callejon=finca(-143.86,-72.86),torre=finca(-120.68,-64.73)
  const t=nuevo?.facades?.get(1)?.find(t=>t.title==='Nuevo Torreluz Hotel')
  const lado=callejon?.facades?.get(4),centro=lado?.find(t=>t.title==='Torreluz Centro Hotel')
  const fila=torre?.facades?.get(3),apart=fila?.find(t=>t.title==='Torreluz Centro')
  let bar
  const salida=[-102.635,-78.69]
  if(t){
    ;(nuevo.frentesCentro??=[])[1]=hotel
    Object.assign(colocar(t,nuevo,1,.21,12.41),{modelo:recepcion,street:calle,number:'10',carAccess:salida,
      nombres:['Hotel Nuevo Torreluz','Nuevo Torreluz']})
    bar=alta(city,nuevo,1,12.571,19.031,'pub','Taberna Nuevo Torreluz','11',taberna,calle)
  }
  // La entrada del hotel de Azara está junto al portal del edificio
  // de apartamentos. Mantener los dos índices y separar el 6 del 8.
  if(centro && apart && lado.length===1 && fila.length===1){
    callejon.facades.delete(4)
    ;(torre.frentesCentro??=[])[3]=apartamentos
    Object.assign(colocar(apart,torre,3,7.618,11.353),{modelo:alojamiento,street:calle,number:'6',
      title:'Apartamentos Torreluz',nombres:['Torreluz Apartamentos'],carAccess:salida})
    Object.assign(colocar(centro,torre,3,11.384,16.513),{modelo:alojamiento,street:calle,number:'8',
      nombres:['Torreluz Centro','Hotel Torreluz Centro'],carAccess:salida})
    fila.push(centro)
  }
  yield
  const fonda=finca(-80.09,-89.32),esquina=finca(-120.24,-102.51)
  const ac=fonda?.facades?.get(0)?.find(t=>t.title==='AC Almería')
  if(ac){
    fonda.name='Exe Almería Centro'
    ;(fonda.frentesCentro??=[])[0]=exe
    Object.assign(colocar(ac,fonda,0,.129,7.243),{title:fonda.name,street:calle,modelo:hotelExe,
      nombres:['AC Almería','Hotel AC Almería','AM Almería','Hotel AM Almería','Hotel Exe Almería Centro']})
  }
  if(esquina){
    esquina.frentesCentro??=[]
    esquina.frentesCentro[18]=esquina.frentesCentro[19]=casaOcre
  }
  yield
  return bar
}
