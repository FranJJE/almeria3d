import { escaleraGaleria, galeria } from './galeria-fischer.js'
import { cancelaFischer } from './cancela-fischer.js'
import { escalerasArmonia, salidaFischer, senderoFischer } from './paseo-fischer.js'
import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { panel, diamondRail } from './viviendas.js'
import { forecourt } from './forecourt.js'
import { ribbon, settleGarden } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { parcela, frente, volumen, reja, maceta } from './levante-arquitectura.js'

const crema=0xfffaf3,arena=0xc89e74,caliza=0xecdbc4,marfil=0xfff5dd,madera=0x583429
const hierro=0x343638,azul=0x31647a

// Banda de azulejos que sube por encima de los arcos. Se trazan las
// rombetas con el mismo paso en los tramos rectos y en las enjutas.
function azulejo(m,a,b){
  const [x,y,z]=a,[u,v]=b,dx=u-x,dy=v-y,k=.068/Math.hypot(dx,dy)
  const p=(t,s)=>[x+t*dx-s*dy*k,y+t*dy+s*dx*k,z]
  m.quad(p(0,-1),p(1,-1),p(1,1),p(0,1),marfil,M.marble)
  m.quad(p(.04,0),p(.5,-.87),p(.96,0),p(.5,.87),azul)
}

function vano(m,x,y,w,h,curva,detail,entrada=false){
  const r=w*.5,cy=y+h,wood=0x684636
  panel(m,x,y,.048,w,h+.025,madera,M.iroko)
  const n=entrada?4:2
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    panel(m,u,y+.13,.066,w/n-.113,h-.216,i%2?0x4a5355:0x45515e,M.window)
    panel(m,u,y+h-.614,.072,w/n,.078,wood)
    if(detail && entrada){
      for(let j=0;j<5;j++)diamondRail(m,u,y+.094+j*.376,.09,w/n-.097,.369,0x362b24)
      panel(m,u,y+.048,.098,w/n-.04,.35,madera,M.iroko)
    }
  }
  for(const s of [-1,1]){
    m.box(x+(r+.086)*s,y+h*.5,.078,.177,h,.144,caliza,M.plaster)
    if(detail)m.box(x+s*(r+.048),y+h/2,.132,.055,h,.091,arena,M.marble)
  }
  if(!curva){
    m.box(x,cy+.107,.113,w+.437,.221,.214,arena,M.plaster)
    m.box(x,cy+.238,.158,w+.63,.094,.344,caliza,M.marble)
    if(detail)for(const s of [-1,1])m.box(x+s*(r+.05),cy-.051,.151,.117,.244,.191,arena,M.marble)
    return
  }
  const pasos=detail?Math.max(9,Math.ceil(w*6)):7
  const p=(i,t,z)=>[x+(r+t)*Math.cos(i*Math.PI/pasos),cy+(curva+t)*Math.sin(i*Math.PI/pasos),z]
  for(let i=0;i<pasos;i++){
    m.tri([x,cy,.048],p(i,0,.048),p(i+1,0,.048),madera,M.iroko)
    m.tri([x,cy,.067],p(i,-.08,.067),p(i+1,-.08,.067),0x445057,M.window)
    m.quad(p(i+1,0,.15),p(i,0,.15),p(i,.189,.15),p(i+1,.189,.15),i%4?caliza:0xddc599,M.marble)
    m.quad(p(i,0,.15),p(i+1,0,.15),p(i+1,0,.047),p(i,0,.047),arena,M.plaster)
    if(detail && y>1 && y<3)azulejo(m,p(i+1,.097,.171),p(i,.097,.171))
  }
  if(detail){
    for(let i=1;i<n;i++){
      const u=x+w*(i/n-.5),rise=Math.sqrt(1-(2*i/n-1)**2)
      panel(m,u,cy,.075,.061,curva*rise,madera)
    }
    panel(m,x,cy-.035,.095,w,.07,madera)
  }
}

