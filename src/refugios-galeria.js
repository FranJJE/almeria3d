import { M, tint } from './mesh.js'
import { clamp, pose, random } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pabellones } from './refugios-pasarela.js'
import { camara } from './refugios-salas.js'

// Una sección visitable del eje del Paseo. La boca de cada ramal abre
// tanto el banco de piedra como el muro y el plano de colisiones.
// Algo más de dos metros entre muros, con holgura para girar la cámara
// sobre las banquetas. Los ramales conservan el fondo visitable.
const ancho=1.124,exterior=ancho+4.06,arranque=1.976,flecha=.514
const hilo=arranque+flecha-.042
const ramas=[
  [192,1,'plano'],[132,-1,'despensa'],[72,1,'galeria'],
  [0,-1,'langle'],[-66,1,'enfermeria'],[-144,-1,'quirofano'],[-192,1,'plano']
]
const hormigon=0x9b9e9c,cal=0xb8b7ae,roca=0x79796d,hierro=0x383832
const inclinada=.368,descanso=1.6,peldaño=.18,inicio=228,medio=inicio+25*inclinada
const zPeldaño=i=>inicio+i*inclinada+(i>=25?descanso:0)
const lucernario=zPeldaño(37),altoBoca=z=>z>0?13.16:12.226

function cota(x,z){
  const v=Math.abs(z)
  if(v<=inicio)return 0
  if(v>=248)return 9
  const proyeccion=v-inicio-clamp(v-medio,0,descanso)
  return peldaño*clamp(Math.ceil(proyeccion/inclinada-1e-8),0,50)
}

function techo(x,z){
  if(Math.abs(z)>=lucernario)return altoBoca(z)
  const u=Math.abs(x)
  if(u>ancho)return 2.934
  return cota(x,z)+arranque+flecha*Math.sqrt(1-(u/ancho)**2)
}

const nArco=14
function arco(i,v,a){
  const g=i*Math.PI/nArco
  return [-ancho*Math.cos(g),a+arranque+flecha*Math.sin(g),v]
}

function boveda(m,s,t,y,h,tono){
  for(let i=0;i<nArco;i++){
    const c=tint(tono,[.967,.951,1,.98,1.02][i%5])
    m.quad(arco(i,t,h),arco(i,s,y),arco(i+1,s,y),arco(i+1,t,h),c,M.plaster,
      [0,i*.083,(t-s)*.361,(i+1)*.083])
  }
}

// Canal central, dos conductores y luminarias protegidas con rejilla.
function luminaria(m,z,cota){
  const y=cota+hilo
  m.box(0,y-.028,z,.242,.043,.461,hierro,M.metal)
  m.box(0,y-.116,z,.142,.127,.352,0xffefbf,M.light)
  for(const s of [-1,1]){
    m.box(s*.085,y-.118,z,.012,.162,.024,hierro,M.metal)
    m.box(0,y-.127,z+s*.181,.182,.164,.021,hierro,M.metal)
    m.box(s*.084,y-.196,z,.016,.018,.392,hierro,M.metal)
  }
}

function tubo(m,a,b){
  m.tube(a,b,.038,.038,hierro,M.metal,6,false)
}

// Los últimos peldaños quedan bajo el lucernario del pabellón.
// Se pasa de la bóveda de hormigón a este hueco sin cortar la baranda.
function boca(m,roof,s,t,y,lado){
  const alto=altoBoca(lado),d=t-s,z=(s+t)/2
  for(let i=0;i<nArco;i++){
    const a=arco(i,s,y),b=arco(i+1,s,y)
    m.quad(a,b,[b[0],alto,s],[a[0],alto,s],0x643e32,M.metal)
  }
  for(const signo of [-1,1]){
    const x=ancho*signo,vidrio=signo<0||lado<0
    const base=9.087
    m.quad([x,y,s],[x,9,t],[x,base,t],[x,base,s],0xb8a789,M.plaster,[0,0,d*.37,.8],[-signo,0,0])
    m.at(pose(x,0,z,signo*Math.PI/2),()=>{
      paño(m,0,(base+alto)/2,0,d,alto-base,vidrio?0x637b7d:0xe3dbc8,vidrio?M.glass:M.plaster)
      if(vidrio){
        for(let i=0;i<=4;i++)m.box((i-2)*d/4,(alto+base)/2,.019,.027,alto-base,.029,0xa9aea4,M.chrome)
        m.box(0,base,.037,d,.049,.061,0xa9aea4,M.chrome)
        m.box(0,base+1.179,.027,d,.042,.034,0xb6bfb8,M.metal)
      }else for(let i=1;i<=6;i++)
        paño(m,0,9+.603*i,.011,d,.011,0xb9ad96,M.plaster)
    })
    m.tube([x*.881,y+.95,s],[x*.881,9.95,t],.035,.035,0xacc93f,M.metal,8,false)
    for(let i=0;i<=3;i++){
      const v=s+i*d/3,h=y+i*(9-y)/3
      m.tube([x,h+.849,v],[x*.881,h+.949,v],.019,.019,0x979e99,M.chrome,5,false)
    }
  }
  roof.box(0,alto+.031,z,2*ancho,.061,d,0xc0d1cf,M.glass)
  roof.box(ancho-.193,alto-.031,z,.233,.062,d,0xffefcf,M.light)
  for(let i=-1;i<=1;i++)roof.box(0,alto-.047,z+i*d/3,2*ancho,.082,.046,0x696b64,M.metal)
}

