import { replantear } from './fincas.js'
import { numero, porton } from './huecos-tiendas.js'
import { contorno, frente, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { bounds, offset } from './math.js'
import { M, tint } from './mesh.js'

const cal=0xfffaef,crema=0xeed5b1,salmon=0xe19277,anil=0x1e4863
const hierro=0x403938,granate=0x91352e,teja=0xab5e45,miel=0xbc9567

function ventana(m,x,y,w,h,cerco,detalle,pico){
  const z=y+h/2
  paño(m,x,z,.024,w+.184,h+.17,cerco,M.marble)
  paño(m,x,z,.031,w,h,0x444349,M.window)
  m.box(x,y-.04,.08,w+.234,.084,.248,cerco,M.marble)
  if(pico)m.tri([x-w*.65,y+h+.056,.032],[x+w*.65,y+h+.056,.032],[x,y+h+.286,.032],cal,M.plaster)
  if(!detalle)return
  m.box(x,z,.048,.045,h,.05,cal,M.metal)
  reja(m,x,z,.123,w+.04,h+.044,cerco===cal?0xe8e5d6:hierro)
  for(const s of [-1,1])m.box(x,z+s*.24*h,.115,w+.049,.025,.054,hierro,M.metal)
}

function cortina(m,x,y,w,h,color,detalle){
  paño(m,x,y+h*.5,.126,w,h,0x393435)
  const n=detalle?Math.floor(w/.078):10
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    const col=i%2?cal:color
    const cae=h*(1-.37*Math.cos((i+.5-n*.5)/n*Math.PI))
    if(Math.abs(u-x)<.13*w)continue
    m.box(u,y+h-cae*.5,.146,w/n+.002,cae,.049,col,M.linen)
  }
  m.box(x,y+h+.052,.141,w+.122,.112,.127,hierro,M.metal)
}

function cochera(m,x,y,w,h,color,detalle){
  paño(m,x,y+h/2,.033,w,h,color,M.metal)
  if(detalle){
    const n=Math.floor(w/.112)
    for(let i=0;i<n;i++)m.box(x+w*((i+.5)/n-.5),y+h/2,.051,.035,h,.048,tint(color,1.3),M.metal)
    m.box(x+w*.293,y+1,.108,.103,.188,.071,hierro,M.metal)
  }
  for(const s of [-1,1])m.box(x+s*w/2,y+h/2,.078,.081,h,.09,tint(color,.74),M.metal)
}

function rejasPatio(m,b,city,detalle,ficha){
  const {color,cerco=cal,zocalo=0xceaf98,puerta=hierro,n,u,ventanas,pan=0,cancela,atico}=ficha
  const h=b.height
  return volumen(m,b,city,color,({i,x,z,w,yaw,base,wall})=>{
    wall()
    const l=-w*.5,r=w*.5
    m.box(0,h-.021,0,w+.022,.098,.159,cerco,M.marble)
    if(i!==pan)return
    const y=base+.032, hueco=u-w*.5
    if(zocalo){
      paño(m,0,y+.282,.011,w,.952,zocalo,ficha.azulejos?M.tile:M.plaster,[0,0,w/3.15,.312])
      paño(m,0,y+.744,.016,w,.061,cerco,M.marble)
    }
    const altura=ficha.remate||2.361
    if(cancela){
      const [x,width,c,rayas]=cancela
      cochera(m,l+x,y-.124,width,altura+.123,c,detalle)
      if(rayas)cortina(m,l+x,y,width-.249,altura-.096,granate,detalle)
    }
    if(n){
      porton(m,hueco,y,ficha.ancho||1.102,altura,detalle,puerta,ficha.forja)
      if(ficha.cortina)cortina(m,hueco,y,.996,altura-.038,ficha.cortina,detalle)
      if(ficha.pico)m.tri([hueco-.786,y+altura+.084,.052],[hueco+.786,y+altura+.084,.052],
        [hueco,y+altura+.457,.052],cal,M.plaster)
      numero(m,hueco,y+altura+(ficha.pico?.633:.317),n,anil)
      const suelo=city.land.base(...offset([x,z],hueco,.31,yaw))-city.land.base(b.cx,b.cz)
      m.box(hueco,suelo-.01,.149,1.227,.152,.358,0xd6c6b6,M.marble)
    }
    for(const [a,width=1.167,alto=1.233,base=1.073] of ventanas){
      ventana(m,l+a,y+base,width,alto,cerco,detalle,ficha.pico)
      if(detalle && ficha.flores && base<2)maceta(m,l+a,y,.368,.185,0xcd234c)
    }
    if(h>5.47){
      const bays=Math.max(2,Math.floor(w/2.366))
      for(let j=0;j<bays;j++){
        const a=l+(j+.5)*w/bays
        ventana(m,a,y+4.031,1.082,1.268,cerco,detalle)
        if(detalle && j===0 && ficha.persiana){
          m.box(a,y+4.916,.173,1.162,.866,.095,0xf2eee4,M.shutter)
        }
      }
      if(ficha.faja)m.box(0,y+3.478,.083,w+.018,.161,.203,cal,M.marble)
    }
    if(!detalle)return
    if(atico){
      reja(m,0,h+.467,.028,w-.149,.89,hierro)
      for(const v of [l+.079,r-.079])m.box(v,h+.451,0,.15,.872,.147,cal,M.plaster)
    }
    for(const dy of [0,.054])m.tube([l,y+3.093+dy,.093],[r,y+3.127+dy,.093],.014,.014,hierro,M.rubber,4)
    if(ficha.tubo){
      m.post(r-.131,y-.133,.116,h-y+.218,.066,0xc0b29e,M.metal,6)
      m.box(r-.436,y+1.538,.112,.28,.371,.086,cal,M.metal)
    }
    if(ficha.tejas){
      m.box(0,h-.077,.063,w,.122,.39,teja,M.plaster)
      const n=Math.ceil(w/.192)
      for(let i=0;i<n;i++){
        const a=l+w*(i+.5)/n
        m.tube([a,h-.031,-.112],[a,h-.111,.29],.071,.087,teja,M.plaster,6)
      }
    }
  })
}