function balcon(m,width,detail){
  const y=6.028
  m.box(0,y-.197,.723,width-.323,.236,1.565,arena,M.marble)
  m.box(0,y-.045,.763,width,.146,1.644,caliza,M.marble)
  m.box(0,y+.059,.763,width+.057,.083,1.719,marfil,M.marble)
  if(detail){
    m.floor(0,y+.106,.769,width-.146,1.41,0xdeb995,M.tile)
    diamondRail(m,0,y+.113,1.568,width-.076,.802,hierro)
    for(const s of [-1,1]){
      m.at(pose(s*(width*.5-.045),y+.113,.784,Math.PI*.5),()=>diamondRail(m,0,0,0,1.556,.802,hierro))
    }
    for(let i=0;i<=24;i++)panel(m,(i/24-.5)*(width-.121),y+.149,1.574,.023,.738,hierro)
    for(const dy of [.141,.754]){
      panel(m,0,y+dy,1.582,width-.091,.034,hierro,M.metal)
      diamondRail(m,0,y+dy-.032,1.577,width-.098,.131,hierro)
    }
  }
  m.box(0,y+.922,1.574,width,.081,.099,hierro,M.metal)
  for(const s of [-1,1]){
    m.box(s*(width*.5-.045),y+.915,.792,.084,.085,1.57,hierro,M.metal)
    for(const d of [.307,.406]){
      const x=s*width*d
      m.box(x,y-.473,.57,.204,.364,1.184,arena,M.marble)
      if(!detail)continue
      m.box(x,y-.724,.233,.173,.428,.495,0xc3a17c,M.marble)
      m.tube([x,y-1.071,.083],[x,y-.478,1.15],.063,.127,caliza,M.marble,7)
      m.ellipsoid(x,y-.619,.991,.123,.127,.144,0xe6c79c,M.marble,7,4)
    }
  }
}

// Las esquinas de la galería son diferentes. El cuerpo cuadrado se
// reconoce por la arquería entre dos aleros, el octógono por sus vanos estrechos.
function torres(m,b,city,detalle){
  const y=city.land.base(b.cx,b.cz),{x,z,yaw,w}=frente(b.points,12)
  const [u,v]=offset([x,z],0,-1.67,yaw)
  const largo=w+.281
  m.at(pose(u,y,v,yaw),()=>{
    m.box(0,11.311,0,largo,3.338,largo,crema,M.plaster)
    for(const nivel of [9.962,12.784]){
      m.box(0,nivel,0,largo+.539,.194,largo+.539,arena,M.marble)
      m.box(0,nivel+.156,0,largo+.705,.145,largo+.705,caliza,M.marble)
    }
    for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
      m.at(pose(0,0,largo/2,0),()=>{
        for(let j=0;j<4;j++){
          const x=(j-1.5)*.622
          vano(m,x,10.664,.486,1.139,.246,detalle)
          if(detalle)m.post(x-.313,10.655,.194,1.165,.047,caliza,M.marble,6)
        }
        m.box(0,10.634,.091,2.911,.131,.289,arena,M.marble)
        m.box(0,13.2,0,largo,.341,.227,crema)
        m.box(0,13.409,0,largo+.223,.098,.302,arena,M.marble)
        if(detalle){
          for(let j=0;j<10;j++)m.box((j-4.5)*.356,12.567,.114,.131,.273,.294,arena,M.marble)
          m.post(largo/2,13.397,0,.329,.099,arena,M.marble)
        }
      })
    })
  })
  const f=frente(b.points,5),[a,h]=offset([f.x,f.z],-11.701,-19.558,f.yaw),r=2.455
  m.post(a,y+9.699,h,2.537,r,crema,M.plaster,8)
  m.post(a,y+11.956,h,.21,r+.225,arena,M.plaster,8)
  m.post(a,y+12.177,h,.173,r+.269,caliza,M.marble,8)
  for(let i=0;i<8;i++)m.at(pose(a,y,h,TAU*(i+.5)/8),()=>{
    if(i%2===0)m.at(pose(0,0,r*.925,0),()=>vano(m,0,10.513,.456,.788,.232,detalle))
    if(detalle)for(const s of [-1,0,1])m.box(s*.443,11.86,r*.971,.106,.293,.276,arena,M.marble)
  })
}

