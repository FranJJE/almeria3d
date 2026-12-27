import { M } from './mesh.js'
import { TAU, pose } from './math.js'
import { bulbs } from './portada-luces.js'
import { balaustres, blanco, cartel, cielo, noche, oro, plata, rojo, taquilla, tarima, verde } from './pista-feria.js'

const eje=25.94,radio=23.14,naranja=0xff7227

// El brazo pasa por delante del mástil rojo. El eje de cada góndola
// prolonga el brazo hacia el público y sostiene dos filas espalda con espalda.
function torre(m,w,d){
  tarima(m,w,d,rojo,oro)
  m.box(0,1.36,-1.774,4.413,1.826,4.712,noche,M.metal)
  for(const s of [-1,1]){
    m.tube([s*4.889,.667,-4.699],[s*.55,9.183,-1.634],.235,.218,rojo,M.metal,6)
    m.tube([s*4.89,.667,-.59],[s*.55,9.183,-1.634],.178,.23,oro,M.metal,6)
    const paso=(eje-2.28)/8
    for(let i=0;i<8;i++){
      const y=2.28+i*paso
      m.box(s*.833,y+paso/2,-1.694,.312,paso+.006,1.754,i===7?oro:rojo,M.metal)
      m.box(s*.83,y+paso/2,-.813,.095,paso-.018,.063,i%2?oro:blanco,M.lamp)
      for(const v of [-2.341,-1.036])for(const a of [0,paso/2])
        m.tube([s*.85,y+a,v],[-s*.85,y+a+paso/2,v],.086,.086,rojo,M.metal,5,false)
    }
    m.post(s*6.37,.465,d/2-.815,3.966,.097,rojo,M.metal,6)
    m.post(s*11.83,.482,d/2-.812,5.566,.113,rojo,M.metal,6)
    for(let i=0;i<3;i++)m.box(s*11.83,5.077+.303*i,d/2-.813,1.03,.22,.346,i===1?oro:blanco,M.lamp)
  }
  m.box(0,eje-1.621,-1.687,2.285,.892,2.162,naranja,M.metal)
  m.box(0,eje,-1.611,2.134,2.364,2.105,oro,M.metal)
  m.tube([0,eje,-3.216],[0,eje,.317],.748,.748,noche,M.metal,12)
  cartel(m,'GIGANT MAXX',0,4.452,d/2-.812,13.935,1.413,rojo)
  cartel(m,'GIGANT MAXX',0,9.978,-.583,8.514,1.119,naranja)
}

function detalle(m,w,d){
  balaustres(m,w,d,rojo,oro)
  taquilla(m,-9.428,d/2-2.189,-.327,rojo,blanco)
  for(const s of [-1,1]){
    m.box(s*6.376,2.19,d/2-.811,.483,3.281,.366,noche,M.metal)
    for(let i=0;i<12;i++){
      const y=.895+i*.25
      bulbs(m,s*6.376,y,d/2-.619,.458,.232,i%2?cielo:blanco)
    }
  }
  for(const v of [3.657,5.454])for(let i=0;i<24;i++){
    const u=i*.484-5.556
    m.box(u,.655,v,.467,.144,1.788,i%2?blanco:noche,M.metal)
  }
}

function palanca(m){
  for(const s of [0,Math.PI])m.at(pose(0,0,0,0,0,s),()=>{
    for(let i=0;i<8;i++){
      const y=i*radio/8,d=radio/8,c=i<2?oro:i<5?naranja:rojo
      m.box(0,y+d/2,0,.881,d,.664,c,M.metal)
      for(const j of [-1,1]){
        m.box(j*.477,y+d/2,0,.112,d,.738,c,M.metal)
        bulbs(m,0,y+d/2,j*.344,.814,d-.017,i%2?cielo:verde,.126)
        m.box(j*.542,y+d/2,0,.048,d,.16,blanco,M.lamp)
      }
    }
    m.tube([0,radio,-.517],[0,radio,1.587],.357,.357,noche,M.metal,9)
    m.tube([0,radio,-.558],[0,radio,-.504],.248,.248,cielo,M.lamp,8)
  })
  m.tube([0,0,-.416],[0,0,.559],1.28,1.28,oro,M.metal,16)
  m.tube([0,0,.565],[0,0,.652],1.09,1.09,noche,M.metal,16)
  for(const s of [-1,1]){
    m.tube([s*.605,-.692,.717],[-s*.605,.692,.717],.128,.128,s>0?cielo:verde,M.lamp,5)
  }
}

function gondola(m){
  m.box(0,-.199,0,.38,1.336,3.081,noche,M.metal)
  m.box(0,.485,0,.561,.139,3.164,oro,M.lamp)
  for(const s of [-1,1]){
    m.box(.311*s,-.682,0,.881,.182,3.052,rojo,M.metal)
    for(let i=0;i<4;i++){
      const v=.75*(i-1.5)
      m.box(.246*s,-.032,v,.173,1.193,.621,0xc52735,M.cloth)
      m.box(.462*s,-.497,v,.611,.218,.647,noche,M.cloth)
      for(const j of [-1,1]){
        m.tube([s*.278,.412,v+j*.232],[s*.714,-.176,v+j*.232],.054,.054,oro,M.metal,5,false)
      }
      m.box(.72*s,-.169,v,.078,.099,.542,oro,M.metal)
    }
    m.box(0,-.036,1.584*s,1.424,1.546,.151,rojo,M.metal)
    bulbs(m,0,0,s*1.669,1.281,1.31,verde,.137)
    m.box(s*.701,-.704,0,.086,.165,3.336,cielo,M.lamp)
  }
}

// La gravedad y el tirón del brazo hacen oscilar las dos góndolas en
// oposición. La fase es periódica y no depende del número de cámaras.
const fase=t=>t*TAU/9.862-.741
function* moviles(matriz,parte){
  parte(palanca,671,t=>matriz(0,eje,0,0,fase(t)))
  yield
  const punta=s=>t=>{
    const a=fase(t)+s
    return matriz(radio*Math.sin(a),eje-radio*Math.cos(a),3.051,0,.843*Math.sin(a-.317)-.183*Math.sin(2*a))
  }
  parte(gondola,671,punta(0),punta(Math.PI))
  yield
}

export const gigant={ancho:27.108,fondo:14.064,alto:50.236,alcance:671,estructura:torre,detalle,moviles}
