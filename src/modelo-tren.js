import { M, Mesh } from './mesh.js'
import { letters } from './lettering.js'
import { mul, point, pose, TAU } from './math.js'
import { cochesTren } from './ruta-tren.js'

const rojo=0xd51b20,cereza=0x9c131e,blanco=0xfff9ef,marfil=0xe5e2d9
const carbon=0x252731,negro=0x161b23,oro=0xeeb452,acero=0xa9b1b8
const filas=[-1.34,-.42,.5,1.42]

function rueda(m,r){
  const aro=(x,a,b,h,c,mat=M.metal)=>m.tube([x,0,0],[x+h,0,0],a*r,b*r,c,mat,20)
  aro(-.118,.91,1,.04,carbon,M.rubber)
  aro(-.078,1,1,.156,negro,M.rubber)
  aro(.078,1,.91,.04,carbon,M.rubber)
  aro(.114,.68,.712,.012,acero,M.chrome)
  aro(.125,.63,.63,.013,rojo)
  aro(.137,.47,.47,.009,cereza)
  for(let i=0;i<8;i++){
    const a=TAU*i/8,y=Math.cos(a)*r*.461,z=Math.sin(a)*r*.461
    m.tube([.144,y,z],[.148,y,z],r*.086,r*.086,carbon,M.metal,7)
    m.tube([.144,y*.52,z*.52],[.157,y*.52,z*.52],.014,.014,oro,M.chrome,6)
  }
  aro(.142,.19,.157,.041,acero,M.chrome)
}

// Cubierta abombada con un pequeño vuelo alrededor del pasamanos.
function techo(m,y,z,l,w){
  const punto=(i,s)=>[i*w,y+.155*(1-i*i),z+s*l]
  for(let i=-1;i<.99;i+=.25){
    const a=punto(i,1),b=punto(i+.25,1),c=punto(i+.25,-1),d=punto(i,-1)
    m.quad(a,b,c,d,rojo,M.paint)
    for(const [u,v] of [[a,b],[c,d]])if(u[1]>y || v[1]>y)
      m.quad([u[0],y-.02,u[2]],[v[0],y-.02,v[2]],v,u,rojo,M.paint)
  }
  m.box(0,y-.057,z,w*2,.085,l*2,rojo,M.paint)
  m.box(0,y-.105,z,w*2+.01,.018,l*2+.01,cereza,M.paint)
  m.box(0,y-.121,z,w*1.94,.018,l*1.97,marfil,M.paint)
}

function bastidor(m,medida){
  const {ancho:w,largo:l,batalla}=medida
  m.box(0,.35,0,1.16,.22,l-.21,carbon,M.metal)
  m.box(0,.455,0,w-.058,.149,l,rojo,M.paint)
  m.box(0,.548,0,w-.134,.041,l-.06,carbon,M.rubber)
  for(const s of [-1,1]){
    m.box(s*(w/2-.022),.51,0,.026,.018,l,oro,M.metal)
    m.box(0,.327,batalla*s/2,w-.33,.097,.117,carbon,M.metal)
  }
}

function caldera(m,detalle){
  const tubo=(z,d,r,c,mat=M.metal)=>m.tube([0,1.098,z],[0,1.098,z+d],r,r,c,mat,24)
  tubo(-1.73,2.1,.495,blanco,M.paint)
  tubo(-1.82,.122,.508,carbon)
  tubo(-1.845,.027,.461,oro)
  tubo(-1.876,.032,.427,negro)
  for(const z of [-1.57,-1.02,-.16])tubo(z,.038,.504,cereza)
  // Chimenea y dos calderines de latón con caperuza roja.
  m.post(0,1.54,-1.283,.122,.204,carbon,M.metal,14,.159)
  m.post(0,1.649,-1.283,.619,.146,rojo,M.paint,14,.171)
  m.post(0,2.247,-1.283,.196,.17,negro,M.metal,16,.255)
  m.post(0,2.424,-1.283,.042,.261,oro,M.metal,16)
  m.post(0,2.465,-1.283,.024,.237,carbon,M.metal,16)
  for(const z of [-.685,-.086]){
    m.post(0,1.497,z,.211,.152,rojo,M.paint,14)
    m.ellipsoid(0,1.707,z,.158,.092,.158,rojo,M.paint,14,4)
    m.post(0,1.697,z,.037,.164,oro,M.chrome,14)
  }
  if(!detalle)return
  for(let i=0;i<16;i++){
    const a=i/16*TAU,x=.374*Math.cos(a),y=1.098+.374*Math.sin(a)
    m.tube([x,y,-1.872],[x,y,-1.898],.019,.015,oro,M.chrome,6)
  }
  tubo(-1.904,.031,.286,cereza)
  tubo(-1.917,.017,.24,blanco,M.paint)
  m.box(0,1.098,-1.93,.066,.473,.016,rojo)
  m.box(0,1.117,-1.93,.472,.065,.016,rojo)
  tubo(-1.95,.024,.074,oro,M.chrome)
  for(const s of [-1,1]){
    for(const z of [-1.566,-.86,-.077])m.post(s*.501,1.07,z,.296,.019,oro,M.metal)
    m.tube([s*.501,1.351,-1.566],[s*.501,1.351,.175],.027,.027,oro,M.chrome)
    m.box(s*.566,.771,-.791,.048,.097,1.81,blanco,M.paint)
    for(let i=0;i<6;i++)m.box(.492*s,1.064,-.81+.088*i,.033,.224,.029,acero,M.chrome)
  }
}

