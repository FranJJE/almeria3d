import { letters } from './lettering.js'
import { contorno, frente, maceta, paño, reja } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { alzado, balcon, cristalera, porteria, ventana } from './sebastian-fachadas.js'

const blanco=0xfffaf0,crema=0xeedbc0,celeste=0xaac0c9,mar=0x344953,piedra=0xbeb3a4
const verde=0x427666,teja=0xc96948,salmon=0xe7a483,plata=0xcbcdcd,carbon=0x332d2c
const paseo='Paseo Marítimo Carmen de Burgos'

function letrero(m,texto,x,y,z,w,h,color){
  letters(m,texto,[x,y,z],[1,0],w,h,color,null,M.backlit)
}

const mostrador=w=>({x:(w-.894)*.098,ancho:(w-.894)*.803,fondo:.688})
// La boca del local queda entre tablas verticales. Las cajas de cítricos
// se ven detrás del mostrador de acero incluso desde el lado de la playa.
function zumos(m,t,w,h,detalle){
  const fondo=0xa86325,alto=h-.764,d=w-.894
  paño(m,0,h/2-.128,.022,w,h+.257,salmon)
  paño(m,0,alto/2,.063,d,alto,0x47413a)
  m.box(0,alto+.369,.141,w,.746,.315,0xcb8532,M.iroko)
  for(const s of [-1,1]){
    m.box(s*(w-.434)/2,alto/2-.118,.14,.437,alto+.26,.298,0xcc8238,M.iroko)
    m.box(s*(w-.44)/2,alto+.027,.431,.273,.147,.289,carbon,M.metal)
    paño(m,s*(w-.44)/2,alto+.019,.584,.21,.091,blanco,M.lamp)
  }
  const cy=alto+.302
  m.tube([0,cy,.274],[0,cy,.389],.579,.579,carbon,M.metal,28)
  letrero(m,'MARTÍNEZ',0,cy+.194,.398,.891,.194,blanco)
  letrero(m,'JUICE',0,cy-.025,.398,.756,.289,blanco)
  letrero(m,'COMPANY',0,cy-.255,.398,.593,.139,blanco)
  const {x,ancho,fondo:vuelo}=mostrador(w)
  paño(m,x,alto-.39,.084,ancho,.742,crema)
  m.box(x,.446,.317,ancho,.995,.618,plata,M.metal)
  m.box(x,.964,vuelo/2,ancho+.144,.092,vuelo,0x88969b,M.chrome)
  if(!detalle)return true
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*ancho/4
    paño(m,u,.491,.637,ancho/4-.041,.735,mar,M.window)
    paño(m,u,.814,.659,.263,.034,plata,M.chrome)
    letters(m,['ZUMOS','BATIDOS','BOWLS','TOSTADAS'][i],[u,alto-.168,.101],[1,0],ancho/4-.115,.147,carbon)
    for(let j=0;j<4;j++)paño(m,u,alto-.324-.104*j,.097,ancho/4-.193-j*.022,.028,verde)
    if(i===3)continue
    for(let j=0;j<5;j++){
      const c=[0xff921b,0xffcf3c,0x89b94a][i]
      m.ellipsoid(u+(j-2)*.138,alto-.953+(j%2)*.051,.193,.083,.086,.084,c,M.plain,6,4)
    }
    m.box(u,alto-1.04,.182,ancho/4-.027,.184,.333,fondo,M.iroko)
  }
  for(const s of [-1,1]){
    const u=x+ancho*.33*s
    m.box(u,1.112,.349,.274,.22,.295,carbon,M.metal)
    m.post(u,1.225,.345,.317,.087,s<0?0xff9726:0xd54d48,M.plain,8,.121)
    m.post(u,1.545,.345,.048,.126,carbon,M.rubber,8)
  }
  return true
}

function playa(m,t,w,h,detalle){
  const india=t.title==='La India Playa',color=india?teja:verde,n=india?4:3
  const texto=india?'LA INDIA PLAYA':'PLAZA MARKET PLAYA'
  paño(m,0,h/2-.191,.028,w,h+.386,crema)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w/n
    cristalera(m,x,.018,w/n-.162,h-.742,detalle,color,M.showcase,india?1:3)
  }
  m.box(0,h-.388,.169,w,.715,.357,color,M.metal)
  letrero(m,texto,0,h-.369,.359,Math.min(w-.245,6.11),.495,blanco)
  if(detalle)for(let i=0;i<18;i++){
    const x=(i/18-.5)*w,r=x+w/18,y=h-.731
    const c=i%2 && india?crema:india?teja:0xc2ddc8
    m.quad([x,y,.089],[r,y,.089],[r,y-.307,1.262],[x,y-.307,1.262],c,M.cloth)
    paño(m,(x+r)/2,y-.409,1.263,w/18,.21,c,M.cloth)
  }
  return true
}

