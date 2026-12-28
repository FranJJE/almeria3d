import { mix, mul, point, pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { funcionTiteres } from './titeres.js'

const azul=0x1a465f,mar=0x247e7a,rojo=0xe44c32,teja=0xa03327,oro=0xffc545
const crema=0xffefcb,pelo=0x4c2b27,sombra=0x754028,negro=0x271f27,piel=0xf2a36d
const lana=0xfff1d8,blanco=0xfff9f0,cuerno=0xb5804b

function piernas(m){
  for(const s of [-1,1]){
    const x=s*.092
    m.ellipsoid(x,.066,.032,.081,.066,.128,pelo,M.iroko)
    m.post(x,.043,0,.143,.06,crema,M.plaster)
    m.post(x,.121,0,.059,.069,rojo,M.cloth)
    m.post(x,.157,0,.26,.061,azul,M.linen,10,.087)
    m.ellipsoid(x,.26,0,.069,.061,.071,azul,M.linen)
  }
  m.ellipsoid(0,.387,0,.175,.094,.132,azul,M.linen)
}

function chaleco(m){
  m.post(0,0,0,.294,.158,mar,M.linen,12,.169)
  m.ellipsoid(0,.276,0,.196,.073,.166,mar,M.linen)
  m.post(0,-.018,0,.07,.17,pelo,M.iroko,14)
  m.box(0,.016,.171,.071,.056,.017,oro,M.metal)
  m.box(0,.199,.166,.017,.278,.011,crema,M.linen)
  for(const y of [.104,.182,.258])m.ellipsoid(.046,y,.167,.017,.017,.013,oro,M.metal,7,4)
  m.post(0,.292,0,.084,.162,rojo,M.linen,14,.132)
  m.ellipsoid(.065,.319,.144,.063,.054,.054,teja,M.linen)
  m.tube([.081,.32,.151],[.146,.202,.163],.028,.051,rojo,M.linen)
  m.tube([.104,.32,.147],[.204,.269,.163],.021,.031,teja,M.linen)
}

function brazo(m){
  m.ellipsoid(0,0,0,.076,.073,.078,crema,M.linen)
  m.post(0,-.176,0,.174,.059,crema,M.linen,9,.072)
  m.ellipsoid(0,-.17,0,.063,.059,.059,piel,M.iroko)
  m.tube([0,-.162,0],[0,-.292,.063],.048,.043,piel,M.iroko,8)
  m.ellipsoid(0,-.298,.066,.058,.067,.053,piel,M.iroko)
  m.ellipsoid(0,-.265,.113,.034,.036,.027,piel,M.iroko,7,4)
}

function rostro(m){
  m.ellipsoid(0,.019,-.034,.201,.214,.177,pelo,M.iroko,14,9)
  m.ellipsoid(0,0,0,.198,.221,.189,piel,M.iroko,16,10)
  m.ellipsoid(0,-.109,.154,.059,.044,.023,negro,M.plaster)
  m.ellipsoid(0,-.125,.17,.036,.018,.012,rojo,M.plaster)
  for(const s of [-1,1]){
    m.ellipsoid(s*.192,-.023,0,.044,.058,.047,piel,M.iroko)
    m.ellipsoid(s*.15,.097,.012,.057,.127,.106,pelo,M.iroko)
    m.ellipsoid(s*.076,.039,.159,.052,.054,.031,blanco,M.plaster)
    m.ellipsoid(s*.076+.009,.04,.181,.028,.034,.018,negro,M.plaster)
    m.ellipsoid(s*.076+.017,.05,.198,.009,.009,.006,blanco,M.plain,6,4)
    m.tube([s*.048,.121,.155],[s*.115,.107,.127],.019,.016,pelo,M.iroko)
    m.ellipsoid(s*.118,-.046,.134,.043,.027,.014,0xdc7250,M.plaster)
    m.at(pose(s*.06,-.063,.174,0,0,-s*.304),()=>{
      m.ellipsoid(0,0,0,.075,.035,.038,pelo,M.iroko)
      m.ellipsoid(.069*s,.012,0,.026,.021,.022,pelo,M.iroko)
    })
  }
  m.ellipsoid(0,-.017,.193,.049,.043,.044,0xe68c5c,M.iroko)
}

function sombrero(m){
  m.post(0,-.013,0,.031,.277,0xe09b3f,M.iroko,24,.275)
  m.post(0,.013,0,.023,.278,oro,M.cloth,24)
  m.post(0,0,0,.164,.183,0xffce68,M.iroko,20,.147)
  m.post(0,.04,0,.052,.186,rojo,M.cloth,20,.169)
  m.post(0,.141,0,.017,.155,oro,M.cloth,20)
  m.tube([-.112,.036,.16],[-.196,.237,.148],.04,.009,mar,M.cloth,6)
  m.ellipsoid(-.133,.075,.132,.034,.032,.035,oro,M.metal)
}

function lomo(m){
  m.ellipsoid(0,0,0,.249,.143,.137,lana,M.plaster,13,7)
  const rizos=[[0,.038,.113],[.11,.031,.09],[-.112,.037,.091],[.166,-.022,.075],
    [-.166,-.023,.082],[-.072,-.046,.115],[.042,-.047,.113]]
  for(const s of [-1,1]){
    for(const [x,y,z] of rizos)m.ellipsoid(x,y,s*z,.072,.062,.047,blanco,M.plaster,7,4)
  }
  m.tube([-.186,.05,0],[-.273,.125,0],.024,.049,lana,M.plaster,7)
  m.ellipsoid(-.286,.133,0,.041,.046,.048,blanco,M.plaster,7,4)
}

function morro(m){
  m.tube([-.048,-.073,0],[.074,.159,0],.096,.092,lana,M.plaster,10)
  m.tube([.011,.028,0],[.034,.074,0],.117,.114,rojo,M.linen,12)
  m.post(.122,-.031,0,.063,.042,oro,M.metal,8,.021)
  m.ellipsoid(.123,.177,0,.139,.129,.135,blanco,M.plaster,12,8)
  m.ellipsoid(.247,.144,0,.083,.061,.086,0xe9b18b,M.iroko,10,6)
  m.tube([.197,.114,0],[.182,.016,0],.052,.012,lana,M.plaster)
  for(const s of [-1,1]){
    const z=.078*s
    m.tube([.024,.182,z],[0,.126,.213*s],.026,.041,lana,M.plaster)
    m.ellipsoid(.014,.158,.17*s,.035,.041,.064,0xe9a07b,M.plaster,8,4)
    m.ellipsoid(.168,.198,.117*s,.039,.045,.02,pelo,M.plaster)
    m.ellipsoid(.18,.211,.134*s,.012,.013,.008,blanco,M.plain,6,4)
    m.ellipsoid(.318,.161,z*.552,.006,.012,.014,sombra,M.plaster,6,4)
    m.tube([.086,.263,z],[.051,.367,z*1.234],.044,.027,cuerno,M.iroko)
    m.tube([.051,.367,z*1.234],[-.046,.423,z*1.238],.027,.007,cuerno,M.iroko)
  }
}

function pata(m){
  m.ellipsoid(0,-.042,0,.049,.083,.048,lana,M.plaster)
  m.post(0,-.238,0,.191,.026,blanco,M.plaster,7,.044)
  m.ellipsoid(0,-.157,0,.034,.041,.033,lana,M.plaster,7,4)
  m.post(.009,-.281,0,.071,.045,pelo,M.iroko,8,.03)
}

function campana(m){
  m.post(0,-.208,0,.153,.104,oro,M.metal,12,.044)
  m.post(0,-.224,0,.029,.127,oro,M.metal,12,.114)
  m.ellipsoid(0,-.231,0,.036,.034,.034,0xe37c26,M.metal,7,4)
  m.post(0,-.066,0,.081,.013,negro,M.metal,6)
}

export function mallasTiteres(renderer){
  const mallas={}
  for(const [nombre,figura] of Object.entries({piernas,chaleco,brazo,rostro,sombrero,lomo,morro,pata,campana})){
    const m=new Mesh()
    figura(m)
    mallas[nombre]=renderer.upload(m)
  }
  const hilo=new Mesh()
  hilo.post(0,0,0,1,.004,0x51402c,M.iroko,4)
  mallas.hilo=renderer.upload(hilo)
  return mallas
}

// El reloj y los tres toques bastan para reconstruir todas las poses.
// Ni una segunda cámara ni la pasada de sombras avanzan la función.
export function dibujarTiteres(world,list,camera){
  const {x,z,base}=world.city.titeres
  const {time=0,eye}=camera
  const d=(eye[0]-x)**2+(eye[2]-z)**2
  if(d>45**2)return
  const poner=(nombre,local)=>{
    list.push({mesh:world.mallasTiteres[nombre],model:mul(base,local),cast:nombre!=='hilo'})
    return local
  }
  const suspender=(figura,anclaje)=>{
    if(d>16**2)return
    const [u,h,v]=point(figura,anclaje)
    const matriz=pose(u,h,v)
    matriz[5]=2.115-h
    poner('hilo',matriz)
  }
  const f=funcionTiteres(time,camera.titeres)
  // Los pies se quedan sobre el piso al inclinar el tronco para saludar.
  const cuerpo=poner('piernas',pose(-1.11,0,.088,-.217))
  const flexion=-.549*f.saludo+.092*f.sorpresa
  const torso=poner('chaleco',mul(cuerpo,pose(0,.388,0,-.309*f.sorpresa,flexion)))
  const cabeza=poner('rostro',mul(torso,pose(0,.553,0,-.084+.071*Math.sin(time*1.632),
    .267*f.sorpresa-.184*f.saludo,.043*Math.sin(time*2.813))))
  for(const s of [-1,1]){
    const giro=s<0?-.374+f.saludoMano-.976*f.sorpresa:.696+f.saludoMano+1.251*f.sorpresa
    const mano=poner('brazo',mul(torso,pose(s*.193,.269,0,0,-.292,giro)))
    suspender(mano,[0,-.304,.083])
  }
  const [u,h,v]=point(cabeza,[0,.15,0]),{s,alto,giro}=f.sombrero
  const gorro=poner('sombrero',pose(mix(u,1.337,s),mix(h,1.061,s)+alto,mix(v,-.084,s),
    -.23*(1-s),flexion*(1-s),giro+.059))
  suspender(gorro,[0,.159,0])
  const c=f.cabra
  const centro=poner('lomo',pose(c.x,c.y+.329,.108,-Math.PI*c.vuelta,0,c.giro))
  const cabezaCabra=poner('morro',mul(centro,pose(.182,.034,0,-.394,.014,c.cuello)))
  suspender(centro,[-.175,.093,0])
  suspender(cabezaCabra,[.139,.258,0])
  for(const lado of [-1,1])for(const eje of [-1,1]){
    const giro=c.patas*(.778*eje+.146*lado)-c.giro
    poner('pata',mul(centro,pose(.146*eje,-.048,lado*.086,0,0,giro)))
  }
  poner('campana',pose(.021,1.839,.557,0,0,f.campana))
}