// El portal se mide desde la izquierda de la misma pared que usa el plano.
// Las cuatro direcciones se ven en el patio, también al volver hacia el arco.
function casas(city,p,puertas){
  const busca=fincasCentro(city)
  return (centro,planta,h,ficha,entrada)=>{
    let b=centro && busca(...centro)
    if(centro && (!b || b.facades || b.plinth || b.holes || b.minHeight))return
    if(planta){
      const points=planta.map(q=>p(...q))
      if(b)replantear(city,b,points)
      else{
        city.addBuilding({points,type:'terrace',height:h},bounds(points))
        b=city.buildings.at(-1)
      }
    }
    const i=ficha.pan||0,f=frente(contorno(b),i)
    if(ficha.n){
      const t=alta(city,b,i,ficha.u-.51,ficha.u+.51,'door','',ficha.n,null,'Patio del Diezmo')
      if(!t)return
      const [lado,distancia]=entrada
      const access=offset(t.wall,lado,distancia,f.yaw)
      puertas.push({t,access})
    }
    b.height=h
    b.levels=h>5.47?2:1
    b.modelo=(m,b,city,detalle)=>rejasPatio(m,b,city,detalle,ficha)
  }
}

const rosa={n:'20',u:4.326,color:salmon,zocalo:0xdbcab9,pico:true,forja:true,puerta:cal,
  ventanas:[[1.325],[6.984],[9.78,.78,.847,1.486]],flores:true,tubo:true}
const coche={n:'1',u:4.748,color:cal,cerco:0xf0dfcf,zocalo:0xa98d81,puerta:anil,
  ventanas:[],cancela:[1.98,3.124,anil,true],faja:true}
const dos={n:'2A',u:4.59,color:0xffe6c1,cerco:0xe9ded7,zocalo:0xc79575,azulejos:true,
  ventanas:[[1.347],[7.34]],tubo:true,atico:true,cortina:granate}

