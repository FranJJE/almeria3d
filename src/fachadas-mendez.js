import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { balcones, muro, porton, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { farolDePared } from './portadas.js'
import { ventana } from './ventanas.js'

const cal=0xfff7e5,arena=0xe0c7a6,crema=0xeadaae,forja=0x323336
const gris=0x7f7877,marco=0x56514d,vidrio=0x414953

// El 15 tiene dos cuerpos estrechos a los lados de una galería
// retranqueada. Sólo la hilera más baja da a un balcón corrido.
export function quince(o){
  const {m,w,nivel,top,cota,filas,semilla,detalle}=o
  muro(o,0xd29982,cal,0xbca88e)
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  const d=w*.228,h=(top-nivel-.335)/2
  for(const s of [-1,1]){
    const x=s*(w-d)/2
    m.box(x,nivel+h,.243,d,2*h,.489,0xddb4a2,M.plaster)
    m.box(x,top-.24,.361,d+.046,.325,.786,cal,M.marble)
    for(let j=0;j<2;j++){
      const y=nivel+h*j
      m.at(pose(x,0,.49),()=>{
        balconera(m,0,y+.021,1.862,2.218,cal,detalle,!!j)
        vuelo(m,0,y,2.234,.438,arena,detalle)
      })
    }
    for(const k of [-1,1])m.box(x+k*(d/2-.224),nivel+h,.512,.226,2*h,.183,cal,M.ashlar)
  }
  const b=w-2*d
  vuelo(m,0,nivel+.013,b-.273,.52,cal,detalle)
  for(let i=0;i<5;i++){
    const x=b*((i+.5)/5-.5)
    balconera(m,x,nivel+.047,1.36,2.208,cal,detalle,i%3!==0)
    ventana(m,x,nivel+1.528*h,.047,1.465,1.852,cal,vidrio,detalle)
  }
  m.box(0,nivel+h-.137,.147,b,.253,.428,cal,M.marble)
  if(detalle)for(let k=-15;k<=15;k++)m.box(k*.724,top-.342,.189,.13,.247,.294,cal,M.marble)
}

function aire(m,x,y){
  m.box(x,y,.213,.823,.518,.417,0xdbd6c9,M.metal)
  m.tube([x-.087,y,.418],[x-.087,y,.435],.211,.211,marco,M.metal,10)
  for(let i=-2;i<=2;i++)paño(m,x-.088,y+i*.072,.446,.411,.017,cal,M.metal)
}

// Los balcones del 16 y del 17 tienen una punta oblicua orientada
// al cruce. Las losas y el pasamanos siguen los mismos tres tramos.
function mirador(m,x,y,w,s,detalle){
  const a=-w/2,b=w/2,d=1.033
  const p=[[a,.063],[a,s<0?d:.309],[s*w*.198,d],[b,s>0?d:.309],[b,.063]]
  m.at(pose(x,y,0),()=>{
    for(let i=1;i<4;i++){
      const [u,v]=p[i],[r,t]=p[i+1]
      m.tri([a,0,.063],[u,0,v],[r,0,t],arena,M.marble,[0,1,0])
      m.tri([a,-.179,.063],[r,-.179,t],[u,-.179,v],arena,M.marble,[0,-1,0])
    }
    for(let i=1;i<p.length;i++){
      const [u,v]=p[i-1],[r,t]=p[i]
      m.quad([u,-.179,v],[r,-.179,t],[r,0,t],[u,0,v],arena,M.marble)
      m.quad([u,0,v],[r,0,t],[r,.954,t],[u,.954,v],forja,M.rail,[0,0,Math.hypot(u-r,v-t),1])
      if(detalle){
        m.tube([u,.957,v],[r,.957,t],.035,.035,forja,M.metal,5,false)
        m.post(r,0,t,.969,.032,forja,M.metal,5)
      }
    }
  })
}

export function viviendas(o){
  const {m,w,nivel,top,cota,filas,semilla,detalle,i}=o
  const par=i===3,n=par?4:9,tono=par?0xe4c89d:0xafb49b
  muro(o,tono,arena,par?0xcbb699:0xe1d7c7)
  const h=(top-nivel-.287)/n,s=par?1:-1
  if(par){
    const x=-1.333
    vitrina(m,x,cota(x),4.224,nivel-cota(x)-.749,detalle,forja,M.showcase,1,.457,true)
    m.box(x,nivel-.434,.091,4.413,.492,.243,forja,M.metal)
    for(let i=-3;i<=3;i++)m.box(x+i*.492,nivel-.693,.178,.068,.036,.055,cal,M.lamp)
  }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  for(let j=0;j<n;j++){
    const y=nivel+h*j,x=s*w*.217
    ventana(m,x,y+h*.454,.038,2.587,h*.839,cal,vidrio,detalle,3)
    mirador(m,x,y,w*.508,s,detalle)
    for(const a of [0,.28]){
      const u=-s*w*(.121+a)
      ventana(m,u,y+h*.562,.027,w*.162,1.327,cal,vidrio,detalle)
      if(j%3===0)paño(m,u,y+h*.562+.251,.106,w*.164,.886,0xd3cdbf,M.shutter)
    }
    if(!detalle)continue
    m.box(0,y-.066,.041,w,.086,.14,arena,M.marble)
    if(!par && j%3!==1)aire(m,1.036,y+.531)
  }
}

export function dieciocho(o){
  const {m,w,nivel,y,top,cota,detalle}=o
  muro(o,0xfff5df,arena)
  for(let i=0;i<7;i++)
    paño(m,0,nivel-.466-i*.604,.019,w,.023,0xb89871,M.marble)
  m.box(0,(nivel+y)*.5,.008,w,nivel-y,.014,0xf5ebd6,M.plaster)
  balcones(o,5,1,{ancho:1.482,marco:arena,tallado:true,curvo:true,salida:.472})
  m.box(0,top-.108,.341,w,.236,.782,arena,M.ashlar)
  const u=w*.413,b=cota(u)
  porton(m,u,b,2.341,nivel-b-.633,detalle,0x474344,true)
  if(!detalle)return
  farolDePared(m,u-1.6,nivel+.839,forja)
  for(let i=-13;i<=13;i++)m.box(i*.689,top-.326,.224,.19,.199,.498,arena,M.marble)
}

export function diecinueve(o){
  const {m,w,nivel,top,detalle}=o
  muro(o,0xf3ebdb,arena,0xe5d6c2)
  const h=(top-nivel-.419)/2,d=w/3
  for(let j=0;j<2;j++){
    const y=nivel+j*h
    for(const s of [-1,1]){
      balconera(m,s*d,y,1.53,2.714,arena,detalle,!!j)
      vuelo(m,s*d,y,2.138,.591,arena,detalle)
    }
    if(j){
      balconera(m,0,y,1.684,2.699,arena,detalle,false)
      m.box(0,y+.226,.146,d,.431,.273,arena,M.marble)
      for(let k=-4;k<=4;k++)m.post(k*.371,y+.421,.368,.609,.092,arena,M.marble,7,.069)
      m.box(0,y+1.032,.389,d,.116,.184,arena,M.marble)
    }else{
      m.box(0,y+h/2,.287,d,h,.766,0xdab993,M.marble)
      ventana(m,0,y+h*.543,.689,d-.512,h-.822,marco,vidrio,detalle,3,true)
      m.box(0,y+h-.064,.422,d+.129,.181,1.061,arena,M.marble)
      if(detalle)for(let k=-3;k<=3;k++)m.box(k*.46,y-.111,.352,.225,.327,.664,arena,M.marble)
    }
  }
  if(detalle)farolDePared(m,w*.5-.456,nivel+.261,forja)
}

export function veintiuno(o){
  const {m,w,nivel,top,detalle}=o
  muro(o,0xe49e8c,cal,0xa4927a)
  const h=(top-nivel-.214)/7
  for(let i=0;i<7;i++){
    const y=nivel+h*i
    for(const s of [-1,1]){
      const x=s*w*.342
      m.box(x,y+h/2,.317,w*.287,h,.663,cal,M.marble)
      ventana(m,x,y+h*.539,.663,w*.254,h*.864,gris,vidrio,detalle,3,true)
      if(i%4===0)paño(m,x,y+h*.73,.75,w*.258,h*.461,0xe5d7c7,M.shutter)
    }
    ventana(m,0,y+h*.489,.046,w*.343,h*.897,cal,vidrio,detalle,4)
    vuelo(m,0,y,w*.414,.787,cal,detalle)
  }
}

// En el plano ambos portales comparten zócalo con el ala lateral de
// Sindicatos. Cada mirador tiene una cara frontal y dos retornos estrechos.
export function oficinasMendez(m,ancho,nivel,top,detalle,inicio=0,pisos=2){
  const d=6.362
  for(const claro of [true,false]){
    const l=claro?-ancho/2:d-ancho/2,w=claro?d:ancho-d
    const base=claro?0xead8bd:0x736359
    paño(m,l+w/2,(nivel+top)/2,.024,w,top-nivel,base,claro?M.ashlar:M.brick)
    const h=(top-nivel)/pisos
    for(let j=0;j<pisos;j++){
      const y=nivel+h*j,v=y+h*.506
      if(claro){
        for(let k=0;k<4;k++)ventana(m,l+w*(k+.5)/4,v,.063,w/4-.124,h-.448,forja,vidrio,detalle,1)
      }else{
        for(let k=0;k<2;k++)ventana(m,l+w*(.425+k*.15),v,.066,.949,h-.603,cal,vidrio,detalle,1)
      }
      for(const x of claro?[l+w*.5]:[l+1.944,l+w-1.944]){
        const b=claro?w*.538:3.111
        m.box(x,v,.467,b,h,.807,claro?base:0xd9d3ca,M.metal)
        ventana(m,x,v,.881,b-.235,h-.484,claro?forja:cal,vidrio,detalle,2,true)
        if(detalle){
          for(const s of [-1,1])paño(m,x+s*(b/2-.067),v,.931,.061,h,claro?forja:cal,M.metal)
          if(!claro && (j+inicio)%2)paño(m,x,v+.111,.953,b-.18,h*.741,0xd0cec7,M.shutter)
          if(claro && !j && !inicio){
            paño(m,x,v-.558,.955,b-.172,.811,0xabb9b8,M.glass)
            letters(m,'ROS',[x,v-.552,.964],[1,0],.737,.332,forja)
          }
        }
      }
    }
  }
}
