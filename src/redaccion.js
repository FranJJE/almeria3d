import { edicion, portadas } from './boletin.js'
import { estudio } from './estudio-radio.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { postal } from './postales.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=8.49,d=10.72,h=3.48
const blanco=0xf8f7ef,aluminio=0xc4cdcf,tinta=0x202c38,azul=0x21496a,rojo=0xba2433,caoba=0x803e32

function envolvente(techo,suelo){
  suelo.floor(0,0,0,w*2,d*2,0xd1cdc3,M.porcelain,[0,0,2*w/.605,2*d/.605])
  techo.box(0,h+.075,0,2*w,.146,2*d,blanco,M.plaster)
  for(const s of [-1,1]){
    techo.box(0,h/2,s*d,w*2,h,.193,s<0?azul:blanco,M.plaster)
    techo.box(s*w,h/2,0,.172,h,d*2,blanco,M.plaster)
    techo.box(s*(w-.094),.071,0,.044,.142,d*2,0x787777,M.metal)
    for(let i=0;i<5;i++){
      const z=8.665-i*2.628
      techo.at(pose(s*(w-.099),1.966,z,s*Math.PI/2),()=>{
        paño(techo,0,0,0,2.389,1.874,0x7d8d96,M.metal)
        paño(techo,0,0,.016,2.264,1.759,0x9eb7c0,M.window)
        for(const x of [-.376,.376])techo.box(x,0,.047,.061,1.796,.073,blanco,M.metal)
        const alto=i%2?.791:.436
        paño(techo,0,.921-alto/2,.095,2.369,alto,0xe3e3da,M.shutter)
        techo.box(0,-.952,.064,2.494,.063,.17,aluminio,M.marble)
      })
    }
    techo.box(s*(w-.099),1.735,-7.11,.121,3.456,7.199,azul,M.cloth)
  }
  // Falso techo registrable, rejillas circulares y filas de fluorescentes.
  for(let i=-13;i<=13;i++)techo.box(.611*i,h-.006,0,.014,.017,2*d,aluminio,M.metal)
  for(let j=-17;j<=17;j++)techo.box(0,h-.006,.611*j,2*w,.017,.014,aluminio,M.metal)
  for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){
    const x=3.055*i,z=3.055*j
    if(j>=-1 && i%2===0 && j%2===0){
      techo.post(x+.309,h-.047,z+.305,.048,.221,aluminio,M.metal,16)
      techo.post(x+.309,h-.056,z+.305,.021,.176,0x646e72,M.metal,16)
      techo.post(x+.309,h-.067,z+.305,.021,.123,blanco,M.metal,16)
    }else{
      techo.box(x,h-.042,z+.306,1.213,.094,.595,aluminio,M.metal)
      for(let k=-1;k<=1;k++)techo.box(x,h-.094,z+.306+k*.173,1.135,.027,.117,j< -1?0xc0e7fd:0xfffce9,M.light)
    }
  }
}

function planta(m,r,x,z){
  r.block(x,z,.688,.688,1.479)
  m.post(x,0,z,.55,.177,0x993c36,M.porcelain,11,.27)
  m.post(x,.552,z,.021,.259,0x49332b,M.plaster,11)
  for(let i=0;i<13;i++){
    const a=2.4*i,y=.934+i*.037
    m.at(pose(x,0,z,a),()=>{
      m.tube([0,.561,0],[.191,y,0],.011,.008,0x45653a,M.plain,4,false)
      const c=[0x639a4b,0x38694a,0x4c8144][i%3]
      m.quad([.05,y-.192,0],[.238,y+.044,.112],[.458,y-.037,0],[.22,y,-.092],c,M.cloth)
    })
  }
}

