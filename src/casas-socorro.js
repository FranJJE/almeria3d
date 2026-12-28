import { edificio } from './fincas.js'
import { placa } from './huecos-almedina.js'
import { letters } from './lettering.js'
import { maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M, tint } from './mesh.js'

const rosa=0xf49c8b,vino=0x8e3932,marfil=0xfff0cc,azul=0x204566
const nogal=0x885738,rejaRoja=0x873936,piedra=0xc6aa85,blanco=0xfff8ea,carbon=0x423e3e
const cal=0xffebce,miel=0xf4c977,salmon=0xe59a7d

function ventana(m,x,y,w,h,detalle,c=carbon){
  paño(m,x,y,.054,w+.131,h+.132,marfil)
  paño(m,x,y,.061,w,h,0x434342,M.window)
  m.box(x,y-h/2,.132,w+.227,.071,.221,marfil,M.marble)
  m.box(x,y,.084,.064,h,.065,c,M.metal)
  if(detalle)reja(m,x,y,.139,w+.074,h+.068,c)
}

function portal(m,x,y,w,h,c,detalle,numero){
  paño(m,x,y+h*.5,.038,w+.112,h+.053,carbon)
  paño(m,x,y+h*.5,.051,w,h,c,M.iroko)
  m.box(x,y+.046,.091,w+.088,.092,.183,piedra,M.ashlar)
  if(!detalle)return
  if(numero)placa(m,x+w*.5+.216,y+h-.133,numero,true)
  const n=Math.max(2,Math.round(w/.384))
  for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),y+h/2,.079,.023,h,.039,tint(c,.73),M.iroko)
  if(w>2.66)m.box(x,y+h-.272,.079,w-.074,.428,.03,carbon,M.rail)
  else m.box(x+w*.293,y+1.049,.101,.082,.198,.071,0xecc379,M.metal)
}

// La entrada retranqueada y las macetas a distintas alturas identifican
// el local. Las flores se apoyan en el muro, sin ocupar la acera.
function tintero(m,{y,w,detalle}){
  const u=-w*.291,z=y(u)
  portal(m,u,z,1.918,2.369,vino,detalle,'24')
  paño(m,u,z+1.202,.086,1.732,2.309,0x342530)
  paño(m,u-.493,z+1.222,.095,.747,2.292,rejaRoja,M.iroko)
  reja(m,u-.491,z+1.214,.159,.787,2.323,0x502e2d)
  paño(m,u,z+3.46,.059,3.713,.829,azul)
  paño(m,u,z+3.46,.071,3.608,.736,blanco)
  letters(m,'EL TINTERO',[u,z+3.449,.081],[1,0],3.264,.49,azul)
  letters(m,'ESPACIO CULTURAL',[u,z+2.748,.061],[1,0],3.593,.225,0x592e29)
  const v=w*.174
  ventana(m,v,z+1.884,1.751,1.831,detalle,vino)
  if(!detalle)return
  for(const [x,h,c] of [[-.172,1.643,blanco],[-.121,2.034,miel],[-.041,2.536,rejaRoja],
    [.008,1.716,0xc52762],[.035,2.291,blanco],[.338,1.826,0xe44862],[.441,2.437,miel]]){
    const t=x*w
    m.box(t,z+h,.172,.309,.047,.248,vino,M.metal)
    maceta(m,t,z+h+.023,.213,.141,c)
  }
  for(const j of [-1,0,1])maceta(m,v+.53*j,z+1.077,.219,.139,j?cal:rejaRoja)
  m.post(u+1.539,z,.123,4.441,.067,rosa,M.metal)
  m.box(w*.418,z+1.031,.066,.328,.444,.087,azul,M.metal)
}

function casasBajas(m,f,numero){
  const {y,w,detalle}=f
  if(numero===24)return tintero(m,f)
  if(numero===26){
    portal(m,-.19,y(-.19),3.372,2.489,0x807872,detalle,'26')
    m.box(1.919,y(1.919)+1.143,.093,.316,.538,.156,piedra,M.metal)
  }else if(numero===28 || numero===30){
    const d=numero===28?1.061:.232
    portal(m,d,y(d),1.019,2.311,nogal,detalle,String(numero))
    ventana(m,-1.143,y(-1.143)+1.594,.889,1.059,detalle,nogal)
    if(numero===30){
      portal(m,-2.243,y(-2.243),1.718,2.324,nogal,detalle)
      ventana(m,1.874,y(1.874)+1.611,1.102,1.473,detalle,nogal)
      for(const x of [-1.631,1.46])ventana(m,x,4.746,1.223,1.397,detalle,nogal)
    }
  }else if(numero===32){
    portal(m,0,y(0),1.614,2.498,nogal,detalle,'32')
    m.at(pose(0,y(0)+2.713,.364,0,.392),()=>m.box(0,0,0,2.817,.126,1.071,vino,M.cloth))
    for(const s of [-1,1]){
      ventana(m,s*3.018,y(s*3.018)+1.639,2.451,1.416,detalle,blanco)
      for(const x of [1.341,4.321])ventana(m,s*x,4.663,2.11,1.272,detalle)
    }
  }else if(numero===10){
    portal(m,0,y(0),4.691,2.629,blanco,detalle,'10')
    placa(m,w*.36,3.318,'Ancla')
  }else if(numero===17){
    portal(m,-w*.301,y(-w*.301),1.098,2.374,nogal,detalle,'17')
    for(let i=0;i<3;i++)ventana(m,w*(.28-i*.18),y(w*(.28-i*.18))+1.746,.895,1.473,detalle)
  }
}