function tramo(m,roof,s,t,y,h){
  boveda(roof,s,t,y,h,hormigon)
  for(const lado of [-1,1]){
    const x=ancho*lado
    m.quad([x,y,s],[x,h,t],[x,h+arranque,t],[x,y+arranque,s],
      0xaca99e,M.plaster,[0,0,(t-s)/3,.687],[-lado,0,0])
    const bar=x-.147*lado
    tubo(m,[bar,y+.91,s],[bar,h+.91,t])
    const n=Math.ceil((t-s)/2.01)
    for(let i=0;i<=n;i++){
      const v=s+(t-s)*i/n,alto=y+(h-y)*i/n
      tubo(m,[x,alto+.824,v],[bar,alto+.906,v])
    }
    const cable=lado*.106
    m.tube([cable,y+hilo,s],[cable,h+hilo,t],.014,.014,hierro,M.metal,5,false)
  }
  luminaria(m,(t+s)/2,(y+h)/2)
}

// La flecha apunta hacia la escalera más próxima. En el giro del muro
// derecho el eje X de la placa coincide con el Z de la galería.
function salida(m,lado,y,z,sentido){
  m.at(pose(lado*(ancho-.024),y,z,lado*Math.PI/2),()=>{
    const dir=lado*sentido
    paño(m,0,0,0,.92,.294,0x235341,M.metal)
    letters(m,'SALIDA',[-dir*.119,0,.012],[1,0],.572,.162,0xe9f9e3,null,M.backlit)
    paño(m,.269*dir,0,.014,.134,.033,0xe3ffe9,M.light)
    m.tri([.414*dir,0,.017],[.307*dir,-.079,.017],[.307*dir,.079,.017],0xe3ffe9,M.light,[0,0,1])
  })
}

// Dos tiradas de veinticinco huellas, con un rellano a media altura.
// cota() toma las mismas medidas para los pies y la altura de la cámara.
function escalera(m,roof,r,lado){
  const fin=medio+descanso,yBoca=cota(0,lucernario)
  for(const [s,t,y,h] of [[inicio,medio,0,4.5],[medio,fin,4.5,4.5],[fin,lucernario,4.5,yBoca]])
    tramo(m,roof,s,t,y,h)
  boca(m,roof,lucernario,248,yBoca,lado)
  for(let i=0;i<50;i++){
    const s=zPeldaño(i),t=zPeldaño(i+1),y=peldaño*(i+1)
    m.floor(0,y,(s+t)/2,ancho*2,t-s,0xc0ad96,M.marble,[0,0,1.55,(t-s)/2])
    paño(m,0,y-peldaño/2,s,ancho*2,peldaño,0x806f60,M.plaster)
    m.floor(0,y+.004,s+.036,ancho*2,.056,i%25===0?0xeabc78:roca,M.rubber)
  }
  for(const s of [-1,1])r.block(s*(ancho+exterior)/2,238*lado,exterior-ancho+.25,20)
  for(const s of [-1,1])salida(m,s,6.095,medio+.8,1)
}

