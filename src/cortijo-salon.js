import { antepecho, escalera, nivel, plantaAlta, techo } from './cortijo-escalera.js'
import { vistasJardin } from './cortijo-jardin.js'
import { letters } from './lettering.js'
import { cuarterones, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { piesPostales, postal } from './postales.js'
import { registerRoom } from './rooms.js'

const nogal=0x5c3122,caoba=0x874c32,laton=0xd6ac60,marfil=0xffeed2,arena=0xead6b6,tinta=0x31343b
const vinos=0x822346,proyector=[3.783,-4.447],fotos=piesPostales.length

function suelo(m,r){
  const fondo=5.34
  m.floor(0,-.013,0,2*r.w,2*r.d,0xb36a42,M.tile,[0,0,6.51,10.17])
  // Losetas rojas y tacos de cuatro colores, con cenefa en zigzag.
  const ancho=.422
  for(let i=-12;i<=12;i++)for(let j=-7;j<=19;j++){
    const x=i*ancho,z=j*ancho
    if(x<-3.18 && z<2.66 || x>1.56 && z<5.8)continue
    m.floor(x,.001,z,.094,.094,marfil,M.marble)
    const p=(u,v)=>[x+u,.004,z+v]
    for(const s of [-1,1])m.tri(p(.046*s,0),p(0,.046*s),p(-.046*s,0),s>0?0x955734:0x35526c,M.plaster)
  }
  for(const [x,z,l,a] of [[-2.056,7.939,5.75,0],[-4.905,fondo,fondo,Math.PI/2],
    [-4.019,2.695,1.858,0],[-3.035,1.926,1.599,Math.PI/2],[.86,3.073,9.698,Math.PI/2]]){
    m.at(pose(x,.012,z,a),()=>{
      m.floor(0,0,0,l,.153,marfil,M.marble)
      const n=Math.ceil(l/.139)
      for(let j=0;j<n;j++){
        const u=(j/n-.5)*l
        m.tri([u,.003,-.06],[u+l/n,.003,-.06],[u+l/n,.003,.06],j%2?0x223b49:0x8c6334,M.plaster)
      }
    })
  }
}

// Friso de madera de dos alturas y teselas de la parte superior del muro.
function friso(m,l,nivel=0){
  m.box(0,nivel+.791,.04,l,1.588,.076,caoba,M.iroko)
  const n=Math.ceil(l/.578)
  for(let i=0;i<n;i++){
    const x=l*((i+.5)/n-.5)
    for(const [h,a] of [[.586,.908],[1.317,.323]]){
      paño(m,x,nivel+h,.083,l/n-.055,a,nogal,M.iroko)
      paño(m,x,nivel+h,.091,l/n-.097,a-.067,0x844a2d,M.iroko)
    }
    const p=(u,v)=>[x+u,nivel+3.173+v,.056]
    m.quad(p(-.232,0),p(0,-.194),p(.232,0),p(0,.194),0xb48b63,M.plaster)
    m.quad(p(-.158,0),p(0,-.121),p(.158,0),p(0,.121),marfil,M.marble)
    paño(m,x,nivel+3.173,.063,.078,.078,i%2?vinos:0x447263)
  }
  for(const y of [.088,1.123,1.584])m.box(0,nivel+y,.071,l,.073,.113,nogal,M.iroko)
}

function marco(m,x,y,z,w,i){
  m.box(x,y,z,w+.161,w*.5+.164,.074,nogal,M.iroko)
  paño(m,x,y,z+.041,w+.094,w*.5+.095,laton,M.metal)
  paño(m,x,y,z+.044,w+.053,w*.5+.052,marfil)
  postal(m,i,x,y,z+.052,w)
}

function chimenea(m){
  const teja=0x985e45
  m.box(0,.751,.092,2.759,1.502,.109,0x382f2a,M.stone)
  for(const s of [-1,1])m.box(s*1.206,.681,.362,.377,1.36,.588,teja,M.exposed)
  m.box(0,1.239,.361,2.777,.522,.589,teja,M.exposed)
  m.box(0,1.521,.368,2.941,.108,.772,caoba,M.iroko)
  m.box(0,.069,.459,2.886,.127,.967,0xd3ad87,M.marble)
  for(let i=0;i<17;i++){
    const p=(j,d)=>[(j/17-.5)*2.113,.989+d-.225*(j/8.5-1)**2,.663]
    m.quad(p(i,0),p(i+.956,0),p(i+.956,.192),p(i,.192),i%2?teja:0xc8886b,M.exposed)
    m.quad(p(i,0),p(i+.956,0),[p(i+.956,0)[0],1.006,.132],[p(i,0)[0],1.006,.132],0x63422d,M.exposed)
  }
  for(let k=0;k<6;k++){
    const x=.156*(k-2.5),y=.234+k%2*.108
    m.tube([x,y,.821],[x+.184,y+.063,.241],.089,.091,0x70412f,M.bark,8)
  }
  m.box(0,1.716,.415,.315,.29,.221,0x4c3827,M.iroko)
  m.tube([0,1.722,.52],[0,1.722,.538],.125,.125,0xf7deab,M.marble,12)
  m.post(-.866,1.571,.422,.328,.085,laton,M.metal,9,.044)
  m.post(-.866,1.802,.422,.217,.078,laton,M.metal,9,.181)
  for(const [x,y,w,i] of [[.136,2.473,1.37,1],[-1.364,2.489,.919,0],[-2.342,2.25,.693,4],[1.659,2.496,1.161,6],[1.912,1.932,.679,2]])
    marco(m,x,y,.164,w,i)
}

function salon(m,r,g){
  r.storey=0
  r.block(3.564,2.512,3.912,6.467,3.62)
  r.storey=null
  m.floor(3.582,.027,2.541,3.764,4.619,0x8d3e2e,M.tile,[0,0,2.148,2.641])
  m.floor(3.582,.031,2.541,3.553,4.36,0xc69566,M.tile,[0,0,2.148,2.641])
  m.at(pose(5.41,0,2.652,Math.PI/2),()=>chimenea(m))
  for(const [x,z,c,a] of [[3.622,-.117,0x324038,.35],[3.72,5.11,vinos,Math.PI-.37]]){
    m.at(pose(x,0,z,a),()=>{
      m.box(0,.351,0,1.607,.384,.823,c,M.cloth)
      m.box(0,.773,-.304,1.597,.693,.247,c,M.cloth)
      for(const s of [-1,1]){
        m.box(.756*s,.636,.038,.187,.241,.791,c,M.cloth)
        for(const t of [-1,1])m.post(s*.693,0,t*.32,.236,.057,nogal,M.iroko,6)
      }
      for(let i=-2;i<=2;i++)m.ellipsoid(.266*i,.814,-.174,.032,.032,.022,laton,M.metal,5,3)
    })
  }
  m.post(2.84,.058,1.135,.616,.106,caoba,M.iroko,8,.066)
  m.post(2.84,.628,1.135,.083,.466,nogal,M.iroko,16)
  m.post(2.854,.716,1.186,.375,.138,laton,M.metal,10,.052)
  m.post(2.854,1.01,1.186,.251,.207,0xffddb3,M.lamp,10,.143)
  m.box(2.632,.752,.96,.223,.071,.272,marfil,M.plaster)
  for(const y of [.072,3.433]){
    m.box(1.636,y,2.501,.106,.174,6.422,nogal,M.iroko)
    for(const z of [-.701,5.715])m.box(3.583,y,z,4.008,.174,.107,nogal,M.iroko)
  }
  for(const z of [-.701,5.715]){
    m.box(1.632,1.742,z,.082,3.487,.073,nogal,M.metal)
    paño(g,3.571,1.742,z,3.84,3.467,0x967862,M.balustrade)
  }
  g.at(pose(1.631,0,2.514,Math.PI/2),()=>paño(g,0,1.741,0,6.395,3.469,0x8d776a,M.balustrade))
}

function platea(m,r,roof){
  m.floor(0,.012,-6,11.02,5.16,0x422934,M.cloth)
  roof.box(0,3.646,-5.988,11.14,.287,5.234,tinta,M.plaster)
  for(const z of [-8.565,-3.563]){
    for(let i=0;i<22;i++){
      const x=-5.231+i*.499
      if(z> -4 && x>-.1 && x<2.2)continue
      m.box(x,1.732,z,.485,3.457,.093,i%2?0x572837:0x502536,M.cloth)
      m.box(x,.217,z,.498,.417,.146,nogal,M.iroko)
      if(i%4===0)m.box(x,.348,z,.179,.048,.161,0xffdb94,M.lamp)
    }
  }
  m.at(pose(-r.w+.154,0,-6.038,-Math.PI/2),()=>{
    m.box(0,1.798,0,4.632,2.56,.087,0x161b23,M.plaster)
    paño(m,0,1.798,.046,4.336,2.231,0xf4ead5)
  })
  // Se presenta una única imagen fija del atlas ya instalado. El avance
  // depende sólo de la interacción, nunca de los fotogramas ni del reloj.
  const [x,z]=r.point(-r.w+.224,-6.038),modelo=pose(x,r.y+1.798,z,r.yaw-Math.PI/2)
  r.mobiles=Array.from({length:fotos},(_,i)=>{
    const mesh=new Mesh(104)
    postal(mesh,i,0,0,0,4.228)
    letters(mesh,piesPostales[i],[0,-1.401,0],[1,0],3.667,.206,0xffd5a5,null,M.backlit)
    return {mesh,motion:(_,estado)=>(estado?.foto||0)===i?modelo:null}
  })
  for(const x of [-1.56,.03,1.62]){
    r.block(x,-6.075,.537,2.326,.49)
    m.box(x,.45,-6.075,.54,.123,2.33,0xac6841,M.iroko)
    for(const s of [-1,1]){
      m.box(x,.214,-6.075+s*.9,.443,.392,.136,nogal,M.iroko)
      m.box(x+s*.092,.515,-6.075,.008,.003,2.311,nogal,M.iroko)
    }
  }
  const [u,v]=proyector
  r.block(u,v,.843,.649,1.986)
  m.at(pose(u,0,v,-Math.PI/2),()=>{
    m.box(0,.578,0,.603,1.159,.733,0x46434a,M.metal)
    m.box(0,1.372,0,.49,.488,.656,0x282e33,M.metal)
    m.tube([0,1.422,.224],[0,1.422,.497],.104,.126,laton,M.metal,12)
    m.tube([0,1.422,.497],[0,1.422,.503],.104,.104,marfil,M.lamp,12)
    for(const b of [-.22,.22]){
      m.tube([-.118,1.716,b],[.118,1.716,b],.172,.172,0xa58961,M.metal,16)
      for(const s of [-1,1])for(let i=0;i<5;i++){
        const a=i*Math.PI*.4,y=1.716+.102*Math.cos(a),q=b+.102*Math.sin(a)
        m.tube([s*.118,y,q],[s*.128,y,q],.04,.04,tinta,M.metal,6)
      }
    }
  })
  for(const z of [-4.265,-7.844]){
    roof.box(.058,3.482,z,9.641,.028,.05,0xffd9a1,M.lamp)
    for(const x of [-1.56,.03,1.62])m.floor(x,.022,z,.183,.054,0xf4d098,M.lamp)
  }
}

function mirador(m,r,roof,g,city,arboles){
  const {w,d,h}=r,alto=plantaAlta
  const z=(d+antepecho)/2
  m.floor(0,alto+.012,z,2*w,d-antepecho,0xe6c492,M.marble,[0,0,6,3])
  for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++){
    const x=i*.771,v=z+j*.771
    const p=(u,vv)=>[x+u,alto+.016,v+vv]
    for(const s of [-1,1]){
      m.quad(p(-.391,0),p(0,.391*s),p(0,.326*s),p(-.326,0),0xb5784a,M.plaster)
      m.quad(p(.391,0),p(0,.391*s),p(0,.326*s),p(.326,0),0xb5784a,M.plaster)
    }
    m.floor(x,alto+.017,v,.165,.165,(i+j)%2?0xa64e35:0x49705c,M.plaster)
    m.floor(x,alto+.021,v,.075,.075,0xf5c679,M.plaster)
  }
  // El salón alto se abre al mirador de tres paños. Se reutilizan las
  // posiciones y las semillas de los árboles de esta misma finca.
  roof.box(0,alto/2,d+.095,w*2,alto,.181,arena,M.plaster)
  for(const s of [-1,1])roof.box(s*(w+2.691)/2,(h+alto)/2,d+.095,w-2.691,h-alto,.181,arena,M.plaster)
  roof.box(0,h-.441,d+.095,5.39,.882,.181,arena,M.plaster)
  m.at(pose(0,alto,d,Math.PI),()=>{
    for(const s of [-1,1])marco(m,s*4.137,2.072,.141,1.948,s<0?5:3)
    for(const s of [0,-1,1]){
      const ancho=s?1.612:3.164
      m.at(pose(s*2.186,0,s?-.538:-1.063,-s*.721),()=>{
        m.box(0,.452,0,ancho+.114,.909,.172,caoba,M.iroko)
        m.box(0,.904,.072,ancho+.157,.068,.328,nogal,M.iroko)
        m.box(0,3.047,0,ancho+.121,.324,.198,nogal,M.iroko)
        const n=s?2:4
        for(let i=0;i<=n;i++)m.box(ancho*(i/n-.5),1.957,0,i===0||i===n?.098:.051,2.176,.108,caoba,M.iroko)
        m.box(0,2.582,0,ancho,.058,.103,caoba,M.iroko)
      })
    }
    m.box(0,3.169,-.574,5.591,.126,1.196,caoba,M.iroko)
    m.box(0,.362,.063,5.366,.73,.147,caoba,M.iroko)
    for(const y of [.13,.69,1.014])m.box(0,y,-2.102,9.538,.052,.059,tinta,M.metal)
    for(let i=-4;i<=4;i++)m.box(i*1.146,.53,-2.102,.044,.998,.045,tinta,M.metal)
  })
  paño(g,0,alto+1.875,d+.071,5.381,2.389,0x90abc0,M.balustrade)
  roof.floor(0,alto-.018,d+1.11,9.712,2.278,0xaf714b,M.tile)
  roof.at(pose(0,0,d+2.246),()=>vistasJardin(roof,city,r,arboles))
}

