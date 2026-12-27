import { contorno, frente, paño, parcela, volumen } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const cal=0xefe6d9,placa=0xe6d6c3,sombra=0x9b8270,celosia=0x6d4134,hierro=0x393834

// Casa Sacerdotal. La celosía une las dos alas por encima de la
// cancela en el quiebro del plano de fachada. Abajo queda un soportal.
function acceso(b){
  const p=contorno(b)
  return frente([p[2],p[5]],0)
}

function lamas(m,b,city,detalle){
  const {x,z,yaw,w}=acceso(b),y=city.land.base(x,z),h=city.land.base(b.cx,b.cz)-y+b.height+1.543
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,(h+3.46)/2,-1.918,w, h-3.46,3.862,0x42322e,M.plaster)
    paño(m,0,1.281,-3.672,w,4.421,0x303135,M.window)
    paño(m,0,(h+3.418)/2,.068,w,h-3.418,celosia,M.briseSoleil,[0,0,2,12.5])
    paño(m,0,1.214,-.154,w,3.191,hierro,M.rail,[0,0,5.867,2])
    if(!detalle)return
    for(let i=0;i<=6;i++){
      const u=w*(i/6-.5)
      m.box(u,(h+3.413)/2,.079,.06,h-3.413,.094,celosia,M.metal)
      m.box(u,1.104,-.158,.089,3.447,.104,hierro,M.metal)
    }
    for(const py of [.155,2.733])m.box(0,py,-.143,w,.078,.115,hierro,M.metal)
    for(let i=0;i<5;i++)m.box(0,3.41+i*(h-3.45)/4,.089,w,.147,.145,celosia,M.iroko)
  })
}

function sacerdotal(m,b,city,detalle){
  const h=b.height
  lamas(m,b,city,detalle)
  return volumen(m,b,city,placa,({i,w,low,base,wall})=>{
    wall()
    if(i===2 || i===3 || i===4 || w<1.762)return
    const zocalo=Math.max(.768,base+.499)
    paño(m,0,(zocalo+low)/2,.026,w,zocalo-low,0xd1bbab,M.marble,[0,0,w/3,(zocalo-low)/3])
    const n=i===1?6:i===0?8:Math.round(w/2.597)
    if(detalle){
      m.box(0,h-.161,.048,w,.217,.38,cal,M.marble)
      const filas=Math.round((h-zocalo)/.937)
      for(let j=0;j<=filas;j++)paño(m,0,zocalo+(h-zocalo)*j/filas,.027,w,.016,0xbfae9a)
      for(let j=1;j<n*2;j++)paño(m,w*(j/(n*2)-.5),(h+zocalo)/2,.028,.012,h-zocalo,0xbfae9a)
    }
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      const y1=1.177
      const color=(i+j)%3?celosia:0x532e28
      if(i===0 && base<-.158)paño(m,u,.298,.061,1.073,.628,color,M.shutter)
      for(const [y,alto] of [[y1,2.606],[4.935,2.546],[8.982,1.458]]){
        if(y<zocalo+.132)continue
        const hueco=Math.min(w/n*.612,1.044)
        paño(m,u,y+alto/2,.045,hueco+.054,alto+.047,0x423531,M.window)
        if(detalle){
          const abierto=(i+j+Math.floor(y))%4===0
          const t=abierto?alto*.614:alto
          paño(m,u,y+alto-t/2,.073,hueco,t,color,M.shutter,[0,0,1,1.142*t])
          for(const s of [-1,1])paño(m,u+s*hueco*.493,y+alto/2,.084,.057,alto,0x785441,M.iroko)
          paño(m,u,y-.05,.094,hueco+.133,.064,sombra)
          if(y<8)paño(m,u,y+alto/2,.104,hueco,alto,hierro,M.briseSoleil,[0,0,1,3.68])
        }
      }
    }
  },h,0xc3a88b)
}

function balcon(m,x,y,w,detalle){
  paño(m,x,y+.416,.443,w,.891,hierro,M.rail,[0,0,w*.87,1])
  if(!detalle)return
  m.box(x,y-.092,.206,w+.132,.157,.612,cal,M.marble)
  m.box(x,y+.871,.451,w+.036,.055,.061,hierro,M.metal)
  for(const s of [-1,1]){
    const u=x+w*.5*s
    m.box(u,y+.426,.442,.057,.901,.052,hierro,M.metal)
    m.box(u,y+.871,.225,.05,.058,.479,hierro,M.metal)
  }
}

// En la embocadura de Eduardo Pérez los balcones corridos agrupan
// pares de ventanas. Las cocheras dan a la vuelta del edificio.
function lope(m,b,city,detalle){
  const h=b.height
  return volumen(m,b,city,0xf1dfd0,({i,w,low,base,wall})=>{
    wall()
    if(i>3 || w<2.1)return
    paño(m,0,(base+low+.276)/2,.022,w,base+.276-low,0xc8afa2,M.marble)
    const n=i===3?2:3,luz=w/n
    for(let k=0;k<n;k++){
      const x=luz*(k+.5)-w/2
      const garage=i===2&&k<2
      const puerta=i===1&&k===1
      const ancho=garage?3.28:puerta?1.638:2.325
      paño(m,x,(3.12+low)/2,.043,ancho,3.12-low,garage?0x706963:hierro,garage?M.shutter:M.metal)
      if(!garage && detalle){
        paño(m,x,(2.991+low)/2,.058,ancho-.215,3.042-low,0x465059,M.window)
        paño(m,x,(2.991+low)/2,.077,ancho-.18,3.046-low,hierro,M.rail,[0,0,2,1])
        for(const y of [1.029,2.314])paño(m,x,y,.084,ancho,.077,hierro,M.metal)
      }
      for(const s of [-1,1]){
        const u=x+s*luz*.205
        for(const [y,d] of [[3.842,2.339],[7.344,1.875]]){
          const ancho=Math.min(1.134,luz*.33)
          paño(m,u,y+d/2,.043,ancho,d,0x3e4543,M.window)
          if(!detalle)continue
          const persiana=(k+i)%2===0?d:d*.567
          paño(m,u,y+d-persiana/2,.058,ancho,persiana,0xded7cd,M.shutter)
          paño(m,u,y-.054,.074,ancho+.237,.118,cal,M.marble)
          if(y>6)paño(m,u,y+.282,.122,ancho,.564,hierro,M.rail)
        }
      }
      balcon(m,x,3.844,luz*.742,detalle)
    }
    if(!detalle)return
    m.box(0,h-.163,.072,w,.154,.35,cal,M.marble)
    m.box(0,h-.523,.044,w,.133,.216,cal,M.marble)
    if(i!==3){
      m.box(-w*.03,h+.422,-.653,w*.817,.072,.054,hierro,M.metal)
      for(let j=-2;j<=2;j++)m.box(w*(.204*j-.03),h+.177,-.653,.047,.493,.05,hierro,M.metal)
    }
  },h,0xbca999)
}

export function casasPlaza(city){
  const casa=parcela(city,-315.275,128.66,'')
  if(casa && contorno(casa).length===17){
    casa.modelo=sacerdotal
    const {x,z,w,yaw}=acceso(casa)
    city.solid(...offset([x,z],0,-.153,yaw),w-.062,.183,yaw,2.861)
  }
  const esquina=parcela(city,-247.1,149.165,'')
  if(esquina && contorno(esquina).length===17)Object.assign(esquina,{height:10.929,modelo:lope})
}