export function* casasPatio(city,p){
  const puertas=[]
  const casa=casas(city,p,puertas)
  if(!city.survey){
    casa(null,[[2.668,7.208],[2.668,18.99],[11.52,18.99],[11.52,7.208]],4.309,rosa,[-.62,3.426])
    casa(null,[[-3.074,18.997],[-3.074,13.067],[-13.027,13.067],[-13.027,18.997]],6.297,coche,[.863,3.72])
    casa(null,[[-3.074,12.898],[-3.074,3.789],[-8.37,3.789],[-8.37,12.898]],3.82,dos,[.168,3.194])
    return puertas
  }

  // Al entrar, la casa rosa queda a la derecha y el cortinón rayado a la izquierda.
  casa([1680.4,-535],[[23.207,12.108],[23.207,23.971],[29.668,23.971],[29.668,12.108]],4.372,rosa,[-.916,3.06])
  casa([1676.3,-523.1],[[18.473,23.978],[18.473,18.104],[16.875,16.793],[14.622,16.793],[14.622,23.978]],6.302,
    {...coche,u:4.756},[-.932,3.364])
  casa(null,[[14.589,16.793],[5.159,16.793],[5.159,23.976],[14.589,23.976]],3.874,{...dos,u:2.846,
    ventanas:[[1.141,.968],[5.592],[8.249]]},[-2.615,2.079])
  casa([1677.2,-514.9],[[4.918,29.88],[15.623,29.88],[15.623,25.025],[4.918,25.025]],3.067,
    {color:0xf9ead0,cerco:0xe5c99e,zocalo:0xb2906a,ventanas:[[2.312,.943,.742,1.986],[9.31,.943,.742,1.986]],cancela:[6.342,3.171,0x645f55]})
  casa(null,[[24.881,25.069],[24.881,29.444],[28.886,29.444],[28.886,25.069]],3.055,
    {n:'21',u:3.568,color:cal,puerta:0x214835,cerco:cal,zocalo:0xe9d4c2,
      cancela:[1.521,2.651,0x225d42],ventanas:[]},[-.712,3.096])
  // Las tapias blancas y el portalón verde que dan a la plaza.
  casa([1696.7,-523.4],null,3.785,{color:cal,cerco:0xe7d8c3,zocalo:0xd9c8b7,
    cancela:[3.825,4.432,0x1d5838],ventanas:[[7.574,.548,.585,2.195]],tubo:true})
  yield
  casa([1673.8,-538.7],null,3.674,{n:'19',u:1.021,pan:2,color:0xf3ddbd,
    cerco:0xefe3d5,zocalo:0xac6d52,azulejos:true,ventanas:[[2.688,.971]],tejas:true},[.484,3.296])
  casa([1670,-542.1],null,6.615,{n:'18',u:3.342,pan:3,color:0xd79975,puerta:0x62402f,
    cerco:0xe6d4c3,zocalo:0xc48561,ventanas:[[1.273]],persiana:true,flores:true},[-1.297,3.534])
  casa([1666,-546.5],null,6.326,{n:'17',u:2.586,pan:3,color:crema,cerco:0xe4ccb0,
    zocalo:0xc99d71,ventanas:[[1.041,.846]],persiana:true,tubo:true},[-.656,3.246])
  casa([1662.6,-551.1],null,4.141,{n:'16',u:1.232,pan:2,color:0xf5ebd6,cerco:0xbfa382,
    zocalo:0xcfac92,ventanas:[[3.005,1.189]],tejas:true,azulejos:true},[1.345,3.885])
  casa([1657.8,-557.6],null,3.798,{n:'15',u:2.138,pan:2,color:0xf4ebd8,cerco:0xd5b18a,
    zocalo:0xb98865,ventanas:[[4.468]],forja:true,tubo:true},[-5.58,2.42])
  casa([1652,-554.9],null,5.935,{n:'14',u:2.325,pan:5,color:0xe6bb83,cerco:0xd5c4af,
    zocalo:miel,ventanas:[[.832,.8],[3.731,.812]],persiana:true},[-1.631,3.89])
  yield
  casa(null,[[10.498,-11.516],[16.219,-11.516],[16.219,-21.269],[10.498,-21.269]],3.636,
    {n:'13',u:3.053,color:0xf1d1b3,cerco:0xbfb3a7,zocalo:0xc18776,ventanas:[[1.222],[4.733,.868]],puerta:anil,tubo:true},[1.513,4.112])
  casa([1644.9,-545.9],null,6.175,{n:'12',u:1.924,pan:1,color:0xe6d7ce,cerco:0xe3c7ac,
    zocalo:0xd1bb9e,ventanas:[],puerta:anil},[1.92,4.281])
  casa(null,[[3.448,-7.577],[6.553,-7.577],[6.553,-11.307],[3.448,-11.307]],5.872,
    {n:'11',u:2.098,color:0xca7767,cerco:0xebdfd2,zocalo:0xae655b,ventanas:[[.767,.871]],puerta:miel,forja:true},[1.37,4.579])
  casa([1641.6,-539.9],null,3.84,{n:'10',u:1.039,pan:3,color:cal,cerco:0xddbea7,zocalo:0x9e7764,
    azulejos:true,puerta:cal,ventanas:[],atico:true},[1.576,3.52])
  casa([1637.9,-536.7],null,4.354,{n:'9',u:1.41,pan:0,color:0xe2c1ae,cerco:0xd5bb96,
    zocalo:0xb97868,puerta:miel,ventanas:[],atico:true},[1.704,4.427])
  return puertas
}