function sala(m,r,roof,g){
  const {w,d,h}=r
  suelo(m,r)
  for(const s of [-1,1]){
    roof.box(s*(w+.095),h/2,0,.18,h,d*2,arena,M.plaster)
    m.at(pose(s*w,0,2.605,s*Math.PI/2),()=>{
      friso(m,11.953)
      friso(m,11.953,plantaAlta)
      for(let k=0;k<4;k++)marco(m,-4.56+k*2.85,plantaAlta+2.318,.109,1.908,(k+(s<0?4:0))%fotos)
    })
  }
  roof.box(0,h/2,-d-.095,2*w,.176+h,.181,0x54383a,M.plaster)
  m.at(pose(0,0,d,Math.PI),()=>{
    friso(m,11.026)
    cuarterones(m,2.38,0,.138,1.714,2.593,nogal,true)
    letters(m,'SALIDA',[2.38,2.819,.083],[1,0],1.046,.179,0x356345)
  })
  roof.box(0,h+.053,0,w*2,.101,d*2,marfil,M.plaster)
  for(const [x,l] of [[-2.682,5.676],[3.747,3.546]]){
    m.box(x,h/2,-3.465,l,h,.17,arena,M.plaster)
    r.block(x,-3.465,l,.172)
    m.at(pose(x,0,-3.375),()=>friso(m,l))
  }
  m.box(1.065,5.266,-3.465,1.828,5.287,.171,arena,M.plaster)
  r.storey=plantaAlta
  r.block(1.065,-3.465,1.828,.176,h-plantaAlta)
  r.storey=null
  m.box(1.065,2.506,-3.359,1.828,.283,.137,caoba,M.iroko)
  letters(m,'PROYECCION',[1.065,2.51,-3.285],[1,0],1.539,.149,marfil)
  for(const x of [.156,1.973])m.box(x,1.242,-3.365,.12,2.55,.19,caoba,M.iroko)
  for(const z of [3.817,7.005]){
    roof.box(-1.751,3.664,z,7.694,.127,.118,caoba,M.iroko)
    for(const x of [-4.14,-2.671,-.148,1.378]){
      m.post(x,3.384,z,.215,.079,0x635b56,M.metal,8,.058)
      m.post(x,3.363,z,.036,.068,0xffefc3,M.lamp,8)
    }
  }
  escalera(m,r)
  salon(m,r,g)
  platea(m,r,roof)
}

