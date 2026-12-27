import { M } from './mesh.js'
import { pose } from './math.js'
import { frente, paño } from './levante-arquitectura.js'
import { flag } from './brisa.js'
import { letters } from './lettering.js'

const laca=0xfffaf3,ala=0xf5e7e4,oscuro=0x383735,vidrio=0x879597
const rosa=0xf0d4cf,gris=0xc4c0bb
const altura=17.213,curva=13.173,portada=8.581

// El aluminio plegado recorre la fachada en vertical. Cada hilada
// termina a la altura de un forjado, con una junta apenas visible.
function aluminio(m,l,r,b,t,c){
  if(r<=l || t<=b)return
  m.quad([l,b,0],[l,t,0],[r,t,0],[r,b,0],c,M.siding,[b,l*5.61,t,r*5.61],[0,0,1],[.89,1,1,.89])
}

function chapa(m,w,alto,c,desde=-1.98){
  const n=Math.max(1,Math.round(alto/4.235))
  for(let i=0;i<n;i++){
    const b=i?Math.max(desde,i*alto/n):desde,t=(i+1)*alto/n
    if(b>=t)continue
    aluminio(m,-w/2,w/2,b,t,i===1 && c===ala?rosa:c)
    if(i>0)paño(m,0,b,.005,w,.023,0xd4bbb5,M.metal)
  }
  paño(m,0,alto-.042,.012,w,.084,gris,M.metal)
  if(desde<0)paño(m,0,-.353,.012,w,1.725,0xbeb9b1,M.granito)
}

// Las ventanas se leen como cortes oscuros y estrechos de arriba abajo,
// con pequeños tramos ciegos entre las hojas y persianas parciales.
function rasgo(m,x,w,h,detalle,serie,b=.376){
  const n=Math.max(1,Math.round((h-b)/4.111)),paso=(h-b)/n
  paño(m,x,(b+h)/2,.023,w,h-b,0x262625,M.metal)
  if(detalle)for(const d of [-1,1])m.box(x+d*w*.481,(b+h)/2,.046,.048,h-b,.15,oscuro,M.metal)
  for(let j=0;j<n;j++){
    const y=b+j*paso,a=(j+serie)%4,k=paso-.484
    const luz=a===1 || j===0 && a!==3
    paño(m,x,y+k/2,.032,w-.108,k-.107,luz?0x859e9d:vidrio,luz?M.lamp:M.window)
    if(!detalle)continue
    for(const f of [.169,.714])paño(m,x,y+k*f,.045,w-.042,.068,oscuro,M.metal)
    if(a!==1){
      const size=(a===2?.52:.17)*k
      paño(m,x,y+k-size*.5-.057,.041,w-.144,size,0xd1d7d2,M.plaster)
      paño(m,x,y+k-size-.057,.047,w-.116,.026,gris,M.metal)
    }
    paño(m,x,y+paso-.249,.043,w-.148,.39,0x434546,M.shutter)
  }
}

function volumen(m,lista,alto,color,detalle,dibuja){
  for(let i=0;i<lista.length;i++){
    const {x,z,yaw,w}=frente(lista,i)
    m.at(pose(x,0,z,yaw),()=>{
      const eleva=dibuja?.(i,w,alto,false)
      if(eleva===false)return
      const base=eleva||-1.98
      chapa(m,w,alto,color,base)
      dibuja?.(i,w,alto,true)
    })
  }
  m.polygon(lista,alto,0xb2a89c,M.granito)
}

function escalera(m,w,s,detalle){
  rasgo(m,-.306*w,.986*s,altura,detalle,1,portada)
  for(let i=0;i<2;i++){
    const y=9.781+i*4.224,x=w*.185,d=w*.433
    paño(m,x,y,.033,d,2.591,oscuro,M.metal)
    for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){
      paño(m,x+d/3*j,y+k*.852,.044,d/3-.055,.79,k===1?vidrio:0x879b98,k===1?M.window:M.lamp)
    }
    if(detalle)m.box(x,y-1.298,.062,d+.094,.099,.192,gris,M.metal)
  }
  m.box(-w*.343,altura+.428,-.475,w*.314,.862,.974,laca,M.siding)
}

function banderas(m,forma){
  const {s,entrada}=forma
  const {x,z,yaw}=frente(entrada,3)
  m.at(pose(x,portada,z,yaw),()=>{
    for(const i of [-1,1]){
      const u=(-2.139+i*.786)*s
      m.post(u,0,-.425,3.813,.037,gris,M.metal,7,.022)
      m.at(pose(u,3.714,-.425,.897),()=>{
        flag(m,0,0,0,1.268*s,1.069,i<0?[0xba2631,0xf5bf28,0xba2631]:[0x16844c,laca,0x16844c],
          {stripe:i<0?.25:1/3,slope:-.61})
      })
    }
  })
}