function tahiti({m,i,w,nivel,y,top,detalle,cota}){
  const cara=i===1 || i===3 && w>17
  const n=cara?4:Math.max(2,Math.round(w/3.18))
  const h=(top-nivel)/11
  paño(m,0,(y+top)/2,0,w,top-y,0xe8dfce,M.plaster)
  paño(m,0,(y+nivel)/2,.023,w,nivel-y,0xb3a99b,M.granito,[0,0,w/3,1])
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*w/n,d=w/n
    if(k===1 && !cara){
      paño(m,x,cota(x)+1.285,.047,d*.811,2.61,carbon,M.window)
      paño(m,x,cota(x)+1.285,.091,d*.775,2.61,blanco,M.rail,[0,0,d*.6,2.7])
    }else cristalera(m,x,cota(x)+.041,d-.32,nivel-cota(x)-.694,detalle,mar,M.services,2)
    if(!k && cara){
      m.box(0,nivel-.347,.228,5.562,.699,.433,mar,M.metal)
      letrero(m,'EDIFICIO TAHITÍ',0,nivel-.342,.455,5.083,.478,blanco)
    }
    if(!cara)paño(m,x,(top+nivel)/2,.012,d-.071,top-nivel,celeste,M.tile,[0,0,d/2.5,8])
    for(let j=0;j<11;j++){
      const z=nivel+j*h,v=k*7+j
      const abierto=cara || j>=2 && i===2
      ventana(m,x,z+(abierto?.128:.804),d*(abierto?.769:.534),h*(abierto?.779:.508),v,detalle)
      if(!abierto)continue
      const vuelo=cara?1.283:.866
      m.box(x,z,vuelo/2,d-.036,.191,vuelo,blanco,M.plaster)
      if(v%6===5)paño(m,x,z+h/2,vuelo-.041,d-.153,h-.153,celeste,M.veranda,[0,(v%4)/4,.5,(v%4+1)/4])
      else{
        paño(m,x,z+.571,vuelo,d-.118,1.001,mar,M.rail,[0,0,d*.835,1])
        m.box(x,z+1.062,vuelo,d,.091,.087,blanco,M.metal)
        if(detalle && v%7===1){
          const a=z+h-.289
          m.quad([x-d*.478,a,.13],[x+d*.478,a,.13],[x+d*.478,a-1.208,1.415],[x-d*.478,a-1.208,1.415],verde,M.cloth)
          paño(m,x,a-1.297,1.415,d*.956,.188,verde,M.cloth)
        }
      }
    }
    if(cara || i===2){
      const z=cara?nivel:nivel+2*h
      m.box(x+d*.5-.076,(z+top)/2,cara?.611:.417,.168,top-z,cara?1.303:.918,blanco,M.plaster)
    }
  }
  m.box(0,top-.119,.618,w,.256,1.314,blanco)
}

function azulejo(m,x,y,nombre,subtitulo){
  m.box(x,y,.191,1.561,.612,.127,blanco,M.marble)
  m.box(x,y,.262,1.499,.552,.024,0x195483,M.plaster)
  for(const [h,s] of [[.112,nombre],[-.11,subtitulo]])
    letters(m,s,[x,y+h,.285],[1,0],1.431,.187,blanco)
}

function bajosPatio(m,x,y,d,k,detalle,color){
  const fondo=0x5c4234
  paño(m,x,y+.287,.013,d+.396,1.265,piedra,M.granito,[0,0,d/2,1])
  if(k%3===0){
    const u=d*.743
    ventana(m,x,y+1.031,u,1.302,k*5+2,detalle)
    paño(m,x,y+2.555,.151,u+.233,.213,blanco,M.rejilla,[0,0,u*6,1])
    if(detalle)reja(m,x,y+1.67,.185,u+.126,1.39)
  }else if(k%3===1){
    const w=Math.min(d,1.599)
    paño(m,x,y+1.211,.035,w+.241,2.669,crema,M.marble)
    paño(m,x,y+1.219,.071,w,2.473,fondo,M.iroko)
    for(const s of [-1,1]){
      const u=x+s*w*.25
      paño(m,u,y+1.567,.089,w*.351,1.467,mar,M.window)
      if(detalle)reja(m,u,y+1.567,.139,w*.351,1.467)
      m.box(x+s*.092,y+1.157,.159,.044,.21,.076,plata,M.metal)
    }
  }else{
    paño(m,x,y+1.371,.053,d,2.748,piedra,M.shutter,[0,0,d,2.412])
    m.box(x,y+2.773,.07,d+.111,.13,.223,blanco)
    if(detalle){
      m.box(x,y+.158,.077,d,.09,.091,mar,M.metal)
      m.box(x,y+.271,.161,.147,.072,.077,color,M.metal)
    }
  }
}

