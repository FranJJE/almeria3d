import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePared } from './portadas.js'

const cal=0xfff6df,cantera=0xe6ca9e,perfil=0xc6a47a,forja=0x302b28,caoba=0x4e2c22
const teja=0xb77051,vidrio=0x3c3934

// Los arcos escarzanos de las puertas y los balcones rematan a nivel
// aunque el suelo sube ochenta centímetros de un extremo al otro.
export function dintel(m,x,base,cima,ancho,detalle,talla=false){
  const radio=ancho/2,alto=cima-base,flecha=ancho*.107
  const p=(u,v,z)=>[x+radio*u,cima-flecha*u*u+v,z]
  const n=detalle?12:4
  for(let i=0;i<n;i++){
    const a=2*i/n-1,b=2*(i+1)/n-1
    m.quad(p(a,-.267,.049),p(b,-.267,.049),p(b,.01,.049),p(a,.01,.049),caoba,M.iroko)
    m.quad(p(a,0,.085),p(b,0,.085),p(b,.194,.085),p(a,.194,.085),cantera,M.marble)
    if(detalle)m.quad(p(a,.091,.092),p(b,.091,.092),p(b,.117,.092),p(a,.117,.092),perfil,M.marble)
  }
  for(const s of [-1,1]){
    m.box(x+(radio+.089)*s,base+(alto+.173-flecha)/2,.046,.183,alto+.176-flecha,.092,cantera,M.marble)
    if(detalle)paño(m,x+(radio+.102)*s,base+(alto+.11-flecha)/2,.098,.029,alto+.112-flecha,perfil)
  }
  if(!talla || !detalle)return
  // Volutas de la portada superior y florón de la clave.
  for(const s of [-1,1])for(let i=0;i<13;i++){
    const q=t=>[x+s*(.328+(.169-.131*t)*Math.cos(8*t)),cima+.259+(.158-.112*t)*Math.sin(8*t),.148]
    m.tube(q(i/13),q((i+1)/13),.033,.033,cantera,M.marble,5,false)
  }
  m.tube([x,cima+.291,.016],[x,cima+.291,.169],.177,.137,perfil,M.marble,9)
  m.tube([x,cima+.291,.17],[x,cima+.291,.21],.101,.086,cantera,M.marble,9)
}

function carpinteria(m,x,base,cima,a,tipo,detalle){
  const alto=cima-base,h=alto-a*.104,balcon=tipo==='balcon'
  dintel(m,x,base,cima,a,detalle,balcon)
  paño(m,x,base+h/2,.056,a,h,caoba,M.iroko)
  if(tipo==='ciego'){
    paño(m,x,base+h/2,.059,a-.022,h,cal)
    paño(m,x,base+h*.332,.074,a-.047,h*.666,vidrio,M.window)
  }else{
    const madera=tipo==='entrada' || tipo==='ventana'
    const d=madera?h*.672:h*.054
    paño(m,x,base+(d+h)/2,.065,a-.144,h-d,vidrio,M.window)
    if(detalle || tipo==='entrada'){
      const y=base+h*.676
      paño(m,x,y,.083,a,.121,caoba,M.iroko)
      paño(m,x,base+h*.857,.087,.092,h*.279,caoba,M.iroko)
      if(!madera)paño(m,x,base+h*.337,.086,.084,h*.667,caoba,M.iroko)
      if(tipo==='entrada'){
        paño(m,x,base+h*.322,.07,a-.135,h*.634,0x211c1a)
        paño(m,x,base+.468,.079,a-.185,.89,0x785239,M.iroko)
        paño(m,x,base+.915,.084,a-.181,.113,0xfde5c3,M.marble)
        if(detalle)for(let i=-5;i<=5;i++){
          const u=x+i*.124,b=base+1.236+.124*(i%2)
          paño(m,u,b,.088,.089,.256,i%3?0x37543e:0x9c5e33)
          paño(m,u,b+.154,.088,.046,.086,0xd3a870)
          paño(m,u,b-.013,.09,.078,.073,cal)
        }
      }else if(tipo==='ventana')paño(m,x,base+h*.327,.074,a-.126,h*.637,0x352823,M.glass)
    }
  }
  if(detalle && (tipo==='ciego' || tipo==='ventana' || tipo==='reja')){
    const k=tipo==='reja'?.983:.647
    for(let i=-5;i<=5;i++)paño(m,x+i*a/11,base+h*k*.5,.135,.022,h*k,forja,M.metal)
    for(const f of [.106,.619,.973])paño(m,x,base+h*k*f,.139,a,.035,forja,M.metal)
  }
}

export function fachadaPuga({m,i,w,y,cota,base,top,detalle}){
  const principal=i===2,esquina=principal?1:-1,nivel=base+4.235
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  const l=-w/2,r=w/2
  m.quad([l,y,.013],[r,y,.013],[r,cota(r)+.57,.013],[l,cota(l)+.57,.013],teja,M.plaster)
  for(const [h,a,v] of [[nivel-.229,.113,.191],[nivel-.132,.087,.281],[top-.261,.149,.206],[top-.102,.177,.313]])
    m.box(0,h,v*.5,w+v,a,v,cantera,M.marble)
  const d=principal?3.328:3.757
  for(let j=-1;j<=1;j++){
    const x=j*d
    const tipo=principal?['ventana','hoja','entrada'][j+1]:['ciego','reja','hoja'][j+1]
    carpinteria(m,x,cota(x)-.096,nivel-(principal?1.442:.656),principal?1.884:1.647,tipo,detalle)
    carpinteria(m,x,nivel+.084,nivel+2.999,1.529,'balcon',detalle)
    vuelo(m,x,nivel+.069,2.528,.681,cantera,detalle)
    if(detalle)for(let k=-4;k<=4;k++){
      const u=x+k*.272
      for(const s of [-1,1])
        m.tube([u+s*.126,nivel+.944,.693],[u-s*.126,nivel+.681,.693],.014,.014,forja,M.metal,4,false)
      m.box(u,nivel+.234,.691,.033,.234,.032,forja,M.metal)
    }
  }
  // Las dos caras de la pilastra de esquina comparten la misma cota.
  const u=(r-.21)*esquina
  m.box(u,(top+y)/2,.058,.482,top-y,.162,cantera,M.marble)
  for(const [inf,sup] of [[cota(u)+.54,nivel-.309],[nivel+.017,top-.383]]){
    m.post(u,inf,.132,sup-inf,.126,cantera,M.marble,9)
    m.post(u,inf,.132,.093,.173,perfil,M.marble,9,.142)
    m.post(u,sup-.122,.132,.139,.136,perfil,M.marble,9,.177)
  }
  if(!detalle)return
  if(principal){
    farolDePared(m,r-.904,nivel+.624,forja)
    paño(m,1.702,nivel-2.42,.041,.818,.527,0xd4c59f,M.marble)
    for(const [j,l] of ['CASA PUGA','DESDE 1870'].entries())
      letters(m,l,[1.702,nivel-2.333-j*.177,.058],[1,0],.741,.117,forja)
    m.box(1.381,nivel-1.583,.05,.255,.273,.114,forja,M.metal)
    letters(m,'7',[1.381,nivel-1.583,.113],[1,0],.191,.191,cal)
    m.box(-1.572,nivel-2.022,.05,.258,.348,.112,0xa32622,M.metal)
  }else{
    placaCalle(m,l+1.054,nivel-1.037,'LOPE DE VEGA')
    farolDePared(m,1.718,nivel+.543,forja)
  }
  for(let j=0;j<28;j++)m.box((j-13.5)*w/28,top-.36,.143,.173,.153,.245,cantera,M.marble)
}
