import { ramo } from './comercios-norte-escaparates.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const hoja=0x32603c,acero=0x777879,verde=0x287345,cal=0xf5ebd7

// Los expositores se apoyan a los lados de los peldaños, sin invadir el
// eje peatonal de la circunvalación ni la llegada por Aguilar de Campoo.
function flores({at,m,rect,city,p,y,h,a}){
  const u=-37.048,v=5.185,giro=Math.PI/2
  at(u,v,giro,()=>{
    for(const s of [-1,1]){
      const x=s*1.418
      for(const z of [-.358,.173]){
        m.post(x,-.025,z,1.947,.033,acero,M.chrome,5)
        m.box(x,.143,z,.074,.204,.099,0x444949,M.metal)
      }
    }
    for(let i=0;i<3;i++){
      const b=.427+i*.626
      m.box(0,b,-.078,2.947,.047,.644,acero,M.metal)
      m.at(pose(0,b+.021,-.233),()=>{
        for(let j=0;j<5;j++)ramo(m,(j-2)*.566,0,i+j)
      })
    }
    m.box(0,1.944,-.121,2.869,.064,.048,acero,M.metal)
    for(let j=0;j<7;j++){
      const x=(j-3)*.463
      m.at(pose(x,.037,.443+.066*Math.sin(j),j*.274-.804),()=>ramo(m,0,0,(j*2)%5))
    }
    for(const s of [-1,1])m.at(pose(s*1.457,0,.209,s*.4),()=>{
      m.post(0,0,0,.584,.142,0x703534,M.plaster,7,.217)
      m.post(0,.543,0,.067,.228,0x913f25,M.plaster,7)
      for(let j=0;j<6;j++){
        const a=j*2.39,x=Math.cos(a)*.161,z=Math.sin(a)*.136,k=.854+j*.135
        m.tube([0,.438,0],[x,k,z],.05,.026,hoja,M.grass,4,false)
        m.ellipsoid(x,k,z,.104,.147,.097,s>0?0xffda73:0xcf2e3b,M.cloth,5,4)
        m.tri([x,k,z],[x+.173,k+.151,z],[x+.238,k+.093,z-.113],0x326345,M.grass)
      }
    })
  })
  rect(u-.131,v,3.151,1.242,2.051,giro)
  const [x,z]=p(u-.637,v+1.747)
  city.prop('wall',x,z,a,.23,1.714)
  city.vendors.push({x,y:y+h(u-.637,v+1.747)+.031,z,yaw:a-.788,style:7,phase:2.52,gait:0,speed:0})
}

function cupones({at,m,rect,city,p,y,h,a}){
  const u=-37.431,v=-4.722,giro=Math.PI/2
  at(u,v,giro,()=>{
    m.box(0,.742,0,1.069,.074,.581,verde,M.metal)
    m.box(0,.47,.248,.981,.551,.081,verde,M.metal)
    for(const s of [-1,1]){
      m.box(s*.477,.376,.038,.061,.752,.065,verde,M.metal)
      m.tube([s*.461,.701,.043],[s*.462,0,.446],.032,.032,verde,M.metal,4,false)
    }
    m.box(0,1.047,.044,.992,.514,.064,acero,M.metal)
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      const x=(i-2)*.187,b=.869+j*.12
      paño(m,x,b,.089,.176,.105,[0xe9cf9e,0xb7d2c3,0xecdece,0xb8cdda][(i+j)%4])
      paño(m,x-.036,b,.102,.069,.056,verde)
      paño(m,x+.05,b-.02,.11,.041,.013,acero)
    }
    paño(m,0,.477,.295,.846,.411,0x39646c)
    letters(m,'CUPONES',[0,.498,.304],[1,0],.738,.224,cal)
  })
  rect(u+.186,v,1.114,1.279,1.423,giro)
  const [x,z]=p(u+.582,v)
  city.vendors.push({x,y:y+h(u,v)+.028,z,yaw:a-Math.PI/2,style:4,phase:1.75,gait:0,speed:0})
}

export function entradaMercado(site){
  const {m,at,patch}=site
  // Cenefas y tapas enrasadas, incluidas las bandas de la pequeña
  // explanada entre la calle y la escalera de mármol.
  for(const s of [-1,1]){
    patch(-40.154,s*2.569,7.387,.409,0xb6aaa0,M.marble,.042)
    patch(-39.821,s*12.761,.433,20.042,0xafa39b,M.marble,.042)
    for(const u of [-31.24,-18.477,-5.714,7.049,19.812,32.575]){
      patch(u,s*23.166,.216,6.12,0xb7ac9f,M.marble,.041)
      at(u+.768,s*23.108,0,()=>m.floor(0,.069,0,.693,.693,0x80776d,M.cover))
    }
    patch(-2.911,s*23.368,72.847,.129,0x91857c,M.marble,.05)
    for(const z of [5.159,16.829]){
      at(-40.113,s*z,0,()=>m.floor(0,.063,0,.756,.756,0x847968,M.cover))
    }
    for(let i=0;i<4;i++){
      const z=s*(6.077+4.622*i)
      patch(-39.817,z,7.246,.212,0xb6aaa0,M.marble,.043)
    }
  }
  at(-38.895,0,0,()=>m.floor(0,.057,0,.693,.693,0xa88f74,M.cover))
  at(-42.766,-.383,0,()=>{
    m.box(0,.046,0,1.228,.037,.872,0x897d73,M.metal,false)
    m.box(0,.058,0,1.166,.035,.814,0x696768,M.rejilla,false)
  })
  flores(site)
  cupones(site)
}
