import { M } from './mesh.js'
import { pose } from './math.js'
import { bulbs } from './portada-luces.js'
import { azul, blanco, cartel, cielo, noche, oro, plata, rojo, taquilla, tarima, verde } from './pista-feria.js'
import { circuito } from './via-feria.js'

const lima=0xaac536,amarillo=0xffce38,pino=0x218172,crema=0xfff1b1

function carriles(m,via,columna,carril,luz){
  let anterior
  const {muestras}=via
  for(const [i,p] of muestras.entries()){
    const q=muestras[(i+1)%muestras.length]
    for(const s of [-1,1]){
      const a=p.local(0,0,s*.533),b=q.local(0,0,s*.533)
      m.tube(a,b,.087,.087,carril,M.metal,5,false)
      const u=p.local(0,-.183,s*.423),v=q.local(0,-.183,s*.423)
      m.quad(u,v,b,a,luz,M.bulbs,[0,0,6,1])
    }
    m.tube(p.local(0,-.272,0),q.local(0,-.272,0),.118,.118,carril,M.metal,5,false)
    if(i%4)continue
    for(const s of [-1,1]){
      const a=p.local(0,-.174,s*.862),b=[a[0],.573,a[2]]
      m.tube(b,a,.093,.093,columna,M.metal,5,false)
      if(anterior && p.y>3.76 && anterior.y>3.76){
        m.tube(b,anterior.local(0,-.25,s*.862),.057,.057,columna,M.metal,4,false)
        m.tube(anterior.local(0,.66-anterior.y,s*.862),a,.047,.047,columna,M.metal,4,false)
      }
    }
    m.tube(p.local(0,-.193,-.94),p.local(0,-.193,.94),.108,.108,columna,M.metal,5,false)
    anterior=p
  }
}

function refuerzos(m,via,color){
  for(const [i,p] of via.muestras.entries()){
    for(const s of [-1,1]){
      m.tube(p.local(0,-.011,s*.511),p.local(0,-.272,0),.046,.046,color,M.metal,4,false)
      if(p.z!==-6.48 || Math.abs(p.yaw)>.055)continue
      const q=via.muestras[i+1]
      m.tube(p.local(0,1.157,s*.962),q.local(0,1.157,s*.962),.04,.04,plata,M.metal,4,false)
      if(i%2===0)m.tube(p.local(0,-.106,s*.962),p.local(0,1.17,s*.962),.034,.034,plata,M.metal,4,false)
    }
  }
}

function vagon(m,c){
  m.box(0,.338,0,1.954,.366,1.457,noche,M.metal)
  for(const s of [-1,1]){
    for(const q of [-1,1])m.tube([s*.568,.212,q*.434],[s*.568,.212,q*.627],.142,.142,0x423e44,M.rubber,7)
    m.box(-.135,.743,s*.711,1.871,.719,.115,c,M.metal)
    m.box(-.135,1.117,s*.708,1.892,.066,.148,oro,M.lamp)
    m.box(-.135,.533,s*.773,1.349,.089,.044,blanco,M.lamp)
    m.box(-.436,.683,s*.323,.527,.292,.501,0x603231,M.cloth)
    m.box(-.797,1.104,s*.321,.195,1.074,.607,noche,M.cloth)
    m.box(.238,1.022,s*.521,.071,.577,.069,plata,M.metal)
  }
  m.box(.246,1.284,0,.115,.095,1.11,oro,M.metal)
  m.box(-.954,.821,0,.195,.972,1.451,c,M.metal)
  m.at(pose(.892,.806,0,0,0,-.382),()=>m.box(0,0,0,.4,.768,1.523,c,M.metal))
  m.box(1.113,.724,0,.194,.117,1.604,plata,M.chrome)
  for(const s of [-1,1])m.box(1.053,.965,s*.48,.139,.149,.297,blanco,M.lamp)
}

function montana(nombre,ancho,cota,estructura,rail,luz,coches){
  let via
  const frente=9.51
  function armazon(m,w,d){
    via=circuito(w,cota)
    tarima(m,w,d,estructura,luz)
    carriles(m,via,estructura,rail,luz)
    for(const s of [-1,1]){
      const x=s*5.435
      m.post(x,.51,frente,4.264,.11,estructura,M.metal,6)
      const u=s*(w/2-1.42)
      m.post(u,.52,frente,6.725,.093,estructura,M.metal,6)
      for(let j=0;j<4;j++)m.post(u,1.77+j*1.185,frente,.587,.112,oro,M.lamp,6)
      for(let j=0;j<5;j++){
        m.at(pose(u,7.144,frente,j*.82),()=>{
          m.tube([0,0,0],[.208,.955,0],.059,.082,plata,M.metal,5,false)
          m.ellipsoid(.205,.952,0,.158,.152,.142,blanco,M.lamp,5,3)
        })
      }
    }
    cartel(m,nombre,0,4.664,frente,11.685,1.565,estructura)
  }
  function detalle(m,w,d){
    refuerzos(m,via,rail)
    taquilla(m,w/2-3.746,8.817,0,pino,crema)
    for(const s of [-1,1]){
      m.box(0,1.554,frente*s,w-.853,.073,.092,plata,M.metal)
      m.box(0,.919,frente*s,w-.87,.32,.067,rail,M.metal)
      for(let i=0;i<36;i++){
        const u=(w-.85)*(i/36-.5)
        m.post(u,.57,frente*s,1.018,.041,estructura,M.metal,4)
        bulbs(m,u+.503,.926,(frente+.059)*s,.864,.225,i%3?oro:verde)
      }
      m.at(pose((w/2-.549)*s,0,0,Math.PI/2),()=>{
        for(let i=-9;i<=9;i++)m.post(i,.561,0,1.018,.041,estructura,M.metal,4)
        m.box(0,1.555,0,d-.821,.071,.076,plata,M.metal)
        m.box(0,.905,0,d-.821,.114,.067,rail,M.metal)
      })
    }
  }
  function* moviles(matriz,parte){
    const {carro,tiempo}=via
    for(const [i,c] of coches.entries()){
      parte(m=>vagon(m,c),285,t=>matriz(...carro(t+tiempo*i/coches.length)))
      yield
    }
    via=null
  }
  return {ancho,fondo:20,alto:cota+1.79,alcance:431,estructura:armazon,detalle,moviles}
}

export const raton=()=>montana('RATÓN VACILÓN',45,12.137,lima,plata,crema,[rojo,azul,amarillo,pino])
export const jet=()=>montana('JET STAR',38.125,8.829,amarillo,pino,cielo,[azul,rojo,pino])