// Las dos placas quedan sobre el marco, como en la entrada a la redacción.
function entrada(m,r){
  const z=6.441
  for(const s of [-1,1]){
    const x=s*5.031
    r.block(x,z,7.034,.26)
    m.box(x,h/2,z,7.027,h,.177,blanco,M.plaster)
    m.box(s*1.516,1.246,z,.133,2.492,.264,caoba,M.iroko)
    m.box(x,.076,z,6.918,.153,.236,aluminio,M.metal)
    const u=s*5.269
    m.box(u,1.756,z+.12,3.66,1.908,.084,tinta,M.metal)
    postal(m,s>0?1:6,u,1.756,z+.172,3.546)
    planta(m,r,s*2.602,7.184)
  }
  m.box(0,2.957,z,3.025,1.046,.18,blanco,M.plaster)
  m.box(0,2.434,z,3.131,.134,.268,caoba,M.iroko)
  for(const [text,x,y,ancho,alto,color] of [['La Voz de Almería',0,2.722,2.794,.422,rojo],['Cadena SER',0,3.164,1.588,.39,azul]]){
    m.box(x,y,z+.118,ancho,alto,.062,aluminio,M.metal)
    letters(m,text,[x,y,z+.162],[1,0],ancho-.14,alto*.729,color)
  }
  m.at(pose(0,0,d-.124,Math.PI),()=>{
    m.box(0,1.206,0,2.294,2.413,.059,caoba,M.iroko)
    for(const s of [-1,1]){
      paño(m,.554*s,1.416,.042,.938,1.631,0x628596,M.window)
      m.box(s*.229,1.003,.108,.075,.476,.081,aluminio,M.chrome)
      m.box(s*.229,1.003,.039,.037,.387,.146,aluminio,M.metal)
    }
    paño(m,0,2.671,.053,1.032,.353,0x23704e,M.metal)
    letters(m,'Salida',[0,2.671,.07],[1,0],.867,.222,blanco,null,M.backlit)
  })
  // Calendario de cierre y lomos de la hemeroteca.
  paño(m,-4.071,1.647,z-.109,4.264,1.782,0xebe6d3,M.plaster)
  paño(m,-4.071,2.399,z-.117,4.262,.273,rojo)
  letters(m,'La Voz de Almería',[-4.071,2.396,z-.127],[-1,0],2.826,.206,blanco)
  for(let i=0;i<8;i++)paño(m,-6.151+.592*i,1.526,z-.123,.015,1.404,0x687785)
  for(let j=0;j<6;j++)paño(m,-4.071,.812+.282*j,z-.123,4.168,.017,0x687785)
  for(let i=0;i<9;i++)paño(m,-5.859+.592*(i%6),.96+.282*((i*3)%5),z-.131,.33,.138,i%2?0xd4a740:rojo)
  r.block(5.176,6.068,4.785,.705,2.414)
  m.box(5.176,1.162,6.234,4.785,2.326,.203,caoba,M.iroko)
  for(let i=0;i<5;i++){
    m.box(5.176,.108+i*.518,6.071,4.781,.052,.552,0x9e5e3c,M.iroko)
    if(i===4)break
    for(let j=0;j<25;j++){
      const x=2.953+j*.18
      m.box(x,.345+i*.518,6.061,.158,.416,.381,[tinta,0x89877c,azul,0x8c3935][(i+Math.floor(j/6))%4],M.cloth)
      paño(m,x,.387+i*.518,5.866,.104,.207,blanco)
    }
  }
  letters(m,'Hemeroteca',[5.113,2.689,z-.111],[-1,0],2.239,.328,rojo)
}

function silla(m,r,x,z,a,color){
  r.block(x,z,.574,.63,1.124,a)
  m.at(pose(x,0,z,a),()=>{
    m.post(0,.108,0,.365,.035,aluminio,M.chrome,6)
    for(let i=0;i<5;i++){
      const u=.27*Math.sin(i*TAU/5),v=.27*Math.cos(i*TAU/5)
      m.tube([0,.134,0],[u,.097,v],.028,.026,tinta,M.metal,4,false)
      m.tube([u-.035,.056,v],[u+.035,.056,v],.041,.041,tinta,M.rubber,6)
    }
    m.box(0,.47,0,.493,.107,.473,color,M.cloth)
    m.box(0,.691,.214,.057,.539,.064,tinta,M.metal)
    m.box(0,.882,.218,.476,.436,.089,color,M.cloth)
    for(const s of [-1,1]){
      m.box(s*.254,.569,0,.031,.216,.041,tinta,M.metal)
      m.box(s*.254,.684,0,.053,.044,.307,tinta,M.rubber)
    }
  })
}