function maquina(m,detalle){
  const spec=cochesTren[0]
  bastidor(m,spec)
  caldera(m,detalle)
  m.box(0,.59,-1.879,1.82,.158,.137,rojo,M.paint)
  m.box(0,.317,-1.77,1.686,.177,.146,cereza,M.metal)
  m.box(0,.994,1,1.65,.878,1.737,blanco,M.paint)
  m.box(0,1.411,1,1.673,.044,1.76,carbon,M.metal)
  m.box(0,2.292,1,1.7,.12,1.8,blanco,M.paint)
  techo(m,cochesTren[0].techo,1,1,.938)
  m.box(0,2.634,1.177,1.253,.132,.804,marfil,M.paint)
  m.box(0,2.706,1.177,1.226,.034,.821,blanco,M.paint)
  for(const s of [-1,1]){
    for(const z of [.171,.98,1.841])m.box(.79*s,1.83,z,.086,.937,.079,carbon,M.metal)
    m.box(.831*s,.625,1,.02,.094,1.746,cereza,M.paint)
    m.box(s*.708,.715,-1.39,.413,.18,.904,rojo,M.paint)
    m.box(s*.713,.816,-1.769,.062,.197,.082,carbon,M.metal)
    m.tube([s*.708,.967,-1.706],[s*.708,.967,-1.879],.123,.133,carbon,M.metal,12)
    m.tube([s*.708,.967,-1.878],[s*.708,.967,-1.91],.122,.117,0xffefbd,M.lamp,16)
    m.post(s*.846,2.347,.186,.113,.108,carbon,M.metal,10)
    m.post(s*.846,2.46,.186,.14,.078,0xff9221,M.light,10,.056)
    if(!detalle)continue
    for(const z of [-spec.batalla/2,spec.batalla/2]){
      for(let j=0;j<12;j++){
        const a=j*Math.PI/12,b=a+Math.PI/12
        const p=(u,r,t)=>[s*u,.397+r*Math.sin(t),z+r*Math.cos(t)]
        m.quad(p(.577,.507,a),p(.93,.507,a),p(.93,.507,b),p(.577,.507,b),rojo,M.paint)
        m.quad(p(.93,.414,a),p(.93,.506,a),p(.93,.506,b),p(.93,.414,b),cereza,M.metal)
      }
    }
    m.box(s*.833,1.143,.989,.023,.386,.017,acero,M.metal)
    m.box(s*.846,1.346,.832,.042,.032,.19,carbon,M.metal)
    m.box(s*.836,1.118,1.415,.028,.245,.716,oro,M.metal)
    m.box(s*.858,1.118,1.415,.024,.203,.677,cereza,M.paint)
    letters(m,'ALMERÍA',[s*.874,1.111,1.415],[0,-s],.586,.148,blanco)
    m.tube([s*.794,2.123,.22],[s*1.013,2.033,.057],.025,.025,carbon,M.metal,6)
    m.box(s*1.013,1.958,.06,.105,.224,.071,carbon)
    m.box(s*1.013,1.964,.099,.085,.197,.014,acero,M.chrome)
    m.tube([s*.092,1.453,.091],[s*.671,1.546,.091],.016,.016,carbon,M.metal,5)
    m.box(s*.727,2.666,1.177,.089,.073,.68,carbon)
  }
  if(!detalle)return
  m.box(0,.54,-1.951,.715,.178,.028,carbon,M.metal)
  letters(m,'ALMERÍA',[0,.54,-1.97],[-1,0],.669,.151,blanco)
  m.box(0,2.265,.08,1.45,.214,.097,cereza,M.paint)
  letters(m,'TREN TURÍSTICO',[0,2.257,.024],[-1,0],1.306,.166,blanco,null,M.backlit)
  m.box(0,2.162,1.877,1.448,.187,.041,cereza)
  letters(m,'ALMERÍA',[0,2.162,1.903],[1,0],1.32,.161,blanco)
  m.box(0,1.239,.293,1.556,.424,.304,carbon)
  m.box(-.34,1.063,1.175,.626,.114,.514,carbon,M.leather)
  m.box(-.34,1.391,1.392,.632,.671,.12,carbon,M.leather)
  m.tube([-.34,1.263,.366],[-.34,1.431,.682],.053,.054,carbon,M.metal)
  m.tube([-.34,1.42,.68],[-.34,1.456,.705],.204,.204,negro,M.rubber,16)
}