function ancla(m,{w,base,detalle,y},n,b){
  const fondo=n===4,corto=w<14
  if(fondo){
    if(!b.plinth){
      paño(m,0,7.972,.027,w*.843,8.471,miel)
      paño(m,-w*.057,7.972,.033,2.411,8.471,0xbc5551)
    }
    if(!b.minHeight){
      if(corto){
        for(const lado of [-1,1])portal(m,3.187*lado,y(3.187*lado),3.523,2.641,blanco,detalle)
      }else{
        paño(m,.534,1.687,.036,w*.595,3.811,0xd1c4b4,M.ashlar)
        for(const s of [-1,1])portal(m,w*.383*s,y(w*.383*s),s===1?4.118:5.088,2.631,0xe5ddd7,detalle)
        if(detalle)for(let i=-16;i<=16;i++)for(let j=0;j<2;j++)
          paño(m,i*.389,2.923+j*.35,.063,.133,.137,carbon)
      }
      portal(m,0,y(0),1.934,2.642,carbon,detalle,'4')
      placa(m,w*.407,3.195,'ANCLA')
      if(b.plinth)return
    }
  }else{
    portal(m,-w*.288,y(-w*.288),3.63,2.773,blanco,detalle)
    portal(m,-w*.036,y(-w*.036),2.365,2.861,nogal,detalle,'5')
    portal(m,w*.212,y(w*.212),3.413,2.906,0x806253,detalle)
  }
  for(let i=0;i<3;i++){
    const h=base+3.717+i*2.934
    if(!fondo)m.box(0,h-.332,.048,w,.217,.138,marfil)
    const columnas=fondo&&!corto?6:3
    for(let j=0;j<columnas;j++){
      const x=w*((j+.5)/columnas-.5)
      const balcon=fondo && (j===1 || j===3 || j===4)
      const r=fondo?1.376:2.324
      const l=balcon?2.16:1.381
      const b=h+(balcon?0:.745)
      ventana(m,x,b+l/2,r,l,false)
      const d=(j+i)%3?.716:1.169
      paño(m,x,b+l-d/2,.112,r,d,blanco,M.shutter)
      if(!detalle)continue
      if(balcon){
        m.box(x,h-.087,.377,2.096,.158,.819,piedra,M.marble)
        reja(m,x,h+.436,.764,1.982,.891,carbon)
        for(const s of [-1,1])m.box(x+s*.98,h+.429,.385,.039,.873,.776,carbon,M.rail)
        if((i+j)%3===1)maceta(m,x-.566,h+.016,.451,.192,rosa)
      }else if((i+j)%2===0){
        m.box(x+.898,h+.5,.203,.84,.511,.352,marfil,M.metal)
        paño(m,x+.898,h+.501,.386,.614,.42,0x979594,M.rail)
      }
    }
  }
}

function modelo(n,color){
  return (m,b,city,detalle,frente)=>{
    const datum=city.land.base(...(b.datum||[b.cx,b.cz]))
    return volumen(m,b,city,color,f=>{
      const {x,z,yaw,w,i,low,base}=f
      f.wall()
      if(w>1.3)m.box(0,b.height-.073,.058,w+.083,.149,.206,tint(color,1.087))
      if(n===10 && i===1){
        paño(m,0,(low+3.551)/2,.016,w,3.551-low,0xc38963,M.brick)
        m.box(0,2.631,.044,w,.344,.093,marfil)
        for(let j=-1;j<2;j++)ventana(m,j*4.953,1.827,1.273,.613,detalle,nogal)
      }
      if(i!==frente)return
      const y=u=>city.land.base(...offset([x,z],u,.234,yaw))-datum+.041
      const d=base+(n===24?1.113:.853)
      if(!b.minHeight)paño(m,0,(low+d)/2,.016,w,d-low,n===24?vino:piedra,n===24?M.plaster:M.ashlar)
      const datos={y,w,base,detalle}
      if(n===4 || n===5)ancla(m,datos,n,b)
      else casasBajas(m,datos,n)
      if(detalle){
        m.post(w/2-.133,low,.091,b.height-low,.047,tint(color,.73),M.metal,6)
        m.box(0,b.height-.327,.086,w,.063,.127,tint(color,.917),M.plaster)
      }
    },b.height,0xc78866)
  }
}

// Desde la última casa con portal a Pavía hasta el quiebro del Socorro.
// Los números son los del frente representado en el plano incluido.
const casas=[
  [4,0xc65d59,12.676,[-970.8,98.675,0],[-943.904,115.291,0]],
  [5,0xab553e,12.746,[-964.08,125.715,0]],
  [10,0xbd6e47,4.677,[-985.235,110.29,2]],
  [17,0xe8a588,3.726,[-982.735,131.94,0]],
  [24,rosa,4.988,[-986.53,95.75,3],[-963.162,102.361,3]],
  [26,0xffd485,4.336,[-987.78,87.5,3]],
  [28,salmon,4.092,[-988.915,82.035,2]],
  [30,salmon,6.846,[-989.485,75.685,3]],
  [32,0xd7bfa9,6.873,[-990.925,65.335,10]]
]
export function* casasSocorro(city){
  for(const [n,c,alto,real,local] of casas){
    if(!local && !city.survey)continue
    const dibuja=modelo(n,c)
    // El bajo de Ancla 4 alcanza el lindero. Los balcones salen de una
    // segunda huella retirada medio metro de la acera.
    const plantas=n===4 && city.survey?(m,b,city,detalle)=>dibuja(m,b,city,detalle,9):null
    const b=edificio(city,{nombre:'',real,local,alto:plantas?0:alto,dibuja,plantas,conLocales:true})
    if(b)delete b.comercio
    if(n===10||n===28)yield
  }
}