export function recibidor(city,site,y,real,arboles=[]){
  const doors=[[3.2,-1.79,2.4]]
  if(real)doors.push([13.065,-3.65,2.4])
  registerRoom(city,18,site,y,{
    title:'Salón y escalera',label:'Casa del Cine',aliases:'Santa Isabel palomar chimenea postales mármol',
    doors,entry:[-.334,6.27,-.128,-.03],exit:[-2.38,8.48],w:5.52,d:8.61,h:7.91,
    arrivals:{
      ChimeneaCine:[.055,2.672,Math.PI/2,-.042],
      MiradorCine:[-.232,6.61,Math.PI,.083,plantaAlta],
      Postales:[2.734,-5.841,-1.546,-.018]
    },
    stacked:true,glazed:true,level:nivel,ceiling:techo,
    draw(m,r,roof,tiles,g){
      sala(m,r,roof,g)
      mirador(m,r,roof,g,city,arboles)
    },
    start:()=>({foto:0}),
    action:(s,u,v,h)=>h<1 && Math.hypot(u-proyector[0],v-proyector[1])<2.054?'Siguiente postal':undefined,
    operate(s){
      s.foto=(s.foto+1)%fotos
      return piesPostales[s.foto]+' · '+(s.foto+1)+' de '+fotos
    }
  })
  return city.rooms.get(18)
}