function panel(m,s,z){
  m.box(0,.923,z,.053,.69,.886,blanco,M.paint)
  m.box(0,1.27,z,.071,.044,.889,acero,M.chrome)
  m.box(0,.62,z,.063,.078,.887,marfil,M.paint)
  m.box(.035*s,1.18,z+.337,.027,.039,.096,carbon,M.metal)
}

function vagon(m,detalle){
  bastidor(m,cochesTren[1])
  techo(m,cochesTren[1].techo,0,2.037,.98)
  for(const s of [-1,1]){
    m.box(0,.923,s*1.912,1.772,.737,.059,blanco,M.paint)
    m.box(0,1.292,s*1.912,1.792,.049,.075,acero,M.chrome)
    m.box(.749*s,.482,1.981,.226,.083,.035,0xf52719,M.lamp)
    m.box(.884*s,.529,0,.043,.152,3.951,rojo,M.paint)
    for(const z of [-1.872,-.018,1.847]){
      m.box(s*.819,1.763,z,.071,.969,.074,carbon,M.metal)
      m.box(s*.851,1.033,z,.09,.92,.123,blanco,M.paint)
      if(detalle)m.box(s*.818,2.09,z,.121,.149,.153,carbon,M.metal)
    }
    for(const [i,z] of filas.entries()){
      if(i===0 && s===1 && detalle)continue
      m.at(pose(s*.852,0,0),()=>panel(m,s,z-.048))
    }
    if(!detalle)continue
    for(const z of [-.462,1.377]){
      m.tube([s*.875,.927,z],[s*.888,.927,z],.081,.081,cereza,M.paint,10)
      m.tube([s*.887,.927,z],[s*.893,.927,z],.047,.047,oro,M.metal,10)
    }
    m.box(s*.715,.337,-1.394,.379,.061,.787,acero,M.metal)
    for(const d of [-1,1])m.box(s*.628,.488,-1.394+.307*d,.055,.317,.057,carbon,M.metal)
    m.box(s*.766,2.131,0,.114,.044,3.674,rojo,M.paint)
    for(const z of [-1.041,.891])m.box(s*.677,2.144,z,.072,.054,.514,0xffe6be,M.lamp)
  }
  for(const z of filas){
    m.box(0,1.18,z+.254,1.582,.502,.087,carbon,M.leather)
    if(!detalle)continue
    m.box(0,.927,z-.055,1.581,.114,.462,0x474346,M.leather)
    m.box(0,1.186,z+.203,1.524,.41,.035,0x51474a,M.leather)
    for(const s of [-1,1]){
      m.box(s*.662,.733,z,.082,.39,.118,carbon,M.metal)
      m.box(s*.74,1.209,z-.087,.058,.042,.524,carbon,M.rubber)
      m.post(s*.74,.97,z-.33,.235,.023,acero,M.metal,6)
    }
  }
  if(!detalle)return
  m.box(0,.951,1.949,1.52,.46,.042,cereza,M.paint)
  letters(m,'ALMERÍA',[0,1.015,1.976],[1,0],1.27,.236,blanco)
  letters(m,'TREN TURÍSTICO',[0,.836,1.977],[1,0],1.22,.119,oro)
  for(const z of [-1.878,-.018,1.849])m.box(0,2.143,z,1.74,.064,.08,carbon,M.metal)
}