// Las bancadas se interrumpen en las cámaras y junto a las escaleras.
function lateral(m,r,lado,s,t,rng){
  const x=lado*ancho,d=t-s,z=(s+t)/2
  r.block(lado*(ancho+exterior)/2,z,exterior-ancho,d)
  const n=Math.ceil(d/4.83)
  for(let i=0;i<n;i++){
    const v=s+i*d/n,w=s+(i+1)*d/n
    m.quad([x,0,v],[x,0,w],[x,arranque,w],[x,arranque,v],tint(hormigon,.893+.147*rng()),
      M.plaster,[0,0,d/n*.284,.613],[-lado,0,0])
    if(i)m.box(x,1.035,v,.027,1.872,.017,roca,M.plaster)
  }
  m.box(x,arranque-.031,z,.024,.059,d,0xb3b6ad,M.plaster,false)
  const a=s+.374,b=t-.374
  if(b-a<1.6)return
  const xBanco=x-lado*.174
  r.block(xBanco,z,.364,b-a,.465)
  m.box(xBanco,.205,z,.344,.41,b-a,roca,M.plaster,false)
  const losas=Math.ceil((b-a)/2.88),l=(b-a)/losas
  for(let i=0;i<losas;i++)m.box(xBanco,.43,a+(i+.5)*l,.366,.071,l-.004,tint(cal,.78+rng()*.145),M.plaster,false)
}

function central(m,roof,r){
  const rng=random(1937)
  const suelo=0xaaa79f
  for(let v=-228;v<228;v+=6){
    m.floor(0,0,v+3,2*ancho,6,suelo,M.plaster,[0,0,1.24,2.4])
    boveda(roof,v,v+6,0,0,tint(hormigon,.89+rng()*.161))
    luminaria(m,v+3,0)
    for(let i=0;i<4;i++)m.box(0,hilo+.014,v+i*1.5,.249,.029,.043,hierro,M.metal)
    if(v%24===0){
      const lado=v%48===0?1:-1
      m.at(pose(lado*(ancho-.042),1.365,v+3.782,lado*Math.PI/2),()=>{
        paño(m,0,0,0,.481,.434,0xd4c09a,M.plaster)
        letters(m,String((228-v)/6),[0,0,.011],[1,0],.369,.326,0x7b4335)
      })
    }
  }
  for(const lado of [-1,1]){
    for(const z of [38,111,203])salida(m,z===111?lado:-lado,1.732,z*lado,lado)
    const cable=lado*.106
    m.box(cable,hilo,0,.022,.021,456,hierro,M.metal)
    let s=-228
    for(const [z,sentido,tipo] of ramas.slice().reverse()){
      if(sentido!==lado)continue
      lateral(m,r,lado,s,z-3,rng)
      s=z+3
      camara(m,roof,r,z,lado,tipo,ancho,exterior)
    }
    lateral(m,r,lado,s,228,rng)
  }
}

function plano(g){
  g.fillStyle='#be9a69'
  for(const s of [-1,1]){
    for(let i=0;i<50;i++)g.fillRect(-ancho,s*zPeldaño(i),ancho*2,.084)
  }
  g.fillStyle='#61efb3'
  g.fillRect(-1.85,-259.68,3.7,.82)
  for(const [v,s] of ramas){
    g.fillStyle='#e7c889'
    g.fillRect(s*ancho-.175,v-.175,.35,.35)
  }
}

function dibujar(m,r,roof,tiles,vidrio){
  central(m,roof,r)
  for(const s of [-1,1]){
    const giro=pose(0,0,0,s===1?0:Math.PI)
    m.at(giro,()=>roof.at(giro,()=>escalera(m,roof,r,s)))
  }
  pabellones(m,r,roof,vidrio,ancho)
  r.person(ancho+.608,193.185,1.677,3)
  r.person(-ancho-1.199,-.814,-1.69,4)
}

export const galeriaRefugios={
  name:'Refugios de la Guerra Civil',label:'Refugios',title:'Galería del Paseo de Almería',
  w:exterior,d:260,h:13.21,glazed:true,stacked:true,level:cota,ceiling:techo,
  entry:[0,257.662,0,.198,9],exit:[0,259.31],exitAt:(u,v)=>v>257?0:v< -257?1:null,
  exitLabels:['Salir a Manuel Pérez García','Salir a General Tamayo'],
  arrivals:{GaleriaRefugios:[-.289,215.83,.011,.033],Despensa:[.265,132,-Math.PI/2,.083],
    Quirofano:[.265,-144,-Math.PI/2,.073]},
  draw:dibujar,drawPlan:plano
}