function acceso(m,detalle){
  vano(m,0,2.087,2.83,2.013,1.145,detalle,true)
  for(const s of [-1,1]){
    const x=s*3.426
    vano(m,x,2.39,1.082,1.71,.594,detalle)
    vano(m,x,6.389,1.012,1.957,0,detalle)
    m.box(x,2.059,.141,1.37,.147,.418,caliza,M.marble)
    m.box(x,2.483,.153,1.36,.091,.268,caliza,M.marble)
    if(detalle)for(let i=-2;i<=2;i++){
      m.post(x+i*.226,2.127,.211,.174,.071,arena,M.marble,6,.044)
      m.post(x+i*.226,2.291,.211,.166,.043,caliza,M.marble,6,.064)
    }
  }
  for(const k of [-1,0,1])vano(m,k*1.064,6.162,.818,1.898,.457,detalle)
  balcon(m,5.27,detalle)
  if(!detalle)return
  // Cartelas de la sede, decoración de la cara inferior del balcón
  // y malla de rombos de las cuatro hojas de la puerta.
  for(const s of [-1,1]){
    m.box(0,5.676,.753+s*.539,2.757,.049,.063,arena,M.marble)
    m.box(s*1.353,5.676,.753,.062,.047,1.073,arena,M.marble)
    for(let j=0;j<4;j++)m.at(pose(0,5.643,.753,j*Math.PI/4),()=>{
      m.box(0,.01,s*.179,.088,.035,.231,arena,M.marble)
    })
  }
  panel(m,2.214,3.689,.057,1.076,.318,0x443d37,M.metal)
  letters(m,'INSTITUTO ANDALUZ',[2.214,3.91,.068],[1,0],.997,.113,marfil)
  letters(m,'DE LA MUJER',[2.214,3.788,.068],[1,0],.786,.109,marfil)
}

function villa(m,b,city,detail){
  const altura=9.859
  volumen(m,b,city,crema,({i,w,wall,low})=>{
    wall()
    panel(m,0,low,.012,w,2.053-low,0xd1bb9c,M.ashlar,[0,0,w/3,(2.053-low)/3])
    for(const [y,h,v,c] of [[2.03,.168,.267,arena],[2.133,.06,.298,caliza],[5.751,.136,.187,arena],
      [6.369,.091,.156,arena],[9.263,.132,.189,arena],[9.665,.203,.541,arena],[9.821,.153,.633,caliza]]){
      if(detail || h>.139)m.box(0,y,.033,w+.093,h,v,c,M.plaster)
    }
    if(detail){
      for(let k=0;k<Math.floor(w/.416);k++)m.box((k+.5)*.416-w*.5,9.444,.167,.103,.288,.327,0xd5b98f,M.marble)
      panel(m,0,4.004,.016,w,.199,arena,M.plaster)
      for(let k=0,n=Math.round(w/.189);k<n;k++)azulejo(m,[(k/n-.5)*w,4.1,.024],[((k+1)/n-.5)*w,4.1,.024])
    }
    if(i===5)return acceso(m,detail)
    if(i===14){
      galeria(m,w,detail)
      for(const x of [-3.88,0,3.88]){
        vano(m,x,2.087,1.584,2.013,.801,detail)
        vano(m,x,6.218,1.531,2.136,0,detail)
      }
      return
    }
    if(i>=15){
      if(i===15 || i===17)vano(m,0,6.354,.623,1.527,.32,detail)
      return
    }
    if((i>=11 && i<=13) || i===3){
      vano(m,0,2.129,1.218,1.977,.611,detail)
      for(const s of [-1,1])vano(m,s*.689,6.412,.984,1.954,0,detail)
      return
    }
    if(w<2.901)return
    const n=w>10?5:Math.max(1,Math.floor(w/2.5))
    for(let j=0;j<n;j++){
      const x=((j+.5)/n-.5)*w
      panel(m,x,.49,.038,1,.877,0x47352c)
      if(detail)reja(m,x,.928,.067,1,.874,hierro)
      vano(m,x,2.23,1.004,1.87,.551,detail)
      vano(m,x,6.368,1.021,1.932,j>0 && j<n-1?.536:0,detail)
      if(detail)for(const s of [-1,1]){
        m.box(x+s*.693,7.36,.117,.246,2.016,.098,0x5e6a5a,M.shutter)
        m.box(x+s*.679,2.124,.244,.078,.396,.443,arena,M.plaster)
      }
    }
    if(w>12)balcon(m,6.751,detail)
    else if(w>3){
      m.box(0,10.052,.07,w+.071,.466,.226,caliza,M.plaster)
      if(detail)for(const s of [-1,1]){
        m.post(s*(w/2-.133),10.216,.066,.474,.106,arena,M.marble)
        m.ellipsoid(s*(w/2-.133),10.716,.066,.152,.168,.152,caliza,M.marble,8,4)
      }
    }
  },altura,0xc29d7c)
  torres(m,b,city,detail)
  return true
}