// La pieza que vuela sobre el vestíbulo remata la diagonal de acceso.
// En la esquina baja se ve el sofito verdoso desde el pie de la rampa.
function vuelo(m,{principal,s}){
  const {x,z,w,yaw}=frente(principal,15)
  const l=-w*.5,r=w*.5,h=altura-.012,b=10.667,d=1.996*s
  m.at(pose(x,0,z,yaw),()=>{
    m.at(pose(0,0,d),()=>chapa(m,w,h,ala,b))
    for(const signo of [-1,1]){
      m.at(pose(signo*w/2,0,d/2,-signo*Math.PI/2),()=>chapa(m,d,h,laca,b))
    }
    m.quad([l,b,-.008],[r,b,-.008],[r,b,d],[l,b,d],0x819283,M.metal,[0,0,w,d],[0,-1,0])
    m.floor(0,h,d/2,w,d,gris,M.granito)
  })
}

function aviso(m,w){
  const x=-.044*w,d=w*.217
  paño(m,x,5.641,.083,d,3.454,0xd6ac39,M.cloth)
  paño(m,x,6.109,.091,d*.81,1.664,0xfffcf4,M.cloth)
  for(const [i,t] of ['BIBLIOTECA','FRANCISCO','VILLAESPESA'].entries())
    letters(m,t,[x,6.529-i*.352,.103],[1,0],d*.767,.267,oscuro)
  for(const j of [-1,1])m.box(x,5.641+1.733*j,.093,d+.073,.049,.043,oscuro,M.metal)
}

function azotea(m,{q,s}){
  const [x,z]=q(14.207,-9.821)
  m.at(pose(x,altura,z,-.774),()=>{
    m.box(0,.348,0,6.458*s,.707,3.205*s,0x5c6664,M.metal)
    for(const side of [-1,1]){
      const p=(u,v)=>[u*s,.697+(.811-Math.abs(v)*.507),v*s]
      m.quad(p(-3.2,0),p(3.2,0),p(3.2,side*1.6),p(-3.2,side*1.6),0x6f8586,M.window)
      for(let j=-3;j<=3;j++)m.tube(p(j,0),p(j,side*1.6),.036,.036,oscuro,M.metal,5,false)
    }
  })
  const [u,v]=q(21.723,-14.761)
  m.post(u,altura,v,4.87,.045,gris,M.metal,6,.019)
  for(const h of [2.068,3.948,4.61])m.box(u,altura+h,v,1.557,.039,.037,oscuro,M.metal)
}

export function biblioteca(m,forma,detalle){
  const {principal,salon,entrada,baja,norte,s}=forma
  const tira=(x,h,i,a=.896,b)=>rasgo(m,x,a*s,h,detalle,i,b)
  volumen(m,principal,altura,laca,detalle,(i,w,h,decorar)=>{
    if(!decorar){
      if(i===17)return curva
      if(i===12 || i===13 || i===15)return portada
      return
    }
    if(i===0)for(const x of [-.42,.421])tira(x*w,h,i)
    if(i===2 || i===8)tira(0,h,i,.463)
    if(i===11)tira(w*.176,h,i)
    if(i===14)escalera(m,w,s,detalle)
    if(i===16)tira(w*.071,h,i,.939)
    if(i===17)for(const x of [-.318,.036,.426])tira(w*x,h,i,.971,curva)
    if([18,19,23,26].includes(i))for(let j=1;j<=3;j++)tira((j-2)*w*.276,h,i,.693)
  })
  volumen(m,salon,curva,ala,detalle,(i,w,h,decorar)=>{
    if(i===32)return false
    if(!decorar)return
    if(i===0)tira(w*.163,h,i,1.006)
    if(i>=1 && i<31 && i%5===3)tira(0,h,i,.742)
    if(i===31)tira(-w*.084,h,i,.97)
  })
  volumen(m,entrada,portada,laca,detalle,(i,w,h,decorar)=>{
    if(i>=4)return false
    if(!decorar)return
    if(i===3){
      for(const x of [-.242,.156])tira(x*w,h,i,.923,2.935)
      aviso(m,w)
    }else if(i===2)for(const x of [-.219,.261])tira(x*w,h,i,.851)
    else tira(0,h,i,.791)
  })
  volumen(m,baja,4.269,laca,detalle,(i,w,h,decorar)=>{
    if(i>=1 && i<11)return false
    if(decorar && i===0)for(let k=-2;k<3;k++)tira(k*w*.188,h,k+3,.721)
  })
  volumen(m,norte,12.972,laca,detalle,(i,w,h,decorar)=>{
    if(i===0)return false
    if(decorar && i===2)for(const x of [-.28,0,.28])tira(w*x,h,i)
  })
  banderas(m,forma)
  vuelo(m,forma)
  if(detalle)azotea(m,forma)
}

export function anexos(m,forma,detalle){
  for(const puntos of [forma.trasera,forma.oeste]){
    volumen(m,puntos,4.356,laca,detalle,(i,w,h,decorar)=>{
      if(decorar && w>7.5)for(let j=-2;j<3;j++)rasgo(m,j*w*.15,.853,h,detalle,i+j)
    })
  }
}