// En el patio se apilan hasta tres huellas distintas. Cada planta arranca
// en el forjado de su propio cuerpo, sin cerrar la calle entre los dos.
function viviendas({m,b,i,w,y,nivel,top,plantas,filas,cota,detalle,semilla}){
  const [tipo,color]=b.costaSol[i],n=Math.max(1,Math.round(w/3.487))
  paño(m,0,(top+y)/2,0,w,top-y,color,M.plaster,[0,0,w/3,(top-y)/3])
  if(!b.minHeight){
    for(let k=0;k<n;k++){
      const u=(k+.5)*w/n,x=u-w/2,d=w/n-.407
      if(filas?.some(t=>t.l<u+d/2 && t.r>u-d/2))continue
      if(tipo==='mar')cristalera(m,x,cota(x)+.055,d,nivel-cota(x)-.492,detalle,mar,M.showcase,k%4)
      else bajosPatio(m,x,cota(x),d,k,detalle,color)
    }
    m.box(0,nivel-.036,.099,w,.208,.252,blanco,M.marble)
  }
  if(b.placas?.[i])for(const [x,nombre,subtitulo] of b.placas[i])
    azulejo(m,x,nivel-.532,nombre,subtitulo)
  const pisos=plantas-(b.minHeight?0:1)
  if(!pisos)return
  const h=(top-nivel)/pisos
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*w/n,d=w/n
    for(let j=0;j<pisos;j++){
      const a=nivel+j*h,clave=semilla+7*k+j*3
      const abierto=tipo==='mar' || tipo==='patio' && k===n-1 && w>6
      ventana(m,x,a+(abierto?.169:.785),d*(abierto?.704:.533),h*(abierto?.72:.497),clave,detalle)
      if(abierto)balcon(m,x,a+.139,d-.153,tipo==='patio'?.544:1.027,detalle,clave%3?mar:verde)
      if(detalle && abierto && clave%5===1)maceta(m,x+d*.27,a+.13,tipo==='patio'?.242:.718,.194)
      if(detalle && abierto && clave%7===1){
        const z=a+h-.165
        m.quad([x-d*.467,z,.167],[x+d*.467,z,.167],[x+d*.467,z-1.154,1.333],[x-d*.467,z-1.154,1.333],crema,M.cloth)
        paño(m,x,z-1.237,1.333,d*.935,.179,crema,M.cloth)
      }
    }
  }
  m.box(0,top-.08,.093,w,.173,.263,blanco,M.marble)
}

const manzanas=[
  [1181.17,1456.42,salmon,[9],[5,14,17]],
  [1193.5,1469.7,crema,[1,3],[4,5]],
  [1217.98,1486.63,0xe5e4d7,[3],[0,1,2],[6],{0:[[-7.443,'PATIO MIGUEL','NAVEROS']]}],
  [1212.64,1485.97,blanco,[5],[0,4]],
  [1220.39,1488.67,piedra,[2],[3]],
  [1216.59,1479.67,crema,[],[1,2]],
  [1235.64,1499.97,blanco,[3],[0,1,2],[],{
    3:[[-10.582,'PATIO MIGUEL','NAVEROS'],[10.494,'CALLE COTO','DE DOÑANA']],
    2:[[-5.546,'PATIO MIGUEL','NAVEROS']]}],
  [1234.38,1504.47,blanco,[2],[1,3]],
  [1242.13,1499.27,piedra,[],[0,7]]
]
const plano=[
  [1207.49,1465.96,salmon,[1],[0,3]],
  [1219.67,1478.52,blanco,[1],[2,3]],
  [1234.23,1487.97,crema,[1],[0,2,3]]
]

export function* frenteCostaSol(city){
  const real=city.survey,finca=fincasCentro(city),locales={}
  const torre=real?finca(1164.76,1441.83):finca(1166.2,1444.23)
  if(torre && !torre.facades){
    Object.assign(torre,{height:37.78,levels:12,rise:0})
    for(const i of real?[1,2,3]:[0,3])alzado(city,torre,i,tahiti,3.686)
  }
  for(const [id,[x,z,color,mar,patio,liso=[],placas]] of (real?manzanas:plano).entries()){
    const b=finca(x,z)
    if(!b)continue
    const p=contorno(b)
    b.costaSol={}
    for(const i of [...mar,...patio,...liso]){
      if(i>=p.length || frente(p,i).w<2.846)continue
      b.costaSol[i]=[mar.includes(i)?'mar':patio.includes(i)?'patio':'liso',liso.includes(i)?verde:color]
      alzado(city,b,i,viviendas,b.minHeight?0:3.537)
    }
    if(placas)b.placas=placas
    if(!real){
      const [l,r,kind,nombre]=[[5.581,11.203,'cafe','The Martínez Juice company'],
        [1.035,9.663,'pub','Plaza Market Playa'],[1.23,11.91,'food','La India Playa']][id]
      alta(city,b,1,l,r,kind,nombre,'',null,paseo)
    }
    for(const fila of b.facades?.values()||[])for(const t of fila){
      if(t.kind==='door'){t.modelo=porteria;continue}
      const zumo=t.title==='The Martínez Juice company'
      if(!zumo && t.title!=='Plaza Market Playa' && t.title!=='La India Playa')continue
      t.modelo=zumo?zumos:playa
      if(zumo){
        locales.zumo=t
        const a=Math.atan2(t.dz,t.dx),{x,ancho,fondo}=mostrador(t.r-t.l)
        city.solid(...offset(t.wall,x,fondo/2,a),ancho+.144,fondo,a,1.01)
      }else if(t.title==='Plaza Market Playa')locales.plaza=t
      else locales.india=t
      city.fixture(t.face,city.land.base(...t.wall)+3.152,.427)
    }
    yield
  }
  return locales
}