function puesto(m,i){
  m.box(0,.798,0,.251,.023,.174,tinta,M.metal)
  m.box(0,.925,0,.046,.258,.049,tinta,M.metal)
  m.box(0,1.116,0,.633,.374,.054,tinta,M.rubber)
  paño(m,0,1.116,.032,.594,.336,i%3?blanco:azul)
  if(i%3){
    paño(m,0,1.256,.034,.586,.047,rojo)
    postal(m,i%8,-.102,1.133,.037,.289)
    for(let j=0;j<6;j++)paño(m,.164,1.19-.028*j,.039,.149+j%2*.03,.011,azul)
    paño(m,0,.996,.037,.49,.038,0xaab8c2)
  }else{
    for(let j=0;j<18;j++)paño(m,-.25+j*.029,1.123,.042,.019,.058+.141*Math.abs(Math.cos(i+j*.583)),0x4bcab1)
  }
  m.box(0,.796,.383,.464,.024,.153,0x373f44,M.rubber)
  for(let j=0;j<4;j++)m.floor(0,.81,.335+j*.033,.427,.02,0x74808a)
  m.ellipsoid(.316,.801,.374,.036,.027,.062,tinta,M.rubber,7,4)
  m.at(pose(-.453,.786,.192,.192*i),()=>{
    m.floor(0,0,0,.259,.346,blanco)
    m.floor(0,.002,-.125,.216,.041,rojo)
    m.floor(-.057,.002,-.041,.104,.079,azul)
    for(let j=0;j<5;j++)m.floor(0,.003,.026+j*.023,.211,.008,tinta)
  })
  if(i%2===0){
    m.post(.493,.787,.214,.118,.043,blanco,M.porcelain,9,.05)
    m.post(.493,.906,.214,.003,.043,0x482017,M.plain,9)
  }
}

function mesas(m,r){
  for(const s of [-1,1])for(let i=0;i<2;i++){
    const x=s*(s<0?5.585:4.795),z=-1.324+4.693*i,n=s<0?2:3
    r.block(x,z,n*1.514,1.689,1.352)
    m.box(x,.741,z,n*1.514,.087,1.683,0xb07148,M.iroko)
    m.box(x,.579,z,n*1.51,.324,.08,caoba,M.iroko)
    for(const k of [-1,1]){
      m.box(x+k*(n*.757-.132),.352,z,.096,.706,1.436,aluminio,M.metal)
      for(let j=0;j<n;j++){
        const u=x+(j-(n-1)/2)*1.511,v=z+k*1.132,id=j+i*3+(k<0?6:0)+(s<0?1:0)
        m.at(pose(u,0,z+k*.202,k>0?0:Math.PI),()=>puesto(m,id))
        silla(m,r,u,v,(k>0?0:Math.PI)+Math.sin(id*9.144)*.237,0x234f82)
      }
    }
  }
  for(const [x,z,a,id] of [[-3.63,-1.47,-1.376,4],[2.726,1.233,1.981,3],[6.522,1.46,2.96,2],[-7.103,4.392,1.525,7]])r.person(x,z,a,id)
}

function dibujar(m,r,techo,suelo,vidrio){
  envolvente(techo,suelo)
  entrada(m,r)
  mesas(m,r)
  portadas(m,r)
  estudio(m,r,vidrio,(...args)=>silla(m,r,...args))
}

export function redaccion(city,portal,yaw,puerta){
  const centro=offset(portal,0,-d,yaw)
  registerRoom(city,districtRooms.voz,[...centro,1,yaw],city.land.base(...portal)+6.14,{
    name:'La Voz de Almería',label:'Edificio Laura',title:'Redacción y estudio de SER Almería',w,d,h,
    aliases:'Edificio Laura avenida del Mediterráneo 159 Cortijo Grande prensa periódico Cadena SER',
    hint:'Elige una portada en la redacción y pasa al estudio de radio para dar el boletín.',
    doors:[[0,d+1.812,2.52]],entry:[0,9.483,0,-.159],exit:[0,d-.241],exitDistance:city.survey?.952:.486,
    exitAt:(x,z)=>z>d-1.42 && Math.abs(x)<1.198?0:null,exitLabels:['Salir a la avenida del Mediterráneo'],
    carAccess:puerta.carAccess,streetWalk:puerta.streetWalk,continueOnFoot:true,
    arrivals:{PortadaVoz:[-1.717,3.842,-.712,.016],RadioAlmeria:[.014,-4.766,-.042,.114]},
    aim:1.425,reach:.656,polished:true,glazed:true,...edicion,draw:dibujar
  })
  return city.rooms.get(districtRooms.voz)
}