function escalinata({m,city,p,y,a,rect,soffit}){
  // Dos tiros en L bajan desde el rellano central. Cada peldaño comparte
  // su cota con el suelo físico, incluidos los descansillos de los giros.
  const escalon=(x,z,w,d,h)=>{
    m.box(x,h*.5-.138,z,w,h+.268,d,0xcab596,M.ashlar)
    m.box(x,h-.026,z,w+.023,.052,d+.023,caliza,M.marble)
    city.addStep(...p(x,z),w,d,a,y+h)
  }
  const balaustre=(x,h,z)=>{
    m.post(x,h,z,.226,.069,arena,M.marble,6,.037)
    m.post(x,h+.226,z,.178,.095,caliza,M.marble,6,.053)
    m.post(x,h+.404,z,.298,.047,caliza,M.marble,6,.069)
    m.post(x,h+.692,z,.068,.084,arena,M.marble,6)
  }
  const remate=(x,h,z)=>{
    m.box(x,h+.372,z,.289,.822,.289,caliza,M.marble)
    m.box(x,h+.769,z,.361,.081,.359,arena,M.marble)
    m.post(x,h+.815,z,.226,.079,caliza,M.marble,8,.154)
    m.post(x,h+1.037,z,.077,.139,arena,M.marble,8)
    for(const s of [-1,0,1])m.tube([x,h+.989,z],[x+.164*s,h+1.211,z+s*.068],.047,.07,caliza,M.marble,5)
  }
  const cima=2.087
  escalon(0,1.23,2.833,2.46,cima)
  for(const s of [-1,1]){
    escalon(3.683*s,1.693,1.335,1.538,.992)
    for(let j=0;j<6;j++){
      escalon((1.55+j*.267)*s,1.693,.268,1.538,cima-(j+1)*.1564)
      escalon(3.683*s,2.613+j*.305,1.335,.306,.835-j*.1564)
    }
    rect(s*2.176,2.457,1.602,.118,2.782)
    rect(s*2.984,3.376,.124,1.86,1.895)
    rect(s*4.394,2.612,.093,3.383,1.895)
    rect(s*2.824,.914,3.183,.087,2.782)
    rect(s*1.615,.459,.386,.933,2.1)
    m.tube([s*1.366,2.845,2.447],[s*3.009,1.751,2.447],.093,.093,caliza,M.marble,8)
    for(const x of [3.012,4.339]){
      m.tube([s*x,1.751,2.447],[s*x,.817,4.286],.093,.093,caliza,M.marble,8)
      remate(x*s,.061,4.278)
      remate(x*s,.996,2.447)
      for(let j=0;j<6;j++)balaustre(s*x,.835-j*.1564,2.613+j*.305)
    }
    for(let j=0;j<6;j++){
      balaustre(s*(1.55+j*.267),cima-(j+1)*.1564,2.447)
      balaustre(s*(.119+j*.201),cima,2.447)
    }
    remate(1.364*s,cima,2.447)
  }
  m.box(0,cima+.765,2.447,2.707,.082,.177,caliza,M.marble)
  m.box(0,cima+.054,2.447,2.707,.105,.177,arena,M.marble)
  rect(0,2.447,2.735,.129,2.882)
  soffit(0,.778,5.299,1.625,5.732)
  m.at(pose(0,0,2.456,0),()=>vano(m,0,-.139,2.106,.738,.808,true))
}