function cristal(m){
  for(const s of [-1,1]){
    const x=s*.789
    m.quad([x,1.43,.2],[x,1.43,1.816],[x,2.24,1.816],[x,2.24,.2],0x526372,M.autoGlass,undefined,[s,0,0])
    const z=1.006+s*.839
    m.quad([-.794,1.4,z],[.794,1.4,z],[.794,2.247,z],[-.794,2.247,z],0x344656,M.autoGlass,undefined,[0,0,s])
  }
}

// Horquilla de enganche en los dos extremos. La barra central se orienta
// entre los bulones de coches consecutivos, también en pendiente.
function enganche(m){
  m.box(0,0,0,.115,.098,1,carbon,M.metal)
  for(const s of [-1,1]){
    m.box(0,.024,s*.419,.168,.132,.155,acero,M.metal)
    m.post(0,.067,s*.414,.071,.05,carbon,M.metal)
  }
}

function enganchado(a,b){
  const [x,y,z]=point(a,[0,.325,1.863]),[u,v,w]=point(b,[0,.325,-1.863])
  const h=Math.hypot(u-x,w-z)
  const barra=pose((u+x)/2,(y+v)/2,(w+z)/2,Math.atan2(x-u,w-z),Math.atan2(y-v,h))
  const largo=Math.hypot(h,v-y)
  for(let i=8;i<11;i++)barra[i]*=largo
  return barra
}

function ocupante(people,items,time,c,model,asiento,style){
  const [x,y,z]=point(model,asiento)
  people.draw(items,{x,y,z,yaw:c.yaw,style,speed:0},style,time,false,true)
}

const viajeros=[
  [[-.34,.876,1.088,4]],
  [[-.46,.738,filas[0],3],[.421,.738,filas[1],6],[-.439,.738,filas[2],1]],
  [[-.436,.738,filas[1],9],[.414,.738,filas[3],7]],
  [[-.42,.738,filas[0],5],[.436,.738,filas[2],8],[-.376,.738,filas[2],2]]
]

export class ModeloTren{
  constructor(renderer){
    const pieza=(fn,...args)=>{
      const m=new Mesh()
      fn(m,...args)
      return renderer.upload(m)
    }
    this.cabina=pieza(cristal)
    this.barra=pieza(enganche)
    this.hoja=pieza(panel,1,.443)
    this.sombra=pieza(m=>m.floor(0,.033,0,3.12,5.78,0x211c23,M.shade))
    this.modelos=[maquina,vagon].map((molde,i)=>({
      carroceria:pieza(molde,true),rueda:pieza(rueda,cochesTren[i].radio),
      lejano:pieza(m=>{
        molde(m,false)
        const {radio:r,batalla}=cochesTren[i]
        for(const z of [-batalla/2,batalla/2])m.tube([-.842,r,z],[.842,r,z],r,r,negro,M.rubber,9)
      })
    }))
  }
  draw(items,tren,people,time,camera){
    let anterior
    for(const [i,c] of tren.coches.entries()){
      const dist=Math.hypot(c.x-camera.eye[0],c.z-camera.eye[2])
      const model=pose(c.x,c.y,c.z,c.yaw,c.pitch,c.roll)
      if(anterior && dist<76)items.push({mesh:this.barra,model:enganchado(anterior,model),cast:true})
      anterior=model
      if(dist>159)continue
      const {carroceria,rueda,lejano}=this.modelos[i?1:0]
      items.push({mesh:dist<59?carroceria:lejano,model,vehicle:c,cast:dist<85})
      items.push({mesh:this.sombra,model,blend:true})
      if(dist>=59)continue
      if(i===0)items.push({mesh:this.cabina,model,blend:true})
      else items.push({mesh:this.hoja,model:mul(model,pose(.852,0,-1.831,-1.33*c.door)),cast:true})
      const {radio,batalla,ancho}=cochesTren[i]
      for(const s of [-1,1])for(const eje of [-1,1]){
        const x=(ancho/2-.157)*s,z=batalla*eje/2
        const local=pose(x,radio,z,(s<0?Math.PI:0)+(eje<0?c.giro:0),-s*tren.recorrido/radio)
        items.push({mesh:rueda,model:mul(model,local),vehicle:c,cast:dist<38})
      }
      if(dist<38 && !(camera.cabina && i===0))
        for(const plaza of viajeros[i])ocupante(people,items,time,c,model,plaza,plaza[3])
    }
  }
}
