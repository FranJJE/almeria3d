import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { mul, offset, pose, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'
import { walkLevel } from './suelo.js'

const cal=0xfffbec,marfil=0xf3ebd8,pino=0xc89b69,negro=0x2a292c,bronce=0xbd813d
const mar=0x115e81,añil=0x1b3754,espuma=0x8ac5bb,rojo=0xc6402c,sol=0xffbd3b
const ancho=3.878,fondo=6.302,alto=4.811

// Estampas originales del juego. En cada bastidor se recorta la silueta
// sobre bandas de color. La luz del museo incide en el conjunto por igual.
function estampa(m,x,y,z,giro,w,h,tema){
  m.at(pose(x,y,z,giro),()=>{
    m.box(0,0,.074,w+.097,h+.097,.149,negro,M.iroko)
    paño(m,0,0,.157,w,h,marfil)
    const a=w-.133,b=h-.133
    let d=.163
    const p=(u,v)=>[a*u,b*v,d]
    const banda=(l,r,s,t,c)=>{
      m.quad(p(l,s),p(r,s),p(r,t),p(l,t),c,M.plain)
      d+=.0014
    }
    const disco=(u,v,r,c)=>{
      const q=t=>p(u+r*b/a*Math.cos(t),v+r*Math.sin(t))
      for(let j=0;j<40;j++)m.tri(p(u,v),q(j*TAU/40),q((j+1)*TAU/40),c,M.plain)
      d+=.002
    }
    const trazo=(l,r,s,t,g,c)=>{
      m.quad(p(l,s),p(r,t),p(r,t+g),p(l,s+g),c,M.plain)
      d+=.0011
    }
    const cerro=(l,r,cima,k,y,c)=>{
      m.quad(p(l,y),p(r,y),p(cima,k),p(l,k*.439),c,M.plain)
      d+=.001
    }
    const noche=tema===3
    banda(-.5,.5,-.5,.5,[0xffd0a5,0x68adba,0xed9b62,0x243650,0xe78367][tema])
    disco(tema===2?-.237:.218,tema===3?.279:.158,tema?.157:.219,noche?marfil:sol)
    if(tema===2){
      cerro(-.5,.5,.186,.174,-.5,0xa75744)
      for(let j=0;j<7;j++){
        const u=.323-j*.118,v=.253-.036*j
        trazo(u-.119,u+.004,v-.092,v-.055,.117,0xe3aa6d)
        banda(u-.064,u+.067,v-.161,v+.103,0xdead70)
        for(let i=0;i<3;i++)banda(u+i*.047-.064,u+i*.047-.027,v+.102,v+.127,0xdead70)
        banda(u-.049,u-.04,v-.047,v+.011,0x774035)
        banda(u+.047,u+.068,v-.115,v+.103,0xb56545)
      }
      cerro(-.5,.5,.383,.079,-.5,0x7d423e)
      for(let j=0;j<10;j++){
        const u=-.451+j*.1,v=-.281+.047*Math.cos(j*.811)
        banda(u-.049,u+.051,-.5,v,crema(j))
        banda(u-.016,u+.004,v-.094,v-.047,añil)
      }
      return
    }
    if(tema===4){
      cerro(-.5,.486,-.164,.284,-.5,0x915152)
      cerro(-.354,.5,.082,.182,-.5,0xcc6c45)
      for(let i=0;i<11;i++){
        const u=(i-5)*.084,v=.272-i*.017
        banda(u-.044,u+.044,v-.174,v,crema(i))
        if(i%3===0)banda(u-.046,u+.046,v-.244,v+.084,marfil)
        banda(u-.014,u+.011,v-.102,v-.041,0x573f54)
      }
      cerro(-.5,.5,-.363,.045,-.5,0x804148)
      for(let j=0;j<3;j++)for(let i=0;i<10;i++){
        const u=i*.1-.5,v=-j*.134-.09+.061*Math.cos(j+i*.45)
        banda(u,u+.1,Math.max(-.5,v-.159),v,[marfil,0xe5bb90,0xa9d2cc,0xf4af7e][(i+j*(tema-1))%4])
        banda(u+.047,u+.071,Math.max(-.5,v-.089),v-.047,añil)
      }
      return
    }
    cerro(-.5,.359,-.351,.079,-.16,noche?0x462e43:0x9a6f78)
    banda(-.5,.5,-.5,-.139,noche?añil:mar)
    for(let i=0;i<35;i++){
      const u=Math.sin(i*1.824)*.367,v=-.162-.0095*i
      trazo(u-.086,u+.092,v,v-.004,.006,noche?0xc4784e:i%2?espuma:0x4e849e)
    }
    if(tema===3){
      trazo(-.5,.285,.161,-.005,.046,negro)
      for(let i=0;i<7;i++){
        const u=i*.108-.489,v=.154-.022*i
        banda(u,u+.017,-.2,v,negro)
        trazo(u,u+.11,-.19,v-.03,.016,negro)
        trazo(u,u+.11,v-.02,-.204,.016,negro)
        disco(u+.014,v+.065,.012,sol)
      }
      banda(.239,.361,-.213,.064,negro)
    }else{
      for(let i=0;i<3;i++){
        const u=(i-1)*.321,v=-.176-.058*i,k=tema===1?i:2-i
        trazo(u-.107,u+.095,v-.048,v-.033,.033,añil)
        m.tri(p(u-.085,v),p(u+.034,v+.304+.074*k),p(u+.035,v+.009),i===tema?rojo:cal,M.plain)
        m.tri(p(u+.045,v+.005),p(u+.053,v+.232),p(u+.088,v+.026),sol,M.plain)
      }
    }
  })
}
const crema=i=>i%2?0xf9cb9d:0xf2bb8b

function brisa(m,r){
  const soporte=.842
  m.box(0,soporte/2,0,1.832,soporte,1.832,0xeae3d5,M.marble)
  m.box(0,.063,0,1.858,.122,1.858,negro,M.metal)
  m.box(0,.64,.925,1.183,.261,.027,negro,M.metal)
  letters(m,'TRES VIENTOS',[0,.643,.944],[1,0],1.103,.151,cal)
  r.block(0,0,1.852,1.852,3.349)
  m.post(0,soporte,0,.106,.431,negro,M.metal,28)
  m.post(0,soporte+.106,0,2.127,.041,bronce,M.chrome,10)
  const eje=pose(r.x,r.y+soporte+.106,r.z,r.yaw)
  r.mobiles=[rojo,mar,sol].map((c,k)=>{
    const vela=new Mesh()
    const base=.096+.081*k,h=2.361-.237*k
    const p=(j,d)=>{
      const t=j/12,b=Math.sin(t*Math.PI),a=.639*t+.234*b
      const u=.064+(1-t)*d*(.786+.141*b)
      return [u*Math.cos(a),base+t*h+d*.166*(1-t),u*Math.sin(a)]
    }
    vela.post(0,base,0,.139,.118,bronce,M.chrome,14)
    vela.post(0,h+base-.055,0,.094,.084,negro,M.metal,12)
    for(let i=0;i<12;i++){
      for(let j=0;j<4;j++)vela.quad(p(i,j/4),p(i,(j+1)/4),p(i+1,(j+1)/4),p(i+1,j/4),
        tint(c,.8+.042*j+.02*i),M.metal)
      for(const d of [0,1])vela.tube(p(i,d),p(i+1,d),.014,.014,bronce,M.chrome,6,false)
    }
    vela.tube(p(0,0),p(0,1),.023,.023,bronce,M.chrome,7)
    return {mesh:vela,motion:(_,e)=>mul(eje,pose(0,0,0,k*TAU/3+(e?.angulo||0)))}
  })
}

function acogida(m,r){
  // El mostrador queda al lado de la puerta, fuera del eje de las velas.
  const x=2.721,z=5.056
  m.box(x,.467,z,1.936,.934,.588,pino,M.iroko)
  m.box(x,.963,z,2.021,.079,.646,cal,M.marble)
  m.box(x,.468,z-.301,1.909,.651,.036,negro,M.metal)
  letters(m,'INFORMACIÓN',[x,.501,z-.326],[-1,0],1.746,.191,marfil)
  m.box(x-.389,1.066,z,.139,.174,.132,negro,M.metal)
  m.box(x-.389,1.267,z,.606,.39,.069,negro,M.metal)
  for(let i=0;i<5;i++)m.box(x+.553,1.016+i*.027,z-.036,.233,.026,.316,i===4?mar:marfil)
  r.block(x,z,2.029,.674,1.421)
  r.person(x+.177,5.747,-.624,4)
  const l=-2.614
  m.box(l,1.092,6.037,1.923,2.184,.426,pino,M.iroko)
  r.block(l,6.037,1.923,.451,2.184)
  for(let j=0;j<4;j++){
    const y=.157+.509*j
    m.box(l,y+.221,5.82,1.721,.441,.061,0x56372a,M.plaster)
    for(let i=0;i<13;i++){
      const u=l-.778+i*.129,h=.281+((j*7+i*19)%13)*.011
      m.box(u,y+h/2,5.751,.113,h,.107,[mar,sol,añil,marfil,rojo][(i*7+j)%5],M.iroko)
      m.box(u,y+.062,5.693,.084,.013,.018,cal,M.plain)
    }
  }
  letters(m,'CATÁLOGOS',[l,2.442,6.271],[-1,0],1.671,.264,negro)
}

function sala(m,r,techo){
  m.floor(0,0,0,2*ancho,2*fondo,0xd4b088,M.iroko,[0,0,2.6,4.2])
  techo.box(0,alto+.073,0,2*ancho+.371,.146,2*fondo+.371,marfil)
  for(const s of [-1,1]){
    techo.box(0,alto/2,s*(fondo+.084),2*ancho,.168+alto,.168,cal)
    techo.box(s*(ancho+.084),alto/2,0,.168,alto+.168,2*fondo+.446,cal)
    m.box(s*(ancho-.019),.054,0,.038,.108,2*fondo,pino,M.iroko)
    m.box(0,.054,s*(fondo-.019),2*ancho,.108,.038,pino,M.iroko)
    techo.box(s*2.259,alto-.16,0,.082,.271,11.947,negro,M.metal)
    for(let j=-2;j<=2;j++){
      const a=[s*2.259,alto-.273,j*2.614]
      const b=[a[0]+s*(j%2?.162:-.113),a[1]-.224,a[2]]
      techo.tube(a,b,.091,.092,negro,M.metal,10)
      techo.tube(b,[b[0]+s*(j%2?.009:-.01),b[1]-.016,b[2]],.084,.084,cal,M.lamp,10)
    }
    for(const j of [-1,1]){
      const tema=s<0?(j<0?2:1):(j<0?3:4)
      r.block(s*(ancho-.148),j*2.816,.296,3.415,2.803)
      estampa(m,s*ancho,1.773,j*2.816,s*Math.PI/2,3.316,1.928,tema)
      m.at(pose(s*(ancho-.025),1.179,j*2.816+s*1.945,s*Math.PI/2),()=>{
        paño(m,0,0,0,.437,.236,negro)
        letters(m,['','LEVANTE','ALCAZABA','EL CABLE','LA CHANCA'][tema],[0,0,.006],[1,0],.384,.081,cal)
      })
    }
  }
  r.block(0,.098-fondo,5.388,.196,3.256)
  r.block(0,fondo-.096,2.667,.192,2.828)
  estampa(m,0,1.934,-fondo,0,5.291,2.532,0)
  letters(m,'LA BAHÍA EN MOVIMIENTO',[0,3.73,-fondo+.019],[1,0],5.314,.311,negro)
  m.at(pose(0,0,fondo,Math.PI),()=>{
    m.box(0,1.414,0,2.667,2.828,.172,negro,M.metal)
    for(const s of [-1,1]){
      paño(m,s*.633,1.424,.091,1.204,2.608,0x8b9da7,M.window)
      m.box(s*.171,1.162,.151,.044,.577,.081,bronce,M.chrome)
    }
    letters(m,'SALIDA',[0,3.134,.034],[1,0],1.224,.226,negro)
  })
  acogida(m,r)
  brisa(m,r)
  r.person(-2.379,-2.324,-1.301,4)
}

export function salaEspacioDos(city,fachada,yaw,carAccess){
  const origen=offset(fachada,0,-fondo,yaw)
  const nivel=walkLevel(city,...offset(fachada,0,1.174,yaw))
  registerRoom(city,districtRooms.arte,[...origen,1,yaw],nivel,{
    name:'Espacio 2',label:'Espacio 2',title:'La bahía en movimiento · Espacio 2',
    aliases:'Museo de Arte de Almería Preventorio Carlos Cano Tres vientos',carAccess,
    doors:[[0,fondo+1.174,2.436]],w:ancho,d:fondo,h:alto,
    entry:[0,fondo-1.397,0,.035],exit:[0,fondo-.295],exitDistance:1.324,
    exitAt:(x,z)=>Math.abs(x)<1.334 && z>fondo-1.609?0:null,
    exitLabels:['Salir a la plaza'],draw:sala,
    arrivals:{TresVientos:[.351,2.184,-.138,-.098]},startAt:'TresVientos',
    start:()=>({angulo:0,velocidad:0,enMarcha:false}),
    action:(e,x,z)=>Math.hypot(x,z)<2.334?(e.enMarcha?'Frenar las velas':'Girar las velas'):null,
    operate(e){
      e.enMarcha=!e.enMarcha
      return e.enMarcha?'Tres vientos · Las velas toman impulso':'Tres vientos · Las velas se frenan'
    },
    advanceMotion(e,dt){
      const meta=e.enMarcha?1.57:0,resto=e.velocidad-meta
      // Integración exacta de un arranque o frenado exponencial.
      const parte=-Math.expm1(-2.3*dt)
      e.angulo=(e.angulo+meta*dt+resto*parte/2.3)%TAU
      e.velocidad-=resto*parte
    }
  })
}