export function villaCecilia(world){
  const {city}=world,b=parcela(city,-51.31,-1023.64,'Cortijo Fischer')
  if(!b || b.points.length!==19)return
  b.modelo=villa
  b.height=13.731
  const {x,z,yaw}=frente(b.points,5),first=city.streetProps.length
  const {p}=forecourt(world,[x,z,yaw],site=>{
    const {m,tree,patch,at,prop}=site
    patch(0,9.26,16.722,11.583,0xe7d5b9,M.paving)
    patch(0,17.33,6.6,6.536,0xe6d8c0,M.paving)
    for(const s of [-1,1]){
      patch(s*3.268,12.58,.129,15.78,0xb68765,M.plaster,-.045)
      patch(s*6.451,9.79,3.28,8.838,0x739046,M.grass,-.042)
      for(const v of [6.133,12.979])tree(s*6.35,v,'palm',s>0?9.37:8.83)
      for(const v of [4.753,14.585]){
        at(s*4.648,v,0,()=>maceta(m,0,-.131,0,.392,0xcf4154))
        prop(s*4.648,v,.33,.79)
      }
      for(const v of [8.14,9.174,10.203,11.247])at(s*5.378,v,0,()=>{
        m.ellipsoid(0,.108,0,.621,.437,.676,0x56813c,M.grass,8,4)
        for(let i=0;i<5;i++)m.ellipsoid(.352*Math.sin(i*2.41),.447,.333*Math.cos(i*2.41),
          .119,.089,.129,tint(0xee6980,.802+i*.106),M.plaster,5,3)
      })
    }
    tree(10.926,9.86,'tree',6.932)
    tree(10.288,2.571,'palm',8.9)
    escalinata(site)
  },25,330)
  forecourt(world,[x,z,yaw],site=>{
    for(const tramo of [senderoFischer,salidaFischer])
      ribbon(site,tramo,1.719,0xe4caa2,M.paving,-.034)
    // Los tramos del acceso de Armonía siguen la rasante del camino
    // incluido. Los cantos y los pasamanos se apoyan en esa misma cota.
    const {m,on,rect}=site
    ribbon(site,escalerasArmonia,2.035,0xd4c4a8,M.paving,.029)
    for(let i=1;i<escalerasArmonia.length;i++){
      const [x,z]=escalerasArmonia[i-1],[u,v]=escalerasArmonia[i]
      const dir=Math.atan2(v-z,u-x),l=Math.hypot(u-x,v-z)
      const q=(t,r,h)=>on(...offset([x,z],t*l,r,dir),h)
      const n=Math.ceil(l/.412)
      for(let j=1;j<n;j++)
        m.tube(q(j/n,-.917,.044),q(j/n,.917,.044),.022,.022,0xf2e5d7,M.marble,4,false)
      for(const lado of [-1,1]){
        const r=lado*1.028,inicio=i===1?1.634:.354
        const tramo=l-inicio-(i===escalerasArmonia.length-1?1.447:.354)
        const c=Math.ceil(tramo/1.717),t=j=>(inicio+tramo*j/c)/l
        const medio=offset([x,z],inicio+tramo/2,r,dir)
        rect(...medio,tramo,.067,.925,dir)
        for(let j=0;j<=c;j++){
          const p=q(t(j),r,.903)
          m.tube(q(t(j),r,-.174),p,.031,.031,hierro,M.metal,6)
          if(j)m.tube(q(t(j-1),r,.903),p,.048,.048,hierro,M.metal,6)
        }
      }
    }
    for(const [x,z,r] of [[14.443,-12.318,8.448],[13.162,-21.803,9.135],[10.49,31.72,7.901]])
      site.tree(x,z,'tree',r)
  },60,211)
  escaleraGaleria(world,b)
  cancelaFischer(world)
  settleGarden(city,first)
  vistaBarrio(city,'Plaza de Toros',{key:'VillaCecilia',description:'Cortijo Fischer · Villa Cecilia',
    access:p(...senderoFischer[0]),carAccess:[-70.74,-1000.96],face:p(0,0),pitch:-.188,hour:15.5})
}
