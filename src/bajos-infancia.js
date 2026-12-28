import { edificio } from './fincas.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño, reja, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'

const cal=0xfff3da,ladrillo=0xc17757,rosa=0xdba183,ocaso=0xa25343,bronce=0x6c5145
const azul=0x2d5879,hierro=0x323d3e,vidrio=0x485869

function letrero(m,x,y){
  m.box(x,y,.096,2.117,.814,.103,cal,M.porcelain)
  paño(m,x,y,.154,2.039,.739,azul,M.porcelain)
  letters(m,'PLAZA DE LA',[x,y+.135,.17],[1,0],1.372,.191,cal)
  letters(m,'INFANCIA',[x,y-.134,.17],[1,0],1.673,.268,cal)
}

// La hilera baja que cierra la plaza por el norte queda fuera de
// las dos huellas de la farmacia y del bloque de los balcones azules.
function autoservicio({city,m,p,y,rect}){
  const w=city.survey?25.262:10.73,d=city.survey?4.296:2.574
  const n=city.survey?5:2,modulo=w/n
  const centro=(n-1)*modulo/2
  rect(0,-d/2,w,d,3.791)
  m.box(0,1.582,-d/2,w,4.217,d,rosa,M.plaster)
  m.box(0,3.696,-d/2,w+.154,.149,d+.142,cal,M.plaster)
  m.box(0,3.198,.011,w,.741,.112,0xe4b38d,M.plaster)
  m.box(0,.27,.029,w,1.015,.084,ocaso,M.plaster)
  for(let i=0;i<n;i++){
    const u=i*modulo-centro
    const fondo=i%2?0x75584b:0xa19487
    paño(m,u,1.224,.083,modulo-.317,2.771,fondo,M.shutter)
    m.box(u,2.645,.135,modulo-.239,.149,.246,bronce,M.metal)
    for(const s of [-1,1])m.box(u+s*(modulo/2-.078),1.33,.092,.154,3.079,.229,ladrillo,M.brick)
    if(i===n-1){
      paño(m,u,1.22,.091,modulo-.449,2.671,hierro,M.glass)
      for(const s of [-1,1])reja(m,u+s*modulo*.303,1.272,.173,modulo*.288,2.586,hierro)
      m.box(u,1.145,.192,.088,2.46,.092,bronce,M.iroko)
      m.box(u,1.101,.179,modulo-.461,.097,.083,bronce,M.iroko)
    }
    if(i===0)letrero(m,u,3.17)
  }
  letters(m,'AUTOSERVICIO',[centro,3.155,.079],[1,0],modulo-.254,.42,0x855b49)
  for(const s of [-1,1])m.post(s*(w/2-.164),-.19,.277,3.896,.071,bronce,M.metal)
  city.fixture(p(centro,.649),y+2.874,.682)
}

function bajos(m,b,city,detalle){
  return volumen(m,b,city,0xe9dcc9,({i,w,base,wall})=>{
    wall()
    m.box(0,b.height-.047,.066,w+.066,.157,.181,cal)
    if(i%2!==0)return
    paño(m,0,base+.158,.032,w,1.15,0xc0ad9b,M.plaster)
    for(let j=0;j<5;j++){
      const x=w*(j-2)/5
      if(j===0 || j===4){
        paño(m,x,base+1.191,.062,3.512,2.811,j?0xb7afa4:0xc2b7ae,M.shutter)
        for(const s of [-1,1])m.box(x+s*1.776,base+1.124,.079,.077,2.797,.122,bronce,M.metal)
        m.box(x,base+2.659,.152,3.691,.163,.243,bronce,M.metal)
      }else if(j===1){
        paño(m,x,base+1.021,.067,1.213,2.589,0x8f4a35,M.iroko)
        if(detalle)m.box(x+.461,base+1.038,.112,.048,.201,.114,cal,M.chrome)
      }else for(const s of [-1,1]){
        const u=x+s*.899
        paño(m,u,base+1.923,.063,.906,1.139,vidrio,M.window)
        if(detalle)reja(m,u,base+1.923,.141,.957,1.217,bronce)
      }
    }
    if(i===2 && detalle)letrero(m,-6.79,base+2.575)
  })
}

function cantoria(m,b,city,detalle){
  return volumen(m,b,city,0xffedcf,({i,w,base,wall})=>{
    wall()
    m.box(0,b.height-.136,.042,w+.038,.297,.098,cal,M.plaster)
    if(w<6.9)return
    paño(m,0,base+.36,.031,w,1.625,ladrillo,M.brick)
    const n=Math.floor(w/2.746)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      const puerta=i===7 && j===3
      if(puerta){
        paño(m,x,base+1.132,.056,2.447,2.94,azul,M.metal)
        m.box(x,base+2.662,.422,2.771,.127,.912,ocaso,M.metal)
        if(detalle)for(const s of [-1,1])m.box(x+s*.092,base+1.071,.11,.053,.426,.108,cal,M.metal)
      }
      for(let k=puerta?1:0;k<2;k++){
        const y=base+1.873+k*2.841
        paño(m,x,y,.059,1.866,1.58,cal)
        paño(m,x,y,.074,1.761,1.446,vidrio,M.window)
        m.box(x,y-.763,.124,1.997,.094,.224,cal,M.plaster)
        if(!detalle)continue
        for(const s of [-1,1])m.box(x+s*.331,y,.096,.056,1.471,.053,cal,M.metal)
        if(!k)reja(m,x,y,.154,1.821,1.521,hierro)
        else paño(m,x,y+.553,.134,1.804,.383,cal,M.shutter)
      }
    }
  })
}

export function* bajosInfancia(world){
  const {city}=world,real=!!city.survey
  if(real){
    for(const [x,z,dibuja] of [[1398.2,781.1,bajos],[1456.4,790.1,cantoria]]){
      const b=edificio(city,{nombre:'',real:[x,z,0],conLocales:true,dibuja})
      if(b)delete b.comercio
    }
    yield
  }
  forecourt(world,real?[1416.367,772.019,-.068]:[1314.717,799.81,Math.PI+.021],autoservicio,15,212)
}
